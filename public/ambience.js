// 배경 소리: 타닥타닥 난로 / 조용한 빗소리 (2026-11-29)
// 녹음 파일 없이 폰 안에서 소리를 만든다 (Web Audio) — 내려받을 것도, 저작권도 없다.
// 폰은 사용자가 화면을 누르기 전에는 소리를 못 내게 하므로, 첫 터치 때 시작한다.
(function () {
  let ctx = null, master = null, nodes = [], timer = null, kind = "off";
  const VOL = { fire: 0.55, rain: 0.45 };

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  // 잡음 버퍼: brown(낮고 둥근 소리) / white(쏴아 소리)
  function noiseBuffer(type, seconds = 4) {
    const n = ctx.sampleRate * seconds, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (type === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }
  function loop(buf, filters, gain) {
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    let at = src;
    for (const f of filters) { at.connect(f); at = f; }
    const g = ctx.createGain(); g.gain.value = gain; at.connect(g); g.connect(master);
    src.start(); nodes.push(src, g, ...filters);
    return g;
  }
  function filter(type, freq, q = 0.7) {
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f;
  }
  // 아주 짧은 '탁' 소리 하나 (난로 장작·빗방울)
  function tick(buf, freq, gain, dur) {
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = filter("bandpass", freq, 1.2), g = ctx.createGain(), t = ctx.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 3, dur + 0.02);
  }

  function startFire() {
    const brown = noiseBuffer("brown"), white = noiseBuffer("white", 3);
    loop(brown, [filter("lowpass", 420)], 0.55);                     // 불이 타는 낮은 소리
    loop(white, [filter("bandpass", 900, 0.5)], 0.03);                // 아주 옅은 쉬익
    const crackle = () => {
      const pop = Math.random() < 0.12;                              // 가끔 큰 '탁!'
      tick(white, 1800 + Math.random() * 2600, pop ? 0.5 : 0.12 + Math.random() * 0.18, pop ? 0.06 : 0.012 + Math.random() * 0.02);
      if (Math.random() < 0.35) setTimeout(() => kind === "fire" && tick(white, 2500 + Math.random() * 2000, 0.1, 0.01), 20 + Math.random() * 40);
      timer = setTimeout(crackle, 60 + Math.random() * (Math.random() < 0.2 ? 700 : 260));
    };
    crackle();
  }
  function startRain() {
    const white = noiseBuffer("white"), brown = noiseBuffer("brown");
    loop(white, [filter("highpass", 400), filter("lowpass", 2600)], 0.16);   // 쏴아
    loop(brown, [filter("lowpass", 300)], 0.18);                             // 멀리서 울리는 빗소리
    const drop = () => {
      tick(white, 3000 + Math.random() * 3000, 0.04 + Math.random() * 0.06, 0.008 + Math.random() * 0.01);
      timer = setTimeout(drop, 25 + Math.random() * 110);
    };
    drop();
  }

  function stopAll() {
    clearTimeout(timer); timer = null;
    nodes.forEach((n) => { try { n.stop && n.stop(); } catch {} try { n.disconnect(); } catch {} });
    nodes = [];
  }

  function set(next) {
    kind = next === "fire" || next === "rain" ? next : "off";
    if (!audio()) return false;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0, t + 0.6);                 // 부드럽게 줄이고
    setTimeout(() => {
      stopAll();
      if (kind === "off") return;
      kind === "fire" ? startFire() : startRain();
      const t2 = ctx.currentTime;
      master.gain.setValueAtTime(0, t2);
      master.gain.linearRampToValueAtTime(VOL[kind] * level, t2 + 1.5); // 부드럽게 키운다
    }, 650);
    return true;
  }

  let level = 1;
  // 캐릭터가 말할 때는 배경 소리를 살짝 낮춘다
  function duck(on) {
    if (!ctx || kind === "off") return;
    level = on ? 0.4 : 1;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(VOL[kind] * level, t + 0.4);
  }

  window.Ambience = { set, duck, get kind() { return kind; }, supported: !!(window.AudioContext || window.webkitAudioContext) };
})();
