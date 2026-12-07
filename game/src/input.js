// Mouse and keyboard: hover a hotspot (cursor changes with the verb), click to act,
// arrow keys to move between hotspots, Enter to act, 1/2/3 to pick a verb.

import { HOTSPOTS } from './scene.js';

const HIT_ORDER = ['key', 'cat', 'ratna', 'book', 'chest', 'rack', 'cloth', 'vat'];

export function createInput({ stage, layer, state, onHover, onActivate, onVerb, onEmptyClick }) {
  const elements = new Map();
  let hoverId = null;
  let focused = -1;

  for (const hotspot of HOTSPOTS) {
    const ring = hotspot.ring;
    const el = document.createElement('div');
    el.className = 'hotspot';
    el.dataset.hotspot = hotspot.id;
    el.style.left = `${ring.cx - ring.rx}px`;
    el.style.top = `${ring.cy - ring.ry}px`;
    el.style.width = `${ring.rx * 2}px`;
    el.style.height = `${ring.ry * 2}px`;

    const circle = document.createElement('div');
    circle.className = 'ring';

    const pill = document.createElement('span');
    pill.className = 'pill';
    pill.textContent = hotspot.label;
    pill.style.left = `${hotspot.pill.x - (ring.cx - ring.rx)}px`;
    pill.style.top = `${hotspot.pill.y - (ring.cy - ring.ry)}px`;

    el.append(circle, pill);
    layer.append(el);
    elements.set(hotspot.id, el);
  }

  function isKeyVisible() {
    return state.bookOpen && !state.keyTaken;
  }

  function isVisual(hotspot) {
    if (hotspot.id === 'key') return isKeyVisible();
    if (hotspot.id === 'book') return !isKeyVisible();
    return true;
  }

  function isHittable(hotspot) {
    if (hotspot.id === 'key') return isKeyVisible();
    return true;
  }

  function visibleHotspots() {
    return HOTSPOTS.filter(isVisual);
  }

  function refresh() {
    for (const hotspot of HOTSPOTS) {
      const el = elements.get(hotspot.id);
      if (!el) continue;
      el.classList.toggle('is-hidden', !isVisual(hotspot));
    }
    for (const button of document.querySelectorAll('#verbs .verb')) {
      button.classList.toggle('is-active', button.dataset.verb === state.activeVerb);
      button.setAttribute('aria-pressed', button.dataset.verb === state.activeVerb ? 'true' : 'false');
    }
    const nav = visibleHotspots();
    if (focused >= nav.length) focused = -1;
    nav.forEach((h, i) => elements.get(h.id).classList.toggle('is-focused', i === focused));
    updateCursor();
  }

  function updateCursor() {
    if (hoverId === 'key') {
      stage.dataset.cursor = 'hand';
      return;
    }
    stage.dataset.cursor = state.activeVerb;
  }

  function canvasPoint(event) {
    const rect = stage.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }

  function hitTest(point) {
    for (const id of HIT_ORDER) {
      const hotspot = HOTSPOTS.find((h) => h.id === id);
      if (!hotspot || !isHittable(hotspot)) continue;
      const r = hotspot.rect;
      if (point.x >= r.x && point.x <= r.x + r.w && point.y >= r.y && point.y <= r.y + r.h) return hotspot;
    }
    return null;
  }

  function setHover(hotspot) {
    const id = hotspot ? hotspot.id : null;
    if (id === hoverId) return;
    hoverId = id;
    for (const [key, el] of elements) el.classList.toggle('is-hover', key === id);
    updateCursor();
    onHover(hotspot);
  }

  stage.addEventListener('pointermove', (event) => {
    if (event.target.closest && event.target.closest('#hud, #ending')) {
      setHover(null);
      return;
    }
    setHover(hitTest(canvasPoint(event)));
  });

  stage.addEventListener('pointerleave', () => setHover(null));

  stage.addEventListener('click', (event) => {
    if (event.target.closest && event.target.closest('#hud, #ending')) return;
    const hotspot = hitTest(canvasPoint(event));
    if (hotspot) {
      onActivate(hotspot, state.activeVerb);
    } else {
      onEmptyClick();
    }
  });

  for (const button of document.querySelectorAll('#verbs .verb')) {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      state.activeVerb = button.dataset.verb;
      refresh();
      onVerb(state.activeVerb);
    });
  }

  window.addEventListener('keydown', (event) => {
    if (state.ended) return;
    const nav = visibleHotspots();

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (nav.length === 0) return;
      focused = focused < 0 ? 0 : (focused + 1) % nav.length;
      if (hoverId) setHover(null);
      refresh();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (nav.length === 0) return;
      focused = focused < 0 ? nav.length - 1 : (focused - 1 + nav.length) % nav.length;
      if (hoverId) setHover(null);
      refresh();
      return;
    }
    if (event.key === 'Enter') {
      if (focused < 0) return;
      event.preventDefault();
      const hotspot = nav[focused];
      if (hotspot) onActivate(hotspot, state.activeVerb);
      return;
    }
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      const verb = ['look', 'talk', 'use'][Number(event.key) - 1];
      state.activeVerb = verb;
      refresh();
      onVerb(verb);
    }
  });

  refresh();

  return {
    refresh,
    setHover,
    clearHover: () => setHover(null),
    focusFirst() {
      focused = 0;
      refresh();
    },
  };
}
