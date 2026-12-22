// Game controller: rendering, input, timer, sound and win flow.
import { STR, LANGS } from './i18n.js';
import { roomSVG, itemIcon } from './room-art.js';
import {
  freshState, locksOpenCount, nextObjective, useItemOn, addItem,
  pressKeypadDigit, turnDial, markDial, formatClock,
} from './puzzles.js';

const LABELS = {
  en: { window: 'Window', books: 'Bookshelf', clocks: 'Stopped clocks 7:19', painting: 'Night train painting', vent: 'Wall vent', drawer: 'Desk drawer', desk: 'Work desk', lamp: 'Lamp', rug: 'Rug', plant: 'Fern' },
  ja: { window: '窓', books: '本棚', clocks: '止まった時計 7:19', painting: '夜行列車の絵', vent: '通気口', drawer: '机の引き出し', desk: '作業机', lamp: 'ランプ', rug: '絨毯', plant: 'シダ' },
  ko: { window: '창문', books: '책장', clocks: '멈춘 시계 7:19', painting: '밤 기차 그림', vent: '환기구', drawer: '책상 서랍', desk: '작업 책상', lamp: '램프', rug: '카펫', plant: '고사리' },
  zh: { window: '窗戶', books: '書架', clocks: '停住的鐘 7:19', painting: '夜行火車畫', vent: '通風口', drawer: '書桌抽屜', desk: '工作桌', lamp: '燈', rug: '地毯', plant: '蕨類' },
};
const ITEM_NAME = { smallKey: 'itemSmallKey', screwdriver: 'itemScrewdriver', brassKey: 'itemBrassKey', note: 'itemNote' };

let st = freshState();
let muted = false;
let audioCtx = null;
let toastTimer = null;
let prevDialAngle = 0;

const $ = (id) => document.getElementById(id);
const t = (key) => STR[st.lang][key] || STR.en[key] || key;

// ---------- tiny WebAudio sound kit ----------
function beep(freq, dur = 0.12, type = 'sine', gain = 0.16, when = 0) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  click: () => beep(660, 0.06, 'triangle', 0.1),
  pickup: () => { beep(880, 0.1, 'triangle'); beep(1320, 0.14, 'triangle', 0.14, 0.09); },
  unlock: () => { beep(523, 0.14, 'triangle'); beep(784, 0.16, 'triangle', 0.16, 0.11); beep(1047, 0.26, 'triangle', 0.16, 0.23); },
  wrong: () => beep(150, 0.3, 'sawtooth', 0.12),
  dialTick: () => beep(1180, 0.035, 'square', 0.05),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, 0.34, 'triangle', 0.17, i * 0.15)),
};

// ---------- rendering ----------
function renderHud() {
  const obj = nextObjective(st);
  $('hud').innerHTML = `
    <div class="brand">${t('title')}<small>${t('subtitle')}</small></div>
    <div id="objective" class="plaque"><b>${t('objective')}</b>${t(obj.text)}</div>
    <div class="stat plaque"><div class="v">${locksOpenCount(st)} / 3</div><div class="k">${t('locksOpen')}</div></div>
    <div class="stat plaque"><div class="v" id="timerV">${formatClock(st.seconds)}</div><div class="k">mm:ss</div></div>
    <button class="hbtn" id="hintBtn">✦ ${t('hint')}</button>
    <div id="langs">${LANGS.map((l) =>
      `<button class="lang${st.lang === l.id ? ' on' : ''}" data-lang="${l.id}">${l.label}</button>`).join('')}</div>`;
  $('hintBtn').onclick = showHint;
  document.querySelectorAll('.lang').forEach((b) => {
    b.onclick = () => { st.lang = b.dataset.lang; sfx.click(); renderAll(); };
  });
}

function renderRoom() {
  const obj = nextObjective(st);
  $('roomHost').innerHTML = roomSVG({ ...st, suggest: st.started && !st.won ? obj.suggest : null }, LABELS[st.lang]);
  document.querySelectorAll('#room .hot').forEach((g) => {
    g.addEventListener('click', () => onHotspot(g.dataset.act));
  });
}

function renderInventory() {
  const slots = [0, 1, 2, 3].map((i) => {
    const id = st.inventory[i];
    if (!id) return '<div class="slot">·</div>';
    return `<div class="slot full${st.selected === id ? ' sel' : ''}" data-item="${id}">
      ${itemIcon(id)}<div class="nm">${t(ITEM_NAME[id])}</div></div>`;
  }).join('');
  $('invbar').innerHTML = `
    <div class="cap">${t('inventory')}</div>
    <div id="slots">${slots}</div>
    <div id="invHint">${st.selected
      ? `<b>${t('selected')}:</b> ${t(ITEM_NAME[st.selected])}`
      : (st.inventory.length ? t('tut2') : t('emptyInv'))}
      <br>${t('hintsUsed')}: ${st.hints}</div>`;
  document.querySelectorAll('.slot.full').forEach((el) => {
    el.onclick = () => onItemClick(el.dataset.item);
  });
}

function lockChips() {
  const chip = (open, name) => `<div class="chip${open ? ' open' : ''}"><span class="dot"></span>${name}</div>`;
  return `<div class="lockchips">
    ${chip(st.locks.keypad, t('lockKeypad'))}
    ${chip(st.locks.dial, t('lockDial'))}
    ${chip(st.locks.key, t('lockKey'))}</div>`;
}

function dialBigSVG() {
  let ticks = '';
  for (let n = 0; n < 60; n++) {
    const a = (n / 60) * Math.PI * 2;
    const big = n % 5 === 0;
    const r1 = big ? 96 : 104, r2 = 112;
    ticks += `<line x1="${(132 + r1 * Math.sin(a)).toFixed(1)}" y1="${(132 - r1 * Math.cos(a)).toFixed(1)}"
      x2="${(132 + r2 * Math.sin(a)).toFixed(1)}" y2="${(132 - r2 * Math.cos(a)).toFixed(1)}"
      stroke="#ffe9a8" stroke-width="${big ? 3.4 : 1.6}"/>`;
    if (big) {
      ticks += `<text x="${(132 + 80 * Math.sin(a)).toFixed(1)}" y="${(138 - 80 * Math.cos(a)).toFixed(1)}"
        text-anchor="middle" font-size="17" fill="#ffe9a8" font-family="monospace" font-weight="bold">${n}</text>`;
    }
  }
  const angle = -st.dialValue * 6;
  return `<svg viewBox="0 0 264 264">
    <circle cx="132" cy="132" r="126" fill="#2a2f38" stroke="#c9a44e" stroke-width="6"/>
    <g id="dialRotor" style="transform-origin:132px 132px; transform:rotate(${prevDialAngle}deg)">
      <circle cx="132" cy="132" r="114" fill="#232c3d"/>${ticks}
      <circle cx="132" cy="132" r="30" fill="#c99b3f" stroke="#6e521f" stroke-width="4"/>
      <circle cx="132" cy="132" r="11" fill="#6e521f"/>
    </g>
    <polygon points="132,2 120,26 144,26" fill="#ff5a4e" stroke="#7a1f16" stroke-width="2"/>
  </svg>`;
}

function renderOverlay() {
  const host = $('overlayHost');
  if (!st.started) {
    host.innerHTML = `<div class="veil"><div class="card">
      <h1>${t('title')}</h1><h2>${t('subtitle')}</h2>
      <p>${t('howto')}</p>${lockChips()}
      <p style="font-size:15px;color:#d9c493">${t('tut3')}</p>
      <button class="bigbtn" id="startBtn">${t('start')}</button>
    </div></div>`;
    $('startBtn').onclick = () => {
      st.started = true; sfx.unlock(); renderAll(); toast(t('tut1'));
    };
    return;
  }
  if (st.won) {
    const stars = st.hints === 0 ? '★★★' : st.hints <= 2 ? '★★☆' : '★☆☆';
    host.innerHTML = `<div class="veil" style="background:rgba(20,12,2,.42)"><div class="card">
      <div class="stars">${stars}</div>
      <h1>${t('winTitle')}</h1>
      <p>${t('winText')}</p>${lockChips()}
      <div class="winstats">
        <div class="stat plaque"><div class="v">${formatClock(st.seconds)}</div><div class="k">${t('winTime')} (mm:ss)</div></div>
        <div class="stat plaque"><div class="v">${st.hints}</div><div class="k">${t('winHints')}</div></div>
      </div>
      <button class="bigbtn" id="againBtn">↻ ${t('playAgain')}</button>
    </div></div>`;
    $('againBtn').onclick = () => { const lang = st.lang; st = freshState(); st.lang = lang; st.started = true; renderAll(); toast(t('tut1')); };
    return;
  }
  if (st.panel === 'keypad') {
    const shown = (st.keypadEntry + '••••').slice(0, 4);
    host.innerHTML = `<div class="veil"><div class="card panel" id="panelCard">
      <h1>${t('keypadTitle')}</h1><p>${t('keypadHelp')}</p>
      <div id="kpDisplay">${shown}</div>
      <div class="kpgrid">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map((d) =>
          `<button class="kp" data-digit="${d}">${d}</button>`).join('')}
      </div>
      <button class="bigbtn" id="closePanel">${t('close')}</button>
    </div></div>`;
    document.querySelectorAll('.kp').forEach((b) => {
      b.onclick = () => onKeypadPress(b.dataset.digit);
    });
    $('closePanel').onclick = closePanel;
    return;
  }
  if (st.panel === 'dial') {
    host.innerHTML = `<div class="veil"><div class="card panel" id="panelCard">
      <h1>${t('dialTitle')}</h1><p>${t('dialHelp')}</p>
      <div id="dialBig">${dialBigSVG()}</div>
      <div id="dialRead">${String(st.dialValue).padStart(2, '0')}</div>
      <div class="dialbtns">
        ${[-5, -1, 1, 5].map((d) =>
          `<button class="dbtn" data-turn="${d}">${d > 0 ? '+' : ''}${d}</button>`).join('')}
        <button class="dbtn mark" id="markBtn">✓ ${t('mark')}</button>
        <button class="dbtn" id="clearBtn">${t('clear')}</button>
      </div>
      <div class="markedRow">${[0, 1, 2].map((i) =>
        `<span>${st.dialMarked[i] !== undefined ? String(st.dialMarked[i]).padStart(2, '0') : '··'}</span>`).join('')}</div>
      <button class="bigbtn" id="closePanel">${t('close')}</button>
    </div></div>`;
    requestAnimationFrame(() => {
      const rotor = $('dialRotor');
      if (rotor) {
        rotor.style.transition = 'transform .28s cubic-bezier(.3,1.6,.5,1)';
        rotor.style.transform = `rotate(${-st.dialValue * 6}deg)`;
      }
      prevDialAngle = -st.dialValue * 6;
    });
    document.querySelectorAll('[data-turn]').forEach((b) => {
      b.onclick = () => { turnDial(st, Number(b.dataset.turn)); sfx.dialTick(); renderOverlay(); };
    });
    $('markBtn').onclick = onDialMark;
    $('clearBtn').onclick = () => { st.dialMarked = []; sfx.click(); renderOverlay(); };
    $('closePanel').onclick = closePanel;
    return;
  }
  host.innerHTML = '';
}

function renderAll() { renderHud(); renderRoom(); renderInventory(); renderOverlay(); }

function toast(text, ms = 4200) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

// ---------- gameplay ----------
function maybeWin() {
  if (locksOpenCount(st) === 3 && !st.won) {
    st.doorOpen = true;
    renderAll();
    setTimeout(() => { st.won = true; sfx.win(); renderAll(); }, 1100);
    return true;
  }
  return false;
}

function afterUnlock(messageKey) {
  sfx.unlock();
  renderAll();
  toast(t(messageKey), 4600);
  maybeWin();
}

function onItemClick(id) {
  if (id === 'note') { toast(t('msgNote'), 6500); sfx.click(); return; }
  st.selected = st.selected === id ? null : id;
  sfx.click();
  renderInventory();
}

function onHotspot(act) {
  if (!st.started || st.won || st.panel) return;
  const used = useItemOn(st, act);
  if (used) {
    if (act === 'keyhole' && st.locks.key) { afterUnlock(used); return; }
    sfx.pickup(); renderAll(); toast(t(used), 4600); return;
  }
  switch (act) {
    case 'rug':
      if (!st.rugLifted) {
        st.rugLifted = true; addItem(st, 'smallKey');
        sfx.pickup(); renderAll(); toast(t('msgRug'), 4600);
      } else toast(t('msgRugAgain'));
      break;
    case 'drawer': toast(t(st.drawerOpen ? 'msgDrawerAgain' : 'msgDrawerLocked')); break;
    case 'vent': toast(t(st.ventOpen ? 'msgVentAgain' : 'msgVent')); break;
    case 'clocks': sfx.click(); toast(t('msgClocks'), 6200); break;
    case 'painting': sfx.click(); toast(t('msgPainting'), 6200); break;
    case 'books': sfx.click(); toast(t('msgBooks'), 6200); break;
    case 'window': toast(t('msgWindow')); break;
    case 'plant': toast(t('msgPlant')); break;
    case 'lamp': toast(t('msgLamp')); break;
    case 'desk': toast(t('msgDesk')); break;
    case 'keypad':
      if (st.locks.keypad) toast(t('msgKeypadDone'));
      else { st.panel = 'keypad'; st.keypadEntry = ''; sfx.click(); renderOverlay(); }
      break;
    case 'dial':
      if (st.locks.dial) toast(t('msgDialDone'));
      else { st.panel = 'dial'; prevDialAngle = -st.dialValue * 6; sfx.click(); renderOverlay(); }
      break;
    case 'keyhole': toast(t('msgKeyhole')); break;
    default: break;
  }
}

function shakePanel() {
  const card = $('panelCard');
  if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
}

function onKeypadPress(digit) {
  if (digit === '⌫') { st.keypadEntry = st.keypadEntry.slice(0, -1); renderOverlay(); return; }
  const result = pressKeypadDigit(st, digit);
  if (result === 'open') { st.panel = null; afterUnlock('codeRight'); }
  else if (result === 'wrong') { sfx.wrong(); renderOverlay(); shakePanel(); toast(t('codeWrong')); }
  else { sfx.dialTick(); renderOverlay(); }
}

function onDialMark() {
  const result = markDial(st);
  if (result === 'open') { st.panel = null; afterUnlock('dialRight'); }
  else if (result === 'wrong') { sfx.wrong(); renderOverlay(); shakePanel(); toast(t('dialWrong'), 5200); }
  else { sfx.pickup(); renderOverlay(); }
}

function closePanel() { st.panel = null; sfx.click(); renderAll(); }

function showHint() {
  if (!st.started || st.won) return;
  const obj = nextObjective(st);
  st.hints += 1;
  sfx.click();
  renderInventory();
  toast('✦ ' + STR[st.lang].hintTexts[obj.hint], 7000);
}

// ---------- keyboard: digits type the code, arrows turn the dial ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { muted = !muted; return; }
  if (e.key === 'Escape' && st.panel) closePanel();
  if (st.panel === 'keypad' && /^[0-9]$/.test(e.key)) onKeypadPress(e.key);
  if (st.panel === 'keypad' && e.key === 'Backspace') onKeypadPress('⌫');
  if (st.panel === 'dial' && e.key === 'ArrowLeft') { turnDial(st, -1); sfx.dialTick(); renderOverlay(); }
  if (st.panel === 'dial' && e.key === 'ArrowRight') { turnDial(st, 1); sfx.dialTick(); renderOverlay(); }
  if (st.panel === 'dial' && e.key === 'Enter') onDialMark();
});

// ---------- deterministic screenshot states (?shot=room|keypad|dial|win) ----------
function applyShotPreset(name) {
  st.started = true;
  st.rugLifted = true; st.drawerOpen = true; st.ventOpen = true;
  st.inventory = ['smallKey', 'screwdriver', 'note', 'brassKey'];
  if (name === 'room') {
    st.locks.keypad = true; st.seconds = 277;
    setTimeout(() => toast(t('msgClocks'), 60000), 60);
  } else if (name === 'keypad') {
    st.locks.keypad = false; st.seconds = 193; st.panel = 'keypad'; st.keypadEntry = '07';
    st.inventory = ['smallKey', 'screwdriver', 'note'];
  } else if (name === 'dial') {
    st.locks.keypad = true; st.seconds = 341; st.panel = 'dial';
    st.dialValue = 34; st.dialMarked = [12]; prevDialAngle = -34 * 6;
  } else if (name === 'win') {
    st.locks = { keypad: true, dial: true, key: true };
    st.doorOpen = true; st.won = true; st.seconds = 402; st.hints = 1;
  }
}

const params = new URLSearchParams(location.search);
if (params.get('lang') && STR[params.get('lang')]) st.lang = params.get('lang');
if (params.get('shot')) applyShotPreset(params.get('shot'));
renderAll();

setInterval(() => {
  if (st.started && !st.won && !params.get('shot')) {
    st.seconds += 1;
    const el = $('timerV');
    if (el) el.textContent = formatClock(st.seconds);
  }
}, 1000);
