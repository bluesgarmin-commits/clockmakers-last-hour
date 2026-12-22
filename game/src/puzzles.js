// Puzzle rules for the three interlocking locks.
// Chain: rug -> small key -> drawer -> screwdriver + note ->
// vent -> brass key. Clocks feed the keypad, painting/books feed
// the dial, and the note ties every clue together.

export const KEYPAD_CODE = '0719'; // the minute every clock stopped
export const DIAL_COMBO = [12, 34, 56]; // painting corner + book volumes

export const ITEMS = ['smallKey', 'screwdriver', 'note', 'brassKey'];

export function freshState() {
  return {
    started: false,
    won: false,
    seconds: 0,
    hints: 0,
    lang: 'en',
    selected: null,
    inventory: [],
    rugLifted: false,
    drawerOpen: false,
    ventOpen: false,
    doorOpen: false,
    locks: { keypad: false, dial: false, key: false },
    keypadEntry: '',
    dialValue: 0,
    dialMarked: [],
    panel: null, // 'keypad' | 'dial' | 'note' | null
    messageKey: null,
    tutorialStep: 0,
  };
}

export function locksOpenCount(st) {
  return Object.values(st.locks).filter(Boolean).length;
}

// Which objective line and hotspot the game should point at next.
export function nextObjective(st) {
  if (locksOpenCount(st) === 3) return { text: 'objFree', suggest: null, hint: 5 };
  if (!st.rugLifted) return { text: 'objRug', suggest: 'rug', hint: 0 };
  if (!st.drawerOpen) return { text: 'objDrawer', suggest: 'drawer', hint: 1 };
  if (!st.ventOpen) return { text: 'objVent', suggest: 'vent', hint: 2 };
  if (!st.locks.keypad) return { text: 'objKeypad', suggest: 'clocks', hint: 3 };
  if (!st.locks.dial) return { text: 'objDial', suggest: 'painting', hint: 4 };
  return { text: 'objDoor', suggest: 'keyhole', hint: 5 };
}

// Try using the selected item on a hotspot. Returns a message key
// and mutates state only when the pairing is the intended one.
export function useItemOn(st, act) {
  const sel = st.selected;
  if (act === 'drawer' && !st.drawerOpen) {
    if (sel === 'smallKey') {
      st.drawerOpen = true;
      addItem(st, 'screwdriver');
      addItem(st, 'note');
      st.selected = null;
      return 'msgDrawerOpen';
    }
    return st.inventory.includes('smallKey') ? 'msgDrawerNeedSelect' : 'msgDrawerLocked';
  }
  if (act === 'vent' && !st.ventOpen) {
    if (sel === 'screwdriver') {
      st.ventOpen = true;
      addItem(st, 'brassKey');
      st.selected = null;
      return 'msgVentOpen';
    }
    return st.inventory.includes('screwdriver') ? 'msgVentNeedSelect' : 'msgVent';
  }
  if (act === 'keyhole' && !st.locks.key) {
    if (sel === 'brassKey') {
      st.locks.key = true;
      st.selected = null;
      return 'keyRight';
    }
    return st.inventory.includes('brassKey') ? 'msgKeyholeNeedSelect' : 'msgKeyhole';
  }
  return null;
}

export function addItem(st, id) {
  if (!st.inventory.includes(id)) st.inventory.push(id);
}

// Keypad: returns 'open' | 'wrong' | 'typing'.
export function pressKeypadDigit(st, digit) {
  if (digit === 'C') { st.keypadEntry = ''; return 'typing'; }
  if (st.keypadEntry.length >= 4) return 'typing';
  st.keypadEntry += digit;
  if (st.keypadEntry.length < 4) return 'typing';
  const ok = st.keypadEntry === KEYPAD_CODE;
  st.keypadEntry = '';
  if (ok) st.locks.keypad = true;
  return ok ? 'open' : 'wrong';
}

// Dial: turn by delta (wraps 0-59), MARK records one combination number.
export function turnDial(st, delta) {
  st.dialValue = ((st.dialValue + delta) % 60 + 60) % 60;
  return st.dialValue;
}

export function markDial(st) {
  st.dialMarked.push(st.dialValue);
  if (st.dialMarked.length < DIAL_COMBO.length) return 'marked';
  const ok = st.dialMarked.every((v, i) => v === DIAL_COMBO[i]);
  st.dialMarked = [];
  if (ok) st.locks.dial = true;
  return ok ? 'open' : 'wrong';
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
