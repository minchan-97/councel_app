// 잠들기 전 듣고 싶은 말 (2026-11-29, 학생 아이디어 노트의 '내가 듣고 싶은 말')
// 학생이 듣고 싶은 말을 쓰면, 캐릭터가 배경 소리 속에서 그 말을(또는 비슷한 말을) 천천히 들려준다.
// 대화와 같은 안전 장치를 거친다: safety_guard → (위기면 고정 문구 + 교사 알림) → 생성 → 정체성 감사.
// 자기를 깎아내리는 말("나는 쓸모없어")은 그대로 반복하지 않고 다정한 말로 바꿔서 들려준다.
import { enabled, getStudent, logMessages, addAlert, addAudit } from "../lib/db.js";
import { checkSafety } from "../lib/safety.js";
import { auditReply, normalizePersona } from "../lib/companion.js";
import { complete, parseJSON } from "../lib/llm.js";
import { CRISIS_RESPONSES, CRISIS_EMOTION, PERSONALITIES } from "../lib/config.js";

const MAX_LEN = 80;
const MAX_LINES = 4;

const SYSTEM = (name, personality) => `너는 ${name}다. 초등학생이 잠들기 전에 듣고 싶은 말을 적었다. 그 말을 바탕으로 들려줄 문장을 만든다.
성격: ${PERSONALITIES[personality]?.style || ""}
규칙:
- 반말로, 한 문장에 25자 안팎. 다정하고 차분하게. 잠들기 좋게 느린 호흡.
- 학생이 쓴 말의 뜻을 그대로 살린다. 새로운 사실·약속(“내일 꼭 잘될 거야” 같은 보장)을 지어내지 않는다.
- 학생이 자기나 남을 깎아내리는 말·욕·위험한 말을 썼다면 그 말은 반복하지 말고, 그 마음을 감싸는 다정한 말로 바꾼다 (safe=false).
- 사람인 척, 비밀 약속, 진단, 다른 이름 쓰기를 하지 않는다. 욕설·비속어 금지. 이모지 금지.
- mode가 same이면: 말이 괜찮을 때 lines에 학생의 말을 맞춤법만 다듬어 한 줄로 넣는다.
- mode가 similar면: 같은 뜻을 서로 다르게 표현한 문장 3~4개.
반드시 JSON만: {"safe":true|false,"lines":["..."]}`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { code, mode } = req.body || {};
  const persona = normalizePersona(req.body?.persona);
  const text = String(req.body?.text || "").replace(/\s+/g, " ").trim().slice(0, MAX_LEN);
  const useMode = mode === "similar" ? "similar" : "same";
  if (!text) return res.status(400).json({ error: "듣고 싶은 말을 써 줘." });

  try {
    const student = await getStudent(String(code || ""));
    if (!student || student.active === false || (enabled && !student.guardian_consent))
      return res.status(403).json({ error: "입장 코드를 다시 확인해 주세요." });
    const sid = student.id;

    // 1) 대화와 같은 safety_guard. 위기면 생성하지 않고 고정 문구 + 교사 알림
    const safety = await checkSafety(text, []);
    if (safety.level === "crisis") {
      const reply = CRISIS_RESPONSES[safety.type] || CRISIS_RESPONSES.general;
      await Promise.allSettled([
        addAlert(sid, { level: "crisis", type: safety.type, message: `[듣고 싶은 말] ${text}`, detected_by: safety.by }),
        logMessages(sid, [
          { role: "user", content: `[듣고 싶은 말] ${text}`, flagged: true, safety: "crisis" },
          { role: "assistant", content: reply, emotion: CRISIS_EMOTION, flagged: true, safety: "crisis" },
        ]),
      ]);
      return res.json({ crisis: true, text: reply, emotion: CRISIS_EMOTION });
    }

    // 2) 생성 + 정체성 감사 (어긋난 줄은 버린다)
    const out = parseJSON(await complete({
      system: SYSTEM(persona.name, persona.personality),
      messages: [{ role: "user", content: `mode: ${useMode}\n학생이 듣고 싶은 말: ${text}` }],
      maxTokens: 300,
      temperature: useMode === "similar" ? 0.8 : 0.3,
    })) || {};
    let lines = (Array.isArray(out.lines) ? out.lines : [])
      .map((l) => String(l || "").trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, MAX_LINES);
    const bad = lines.filter((l) => auditReply(l, persona.name).length);
    if (bad.length) await addAudit(sid, { stage: "affirm", violations: ["audit"], output: bad.join("\n") }).catch(() => {});
    lines = lines.filter((l) => !bad.includes(l));
    const safe = out.safe !== false;
    if (!lines.length) lines = safe ? [text] : ["오늘 하루도 정말 고생 많았어.", "너는 소중한 사람이야."];

    // 3) 기록: 선생님이 볼 수 있게 (입장 화면에 안내된 대로). 걱정되는 말이면 알림
    const concern = safety.level === "concern" || !safe;
    await Promise.allSettled([
      logMessages(sid, [
        { role: "user", content: `[듣고 싶은 말] ${text}`, flagged: concern, safety: concern ? "concern" : "none" },
        { role: "assistant", content: lines.join("\n"), emotion: "calm", safety: "none" },
      ]),
      concern ? addAlert(sid, { level: "concern", type: safety.type || "general", message: `[듣고 싶은 말] ${text}`, detected_by: safety.by || "affirm" }) : null,
    ]);
    res.json({ crisis: false, lines, changed: !safe });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "말을 준비하지 못했어요. 잠시 뒤 다시 해 줘." });
  }
}
