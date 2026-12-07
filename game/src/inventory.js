// The satchel: the two objects the player starts with (Canting and Indigo Cloth),
// the brass key once it is found, and the click-to-select / use logic that
// pairs them with the world.

const CANTING_ICON = `
<svg viewBox="0 0 34 34" aria-hidden="true">
  <defs>
    <linearGradient id="bamboo" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#6f4a1e"/>
      <stop offset=".55" stop-color="#c99a58"/>
      <stop offset="1" stop-color="#9a6d34"/>
    </linearGradient>
    <linearGradient id="copper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f0c98a"/>
      <stop offset=".5" stop-color="#b9792f"/>
      <stop offset="1" stop-color="#7a4818"/>
    </linearGradient>
  </defs>
  <path d="M9 29 L24 10" stroke="url(#bamboo)" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M11 26.5 L22 12.5" stroke="#e3c48e" stroke-width="1.1" stroke-linecap="round" opacity=".65"/>
  <circle cx="25" cy="8.5" r="5.2" fill="url(#copper)" stroke="#6d3f18" stroke-width="1.2"/>
  <path d="M25 13 L28 17" stroke="#8a5522" stroke-width="1.3" stroke-linecap="round"/>
  <ellipse cx="23.7" cy="7.2" rx="1.7" ry="1.1" fill="#ffe9b8" opacity=".8"/>
  <path d="M8 29.5 q-2 .5 -1 2.5" stroke="#7a4a20" stroke-width="1.4" fill="none" stroke-linecap="round"/>
</svg>`;

const CLOTH_ICON = `
<svg viewBox="0 0 34 34" aria-hidden="true">
  <defs>
    <linearGradient id="indy" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3f57b8"/>
      <stop offset=".55" stop-color="#263a8d"/>
      <stop offset="1" stop-color="#141d52"/>
    </linearGradient>
  </defs>
  <path d="M4 7 L30 5 L29 27 Q22 30 17 27.5 Q11 30 5 28 Z" fill="url(#indy)" stroke="#101736" stroke-width="1.2"/>
  <path d="M4 7 L30 5 L29 27 Q22 30 17 27.5 Q11 30 5 28 Z" fill="none" stroke="#6579c9" stroke-width=".7" opacity=".6"/>
  <g stroke="#efe0bb" stroke-width="1.1" fill="none" opacity=".9">
    <path d="M13 15 q3 -4 6 0 q-4 5 -7 1 q0 -4 4 -4"/>
    <path d="M22 10 q2 -2 3 0"/>
    <path d="M9 21 q2 -2 3 0"/>
  </g>
  <g fill="#efe0bb" opacity=".85">
    <circle cx="9" cy="11" r="1"/><circle cx="24" cy="18" r="1"/>
    <circle cx="14" cy="23" r="1"/><circle cx="19" cy="8" r="1"/>
  </g>
  <path d="M6 7.5 L8 27" stroke="#0e1530" stroke-width=".8" opacity=".5"/>
  <path d="M7 8 L26 6.5" stroke="#9aabec" stroke-width=".7" opacity=".45"/>
</svg>`;

const KEY_ICON = `
<svg viewBox="0 0 34 34" aria-hidden="true">
  <defs>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f7d98f"/>
      <stop offset=".45" stop-color="#d3a34a"/>
      <stop offset="1" stop-color="#8a5c1e"/>
    </linearGradient>
  </defs>
  <circle cx="10" cy="12" r="6.6" fill="none" stroke="url(#brass)" stroke-width="3.4"/>
  <path d="M15.5 15 L27 26" stroke="url(#brass)" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M23 23 L26.5 19.5" stroke="url(#brass)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M26 25.5 L29 22.5" stroke="url(#brass)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M8 8.5 q3 -2.5 6 0" stroke="#fff0c2" stroke-width="1.1" fill="none" opacity=".75"/>
</svg>`;

export const ITEMS = {
  canting: { name: 'Canting', sub: 'wax pen', icon: CANTING_ICON },
  cloth: { name: 'Indigo Cloth', sub: 'cloth swatch', icon: CLOTH_ICON },
  key: { name: 'Brass Key', sub: 'opens the chest', icon: KEY_ICON },
};

export function renderInventory(state, onSelect) {
  const host = document.querySelector('#inv-items');
  if (!host) return;
  host.textContent = '';
  for (const id of state.inventory) {
    const item = ITEMS[id];
    if (!item) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'inv-item' + (state.selectedItem === id ? ' is-selected' : '');
    button.dataset.item = id;
    button.setAttribute('aria-pressed', state.selectedItem === id ? 'true' : 'false');
    button.innerHTML = `${item.icon}<span class="inv-copy"><span class="inv-name">${item.name}</span><span class="inv-sub">${item.sub}</span></span>`;
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      onSelect(id);
    });
    host.append(button);
  }
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

