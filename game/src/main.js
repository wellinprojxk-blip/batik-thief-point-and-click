// THE BATIK THIEF — boot, game loop and the story state machine.
// One dense dye-house scene; five remembered states from Ibu Ratna.

import { renderScene, drawWax, drawDust, W, H } from './scene.js';
import { createInput } from './input.js';
import { showLine, showRatna, setObjective, LOOK_LINES, TALK_LINES, USE_LINES } from './dialogue.js';
import { renderInventory, addItem } from './inventory.js';
import { shotFromLocation } from './shots.js';

const stage = document.querySelector('#stage');
const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const layer = document.querySelector('#hotspot-layer');
const storyNote = document.querySelector('#story-note');
const ending = document.querySelector('#ending');

const cache = document.createElement('canvas');
cache.width = W;
cache.height = H;
const cctx = cache.getContext('2d');

const seed = shotFromLocation();

// Screenshot seeds may carry a camera (a zoomed framing of one moment).
// The same transform drives the canvas in frame() and the DOM hotspot layer
// here, so rings and pills stay glued to the scene they label. Normal play
// has no camera, so input hit-testing is untouched.
if (seed.camera) {
  const { cx, cy, z } = seed.camera;
  layer.style.transformOrigin = '0 0';
  layer.style.transform =
    `translate(${W / 2 - cx * z}px, ${H / 2 - cy * z}px) scale(${z})`;
}

const state = {
  step: 0,
  bookOpen: false,
  keyTaken: false,
  chestOpen: false,
  motifDrawn: false,
  waxProgress: 0,
  drawing: false,
  drawStart: 0,
  ended: false,
  activeVerb: 'look',
  selectedItem: null,
  inventory: ['canting', 'cloth'],
  hover: null,
  msg: null,
  dirty: true,
  ...seed.patch,
  objectiveStep: seed.objectiveStep,
};

if (state.keyTaken && !state.inventory.includes('key')) state.inventory.push('key');
if (seed.msg) state.msg = seed.msg;

// ---------------------------------------------------------------- rendering

function refreshScene() {
  renderScene(cctx, state);
  state.dirty = false;
}

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  stage.style.setProperty('--scale', String(scale));
}

// ---------------------------------------------------------------- HUD

function syncHud() {
  setObjective(state.objectiveStep ?? state.step);
  renderInventory(state, selectItem);
  input.refresh();
}

function say(speaker, text) {
  state.msg = { speaker, text };
  showLine(speaker, text);
}

function sayRatna() {
  state.msg = null;
  showRatna(state.step);
}

function selectItem(id) {
  if (!state.inventory.includes(id)) return;
  state.selectedItem = state.selectedItem === id ? null : id;
  if (state.selectedItem) state.activeVerb = 'use';
  renderInventory(state, selectItem);
  input.refresh();
}

function handleHover(hotspot) {
  state.hover = hotspot;
  if (!hotspot) {
    storyNote.hidden = true;
    storyNote.textContent = '';
    return;
  }
  storyNote.textContent = hotspot.story;
  storyNote.hidden = false;
}

function handleVerb() {
  // The cursor and selected verb are enough; keep the dialogue line in place.
}

function handleEmptyClick() {
  if (state.ended) return;
  storyNote.hidden = true;
}

// ---------------------------------------------------------------- story actions

function takeKey() {
  if (!state.bookOpen || state.keyTaken) return;
  state.keyTaken = true;
  addItem(state, 'key');
  state.step = Math.max(state.step, 2);
  state.objectiveStep = state.step;
  refreshScene();
  syncHud();
  say('You', 'You lift the brass key from the torn hollow. It is still warm from the page.');
}

function openChest() {
  if (state.chestOpen) return;
  if (!state.keyTaken) {
    say('You', 'Locked tight. There is a small brass keyhole, not yet scratched.');
    return;
  }
  state.chestOpen = true;
  state.step = Math.max(state.step, 3);
  state.objectiveStep = state.step;
  refreshScene();
  syncHud();
  say('You', 'The lock clicks open. Inside: a torn corner of the festival pattern, and a note in a familiar, careful hand. It reads: ‘The missing motif will finish what I began.’');
}

function startCanting() {
  if (state.motifDrawn) {
    say('You', 'The wax mark gleams in the indigo. Ibu Ratna should see it.');
    return;
  }
  if (!state.chestOpen) {
    say('You', 'The missing motif is still locked in the chest. Open it first.');
    return;
  }
  state.selectedItem = 'canting';
  state.activeVerb = 'use';
  state.drawing = true;
  state.drawStart = performance.now();
  state.waxProgress = 0;
  state.objectiveStep = 4;
  syncHud();
  say('You', 'You steady the canting and trace the missing motif in hot wax across the indigo.');
}

function finishCanting() {
  state.drawing = false;
  state.motifDrawn = true;
  state.waxProgress = 1;
  state.step = Math.max(state.step, 4);
  state.objectiveStep = 4;
  refreshScene();
  syncHud();
  say('You', 'The wax hardens. Beneath it, the thief’s mark surfaces: three hooked strokes in the indigo.');
}

function talkToRatna() {
  if (state.step >= 4 && state.motifDrawn) {
    endGame();
    return;
  }
  if (state.step === 0) {
    state.step = 1;
    state.objectiveStep = 1;
  }
  state.msg = null;
  sayRatna();
  setObjective(state.objectiveStep ?? state.step);
  input.refresh();
}

function endGame() {
  state.ended = true;
  state.step = 5;
  state.objectiveStep = 5;
  state.msg = null;
  storyNote.hidden = true;
  ending.hidden = false;
  setObjective(5);
  input.refresh();
}

function activate(hotspot) {
  if (state.ended) return;
  const verb = state.activeVerb;
  const id = hotspot.id;

  if (id === 'key') {
    takeKey();
    return;
  }

  if (id === 'ratna') {
    if (verb === 'talk') talkToRatna();
    else if (verb === 'use') say('Ibu Ratna', USE_LINES.ratna);
    else say('You', LOOK_LINES.ratna);
    return;
  }

  if (id === 'book') {
    if (!state.bookOpen) {
      state.bookOpen = true;
      refreshScene();
      syncHud();
      say('You', 'The right page is torn clean away. A little brass key lies in the hollow beneath.');
    } else if (!state.keyTaken) {
      say('You', 'The brass key glints in the torn hollow. Take it.');
    } else {
      say('You', 'The pattern book lies open, its torn corner spent.');
    }
    return;
  }

  if (id === 'chest') {
    if (verb === 'use') {
      if (state.chestOpen) say('You', 'The chest is open now, its note still smelling faintly of wax.');
      else openChest();
    } else if (verb === 'talk') {
      say('The chest', 'A hollow knock answers. Whatever is inside stays inside.');
    } else {
      say('You', state.chestOpen
        ? 'The chest is open. A torn pattern piece and a folded note rest inside.'
        : 'A teak chest with a small brass lock. It will not open without a key.');
    }
    return;
  }

  if (id === 'cloth') {
    if (verb === 'use') {
      if (state.selectedItem === 'cloth') {
        say('You', 'The indigo cloth is already on the line. The blank band needs wax, not more cloth.');
      } else if (state.selectedItem === 'canting' || state.chestOpen) {
        startCanting();
      } else if (state.motifDrawn) {
        say('You', 'The wax mark gleams where the missing motif used to be.');
      } else {
        say('You', 'The blank band waits. You do not yet know which motif is missing.');
      }
    } else if (verb === 'talk') {
      say('The drying line', TALK_LINES.cloth.text);
    } else {
      say('You', state.motifDrawn
        ? 'The wax motif sits bright against the indigo — three hooked strokes, unlike any pattern of Ratna’s.'
        : LOOK_LINES.cloth);
    }
    return;
  }

  if (id === 'vat') {
    if (verb === 'look') say('You', LOOK_LINES.vat);
    else if (verb === 'talk') say('The vat', TALK_LINES.vat.text);
    else if (state.selectedItem === 'cloth') say('You', 'The cloth belongs on the drying line, not in the dye bath.');
    else say('You', USE_LINES.vat);
    return;
  }

  if (id === 'rack') {
    if (verb === 'look') say('You', LOOK_LINES.rack);
    else if (verb === 'talk') say('The rack', TALK_LINES.rack.text);
    else say('You', USE_LINES.rack);
    return;
  }

  if (id === 'cat') {
    if (verb === 'look') say('You', 'Kembang guards the vat. She has seen everything.');
    else if (verb === 'talk') say(TALK_LINES.cat.speaker, TALK_LINES.cat.text);
    else say('You', USE_LINES.cat);
  }
}

// ---------------------------------------------------------------- input + boot

const input = createInput({
  stage,
  layer,
  state,
  onHover: handleHover,
  onActivate: activate,
  onVerb: handleVerb,
  onEmptyClick: handleEmptyClick,
});

document.querySelector('#replay').addEventListener('click', () => {
  Object.assign(state, {
    step: 0,
    bookOpen: false,
    keyTaken: false,
    chestOpen: false,
    motifDrawn: false,
    waxProgress: 0,
    drawing: false,
    drawStart: 0,
    ended: false,
    activeVerb: 'look',
    selectedItem: null,
    inventory: ['canting', 'cloth'],
    hover: null,
    msg: null,
    objectiveStep: 0,
  });
  ending.hidden = true;
  storyNote.hidden = true;
  input.setHover(null);
  refreshScene();
  sayRatna();
  syncHud();
});

window.addEventListener('resize', fit);
fit();

refreshScene();
if (state.msg) showLine(state.msg.speaker, state.msg.text);
else sayRatna();
syncHud();
if (state.ended) {
  ending.hidden = false;
  setObjective(5);
}

let started = performance.now();

function frame(now) {
  const time = (now - started) / 1000;

  if (state.drawing) {
    const p = Math.min(1, (now - state.drawStart) / 2400);
    state.waxProgress = p;
    if (p >= 1) finishCanting();
  }

  if (state.dirty) refreshScene();

  // Camera: identity first (clearRect must cover the whole canvas), then the
  // seeded zoom for play/puzzle shots. Wax and dust draw under the same
  // transform so they stay on the cloth they belong to.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (seed.camera) {
    const { cx, cy, z } = seed.camera;
    ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
  }
  ctx.drawImage(cache, 0, 0);
  drawWax(ctx, state, time);
  drawDust(ctx, time);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
