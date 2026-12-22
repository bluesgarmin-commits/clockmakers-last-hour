// Hand-painted SVG artwork for the clockmaker's workshop.
// Layered gradients, wood grain, lamplight and moonlight shafts, soft
// shadows and a film of grain make the room read as one illustrated
// point-and-click adventure frame rather than flat web shapes.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// One stopped wall clock; hands always read 7:19, the keypad clue.
// Bevelled rim, aged face, glass glare and a cast shadow.
export function clockFace(cx, cy, r, rim) {
  const hourA = ((7 + 19 / 60) / 12) * 360 - 90;
  const minA = (19 / 60) * 360 - 90;
  const hand = (a, len, w, col) => {
    const rad = (a * Math.PI) / 180;
    return `<line x1="${cx}" y1="${cy}" x2="${(cx + len * Math.cos(rad)).toFixed(1)}" y2="${(cy + len * Math.sin(rad)).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = r * 0.84, r2 = r * (i % 3 === 0 ? 0.7 : 0.77);
    ticks += `<line x1="${(cx + r1 * Math.sin(a)).toFixed(1)}" y1="${(cy - r1 * Math.cos(a)).toFixed(1)}" x2="${(cx + r2 * Math.sin(a)).toFixed(1)}" y2="${(cy - r2 * Math.cos(a)).toFixed(1)}" stroke="#5a4632" stroke-width="${i % 3 === 0 ? 3 : 1.6}"/>`;
  }
  const num = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${r * 0.32}" fill="#4c3a26" font-family="Georgia,serif" font-weight="bold">${s}</text>`;
  return `<g>
    <ellipse cx="${cx + r * 0.08}" cy="${cy + r * 0.14}" rx="${r * 1.02}" ry="${r * 0.98}" fill="rgba(0,0,0,.42)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${rim}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rimShade)"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.9}" fill="#e9d9b4"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.9}" fill="url(#faceShade)"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.9}" fill="none" stroke="rgba(60,40,15,.55)" stroke-width="2"/>
    ${ticks}
    ${num(cx, cy - r * 0.44, '12')}${num(cx + r * 0.58, cy + r * 0.12, '3')}
    ${num(cx, cy + r * 0.72, '6')}${num(cx - r * 0.58, cy + r * 0.12, '9')}
    ${hand(hourA, r * 0.5, r * 0.095, '#33261a')}
    ${hand(minA, r * 0.73, r * 0.06, '#33261a')}
    <circle cx="${cx}" cy="${cy}" r="${r * 0.1}" fill="url(#brass)"/>
    <ellipse cx="${cx - r * 0.34}" cy="${cy - r * 0.44}" rx="${r * 0.42}" ry="${r * 0.2}"
      fill="rgba(255,250,230,.34)" transform="rotate(-32 ${cx - r * 0.34} ${cy - r * 0.44})"/>
  </g>`;
}

// A row of shaded book spines with gilt bands; three volumes carry the
// dial clue in roman numerals.
function bookRow(x, y, w, seed, clueAt) {
  const cols = ['#7a3b2e', '#2e5a6b', '#6b5a2e', '#4a2e5a', '#2e6b4a', '#8a5a2e', '#5a2e3b', '#33506b'];
  let out = '', bx = x, i = 0;
  while (bx < x + w - 14) {
    const bw = 13 + ((seed * 7 + i * 11) % 9);
    const bh = 52 + ((seed * 13 + i * 7) % 16);
    const col = cols[(seed + i * 3) % cols.length];
    const clue = clueAt && clueAt[i];
    const lean = (seed + i) % 9 === 4 ? ` transform="rotate(-4 ${bx} ${y})"` : '';
    out += `<g${lean}>
      <rect x="${bx}" y="${y - bh}" width="${bw}" height="${bh}" rx="2" fill="${clue ? '#93331f' : col}"/>
      <rect x="${bx}" y="${y - bh}" width="${bw}" height="${bh}" rx="2" fill="url(#spineShade)"/>
      <rect x="${bx + 1.6}" y="${y - bh + 3}" width="2" height="${bh - 6}" fill="rgba(255,240,200,.28)"/>
      <rect x="${bx + 2}" y="${y - bh + 7}" width="${bw - 4}" height="2.4" fill="#d9b96a" opacity=".85"/>
      <rect x="${bx + 2}" y="${y - bh + 12}" width="${bw - 4}" height="1.4" fill="#d9b96a" opacity=".5"/>
      <rect x="${bx + 2}" y="${y - 12}" width="${bw - 4}" height="2.4" fill="#d9b96a" opacity=".85"/>
      ${clue ? `<text x="${bx + bw / 2}" y="${y - bh / 2 + 4}" text-anchor="middle" font-size="10.5" fill="#ffe9a8" font-family="Georgia,serif" font-weight="bold" transform="rotate(-90 ${bx + bw / 2} ${y - bh / 2})">${clue}</text>` : ''}
    </g>`;
    bx += bw + 2.5; i++;
  }
  return out;
}

// Raised-and-fielded door panel with bevel light and shadow.
function doorPanel(x, y, w, h) {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="rgba(0,0,0,.34)"/>
    <rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="4" fill="url(#panelWood)"/>
    <rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="4" fill="none" stroke="rgba(255,220,160,.34)" stroke-width="2.2"/>
    <rect x="${x + 13}" y="${y + 13}" width="${w - 26}" height="${h - 26}" rx="3" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="3"/>
  </g>`;
}

// The locked door with its three distinct locks, status lamps and chain.
function doorWithThreeLocks(st) {
  const lamp = (x, y, open) => `
    <circle cx="${x}" cy="${y}" r="15" fill="${open ? 'rgba(87,227,137,.3)' : 'rgba(255,90,78,.26)'}"/>
    <circle cx="${x}" cy="${y}" r="9" fill="#1d1206" stroke="#8a6a2f" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="6" fill="${open ? '#57e389' : '#ff5a4e'}"/>
    <circle cx="${x - 2}" cy="${y - 2}" r="2" fill="rgba(255,255,255,.75)"/>`;
  // Individual chain links strung diagonally across the door.
  const chainRun = (x1, y1, x2, y2) => {
    let s = '';
    const n = 17;
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n, y = y1 + ((y2 - y1) * i) / n;
      const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      s += `<ellipse cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" rx="10" ry="5.2" fill="none"
        stroke="rgba(0,0,0,.5)" stroke-width="3.6" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>
        <ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="10" ry="5.2" fill="none"
        stroke="#332b20" stroke-width="4.4" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>
        <ellipse cx="${x.toFixed(1)}" cy="${(y - 1.2).toFixed(1)}" rx="10" ry="5.2" fill="none"
        stroke="rgba(220,205,175,.35)" stroke-width="1.1" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    return s;
  };
  const chain = st.doorOpen ? '' :
    `<g opacity=".92">${chainRun(1006, 198, 1240, 244)}${chainRun(1240, 198, 1006, 244)}</g>`;
  if (st.doorOpen) {
    return `<g>
      <rect x="986" y="44" width="274" height="482" rx="8" fill="#171008"/>
      <rect x="996" y="54" width="254" height="462" rx="6" fill="url(#doorLight)"/>
      <circle cx="1172" cy="124" r="34" fill="rgba(255,248,220,.65)"/>
      <circle cx="1172" cy="124" r="24" fill="#fff8dc"/>
      <path d="M996 516 L996 416 L1072 366 L1142 416 L1250 350 L1250 516 Z" fill="#8a5f34" opacity=".5"/>
      <path d="M1036 516 L1186 516 L1152 466 L1072 466 Z" fill="#6e4a24" opacity=".75"/>
      <polygon points="996,516 1250,516 1250,600 996,600" fill="rgba(255,220,150,.16)"/>
      <g transform="translate(996 54) skewY(3)">
        <rect x="0" y="0" width="60" height="462" fill="url(#doorWood)"/>
        ${doorPanel(7, 26, 46, 156)}${doorPanel(7, 232, 46, 156)}
        <rect x="52" y="0" width="8" height="462" fill="#f2cd7e"/></g>
    </g>`;
  }
  return `<g>
    <rect x="986" y="44" width="274" height="482" rx="8" fill="#171008"/>
    <rect x="996" y="54" width="254" height="462" rx="6" fill="url(#doorWood)"/>
    <rect x="996" y="54" width="254" height="462" rx="6" fill="url(#grain)"/>
    ${[1046, 1098, 1150, 1202].map((x) => `<line x1="${x}" y1="58" x2="${x}" y2="512" stroke="rgba(0,0,0,.3)" stroke-width="3"/>
      <line x1="${x + 2}" y1="58" x2="${x + 2}" y2="512" stroke="rgba(255,220,160,.12)" stroke-width="1.4"/>`).join('')}
    ${doorPanel(1018, 80, 92, 140)}${doorPanel(1136, 80, 92, 140)}
    <rect x="996" y="510" width="254" height="6" fill="rgba(255,220,150,.4)"/>
    <polygon points="1006,516 1240,516 1272,566 974,566" fill="rgba(255,220,150,.1)"/>
    ${doorPanel(1018, 462, 210, 42)}
    ${[110, 300, 470].map((y) => `<g><rect x="992" y="${y}" width="26" height="34" rx="3" fill="#2c2620" stroke="#574c40" stroke-width="2"/>
      <circle cx="1005" cy="${y + 17}" r="5" fill="#8a7a5e"/></g>`).join('')}
    ${chain}
    <!-- lock 1: keypad on a riveted steel plate -->
    <g data-act="keypad" class="hot">
      <rect x="1026" y="250" width="80" height="108" rx="8" fill="url(#steel)" stroke="#c9a44e" stroke-width="3"/>
      ${[[1034, 258], [1098, 258], [1034, 350], [1098, 350]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#9aa4ae"/>`).join('')}
      <rect x="1037" y="261" width="58" height="21" rx="3" fill="${st.locks.keypad ? '#14402a' : '#4d130d'}" stroke="rgba(0,0,0,.6)" stroke-width="1.6"/>
      <text x="1066" y="276" text-anchor="middle" font-size="13" fill="${st.locks.keypad ? '#8dff9a' : '#ffb3a8'}" font-family="monospace" font-weight="bold">${st.locks.keypad ? 'OPEN' : '• • • •'}</text>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<circle cx="${1047 + (n % 3) * 19}" cy="${298 + Math.floor(n / 3) * 19}" r="7.4" fill="url(#keyBtn)" stroke="#141c26" stroke-width="1.2"/><text x="${1047 + (n % 3) * 19}" y="${302 + Math.floor(n / 3) * 19}" text-anchor="middle" font-size="9" fill="#e6f2ff" font-family="monospace">${n + 1}</text>`).join('')}
    </g>
    ${lamp(1066, 238, st.locks.keypad)}
    <!-- lock 2: knurled brass dial -->
    <g data-act="dial" class="hot">
      <circle cx="1156" cy="304" r="49" fill="url(#brass)" stroke="#5c4416" stroke-width="3"/>
      ${Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        return `<line x1="${(1156 + 44 * Math.sin(a)).toFixed(1)}" y1="${(304 - 44 * Math.cos(a)).toFixed(1)}" x2="${(1156 + 49 * Math.sin(a)).toFixed(1)}" y2="${(304 - 49 * Math.cos(a)).toFixed(1)}" stroke="#5c4416" stroke-width="2"/>`;
      }).join('')}
      <circle cx="1156" cy="304" r="38" fill="url(#dialFace)"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return `<line x1="${(1156 + 30 * Math.sin(a)).toFixed(1)}" y1="${(304 - 30 * Math.cos(a)).toFixed(1)}" x2="${(1156 + 35 * Math.sin(a)).toFixed(1)}" y2="${(304 - 35 * Math.cos(a)).toFixed(1)}" stroke="#ffe9a8" stroke-width="2.4"/>`;
      }).join('')}
      <line x1="1156" y1="304" x2="1156" y2="271" stroke="#ffcf5e" stroke-width="4.4" stroke-linecap="round"/>
      <circle cx="1156" cy="304" r="9.5" fill="url(#brass)" stroke="#5c4416" stroke-width="2"/>
      <ellipse cx="1140" cy="282" rx="18" ry="9" fill="rgba(255,250,230,.22)" transform="rotate(-32 1140 282)"/>
    </g>
    ${lamp(1156, 238, st.locks.dial)}
    ${lamp(1124, 374, st.locks.key)}
    <!-- lock 3: ornate brass keyhole escutcheon -->
    <g data-act="keyhole" class="hot">
      <path d="M1124 386 q22 10 20 34 q-2 30 -20 38 q-18 -8 -20 -38 q-2 -24 20 -34 Z"
        fill="url(#brass)" stroke="#5c4416" stroke-width="3"/>
      <path d="M1124 394 q15 7 14 26 q-1 22 -14 29 q-13 -7 -14 -29 q-1 -19 14 -26 Z"
        fill="none" stroke="rgba(92,68,22,.7)" stroke-width="2"/>
      <circle cx="1124" cy="420" r="8" fill="#140c04"/>
      <path d="M1117.5 424 L1130.5 424 L1135 444 L1113 444 Z" fill="#140c04"/>
      ${st.locks.key ? '<circle cx="1124" cy="423" r="40" fill="none" stroke="#57e389" stroke-width="3" opacity=".8"/>' : ''}
    </g>
  </g>`;
}

// Inventory items, drawn with the same shading as the room props.
export function itemIcon(id) {
  const key = (hi, lo) => `<svg viewBox="0 0 48 48">
    <defs><linearGradient id="k${lo}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient></defs>
    <g fill="none" stroke="url(#k${lo})" stroke-width="4.4" stroke-linecap="round">
      <circle cx="15" cy="15" r="8.5"/><circle cx="15" cy="15" r="4" stroke-width="2.4"/>
      <line x1="21" y1="21" x2="39" y2="39"/>
      <line x1="31" y1="31" x2="39" y2="26.5"/><line x1="36.5" y1="36.5" x2="43" y2="32"/></g></svg>`;
  if (id === 'smallKey') return key('#eef1f6', '#7d8590');
  if (id === 'brassKey') return key('#f6dc9a', '#96702a');
  if (id === 'screwdriver') return `<svg viewBox="0 0 48 48">
    <g stroke-linecap="round">
      <rect x="5" y="5" width="16" height="16" rx="6" transform="rotate(45 13 13)" fill="#8a2f22"/>
      <rect x="8" y="8" width="7" height="7" rx="3" transform="rotate(45 11 11)" fill="#c0553f"/>
      <line x1="20" y1="20" x2="36" y2="36" stroke="#c8ccd4" stroke-width="5"/>
      <line x1="36" y1="36" x2="43" y2="43" stroke="#8a9099" stroke-width="7"/></g></svg>`;
  return `<svg viewBox="0 0 48 48">
    <path d="M12 5 h18 l8 8 v30 h-26 Z" fill="#f0dfb2" stroke="#a8874e" stroke-width="2.4"/>
    <path d="M30 5 v8 h8" fill="#dbc28c"/>
    <g stroke="#8a6a2f" stroke-width="2.4" stroke-linecap="round">
      <line x1="17" y1="20" x2="33" y2="20"/><line x1="17" y1="27" x2="33" y2="27"/>
      <line x1="17" y1="34" x2="27" y2="34"/></g></svg>`;
}

// The whole workshop in one frame. st carries puzzle progress so the
// drawing itself shows what has been opened, lifted and unlocked.
export function roomSVG(st, label) {
  const sug = (act) => (st.suggest === act ? ' suggest' : '');
  const hot = (act, shape, text, tx, ty) =>
    `<g data-act="${act}" class="hot${sug(act)}">${shape}<text class="hotlabel" x="${tx}" y="${ty}" text-anchor="middle">${esc(text)}</text></g>`;
  // Wainscot panels along the lower wall, between the furniture.
  const wainscot = [16, 120, 700, 812].map((x) => `<g>
      <rect x="${x}" y="398" width="88" height="34" fill="rgba(0,0,0,.3)"/>
      <rect x="${x + 4}" y="402" width="80" height="26" fill="#1d3833"/>
      <rect x="${x + 4}" y="402" width="80" height="26" fill="none" stroke="rgba(217,185,106,.22)" stroke-width="1.6"/>
    </g>`).join('');
  // Perspective floorboards: alternating tones, seams converging, knots.
  let boards = '';
  for (let i = 0; i < 9; i++) {
    const x0 = -260 + i * 190;
    boards += `<polygon points="${x0 + 300},438 ${x0 + 490},438 ${x0 + 190},600 ${x0},600"
      fill="${i % 2 ? 'rgba(255,220,170,.05)' : 'rgba(0,0,0,.07)'}"/>
      <line x1="${x0 + 300}" y1="438" x2="${x0}" y2="600" stroke="rgba(0,0,0,.34)" stroke-width="2.6"/>`;
  }
  return `<svg id="room" viewBox="0 0 1280 600" preserveAspectRatio="xMidYMid meet" role="img">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#33524d"/><stop offset=".55" stop-color="#274441"/>
      <stop offset="1" stop-color="#1a2f2c"/>
    </linearGradient>
    <radialGradient id="wallWarm" cx=".47" cy=".52" r=".62">
      <stop offset="0" stop-color="rgba(255,190,100,.17)"/>
      <stop offset=".6" stop-color="rgba(255,190,100,.05)"/>
      <stop offset="1" stop-color="rgba(0,0,0,.3)"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#66452a"/><stop offset=".35" stop-color="#4d3319"/>
      <stop offset="1" stop-color="#2a1a0c"/>
    </linearGradient>
    <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5f3c1f"/><stop offset=".28" stop-color="#7d522c"/>
      <stop offset=".55" stop-color="#6b4426"/><stop offset=".8" stop-color="#7a4e28"/>
      <stop offset="1" stop-color="#4a2c15"/>
    </linearGradient>
    <linearGradient id="panelWood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7d522c"/><stop offset="1" stop-color="#54341b"/>
    </linearGradient>
    <linearGradient id="deskWood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#96683a"/><stop offset=".5" stop-color="#7d522c"/>
      <stop offset="1" stop-color="#54341b"/>
    </linearGradient>
    <linearGradient id="shelfWood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3a2612"/><stop offset=".5" stop-color="#4d3319"/>
      <stop offset="1" stop-color="#2c1c0b"/>
    </linearGradient>
    <radialGradient id="brass" cx=".38" cy=".32" r=".9">
      <stop offset="0" stop-color="#f6dc9a"/><stop offset=".55" stop-color="#c99b3f"/>
      <stop offset="1" stop-color="#7d5c22"/>
    </radialGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#33465c"/><stop offset="1" stop-color="#1a2634"/>
    </linearGradient>
    <radialGradient id="keyBtn" cx=".38" cy=".3" r=".9">
      <stop offset="0" stop-color="#5a748e"/><stop offset="1" stop-color="#24344a"/>
    </radialGradient>
    <radialGradient id="dialFace" cx=".5" cy=".4" r=".85">
      <stop offset="0" stop-color="#4d5d78"/><stop offset="1" stop-color="#1e2839"/>
    </radialGradient>
    <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(255,205,110,.6)"/>
      <stop offset=".5" stop-color="rgba(255,175,70,.2)"/>
      <stop offset="1" stop-color="rgba(255,175,70,0)"/>
    </radialGradient>
    <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="rgba(255,215,140,.34)"/>
      <stop offset="1" stop-color="rgba(255,190,100,0)"/>
    </linearGradient>
    <linearGradient id="moonShaft" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="rgba(190,215,255,.3)"/>
      <stop offset="1" stop-color="rgba(190,215,255,0)"/>
    </linearGradient>
    <radialGradient id="faceShade" cx=".35" cy=".28" r=".95">
      <stop offset="0" stop-color="rgba(255,252,240,.4)"/>
      <stop offset=".65" stop-color="rgba(120,90,40,0)"/>
      <stop offset="1" stop-color="rgba(110,80,35,.34)"/>
    </radialGradient>
    <radialGradient id="rimShade" cx=".35" cy=".3" r=".95">
      <stop offset="0" stop-color="rgba(255,240,200,.3)"/>
      <stop offset=".7" stop-color="rgba(0,0,0,0)"/>
      <stop offset="1" stop-color="rgba(0,0,0,.42)"/>
    </radialGradient>
    <linearGradient id="spineShade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="rgba(0,0,0,.42)"/><stop offset=".3" stop-color="rgba(255,240,200,.13)"/>
      <stop offset=".62" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.48)"/>
    </linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d1936"/><stop offset=".7" stop-color="#22345e"/>
      <stop offset="1" stop-color="#2e4470"/>
    </linearGradient>
    <linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#4d1622"/><stop offset=".45" stop-color="#7d2c3e"/>
      <stop offset=".72" stop-color="#5c1e2c"/><stop offset="1" stop-color="#3d1119"/>
    </linearGradient>
    <linearGradient id="shadeGreen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#35a868"/><stop offset=".6" stop-color="#1f7a4d"/>
      <stop offset="1" stop-color="#145434"/>
    </linearGradient>
    <linearGradient id="doorLight" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#f7c95e"/>
    </linearGradient>
    <pattern id="paper" width="46" height="46" patternUnits="userSpaceOnUse">
      <path d="M23 4 L42 23 L23 42 L4 23 Z" fill="none" stroke="rgba(217,185,106,.11)" stroke-width="1.6"/>
      <circle cx="23" cy="23" r="2.4" fill="rgba(217,185,106,.13)"/>
    </pattern>
    <pattern id="grain" width="90" height="120" patternUnits="userSpaceOnUse">
      <path d="M12 0 q6 40 -2 80 q-5 26 2 40 M44 0 q-7 44 1 84 q5 22 -1 36 M76 0 q5 38 -3 76 q-4 28 3 44"
        fill="none" stroke="rgba(30,16,5,.22)" stroke-width="2"/>
      <path d="M28 0 q4 42 -3 82 M60 0 q-5 40 2 80" fill="none" stroke="rgba(255,220,160,.1)" stroke-width="1.6"/>
    </pattern>
    <radialGradient id="vignette" cx=".5" cy=".44" r=".8">
      <stop offset=".58" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.58)"/>
    </radialGradient>
    <filter id="filmGrain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .92  0 0 0 0 .75  0 0 0 .07 0"/></filter>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="7"/></filter>
  </defs>

  <rect x="0" y="0" width="1280" height="438" fill="url(#wall)"/>
  <rect x="0" y="0" width="1280" height="438" fill="url(#paper)"/>
  <rect x="0" y="0" width="1280" height="438" fill="url(#wallWarm)"/>
  <rect x="0" y="0" width="1280" height="16" fill="#14201e"/>
  <rect x="0" y="16" width="1280" height="4" fill="rgba(217,185,106,.35)"/>
  <!-- wainscoting with chair rail and skirting -->
  <rect x="0" y="388" width="1280" height="50" fill="#18302c"/>
  <rect x="0" y="384" width="1280" height="7" fill="#4d3319"/>
  <rect x="0" y="384" width="1280" height="2.4" fill="rgba(242,205,126,.5)"/>
  ${wainscot}
  <rect x="0" y="432" width="1280" height="7" fill="#100b05"/>
  <!-- floorboards in perspective, sheen under lamp and window -->
  <polygon points="0,438 1280,438 1280,600 0,600" fill="url(#floor)"/>
  ${boards}
  ${[452, 478, 510, 550].map((y) => `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="rgba(0,0,0,.3)" stroke-width="2.4"/>`).join('')}
  <polygon points="90,438 268,438 430,600 150,600" fill="url(#moonShaft)"/>
  <ellipse cx="560" cy="520" rx="300" ry="58" fill="rgba(255,190,100,.13)" filter="url(#soft)"/>
  <ellipse cx="1120" cy="540" rx="170" ry="40" fill="rgba(255,190,100,.07)" filter="url(#soft)"/>
  ${[470, 540, 610, 680].map((x) => `<polygon points="${x},470 ${x + 26},470 ${x - 30},580 ${x - 70},580" fill="rgba(255,205,130,.06)"/>`).join('')}
  ${[150, 220].map((x) => `<polygon points="${x},452 ${x + 20},452 ${x + 90},580 ${x + 40},580" fill="rgba(190,215,255,.07)"/>`).join('')}

  <!-- arched window: moon, rooftops, folded curtains, light shaft -->
  ${hot('window', `<g>
    <path d="M58 322 L58 126 Q58 44 158 44 Q258 44 258 126 L258 322 Z" fill="#241505"/>
    <path d="M68 316 L68 128 Q68 56 158 56 Q248 56 248 128 L248 316 Z" fill="url(#night)"/>
    <circle cx="206" cy="102" r="34" fill="rgba(247,236,200,.22)"/>
    <circle cx="206" cy="102" r="23" fill="#f7ecc8"/><circle cx="194" cy="93" r="19" fill="#16264a"/>
    ${[[94, 92], [130, 72], [110, 142], [224, 162], [88, 198], [170, 128], [140, 108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="#ffeec0"/>`).join('')}
    <path d="M68 316 L68 264 L120 228 L170 264 L208 240 L248 270 L248 316 Z" fill="#0b1428"/>
    ${[[98, 284], [140, 290], [198, 286], [226, 298]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="12" fill="#ffcf5e" opacity=".92"/>`).join('')}
    <path d="M84 120 L150 316 M120 80 L196 316" stroke="rgba(210,230,255,.13)" stroke-width="13"/>
    <line x1="158" y1="58" x2="158" y2="316" stroke="#2c1c0b" stroke-width="8"/>
    <line x1="68" y1="196" x2="248" y2="196" stroke="#2c1c0b" stroke-width="8"/>
    <path d="M58 322 L58 126 Q58 44 158 44 Q258 44 258 126 L258 322" fill="none" stroke="#4d3319" stroke-width="7"/>
    <path d="M50 322 Q36 176 64 60 L98 60 Q78 192 90 322 Z" fill="url(#curtain)"/>
    <path d="M266 322 Q280 176 252 60 L218 60 Q238 192 226 322 Z" fill="url(#curtain)"/>
    <path d="M66 90 Q58 200 70 310 M84 84 Q74 200 84 312 M250 90 Q258 200 246 310 M232 84 Q242 200 232 312"
      stroke="rgba(0,0,0,.34)" stroke-width="4" fill="none"/>
    <rect x="42" y="314" width="232" height="15" rx="4" fill="#3a2612"/>
    <rect x="42" y="314" width="232" height="4" fill="rgba(242,205,126,.35)"/>
  </g>`, label.window, 158, 350)}

  <!-- fern in a terracotta pot, shaded fronds -->
  ${hot('plant', `<g>
    <ellipse cx="110" cy="582" rx="46" ry="9" fill="rgba(0,0,0,.45)"/>
    <path d="M92 520 L128 520 L120 578 L100 578 Z" fill="#7d4026"/>
    <path d="M92 520 L110 520 L106 578 L100 578 Z" fill="rgba(255,220,180,.18)"/>
    <rect x="86" y="508" width="48" height="16" rx="5" fill="#96603a"/>
    <rect x="86" y="508" width="48" height="5" fill="rgba(255,230,190,.35)"/>
    ${[-58, -42, -24, -8, 8, 24, 42, 58].map((d) => `
      <path d="M110 512 Q${110 + d} 446 ${110 + d * 1.85} ${420 + Math.abs(d) / 4}"
        stroke="#1f5c38" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M110 512 Q${110 + d} 446 ${110 + d * 1.85} ${420 + Math.abs(d) / 4}"
        stroke="#2e8a52" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('')}
    ${[-76, -54, -30, 0, 30, 54, 76].map((d) => `
      <path d="M${110 + d} ${452 - Math.abs(d) / 4} q${d / 3} -18 ${d / 2} -30 q6 20 -${d / 4} 30 Z" fill="#2e8a52"/>
      <path d="M${110 + d} ${452 - Math.abs(d) / 4} q${d / 3} -18 ${d / 2} -30" stroke="#57b878" stroke-width="2" fill="none"/>`).join('')}
    <circle cx="146" cy="544" r="9" fill="url(#brass)"/>
    <path d="M146 544 q13 -9 18 2" stroke="#8a7a4e" stroke-width="4" fill="none"/>
  </g>`, label.plant, 110, 598)}

  <!-- bookshelf with cornice, shaded spines, clue volumes -->
  ${hot('books', `<g>
    <rect x="276" y="76" width="202" height="366" rx="5" fill="rgba(0,0,0,.45)"/>
    <rect x="282" y="82" width="190" height="358" rx="5" fill="url(#shelfWood)"/>
    <rect x="282" y="82" width="190" height="358" fill="url(#grain)"/>
    <rect x="276" y="74" width="202" height="16" rx="4" fill="#4d3319"/>
    <rect x="276" y="74" width="202" height="4" fill="rgba(242,205,126,.4)"/>
    <rect x="294" y="98" width="166" height="330" fill="#180d04"/>
    ${bookRow(300, 196, 152, 3, null)}
    <rect x="294" y="196" width="166" height="9" fill="#54381a"/>
    <rect x="294" y="196" width="166" height="2.6" fill="rgba(242,205,126,.35)"/>
    ${bookRow(300, 282, 152, 8, { 2: 'XII', 5: 'XXXIV', 8: 'LVI' })}
    <rect x="294" y="282" width="166" height="9" fill="#54381a"/>
    <rect x="294" y="282" width="166" height="2.6" fill="rgba(242,205,126,.35)"/>
    ${bookRow(300, 368, 152, 5, null)}
    <rect x="294" y="368" width="166" height="9" fill="#54381a"/>
    <rect x="294" y="368" width="166" height="2.6" fill="rgba(242,205,126,.35)"/>
    <circle cx="377" cy="406" r="17" fill="url(#brass)"/>
    <path d="M363 406 a14 14 0 0 1 28 0 M377 392 v28" stroke="#6e521f" stroke-width="2.4" fill="none"/>
    <rect x="294" y="98" width="166" height="330" fill="url(#wallWarm)" opacity=".5"/>
  </g>`, label.books, 377, 468)}

  <!-- the stopped clocks: clue in plain sight, brass plaque -->
  ${hot('clocks', `<g>
    ${clockFace(604, 158, 78, '#5f3c1f')}
    ${clockFace(504, 114, 41, '#274b5c')}
    ${clockFace(702, 110, 37, '#6b3327')}
    <rect x="536" y="250" width="136" height="32" rx="4" fill="url(#brass)" stroke="#5c4416" stroke-width="2"/>
    ${[[542, 256], [666, 256], [542, 276], [666, 276]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#5c4416"/>`).join('')}
    <text x="604" y="272" text-anchor="middle" font-size="16" fill="#33240d" font-family="Georgia,serif" font-weight="bold" letter-spacing="1">STOPPED 7:19</text>
  </g>`, label.clocks, 604, 308)}

  <!-- gilt-framed painting: night train, dial numbers in the corner -->
  ${hot('painting', `<g>
    <rect x="734" y="62" width="226" height="164" rx="5" fill="rgba(0,0,0,.45)"/>
    <rect x="738" y="66" width="218" height="158" rx="5" fill="url(#brass)"/>
    <rect x="746" y="74" width="202" height="142" fill="url(#night)"/>
    <circle cx="902" cy="102" r="24" fill="rgba(247,236,200,.25)"/>
    <circle cx="902" cy="102" r="16" fill="#f7ecc8"/>
    ${[[772, 92], [812, 84], [852, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#ffeec0"/>`).join('')}
    <path d="M746 198 L822 150 L888 198 L948 158 L948 216 L746 216 Z" fill="#14244a"/>
    <path d="M746 190 Q847 162 948 188" stroke="#0a1226" stroke-width="10" fill="none"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${768 + i * 32}" y1="${186 - Math.sin(i) * 4}" x2="${768 + i * 32}" y2="216" stroke="#0a1226" stroke-width="5"/>`).join('')}
    <g><rect x="772" y="150" width="124" height="31" rx="8" fill="#1a2432"/>
    <rect x="772" y="150" width="124" height="9" rx="4" fill="#2c3c50"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${782 + i * 23}" y="159" width="15" height="13" fill="#ffcf5e"/>`).join('')}
    <path d="M896 154 l21 8 -21 15 Z" fill="#1a2432"/>
    <circle cx="794" cy="187" r="7.5" fill="#0a1226"/><circle cx="870" cy="187" r="7.5" fill="#0a1226"/>
    <path d="M780 150 q-12 -22 3 -31 q19 2 11 20" fill="rgba(230,238,255,.85)"/>
    <path d="M766 142 q-9 -15 2 -23 q14 2 8 15" fill="rgba(230,238,255,.55)"/></g>
    <rect x="746" y="74" width="202" height="142" fill="url(#wallWarm)" opacity=".35"/>
    <text x="938" y="210" text-anchor="end" font-size="15" fill="#ffe9a8" font-family="Georgia,serif" font-style="italic">12 · 34 · 56</text>
    ${[[742, 70], [952, 70], [742, 220], [952, 220]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="url(#brass)" stroke="#5c4416" stroke-width="1.4"/>`).join('')}
  </g>`, label.painting, 847, 250)}

  <!-- wall vent, screwdriver opens it -->
  ${hot('vent', `<g>
    <rect x="790" y="290" width="116" height="90" rx="7" fill="rgba(0,0,0,.45)"/>
    <rect x="793" y="293" width="110" height="84" rx="7" fill="url(#steel)" stroke="#6b7684" stroke-width="3.4"/>
    ${st.ventOpen
      ? `<rect x="803" y="303" width="90" height="64" fill="#04060a"/>
         <circle cx="848" cy="335" r="17" fill="none" stroke="#c99b3f" stroke-width="4" opacity=".5"/>
         <g transform="translate(793 301) rotate(-13)"><rect x="0" y="0" width="34" height="82" rx="6" fill="url(#steel)"/>
         ${[0, 1, 2, 3].map((i) => `<line x1="6" y1="${14 + i * 17}" x2="28" y2="${14 + i * 17}" stroke="#0c1118" stroke-width="6"/>`).join('')}</g>`
      : [0, 1, 2, 3].map((i) => `<rect x="807" y="${309 + i * 16}" width="82" height="8" rx="4" fill="#0c1118"/>
          <rect x="807" y="${309 + i * 16}" width="82" height="2.4" rx="1.2" fill="rgba(200,215,235,.28)"/>`).join('') +
        [[805, 305], [891, 305], [805, 365], [891, 365]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#c8ccd4"/><line x1="${x - 4}" y1="${y}" x2="${x + 4}" y2="${y}" stroke="#57606c" stroke-width="2"/>`).join('')}
  </g>`, label.vent, 848, 402)}

  <!-- work desk: grain, edge light, long shadow -->
  <ellipse cx="614" cy="544" rx="248" ry="26" fill="rgba(0,0,0,.5)" filter="url(#soft)"/>
  <g>
    <rect x="426" y="396" width="376" height="27" rx="6" fill="url(#deskWood)"/>
    <rect x="426" y="396" width="376" height="27" rx="6" fill="url(#grain)"/>
    <rect x="426" y="396" width="376" height="5" rx="2.5" fill="rgba(255,230,180,.4)"/>
    <rect x="444" y="423" width="27" height="114" fill="#3a2612"/>
    <rect x="444" y="423" width="8" height="114" fill="rgba(255,220,170,.14)"/>
    <rect x="757" y="423" width="27" height="114" fill="#3a2612"/>
    <rect x="486" y="423" width="256" height="67" fill="#4a2f1c"/>
    <rect x="486" y="423" width="256" height="67" fill="url(#grain)"/>
  </g>
  ${hot('drawer', `<g>
    <rect x="500" y="433" width="228" height="49" rx="6" fill="${st.drawerOpen ? '#201306' : 'url(#panelWood)'}" stroke="#c9a44e" stroke-width="2.4"/>
    ${st.drawerOpen
      ? `<rect x="500" y="470" width="228" height="27" rx="5" fill="#7d522c"/>
         <rect x="500" y="470" width="228" height="7" fill="#a3713d"/>
         <rect x="584" y="480" width="60" height="8" rx="4" fill="url(#brass)"/>`
      : `<circle cx="614" cy="451" r="8.5" fill="url(#brass)" stroke="#5c4416" stroke-width="1.6"/>
         <circle cx="614" cy="449" r="3" fill="#140c04"/><path d="M611 451 h6 l2 8 h-10 Z" fill="#140c04"/>
         <rect x="512" y="441" width="204" height="33" rx="4" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="3"/>
         <rect x="584" y="465" width="60" height="8" rx="4" fill="url(#brass)"/>`}
  </g>`, label.drawer, 614, 518)}
  ${hot('desk', `<g>
    <rect x="538" y="374" width="88" height="29" rx="3" fill="#e9d9b4" transform="rotate(-4 582 388)"/>
    <rect x="546" y="370" width="80" height="27" rx="3" fill="#f3e5c3" transform="rotate(2 586 383)"/>
    <g stroke="#8a6a2f" stroke-width="2"><line x1="556" y1="380" x2="614" y2="378"/><line x1="556" y1="388" x2="602" y2="386"/></g>
    <g fill="none" stroke="#c99b3f" stroke-width="5">
      <circle cx="664" cy="384" r="15"/><circle cx="697" cy="391" r="10"/>
    </g>
    ${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<line x1="${(664 + 15 * Math.cos(a)).toFixed(1)}" y1="${(384 + 15 * Math.sin(a)).toFixed(1)}" x2="${(664 + 20.5 * Math.cos(a)).toFixed(1)}" y2="${(384 + 20.5 * Math.sin(a)).toFixed(1)}" stroke="#c99b3f" stroke-width="4.4"/>`; }).join('')}
    <circle cx="664" cy="384" r="4.4" fill="#8a6a2f"/>
    <circle cx="729" cy="382" r="16" fill="#f3e5c3" stroke="url(#brass)" stroke-width="5"/>
    <line x1="729" y1="382" x2="729" y2="371" stroke="#33261a" stroke-width="2.6"/>
    <line x1="729" y1="382" x2="737" y2="387" stroke="#33261a" stroke-width="2.6"/>
    <ellipse cx="724" cy="374" rx="8" ry="4" fill="rgba(255,250,230,.4)" transform="rotate(-30 724 374)"/>
  </g>`, label.desk, 640, 354)}
  <!-- banker's lamp: brass stem, green glass shade, cone of light -->
  ${hot('lamp', `<g>
    <polygon points="438,338 502,338 596,520 344,520" fill="url(#lampCone)"/>
    <circle cx="470" cy="336" r="168" fill="url(#lampGlow)" class="flame"/>
    <ellipse cx="486" cy="401" rx="36" ry="8" fill="#5c4416"/>
    <ellipse cx="486" cy="398" rx="30" ry="6" fill="url(#brass)"/>
    <rect x="481" y="356" width="10" height="42" fill="url(#brass)"/>
    <path d="M484 362 Q452 350 446 324" stroke="#a67c2c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M422 332 Q420 294 460 294 L494 294 Q518 294 518 322 Q518 340 498 340 L442 340 Q422 340 422 332 Z" fill="url(#shadeGreen)"/>
    <path d="M434 322 Q436 302 464 300 L488 300 Q506 300 510 316 Q470 308 434 322 Z" fill="rgba(190,255,215,.4)"/>
    <path d="M440 298 Q438 320 442 338 M470 294 L470 340 M500 298 Q502 320 498 338"
      stroke="rgba(10,60,35,.55)" stroke-width="3" fill="none"/>
    <path d="M422 332 Q470 344 518 332" stroke="#a67c2c" stroke-width="4" fill="none"/>
    <path d="M514 330 q3 22 -2 36" stroke="#c9a44e" stroke-width="2.4" fill="none" stroke-dasharray="3 3"/>
    <circle cx="512" cy="370" r="4.6" fill="url(#brass)"/>
    <ellipse cx="470" cy="341" rx="42" ry="8.5" fill="#ffd98a"/>
    <circle cx="470" cy="341" r="11" fill="#fff3c4"/>
  </g>`, label.lamp, 470, 280)}

  <!-- patterned rug: small key underneath -->
  ${hot('rug', `<g>
    <polygon points="330,600 452,498 852,498 986,600" fill="#5c1e2c"/>
    <polygon points="356,600 470,510 834,510 958,600" fill="none" stroke="#d9b96a" stroke-width="3.4" opacity=".7"/>
    <polygon points="452,600 532,532 772,532 856,600" fill="#6e2434"/>
    ${[560, 640, 720].map((x) => `<path d="M${x} 548 l22 17 l-22 17 l-22 -17 Z" fill="none" stroke="rgba(217,185,106,.55)" stroke-width="2.6"/>`).join('')}
    ${st.rugLifted
      ? `<path d="M452 498 L562 498 L452 562 Z" fill="#7d2c3e"/>
         <path d="M452 498 L562 498 L452 562 Z" fill="none" stroke="#d9b96a" stroke-width="3"/>
         <path d="M452 562 L562 498" stroke="rgba(0,0,0,.4)" stroke-width="5"/>`
      : `<path d="M452 498 q54 10 96 34" stroke="rgba(0,0,0,.35)" stroke-width="6" fill="none"/>
         <circle cx="522" cy="526" r="5" fill="#ffe9a8" class="glint"/>`}
  </g>`, label.rug, 652, 588)}
  <!-- sleeping workshop cat, striped and shaded -->
  <g pointer-events="none">
    <ellipse cx="254" cy="574" rx="62" ry="12" fill="rgba(0,0,0,.45)"/>
    <ellipse cx="252" cy="558" rx="56" ry="22" fill="#33333d"/>
    <ellipse cx="246" cy="550" rx="46" ry="16" fill="#41414d"/>
    ${[228, 252, 276].map((x) => `<path d="M${x} 538 q5 12 0 24" stroke="rgba(0,0,0,.35)" stroke-width="4" fill="none"/>`).join('')}
    <circle cx="208" cy="546" r="19" fill="#45454f"/>
    <path d="M196 532 l-4 -14 l14 7 Z M218 530 l4 -14 l10 12 Z" fill="#45454f"/>
    <path d="M198 528 l-2 -8 l8 4 Z M220 526 l2 -8 l6 7 Z" fill="#7d5a63"/>
    <path d="M198 546 q5 4 10 0 M213 546 q5 4 10 0" stroke="#14141a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M304 554 q34 4 30 -22" stroke="#33333d" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M322 544 q8 -2 10 -10" stroke="rgba(0,0,0,.4)" stroke-width="4" fill="none"/>
    <text x="234" y="516" font-size="19" fill="#d9c493" font-family="Georgia,serif" font-style="italic">z z</text>
  </g>
  <!-- pocket watches hanging by the clocks -->
  <g pointer-events="none">
    ${[[486, 198], [726, 198]].map(([x, y]) => `
      <path d="M${x} ${y - 46} q10 23 0 46" stroke="#c9a44e" stroke-width="2.6" fill="none" stroke-dasharray="4 3"/>
      <circle cx="${x}" cy="${y + 17}" r="17" fill="#f3e5c3" stroke="url(#brass)" stroke-width="5"/>
      <line x1="${x}" y1="${y + 17}" x2="${x - 6}" y2="${y + 25}" stroke="#33261a" stroke-width="2.6"/>
      <line x1="${x}" y1="${y + 17}" x2="${x + 9}" y2="${y + 12}" stroke="#33261a" stroke-width="2.6"/>
      <ellipse cx="${x - 5}" cy="${y + 10}" rx="7" ry="3.4" fill="rgba(255,250,230,.45)" transform="rotate(-30 ${x - 5} ${y + 10})"/>`).join('')}
  </g>

  ${doorWithThreeLocks(st)}

  <rect x="0" y="0" width="1280" height="600" fill="url(#vignette)" pointer-events="none"/>
  <rect x="0" y="0" width="1280" height="600" filter="url(#filmGrain)" pointer-events="none"/>
  ${[[300, 140], [560, 320], [820, 120], [980, 420], [180, 420], [700, 470]].map(([x, y], i) =>
    `<circle class="dust" cx="${x}" cy="${y}" r="2.4" fill="rgba(255,233,168,.5)" style="animation-delay:${i * 1.3}s"/>`).join('')}
</svg>`;
}
