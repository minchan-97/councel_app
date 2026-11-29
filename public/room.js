// 따뜻한 방: 캐릭터가 안락의자에 앉아 이야기하는 무대 (2026-11-29)
// 세 겹이 같은 좌표(viewBox 0 0 400 240)를 써서 정확히 겹친다.
//   back  : 벽·창문(빗소리면 비가 내림)·벽난로(난로 소리면 불이 탐)·스탠드·책장·의자 등받이
//   seat  : 캐릭터 (character.js 그림을 의자 위에 앉힌다)
//   front : 팔걸이·담요·옆 탁자 — 캐릭터가 의자 '안에' 앉은 것처럼 보이게
// 모두 직접 그린 도형이라 외부 이미지·저작권 그림이 없다.
(function () {
  const VB = 'viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"';
  const open = (cls) => `<svg xmlns="http://www.w3.org/2000/svg" ${VB} class="${cls}" aria-hidden="true">`;

  function windowPart(rain) {
    const drops = rain
      ? Array.from({ length: 18 }, (_, i) => {
          const x = 30 + ((i * 37) % 78), d = (i * 0.23) % 1.4, len = 8 + (i % 3) * 3;
          return `<line class="rd" x1="${x}" y1="0" x2="${x - 2}" y2="${len}" style="animation-delay:-${d.toFixed(2)}s"/>`;
        }).join("")
      : "";
    return `
      <g>
        <rect x="22" y="26" width="96" height="92" rx="6" fill="#6B4A36"/>
        <rect x="28" y="32" width="84" height="80" rx="3" fill="${rain ? "#2F3F5C" : "#34405E"}"/>
        <clipPath id="glass"><rect x="28" y="32" width="84" height="80" rx="3"/></clipPath>
        <g clip-path="url(#glass)">
          ${rain ? "" : '<circle cx="92" cy="50" r="9" fill="#FFF3C4" opacity=".85"/><circle cx="96" cy="47" r="8" fill="#34405E"/>'}
          ${rain ? "" : '<circle cx="45" cy="48" r="1.3" fill="#fff"/><circle cx="62" cy="70" r="1" fill="#fff"/><circle cx="78" cy="42" r="1.1" fill="#fff"/>'}
          <g class="rain" transform="translate(0 32)">${drops}</g>
        </g>
        <path d="M70 32 v80 M28 72 h84" stroke="#6B4A36" stroke-width="3"/>
        <path d="M14 22 q14 40 4 104 l22 0 q-6 -60 6 -104z" fill="#F3E6D3" opacity=".95"/>
        <path d="M126 22 q-14 40 -4 104 l-22 0 q6 -60 -6 -104z" fill="#F3E6D3" opacity=".95"/>
        <rect x="10" y="18" width="120" height="6" rx="3" fill="#8A6247"/>
      </g>`;
  }

  function fireplace(lit) {
    const flames = lit
      ? `<g class="flame">
           <path d="M345 204 q-16 -14 -6 -32 q4 10 10 8 q-4 -16 8 -26 q2 14 12 18 q8 -8 6 -16 q14 16 2 48z" fill="#F08A3C"/>
           <path class="f2" d="M350 204 q-8 -10 -2 -22 q4 6 8 4 q0 -10 8 -16 q2 10 6 14 q8 6 -2 20z" fill="#FFC857"/>
           <path d="M356 204 q-4 -6 0 -12 q3 4 6 2 q2 6 -2 10z" fill="#FFF1B8"/>
         </g>
         <ellipse cx="355" cy="212" rx="70" ry="10" fill="#FFB65C" opacity=".22"/>`
      : `<path d="M336 202 l40 0" stroke="#5A3A2A" stroke-width="5" stroke-linecap="round"/><circle cx="350" cy="198" r="2" fill="#B5643A" opacity=".6"/>`;
    return `
      <g>
        ${lit ? '<circle class="fglow" cx="355" cy="178" r="70" fill="#FFB65C" opacity=".18"/>' : ""}
        <rect x="300" y="112" width="110" height="102" rx="4" fill="#D9C2A8"/>
        <rect x="294" y="106" width="122" height="10" rx="3" fill="#B8957A"/>
        <path d="M322 214 v-62 q33 -26 66 0 v62z" fill="#2B1E18"/>
        ${flames}
        <rect x="322" y="204" width="66" height="10" fill="#3A2A22"/>
        <g transform="translate(318 92)"><rect width="10" height="14" rx="2" fill="#FFFFFF"/><rect x="3" y="-5" width="4" height="6" fill="#FFE7A3"/></g>
        <g transform="translate(370 84)"><rect width="22" height="22" rx="2" fill="#7A5A44"/><rect x="3" y="3" width="16" height="16" fill="#E9D3B8"/></g>
      </g>`;
  }

  function back(amb) {
    return open("room-back") + `
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3DCC4"/><stop offset="1" stop-color="#E8C9AA"/></linearGradient>
        <radialGradient id="lampglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE3A8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE3A8" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="400" height="240" fill="url(#wall)"/>
      <rect y="206" width="400" height="34" fill="#B98A5E"/>
      <path d="M0 214 h400 M0 226 h400" stroke="#A97B51" stroke-width="1"/>
      ${windowPart(amb === "rain")}
      ${fireplace(amb === "fire")}
      <circle cx="146" cy="78" r="60" fill="url(#lampglow)"/>
      <path d="M146 96 v110" stroke="#5B4636" stroke-width="3"/>
      <ellipse cx="146" cy="208" rx="14" ry="4" fill="#5B4636"/>
      <path d="M126 96 l8 -30 h24 l8 30z" fill="#FFF6E6" stroke="#EAD8BC" stroke-width="1.5"/>
      <path d="M134 70 l-4 24 M142 67 l-2 28 M150 67 l2 28 M158 70 l4 24" stroke="#EAD8BC" stroke-width="1"/>
      <g transform="translate(256 150)">
        <path d="M6 56 h22 l-3 -20 h-16z" fill="#C97B4A"/>
        <path d="M17 36 q-14 -18 -6 -34 M17 36 q2 -24 14 -32 M17 36 q-2 -14 -18 -16 M17 36 q8 -10 22 -8" stroke="#5E8A5A" stroke-width="5" fill="none" stroke-linecap="round"/>
      </g>
      <ellipse cx="200" cy="224" rx="118" ry="13" fill="#F4E9DA"/>
      <ellipse cx="200" cy="224" rx="100" ry="9" fill="none" stroke="#E6D6C0" stroke-width="2"/>
      <path d="M118 202 q-4 -84 82 -88 q86 4 82 88z" fill="#C0643A"/>
      <path d="M134 198 q-2 -68 66 -72 q68 4 66 72z" fill="#CF7448"/>
      <path d="M134 150 q66 -16 132 0" stroke="#B5582F" stroke-width="2" fill="none" opacity=".5"/>
      <rect x="132" y="186" width="136" height="20" rx="8" fill="#B5582F"/>
    </svg>`;
  }

  // 머리만 있는 캐릭터(토끼·고양이·곰): 머리를 조금 작게 올리고, 같은 색 몸통 위에 담요를 둘러 앉힌다.
  // 담요가 목과 몸이 만나는 곳을 덮어서 이음매가 보이지 않고, 앞발이 담요 끝을 꼭 쥐고 있다.
  // 구름·유령·젤리·병아리는 몸 전체가 한 덩어리라 그대로 앉힌다.
  const HEAD_ONLY = { bunny: 1, cat: 1, bear: 1 };
  function behind(p, body) {                      // 머리 뒤: 꼬리·몸통
    const tail = body === "cat"
      ? `<path d="M240 198 q34 -4 30 -34 q-2 -10 -8 -6" fill="none" stroke="${p.stroke}" stroke-width="9" stroke-linecap="round"/>
         <path d="M240 198 q34 -4 30 -34 q-2 -10 -8 -6" fill="none" stroke="${p.fill}" stroke-width="5" stroke-linecap="round"/>`
      : body === "bunny" ? `<circle cx="248" cy="192" r="10" fill="${p.fill}" stroke="${p.stroke}" stroke-width="2.5"/>` : "";
    return `${tail}<ellipse cx="200" cy="178" rx="44" ry="34" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>`;
  }
  function wrap(p) {                              // 머리 앞: 어깨에 두른 니트 담요 + 담요를 쥔 앞발
    const knit = Array.from({ length: 6 }, (_, i) => {
      const y = 160 + i * 7;
      return `<path d="M${152 + i} ${y} q6 4 12 0 q6 4 12 0 q6 4 12 0 q6 4 12 0 q6 4 12 0 q6 4 12 0 q6 4 12 0 q6 4 12 0" stroke="#E6D2B5" stroke-width="1.6" fill="none"/>`;
    }).join("");
    return `
      <path d="M146 204 C140 176 146 152 166 144 C178 140 188 146 200 146 C212 146 222 140 234 144 C254 152 260 176 254 204 Z"
            fill="#F4E7D3" stroke="#E2CDB0" stroke-width="2.5" stroke-linejoin="round"/>
      <clipPath id="knitclip"><path d="M146 204 C140 176 146 152 166 144 C178 140 188 146 200 146 C212 146 222 140 234 144 C254 152 260 176 254 204 Z"/></clipPath>
      <g clip-path="url(#knitclip)">${knit}</g>
      <path d="M166 146 C176 152 188 154 200 154 C212 154 224 152 234 146" stroke="#E2CDB0" stroke-width="2" fill="none"/>
      <path d="M200 154 C196 170 192 186 190 204" stroke="#E2CDB0" stroke-width="2" fill="none"/>
      <ellipse cx="186" cy="166" rx="9" ry="8" fill="${p.fill}" stroke="${p.stroke}" stroke-width="2.5"/>
      <ellipse cx="212" cy="168" rx="9" ry="8" fill="${p.fill}" stroke="${p.stroke}" stroke-width="2.5"/>
      <path d="M182 164 v4 M186 163 v5 M190 164 v4 M208 166 v4 M212 165 v5 M216 166 v4" stroke="${p.stroke}" stroke-width="1.4" stroke-linecap="round"/>`;
  }

  // 캐릭터(220×200)를 의자 위에: 폭 150, 엉덩이가 방석(y≈196)에 닿게
  function seat(characterSvg, look) {
    const body = look && look.body;
    if (HEAD_ONLY[body] && window.Character && Character.palette) {
      const head = String(characterSvg).replace("<svg ", '<svg x="138" y="40" width="124" height="113" ');
      const p = Character.palette(look);
      return open("room-seat") + `<g class="sitter">${behind(p, body)}${head}${wrap(p)}</g></svg>`;
    }
    const inner = String(characterSvg).replace("<svg ", '<svg x="125" y="66" width="150" height="136" ');
    return open("room-seat") + `<g class="sitter">${inner}</g></svg>`;
  }

  function front() {
    return open("room-front") + `
      <path d="M108 206 q-8 -34 6 -52 q14 -6 22 4 q8 22 4 48z" fill="#B5582F"/>
      <path d="M292 206 q8 -34 -6 -52 q-14 -6 -22 4 q-8 22 -4 48z" fill="#B5582F"/>
      <path d="M140 196 q60 -8 120 0 l4 14 q-64 6 -128 0z" fill="#F2E4D0"/>
      <path d="M148 200 q8 4 14 0 q8 4 14 0 q8 4 14 0 q8 4 14 0 q8 4 14 0 q8 4 14 0 q8 4 14 0" stroke="#E2CDB0" stroke-width="2" fill="none"/>
      <g transform="translate(60 176)">
        <rect x="0" y="12" width="40" height="30" rx="3" fill="#6E4C36"/>
        <rect x="-4" y="6" width="48" height="8" rx="3" fill="#7E5A42"/>
        <path d="M14 6 v-8 h12 v8z" fill="#FFFFFF"/><path d="M26 -1 q6 0 6 4 q0 4 -6 4" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path class="steam" d="M18 -6 q-4 -6 0 -12 q4 -6 0 -12" stroke="#FFFFFF" stroke-width="1.6" fill="none" opacity=".7"/>
      </g>
    </svg>`;
  }

  window.Room = { back, seat, front };
})();
