// Ibu Ratna's memory of the afternoon: one line per step, plus the dialogue bar
// and the objective chip. Her line changes after every solved step, so the scene
// is worth re-reading.

export const STATE_LINES = [
  'Someone took the festival pattern — and my best canting with it.',
  'The chest is locked and the key has vanished with the pattern. Look closer at the old pattern book on my table.',
  'That is my brass key! Open the pattern chest beneath the drying line — and mind what you find inside.',
  'A torn corner, and a note in a hand I know too well. Take my canting, child. Redraw the missing motif on the indigo cloth.',
  'The mark in the wax… the festival judge’s apprentice. So that is who wanted my pattern gone before sundown.',
];

export const OBJECTIVES = [
  'Find the stolen festival pattern before sundown.',
  'Search the pattern book for the missing chest key.',
  'Unlock the pattern chest with the brass key.',
  'Redraw the missing motif on the indigo cloth with the canting.',
  'Tell Ibu Ratna what the wax mark revealed.',
  '',
];

const speakerEl = () => document.querySelector('#speaker');
const lineEl = () => document.querySelector('#line');
const objectiveEl = () => document.querySelector('#objective-text');
const objectiveBox = () => document.querySelector('#objective');

function quote(text) {
  return `“${text}”`;
}

export function showLine(speaker, text) {
  const s = speakerEl();
  const l = lineEl();
  if (!s || !l) return;
  s.textContent = speaker;
  l.textContent = quote(text);
}

export function showRatna(step) {
  showLine('Ibu Ratna', STATE_LINES[Math.min(step, STATE_LINES.length - 1)]);
}

export function setObjective(step) {
  const el = objectiveEl();
  const box = objectiveBox();
  if (!el || !box) return;
  const text = OBJECTIVES[Math.min(step, OBJECTIVES.length - 1)];
  if (!text) {
    box.style.display = 'none';
    return;
  }
  box.style.display = '';
  el.textContent = text;
}

// One-line story notes shown while hovering a hotspot, so the room can be re-read.
export const LOOK_LINES = {
  ratna: 'Ibu Ratna wipes her hands on her apron. The afternoon is running out.',
  cat: 'Kembang guards the vat. She has seen everything.',
  vat: 'The indigo bath is still warm. The paddle leans where a hurried hand left it.',
  rack: 'Five canting pens hang in a row. The sixth hook is empty.',
  book: 'An old pattern book. The right page is torn at the corner.',
  key: 'A small brass key, tucked beneath the torn page.',
  chest: 'A teak chest with a small brass lock. The wood is worn smooth by years of hands.',
  cloth: 'Indigo cloths dry in the sun. One blank band waits for a missing motif.',
};

export const TALK_LINES = {
  cat: { speaker: 'Kembang', text: 'Mrrow. Her tail curls tighter around the vat’s warm base.' },
  vat: { speaker: 'The vat', text: 'The indigo answers with a slow, blue bubble.' },
  rack: { speaker: 'The rack', text: 'The empty hook sways, as if still waiting.' },
  book: { speaker: 'The pattern book', text: 'Paper and wax. The torn page gives nothing away.' },
  chest: { speaker: 'The chest', text: 'A hollow knock. Whatever is inside stays inside.' },
  cloth: { speaker: 'The drying line', text: 'Cloth stirs in the warm air, but says nothing.' },
};

export const USE_LINES = {
  ratna: 'Ibu Ratna raises an eyebrow. “Use that cleverness on the chest, not on me.”',
  cat: 'Kembang permits one warm pat, then returns her eyes to the vat.',
  vat: 'Indigo is for dipping, not for drawing. The canting wants cloth, not dye.',
  rack: 'The rack’s pens are dry and cold. Your own canting is in the satchel.',
  book: 'The pages are already open. It is the torn corner that matters.',
  key: 'The key is meant for a lock, not for the open air.',
};
