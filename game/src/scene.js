// The dye house of Kampung Pelangi, painted on one canvas: teal walls, amber wood,
// the indigo vat, the canting rack, the drying line, Ibu Ratna and Kembang the cat.
// Everything is drawn from code (no image assets, nothing fetched). Deterministic:
// every random stroke comes from a seeded generator, so screenshots never shift.

export const W = 1280;
export const H = 800;

// Clickable areas, in canvas coordinates. Rings and pills are DOM, hit tests use rect.
export const HOTSPOTS = [
  {
    id: 'ratna',
    label: 'Ibu Ratna',
    rect: { x: 548, y: 198, w: 218, h: 436 },
    ring: { cx: 657, cy: 402, rx: 116, ry: 224 },
    pill: { x: 660, y: 176 },
    story: 'Ratna’s smile is steady, but her fingers keep folding the same strip of batik.',
  },
  {
    id: 'cat',
    label: 'Kembang',
    rect: { x: 252, y: 474, w: 98, h: 108 },
    ring: { cx: 300, cy: 536, rx: 52, ry: 54 },
    pill: { x: 300, y: 458 },
    story: 'Kembang guards the vat. She has seen everything.',
  },
  {
    id: 'vat',
    label: 'Indigo Vat',
    rect: { x: 54, y: 352, w: 224, h: 280 },
    ring: { cx: 166, cy: 488, rx: 114, ry: 146 },
    pill: { x: 164, y: 334 },
    story: 'The indigo is warm and freshly stirred — someone left the paddle in a hurry.',
  },
  {
    id: 'rack',
    label: 'Canting Rack',
    rect: { x: 338, y: 242, w: 156, h: 204 },
    ring: { cx: 416, cy: 344, rx: 88, ry: 108 },
    pill: { x: 416, y: 224 },
    story: 'Five canting pens hang in a neat row. The sixth hook is empty.',
  },
  {
    id: 'book',
    label: 'Pattern Book',
    rect: { x: 384, y: 506, w: 138, h: 118 },
    ring: { cx: 452, cy: 562, rx: 80, ry: 52 },
    pill: { x: 452, y: 490 },
    story: 'The pattern book lies open, its right page torn at the corner.',
  },
  {
    id: 'key',
    label: 'Brass Key',
    rect: { x: 442, y: 528, w: 48, h: 42 },
    ring: { cx: 465, cy: 548, rx: 26, ry: 24 },
    pill: { x: 465, y: 516 },
    story: 'A small brass key, tucked under the torn corner of the page.',
    conditional: 'revealedKey',
  },
  {
    id: 'chest',
    label: 'Pattern Chest',
    rect: { x: 824, y: 476, w: 184, h: 164 },
    ring: { cx: 916, cy: 562, rx: 104, ry: 86 },
    pill: { x: 916, y: 458 },
    story: 'A teak chest with a small brass lock, its corners worn smooth by years of hands.',
  },
  {
    id: 'cloth',
    label: 'Drying Line',
    rect: { x: 896, y: 140, w: 330, h: 316 },
    ring: { cx: 1072, cy: 300, rx: 144, ry: 152 },
    pill: { x: 1082, y: 128 },
    story: 'Three cloths dry in the sun. The indigo length is missing its central motif.',
  },
];

// ---------------------------------------------------------------- helpers

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function shade(ctx, x1, y1, x2, y2, stops) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function spiral(ctx, cx, cy, r, turns = 1.6, dir = 1) {
  ctx.beginPath();
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * Math.PI * 2 * turns * dir;
    const rad = r * (1 - t * 0.82);
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

// A hanging length of cloth with a soft wavy hem.
function clothPath(ctx, x, w, top, bottom, phase = 0) {
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.bezierCurveTo(x - 5, top + 80, x + 5, bottom - 90, x - 2, bottom - 4);
  ctx.quadraticCurveTo(x + w * 0.22, bottom + 9, x + w * 0.46, bottom - 1 + phase);
  ctx.quadraticCurveTo(x + w * 0.7, bottom + 8, x + w + 3, bottom - 7);
  ctx.bezierCurveTo(x + w + 6, bottom - 90, x + w - 5, top + 80, x + w, top);
  ctx.closePath();
}

function batikDots(ctx, x, y, w, h, gap, color, r = 2.1) {
  ctx.fillStyle = color;
  for (let yy = y; yy < y + h; yy += gap) {
    for (let xx = x + ((Math.round((yy - y) / gap) % 2) * gap) / 2; xx < x + w; xx += gap) {
      ctx.beginPath();
      ctx.arc(xx, yy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function waxLines(ctx, x, y, w, h, color, seed = 7) {
  const rnd = mulberry32(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const xx = x + rnd() * w;
    const yy = y + rnd() * h;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.quadraticCurveTo(xx + 9, yy - 7, xx + 18, yy + 1);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- scene parts

function drawWall(ctx) {
  ctx.fillStyle = shade(ctx, 0, 70, 0, 440, [
    [0, '#4e8f81'],
    [0.45, '#3a7a6e'],
    [1, '#2a5f57'],
  ]);
  ctx.fillRect(0, 0, W, 460);

  // Plaster blotches and damp patches.
  const rnd = mulberry32(41);
  for (let i = 0; i < 240; i++) {
    const x = rnd() * W;
    const y = 80 + rnd() * 350;
    const r = 12 + rnd() * 70;
    ctx.fillStyle = rnd() > 0.55 ? `rgba(255,238,196,${0.012 + rnd() * 0.026})` : `rgba(12,44,40,${0.014 + rnd() * 0.03})`;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.4 + rnd() * 0.5), rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Old hairline cracks in the plaster.
  ctx.strokeStyle = 'rgba(18,48,44,0.22)';
  ctx.lineWidth = 1;
  const crack = mulberry32(64);
  for (let i = 0; i < 3; i++) {
    let x = 580 + crack() * 560;
    let y = 120 + crack() * 120;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += 8 + crack() * 22;
      y += 10 + crack() * 20;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Indigo splashes near the vat — this wall has watched years of dyeing.
  const splash = mulberry32(76);
  for (let i = 0; i < 26; i++) {
    const x = 70 + splash() * 230;
    const y = 300 + splash() * 130;
    ctx.fillStyle = `rgba(30,42,104,${0.05 + splash() * 0.1})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + splash() * 8, 1.4 + splash() * 5, splash() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Faint sun-warmed corner glow.
  const glow = ctx.createRadialGradient(180, 150, 20, 180, 170, 560);
  glow.addColorStop(0, 'rgba(255,221,150,0.34)');
  glow.addColorStop(1, 'rgba(255,221,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 460);
}

function drawRoofAndBeams(ctx) {
  // Rafters overhead.
  ctx.fillStyle = shade(ctx, 0, 0, 0, 96, [
    [0, '#3a1e0d'],
    [1, '#572f16'],
  ]);
  ctx.fillRect(0, 0, W, 96);
  ctx.fillStyle = 'rgba(255,206,128,0.10)';
  ctx.fillRect(0, 88, W, 8);

  for (let i = 0; i < 9; i++) {
    const x = 20 + i * 152;
    ctx.fillStyle = 'rgba(28,14,6,0.34)';
    ctx.fillRect(x, 0, 10, 92);
    ctx.fillStyle = 'rgba(255,198,120,0.08)';
    ctx.fillRect(x + 10, 0, 3, 88);
  }

  // Big cross beams.
  ctx.fillStyle = shade(ctx, 0, 70, 0, 96, [
    [0, '#79451f'],
    [1, '#4d2a12'],
  ]);
  ctx.fillRect(0, 70, W, 26);
  ctx.fillStyle = 'rgba(255,214,146,0.16)';
  ctx.fillRect(0, 70, W, 3);

  // Wall posts left and right.
  for (const x of [0, 1250]) {
    const g = ctx.createLinearGradient(x, 0, x + 30, 0);
    g.addColorStop(0, '#3c2010');
    g.addColorStop(0.5, '#76441f');
    g.addColorStop(1, '#3c2010');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 30, 470);
  }

  // Dado rail and wainscot band.
  ctx.fillStyle = shade(ctx, 0, 424, 0, 470, [
    [0, '#8a5227'],
    [1, '#5d3517'],
  ]);
  ctx.fillRect(0, 424, W, 46);
  ctx.fillStyle = 'rgba(255,220,158,0.18)';
  ctx.fillRect(0, 424, W, 4);
  ctx.fillStyle = 'rgba(20,10,5,0.25)';
  ctx.fillRect(0, 464, W, 6);
}

function drawWindow(ctx) {
  const x = 74, y = 110, w = 196, h = 150;

  // Frame shadow on wall.
  ctx.fillStyle = 'rgba(12,36,32,0.35)';
  ctx.fillRect(x - 10, y - 12, w + 20, h + 24);

  // Bright daylight outside.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const sky = shade(ctx, x, y, x, y + h, [
    [0, '#fff4bd'],
    [0.42, '#ffd982'],
    [0.75, '#f0b45f'],
    [1, '#d68f47'],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Distant colourful houses of Kampung Pelangi.
  const roofs = [
    { x: x + 6, w: 42, top: y + 94, color: '#e6798b' },
    { x: x + 50, w: 48, top: y + 84, color: '#f2c35a' },
    { x: x + 100, w: 40, top: y + 92, color: '#63b3a5' },
    { x: x + 142, w: 50, top: y + 80, color: '#d9805b' },
  ];
  for (const r of roofs) {
    ctx.fillStyle = 'rgba(120,72,40,0.75)';
    ctx.fillRect(r.x + 4, r.top + 14, r.w - 8, 58);
    ctx.fillStyle = r.color;
    ctx.beginPath();
    ctx.moveTo(r.x - 4, r.top + 16);
    ctx.lineTo(r.x + r.w / 2, r.top - 6);
    ctx.lineTo(r.x + r.w + 4, r.top + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,244,206,0.5)';
    ctx.fillRect(r.x + 10, r.top + 24, 8, 12);
  }

  // Palm fronds silhouetted in the light.
  ctx.strokeStyle = 'rgba(36,92,70,0.55)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.36;
    ctx.beginPath();
    ctx.moveTo(x + 152, y + 130);
    ctx.quadraticCurveTo(x + 152 + Math.cos(a) * 60, y + 130 + Math.sin(a) * 62, x + 152 + Math.cos(a) * 92, y + 130 + Math.sin(a) * 86);
    ctx.stroke();
  }

  // Sun haze over the view.
  ctx.fillStyle = 'rgba(255,240,190,0.24)';
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // Window frame and mullions.
  ctx.strokeStyle = '#76441f';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.46);
  ctx.lineTo(x + w, y + h * 0.46);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,158,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);

  // Sunlight falling through.
  const beam = ctx.createLinearGradient(x + 40, y + 40, x + 520, y + 560);
  beam.addColorStop(0, 'rgba(255,228,160,0.30)');
  beam.addColorStop(1, 'rgba(255,228,160,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 26);
  ctx.lineTo(x + w - 8, y + 60);
  ctx.lineTo(x + 620, 640);
  ctx.lineTo(x + 240, 700);
  ctx.closePath();
  ctx.fill();
}

function drawShelf(ctx) {
  const x = 306, y = 128, w = 214;

  // Wall shelf with dye jars.
  ctx.fillStyle = 'rgba(20,10,4,0.28)';
  ctx.fillRect(x + 6, y + 6, w, 46);
  ctx.fillStyle = shade(ctx, 0, y, 0, y + 12, [
    [0, '#a06634'],
    [1, '#6a3d1c'],
  ]);
  ctx.fillRect(x, y, w, 12);
  ctx.fillStyle = 'rgba(255,224,168,0.28)';
  ctx.fillRect(x, y, w, 2);

  const jars = [
    { x: x + 12, w: 32, h: 30, color: '#28306e', lid: '#7c4a22' },
    { x: x + 52, w: 28, h: 38, color: '#6f3a1e', lid: '#4b2610' },
    { x: x + 88, w: 34, h: 26, color: '#8e2f28', lid: '#7c4a22' },
    { x: x + 130, w: 26, h: 34, color: '#3d7a63', lid: '#4b2610' },
    { x: x + 162, w: 36, h: 24, color: '#d8c39a', lid: '#7c4a22' },
  ];
  for (const j of jars) {
    const jy = y - j.h;
    ctx.fillStyle = shade(ctx, 0, jy, 0, jy + j.h, [
      [0, j.color],
      [1, 'rgba(20,16,12,0.9)'],
    ]);
    rr(ctx, j.x, jy, j.w, j.h, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,246,214,0.28)';
    rr(ctx, j.x + 4, jy + 4, 4, j.h - 9, 2);
    ctx.fill();
    ctx.fillStyle = j.lid;
    ctx.fillRect(j.x - 2, jy - 5, j.w + 4, 6);
    ctx.strokeStyle = 'rgba(255,240,200,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(j.x + 0.5, jy + 0.5, j.w - 1, j.h - 1);
  }

  // Hanging bunch of dried indigo leaves.
  const rnd = mulberry32(9);
  ctx.strokeStyle = '#7a5a2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w + 34, y - 40);
  ctx.lineTo(x + w + 34, y + 44);
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(74,102,60,0.9)' : 'rgba(96,116,68,0.85)';
    ctx.beginPath();
    ctx.ellipse(x + w + 34 + (rnd() - 0.5) * 22, y + 6 + rnd() * 36, 5, 11, rnd() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStringLights(ctx) {
  const yStart = 100;
  ctx.strokeStyle = 'rgba(28,14,6,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(250, yStart);
  ctx.quadraticCurveTo(740, yStart + 44, 1246, yStart - 4);
  ctx.stroke();

  const bulbs = [340, 500, 660, 820, 980, 1140];
  for (const x of bulbs) {
    const t = (x - 250) / 996;
    const y = (1 - t) * (1 - t) * yStart + 2 * (1 - t) * t * (yStart + 44) + t * t * (yStart - 4);
    ctx.strokeStyle = 'rgba(28,14,6,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 10);
    ctx.stroke();
    const g = ctx.createRadialGradient(x, y + 17, 1, x, y + 17, 20);
    g.addColorStop(0, 'rgba(255,228,150,0.75)');
    g.addColorStop(0.35, 'rgba(255,198,96,0.35)');
    g.addColorStop(1, 'rgba(255,198,96,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y + 17, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(x, y + 17, 4.6, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,235,0.85)';
    ctx.beginPath();
    ctx.arc(x - 1.4, y + 15, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWallBatik(ctx) {
  // Framed batik sample hanging on the wall, right of Ratna.
  const x = 782, y = 168, w = 88, h = 126;
  ctx.save();
  ctx.shadowColor = 'rgba(20,10,4,0.4)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#5d3517';
  ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
  ctx.restore();
  ctx.fillStyle = shade(ctx, x, y, x, y + h, [
    [0, '#e8d3a6'],
    [1, '#cfb383'],
  ]);
  ctx.fillRect(x, y, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(107,59,27,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    spiral(ctx, x + 22 + i * 22, y + 24, 9, 1.4, i % 2 ? 1 : -1);
    spiral(ctx, x + 22 + i * 22, y + 100, 9, 1.4, i % 2 ? -1 : 1);
  }
  batikDots(ctx, x + 6, y + 44, w - 12, 38, 10, 'rgba(40,48,110,0.5)', 1.7);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,244,210,0.35)';
  ctx.fillRect(x + 4, y + 4, w - 8, 2);
}

function drawFloor(ctx) {
  ctx.fillStyle = shade(ctx, 0, 460, 0, 800, [
    [0, '#9a5f30'],
    [0.4, '#8a4f2a'],
    [1, '#5c351b'],
  ]);
  ctx.fillRect(0, 460, W, 340);

  // Board seams with a slight perspective.
  ctx.strokeStyle = 'rgba(38,19,8,0.4)';
  ctx.lineWidth = 2;
  for (let y = 486; y < 800; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(W / 2, y + 5, W, y);
    ctx.stroke();
  }
  for (let i = -2; i < 12; i++) {
    const x = i * 128;
    ctx.beginPath();
    ctx.moveTo(x, 460);
    ctx.lineTo(x - 60, 800);
    ctx.stroke();
  }

  // Grain.
  const rnd = mulberry32(23);
  ctx.strokeStyle = 'rgba(255,208,150,0.10)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    const y = 465 + rnd() * 320;
    const x = rnd() * W;
    const len = 30 + rnd() * 120;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y + (rnd() - 0.5) * 8, x + len, y);
    ctx.stroke();
  }

  // Warm light pool from the window.
  const pool = ctx.createRadialGradient(240, 640, 10, 240, 640, 460);
  pool.addColorStop(0, 'rgba(255,214,140,0.24)');
  pool.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 460, W, 340);

  // The window's bright shape thrown across the floorboards.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(150, 500);
  ctx.lineTo(430, 484);
  ctx.lineTo(700, 660);
  ctx.lineTo(300, 690);
  ctx.closePath();
  ctx.clip();
  const patch = ctx.createLinearGradient(200, 490, 640, 680);
  patch.addColorStop(0, 'rgba(255,226,158,0.34)');
  patch.addColorStop(1, 'rgba(255,206,120,0.06)');
  ctx.fillStyle = patch;
  ctx.fillRect(100, 470, 640, 240);
  ctx.strokeStyle = 'rgba(255,236,184,0.2)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(290, 492);
  ctx.lineTo(450, 665);
  ctx.stroke();
  ctx.restore();
}

function drawRunner(ctx) {
  // A batik floor runner, seen in perspective.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(330, 610);
  ctx.lineTo(990, 610);
  ctx.lineTo(1080, 800);
  ctx.lineTo(240, 800);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = shade(ctx, 0, 610, 0, 800, [
    [0, '#7f3a26'],
    [1, '#5f2b1b'],
  ]);
  ctx.fillRect(200, 600, 940, 210);

  ctx.strokeStyle = 'rgba(238,214,166,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(300 + i * 150, 610);
    ctx.lineTo(260 + i * 180, 810);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(238,214,166,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(330 + i * 280, 612);
    ctx.lineTo(300 + i * 300, 800);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(238,214,166,0.22)';
  for (let i = 0; i < 18; i++) {
    const x = 300 + (i % 9) * 90;
    const y = 660 + Math.floor(i / 9) * 80;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hintShadow(ctx, x, w, top, bottom) {
  clothPath(ctx, x, w, top, bottom, 0);
  ctx.fillStyle = 'rgba(16,46,42,0.15)';
  ctx.fill();
}

function drawDryingLine(ctx) {
  // Soft shadows of the hanging cloths, thrown to the right by the window light.
  for (const [x, w, top, bottom] of [[916, 92, 180, 424], [1022, 96, 186, 446], [1132, 92, 178, 404]]) {
    ctx.save();
    ctx.translate(20, 10);
    hintShadow(ctx, x, w, top, bottom);
    ctx.restore();
  }

  // Rope.
  ctx.strokeStyle = 'rgba(54,34,16,0.85)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(892, 172);
  ctx.quadraticCurveTo(1070, 196, 1248, 166);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,226,172,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(892, 169);
  ctx.quadraticCurveTo(1070, 193, 1248, 163);
  ctx.stroke();

  // Cream cloth with soga parang, far left of the line.
  drawCloth(ctx, 916, 92, 176, 428, 'cream', 'parang', 1);
  // The indigo length: the missing motif cloth.
  drawCloth(ctx, 1022, 96, 182, 452, 'indigo', 'missing', 2);
  // Cream cloth with red flowers on the right.
  drawCloth(ctx, 1132, 92, 174, 408, 'cream2', 'flowers', 3);

  // Wooden pegs at every cloth's top corners.
  for (const [x, y] of [[922, 176], [1000, 176], [1028, 184], [1110, 184], [1138, 176], [1218, 176]]) {
    ctx.fillStyle = shade(ctx, x, y, x, y + 16, [
      [0, '#b5814a'],
      [1, '#7a4a20'],
    ]);
    rr(ctx, x - 4, y - 2, 9, 18, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,230,180,0.4)';
    ctx.fillRect(x - 2, y, 1.5, 12);
  }
}

function drawCloth(ctx, x, w, top, bottom, kind, pattern, seed) {
  clothPath(ctx, x, w, top, bottom, (seed % 2) * 2);

  const colors = {
    cream: ['#f4e6c6', '#dcc296', '#c5a575'],
    cream2: ['#f6ead0', '#e0c69c', '#c8a878'],
    indigo: ['#31417f', '#1f2c66', '#141d47'],
  }[kind];

  ctx.fillStyle = shade(ctx, x, top, x + w, bottom, [
    [0, colors[0]],
    [0.55, colors[1]],
    [1, colors[2]],
  ]);
  ctx.fill();

  ctx.save();
  clothPath(ctx, x, w, top, bottom, (seed % 2) * 2);
  ctx.clip();

  // Soft vertical folds.
  for (let i = 0; i < 4; i++) {
    const fx = x + (w / 4) * i + 5;
    const g = ctx.createLinearGradient(fx, 0, fx + 16, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.10)');
    g.addColorStop(0.5, 'rgba(30,18,8,0.14)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(fx, top, 16, bottom - top);
  }

  if (kind === 'indigo') {
    // Wax-drawn cream motifs, top and bottom bands, with a blank central band.
    ctx.strokeStyle = 'rgba(240,226,188,0.82)';
    ctx.lineWidth = 1.8;
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 3; i++) {
        spiral(ctx, x + 18 + i * 30, top + 30 + row * 26, 10, 1.5, i % 2 ? 1 : -1);
      }
    }
    batikDots(ctx, x + 8, top + 72, w - 16, 22, 11, 'rgba(240,226,188,0.7)', 1.8);
    for (let i = 0; i < 3; i++) {
      spiral(ctx, x + 18 + i * 30, bottom - 62, 10, 1.5, i % 2 ? -1 : 1);
    }
    batikDots(ctx, x + 8, bottom - 44, w - 16, 24, 11, 'rgba(240,226,188,0.62)', 1.8);

    // The blank band where the motif should be.
    ctx.fillStyle = 'rgba(10,16,40,0.18)';
    ctx.fillRect(x, bottom - 118, w, 56);
    ctx.strokeStyle = 'rgba(240,226,188,0.18)';
    ctx.setLineDash([4, 5]);
    ctx.strokeRect(x + 8, bottom - 114, w - 16, 48);
    ctx.setLineDash([]);
  } else {
    const ink = kind === 'cream' ? 'rgba(108,60,28,0.75)' : 'rgba(140,48,36,0.7)';
    const ink2 = kind === 'cream' ? 'rgba(44,48,104,0.6)' : 'rgba(52,54,110,0.55)';
    if (pattern === 'parang') {
      ctx.strokeStyle = ink2;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 4, top + 34 + i * 52);
        ctx.bezierCurveTo(x + 28, top + 20 + i * 52, x + 44, top + 44 + i * 52, x + w - 4, top + 30 + i * 52);
        ctx.stroke();
      }
      batikDots(ctx, x + 6, top + 14, w - 12, 260, 14, ink, 1.7);
    } else {
      for (let i = 0; i < 4; i++) {
        const cy = top + 40 + i * 62;
        ctx.strokeStyle = i % 2 ? ink : ink2;
        ctx.lineWidth = 1.8;
        spiral(ctx, x + w / 2, cy, 13, 1.8, i % 2 ? 1 : -1);
        ctx.fillStyle = ink;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(x + w / 2 + Math.cos(a) * 26, cy + Math.sin(a) * 20, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Tumpal triangles and border stripes on the cream cloths.
  if (kind !== 'indigo') {
    ctx.strokeStyle = kind === 'cream' ? 'rgba(96,56,26,0.55)' : 'rgba(128,44,34,0.55)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 4; i++) {
      const bx = x + 10 + i * ((w - 20) / 4);
      const bw = (w - 20) / 4;
      ctx.beginPath();
      ctx.moveTo(bx, bottom - 22);
      ctx.lineTo(bx + bw / 2, bottom - 40);
      ctx.lineTo(bx + bw, bottom - 22);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x + 3, bottom - 50);
    ctx.quadraticCurveTo(x + w / 2, bottom - 40, x + w - 3, bottom - 50);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 5, top + 24);
    ctx.quadraticCurveTo(x + w / 2, top + 32, x + w - 5, top + 24);
    ctx.stroke();
  }

  // Sunlit sheen across the hanging fabric.
  ctx.fillStyle = 'rgba(255,240,198,0.10)';
  ctx.beginPath();
  ctx.moveTo(x + 4, top);
  ctx.lineTo(x + w * 0.36, top);
  ctx.lineTo(x + w * 0.1, bottom);
  ctx.lineTo(x - 2, bottom);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawCantingRack(ctx) {
  const x = 344, y = 258, w = 144;

  // Wall shadow.
  ctx.fillStyle = 'rgba(10,30,26,0.32)';
  ctx.fillRect(x + 5, y + 10, w, 172);

  // Frame.
  const wood = shade(ctx, x, y, x + w, y, [
    [0, '#6d3d1b'],
    [0.5, '#9a6330'],
    [1, '#6d3d1b'],
  ]);
  ctx.fillStyle = wood;
  ctx.fillRect(x, y, 10, 176);
  ctx.fillRect(x + w - 10, y, 10, 176);
  ctx.fillStyle = shade(ctx, 0, y, 0, y + 12, [
    [0, '#a9703a'],
    [1, '#7a4a20'],
  ]);
  ctx.fillRect(x, y, w, 12);
  ctx.fillStyle = 'rgba(255,224,168,0.3)';
  ctx.fillRect(x, y, w, 2);

  // Small carved diamonds on the frame.
  ctx.strokeStyle = 'rgba(255,214,150,0.28)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const cy = y + 34 + i * 38;
    ctx.beginPath();
    ctx.moveTo(x + 5, cy - 6);
    ctx.lineTo(x + 10, cy);
    ctx.lineTo(x + 5, cy + 6);
    ctx.lineTo(x, cy);
    ctx.closePath();
    ctx.stroke();
  }

  // Hooks and hanging canting pens.
  const pens = [
    { hx: x + 26, len: 46, tilt: -0.05 },
    { hx: x + 50, len: 58, tilt: 0.03 },
    { hx: x + 74, len: 42, tilt: -0.02 },
    { hx: x + 98, len: 54, tilt: 0.05 },
    { hx: x + 122, len: 48, tilt: -0.04 },
  ];
  for (const pen of pens) {
    const hy = y + 14;
    ctx.strokeStyle = '#4b2610';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pen.hx, hy + 3, 4, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

    ctx.save();
    ctx.translate(pen.hx, hy + 6);
    ctx.rotate(pen.tilt);

    // Bamboo handle.
    ctx.fillStyle = shade(ctx, 0, 0, 0, pen.len, [
      [0, '#c99a58'],
      [0.5, '#9a6d34'],
      [1, '#6f4a1e'],
    ]);
    rr(ctx, -2.6, 0, 5.2, pen.len - 10, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,50,20,0.55)';
    ctx.lineWidth = 1;
    for (let k = 8; k < pen.len - 12; k += 9) {
      ctx.beginPath();
      ctx.moveTo(-2.4, k);
      ctx.lineTo(2.4, k);
      ctx.stroke();
    }

    // Copper bowl and fine spout.
    ctx.fillStyle = shade(ctx, -5, pen.len - 10, 5, pen.len, [
      [0, '#e0a35f'],
      [0.5, '#a96a2e'],
      [1, '#72421a'],
    ]);
    ctx.beginPath();
    ctx.ellipse(0, pen.len - 8, 5.4, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,170,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-1.4, pen.len - 9, 2.6, Math.PI * 0.7, Math.PI * 1.5);
    ctx.stroke();
    ctx.strokeStyle = '#7c4a20';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(3, pen.len - 4);
    ctx.quadraticCurveTo(8, pen.len + 2, 9, pen.len + 9);
    ctx.stroke();
    ctx.restore();
  }

  // Empty hook with a faint glint, where the best canting hung.
  ctx.strokeStyle = 'rgba(255,222,160,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x + 122, y + 26, 3.4, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();

  // A low shelf with a wax bowl and a tiny candle.
  ctx.fillStyle = shade(ctx, 0, y + 148, 0, y + 158, [
    [0, '#a9703a'],
    [1, '#6d3d1b'],
  ]);
  ctx.fillRect(x + 8, y + 148, w - 16, 9);
  ctx.fillStyle = '#d9cba6';
  rr(ctx, x + 96, y + 136, 26, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#6b3c1c';
  ctx.beginPath();
  ctx.ellipse(x + 109, y + 137, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,236,192,0.5)';
  ctx.beginPath();
  ctx.ellipse(x + 109, y + 136, 6, 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawVat(ctx) {
  // Shadow.
  ctx.fillStyle = 'rgba(30,16,6,0.4)';
  ctx.beginPath();
  ctx.ellipse(168, 622, 122, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Paddle leaning against the right side.
  ctx.save();
  ctx.translate(258, 574);
  ctx.rotate(-0.28);
  ctx.fillStyle = shade(ctx, 0, -230, 0, 0, [
    [0, '#b37c44'],
    [1, '#6d3f1c'],
  ]);
  rr(ctx, -5, -212, 10, 214, 4);
  ctx.fill();
  ctx.fillStyle = '#9a6432';
  rr(ctx, -15, -18, 30, 36, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,160,0.22)';
  rr(ctx, -3, -208, 3, 190, 2);
  ctx.fill();
  ctx.restore();

  // Barrel body.
  ctx.beginPath();
  ctx.moveTo(70, 402);
  ctx.bezierCurveTo(52, 470, 54, 560, 74, 612);
  ctx.quadraticCurveTo(168, 646, 262, 612);
  ctx.bezierCurveTo(282, 560, 284, 470, 266, 402);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 60, 0, 280, 0, [
    [0, '#5a3117'],
    [0.22, '#8b5427'],
    [0.55, '#a26733'],
    [0.82, '#794620'],
    [1, '#4e2a12'],
  ]);
  ctx.fill();

  // Staves.
  ctx.strokeStyle = 'rgba(44,22,8,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const xTop = 78 + t * 180;
    const xBottom = 82 + t * 172;
    ctx.beginPath();
    ctx.moveTo(xTop, 412);
    ctx.quadraticCurveTo(xTop + (xBottom - xTop) * 0.5, 520, xBottom, 606);
    ctx.stroke();
  }

  // Iron hoops.
  for (const [hh, hy] of [[0.26, 462], [0.58, 530], [0.88, 592]]) {
    const half = 92 + hh * 12;
    const y = hy;
    ctx.strokeStyle = '#3a2a22';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.ellipse(168, y, half, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,170,140,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(168, y - 2, half, 16, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = 'rgba(30,20,14,0.6)';
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(168 + Math.cos(a) * half, y + Math.sin(a) * 16, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Drips of indigo down the staves.
  const rnd = mulberry32(31);
  for (let i = 0; i < 12; i++) {
    const x = 90 + rnd() * 155;
    const y = 412 + rnd() * 60;
    ctx.fillStyle = 'rgba(28,36,92,0.5)';
    rr(ctx, x, y, 3 + rnd() * 3, 16 + rnd() * 40, 2);
    ctx.fill();
  }

  // Rim.
  ctx.fillStyle = shade(ctx, 60, 388, 270, 420, [
    [0, '#7a4a22'],
    [0.5, '#b27a44'],
    [1, '#61371a'],
  ]);
  ctx.beginPath();
  ctx.ellipse(168, 402, 100, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,224,170,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(168, 399, 98, 28, 0, Math.PI * 1.05, Math.PI * 1.9);
  ctx.stroke();

  // Indigo bath.
  ctx.fillStyle = shade(ctx, 168, 384, 168, 416, [
    [0, '#3f57b8'],
    [0.35, '#263a8d'],
    [1, '#131d52'],
  ]);
  ctx.beginPath();
  ctx.ellipse(168, 402, 86, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swirls and foam.
  ctx.strokeStyle = 'rgba(140,170,235,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(150, 400, 40, 10, 0.2, Math.PI * 0.1, Math.PI * 0.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(190, 406, 30, 8, -0.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = 'rgba(205,220,255,0.5)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(104 + (i % 5) * 31, 392 + Math.round(i / 5) * 7, 2.2 + (i % 3) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // A faint wisp rising off the warm dye bath.
  ctx.strokeStyle = 'rgba(236,242,230,0.20)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(198, 386);
  ctx.bezierCurveTo(188, 362, 208, 348, 196, 322);
  ctx.bezierCurveTo(186, 300, 200, 288, 194, 272);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(236,242,230,0.12)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(210, 390);
  ctx.bezierCurveTo(224, 366, 204, 352, 216, 330);
  ctx.stroke();

  // Indigo cloth draped over the left rim.
  ctx.beginPath();
  ctx.moveTo(74, 396);
  ctx.quadraticCurveTo(54, 452, 66, 506);
  ctx.quadraticCurveTo(88, 518, 100, 500);
  ctx.quadraticCurveTo(92, 448, 108, 404);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 60, 396, 110, 510, [
    [0, '#2c3c86'],
    [0.6, '#1d2a63'],
    [1, '#131b45'],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(152,174,236,0.25)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(84, 420);
  ctx.quadraticCurveTo(74, 460, 82, 494);
  ctx.stroke();
}

function drawCat(ctx) {
  // Kembang, sitting by the vat, tail curled around her paws.
  ctx.fillStyle = 'rgba(30,16,6,0.34)';
  ctx.beginPath();
  ctx.ellipse(300, 580, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tail.
  ctx.strokeStyle = '#c98a4c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(262, 574);
  ctx.bezierCurveTo(238, 566, 244, 536, 268, 546);
  ctx.bezierCurveTo(282, 552, 284, 566, 302, 568);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(122,66,26,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(250 + i * 5, 560 - i * 4);
    ctx.lineTo(256 + i * 5, 552 - i * 3);
    ctx.stroke();
  }

  // Body.
  ctx.fillStyle = shade(ctx, 270, 510, 330, 578, [
    [0, '#f2dcb4'],
    [0.55, '#e3bd85'],
    [1, '#c48f52'],
  ]);
  ctx.beginPath();
  ctx.moveTo(274, 574);
  ctx.bezierCurveTo(266, 536, 276, 508, 300, 506);
  ctx.bezierCurveTo(326, 508, 334, 540, 328, 574);
  ctx.closePath();
  ctx.fill();

  // Ginger patches.
  ctx.fillStyle = 'rgba(190,116,52,0.65)';
  ctx.beginPath();
  ctx.ellipse(320, 546, 12, 24, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(280, 560, 9, 15, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Front paws.
  ctx.fillStyle = '#f6e3c2';
  ctx.beginPath();
  ctx.ellipse(288, 572, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(312, 572, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,94,44,0.45)';
  ctx.lineWidth = 1;
  for (const px of [284, 292, 308, 316]) {
    ctx.beginPath();
    ctx.moveTo(px, 574);
    ctx.lineTo(px, 578);
    ctx.stroke();
  }

  // Head.
  ctx.fillStyle = shade(ctx, 280, 486, 322, 522, [
    [0, '#f6e4c4'],
    [0.7, '#e8c896'],
    [1, '#cf9f62'],
  ]);
  ctx.beginPath();
  ctx.ellipse(300, 508, 23, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears.
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#d9ae76';
    ctx.beginPath();
    ctx.moveTo(300 + dir * 8, 494);
    ctx.lineTo(300 + dir * 21, 480);
    ctx.lineTo(300 + dir * 23, 498);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(200,120,110,0.55)';
    ctx.beginPath();
    ctx.moveTo(300 + dir * 12, 493);
    ctx.lineTo(300 + dir * 20, 484);
    ctx.lineTo(300 + dir * 21, 496);
    ctx.closePath();
    ctx.fill();
  }

  // Stripes.
  ctx.strokeStyle = 'rgba(150,90,40,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(312 + i * 3, 492);
    ctx.lineTo(318 + i * 3, 498);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(278, 500);
  ctx.lineTo(284, 504);
  ctx.stroke();

  // Green eyes, nose, whiskers.
  for (const ex of [291, 309]) {
    ctx.fillStyle = '#8fbf5a';
    ctx.beginPath();
    ctx.ellipse(ex, 506, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d2412';
    ctx.beginPath();
    ctx.ellipse(ex, 506, 1.7, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,235,0.85)';
    ctx.beginPath();
    ctx.arc(ex + 1.3, 503.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#b96a5a';
  ctx.beginPath();
  ctx.moveTo(298, 514);
  ctx.lineTo(302, 514);
  ctx.lineTo(300, 517);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,30,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(300, 517);
  ctx.quadraticCurveTo(298, 521, 295, 520);
  ctx.moveTo(300, 517);
  ctx.quadraticCurveTo(302, 521, 305, 520);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,248,224,0.8)';
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(300 + dir * 8, 514 + i * 2);
      ctx.quadraticCurveTo(300 + dir * 20, 510 + i * 5, 300 + dir * 28, 512 + i * 7);
      ctx.stroke();
    }
  }
}

function drawTable(ctx) {
  // Warm tiled floor shadow.
  ctx.fillStyle = 'rgba(30,15,6,0.34)';
  ctx.beginPath();
  ctx.ellipse(466, 626, 120, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs.
  for (const lx of [392, 534]) {
    ctx.fillStyle = shade(ctx, lx, 540, lx + 14, 632, [
      [0, '#8a5528'],
      [1, '#4f2b12'],
    ]);
    ctx.fillRect(lx, 540, 13, 88);
    ctx.fillStyle = 'rgba(255,215,155,0.16)';
    ctx.fillRect(lx + 1, 544, 2.5, 76);
  }

  // Lower shelf / stretcher.
  ctx.fillStyle = '#6a3c1a';
  ctx.fillRect(402, 594, 136, 8);

  // Tabletop slab.
  ctx.beginPath();
  ctx.moveTo(378, 516);
  ctx.lineTo(556, 512);
  ctx.lineTo(574, 544);
  ctx.lineTo(368, 550);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 368, 512, 574, 550, [
    [0, '#b27a44'],
    [0.45, '#a06832'],
    [1, '#7a4a20'],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(58,30,12,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Front apron.
  ctx.fillStyle = shade(ctx, 0, 548, 0, 578, [
    [0, '#8f5a29'],
    [1, '#5d3516'],
  ]);
  ctx.beginPath();
  ctx.moveTo(368, 548);
  ctx.lineTo(574, 542);
  ctx.lineTo(574, 570);
  ctx.lineTo(368, 578);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,162,0.2)';
  ctx.fillRect(370, 549, 202, 2);

  // Grain and an old indigo stain.
  ctx.strokeStyle = 'rgba(255,214,155,0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(384, 522 + i * 4);
    ctx.quadraticCurveTo(470, 518 + i * 4.4, 560, 522 + i * 4);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(34,46,110,0.22)';
  ctx.beginPath();
  ctx.ellipse(372, 538, 16, 7, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Small clay bowl of wax.
  ctx.fillStyle = '#dccfa9';
  ctx.beginPath();
  ctx.ellipse(536, 522, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c4b48a';
  ctx.beginPath();
  ctx.ellipse(536, 521, 10, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e7d7a8';
  ctx.beginPath();
  ctx.ellipse(536, 520.5, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,250,220,0.7)';
  ctx.beginPath();
  ctx.ellipse(533, 519.5, 3, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBook(ctx, state) {
  // Book cover beneath the open pages.
  ctx.fillStyle = '#4b2610';
  ctx.beginPath();
  ctx.moveTo(392, 526);
  ctx.lineTo(510, 520);
  ctx.lineTo(514, 570);
  ctx.lineTo(396, 576);
  ctx.closePath();
  ctx.fill();

  // Left page.
  ctx.beginPath();
  ctx.moveTo(398, 526);
  ctx.lineTo(450, 530);
  ctx.lineTo(450, 568);
  ctx.lineTo(400, 572);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 398, 526, 450, 570, [
    [0, '#f6ead0'],
    [1, '#e4d0a8'],
  ]);
  ctx.fill();

  // Right page, with the torn bottom-right corner.
  ctx.beginPath();
  ctx.moveTo(454, 530);
  ctx.lineTo(506, 526);
  ctx.lineTo(508, 548);
  ctx.lineTo(492, 552);
  ctx.lineTo(486, 560);
  ctx.lineTo(478, 556);
  ctx.lineTo(470, 566);
  ctx.lineTo(454, 568);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 454, 528, 508, 566, [
    [0, '#fbf1d8'],
    [1, '#e9d6b0'],
  ]);
  ctx.fill();

  // Page shadows and centre crease.
  ctx.fillStyle = 'rgba(120,80,40,0.18)';
  ctx.fillRect(449, 530, 6, 38);
  ctx.strokeStyle = 'rgba(90,60,30,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(452, 528);
  ctx.lineTo(452, 568);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,248,0.5)';
  ctx.beginPath();
  ctx.moveTo(454, 530);
  ctx.lineTo(454, 566);
  ctx.stroke();

  // Sketched batik motif on the left page.
  ctx.strokeStyle = 'rgba(104,62,28,0.72)';
  ctx.lineWidth = 1.4;
  spiral(ctx, 424, 546, 12, 1.8, 1);
  ctx.fillStyle = 'rgba(104,62,28,0.6)';
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(424 + Math.cos(a) * 18, 546 + Math.sin(a) * 14, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(60,64,120,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(406, 538);
  ctx.quadraticCurveTo(418, 532, 436, 538);
  ctx.stroke();

  // The missing corner shows a dark hollow beneath the page.
  ctx.fillStyle = 'rgba(52,30,14,0.9)';
  ctx.beginPath();
  ctx.moveTo(470, 565);
  ctx.lineTo(484, 559);
  ctx.lineTo(492, 551);
  ctx.lineTo(507, 548);
  ctx.lineTo(509, 566);
  ctx.lineTo(472, 570);
  ctx.closePath();
  ctx.fill();

  // A faint drawing of the missing motif on the right page.
  ctx.strokeStyle = 'rgba(104,62,28,0.34)';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([3, 4]);
  spiral(ctx, 478, 538, 9, 1.5, -1);
  ctx.setLineDash([]);

  // Loose torn paper corner lying on the table.
  ctx.fillStyle = '#efe0bd';
  ctx.beginPath();
  ctx.moveTo(514, 556);
  ctx.lineTo(528, 561);
  ctx.lineTo(522, 570);
  ctx.lineTo(512, 568);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,86,50,0.4)';
  ctx.setLineDash([2, 2]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Brass key, revealed only after inspecting the book.
  if (state.bookOpen && !state.keyTaken) {
    ctx.save();
    ctx.translate(468, 546);
    ctx.rotate(0.42);
    ctx.shadowColor = 'rgba(255,186,74,0.75)';
    ctx.shadowBlur = 12;
    const gold = ctx.createLinearGradient(-16, -8, 16, 8);
    gold.addColorStop(0, '#f4cd7c');
    gold.addColorStop(0.45, '#d9a648');
    gold.addColorStop(1, '#8f5f1f');
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(-8, 0, 6.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f2a10';
    ctx.beginPath();
    ctx.arc(-8, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold;
    rr(ctx, -2, -2.4, 17, 4.8, 1.5);
    ctx.fill();
    ctx.fillRect(10, 2, 3, 5);
    ctx.fillRect(14, 2, 3, 4);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,250,220,0.8)';
    ctx.fillRect(-14, -4, 5, 1.4);
    ctx.restore();
  }
}

function drawRatna(ctx) {
  const cx = 656;

  // Shadow on the floor.
  ctx.fillStyle = 'rgba(28,14,5,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx, 632, 98, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // ---------------------------------------------------------- sarong
  ctx.beginPath();
  ctx.moveTo(608, 404);
  ctx.lineTo(706, 404);
  ctx.bezierCurveTo(724, 476, 736, 560, 744, 626);
  ctx.quadraticCurveTo(700, 638, 656, 632);
  ctx.quadraticCurveTo(612, 638, 576, 628);
  ctx.bezierCurveTo(586, 556, 596, 472, 608, 404);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 576, 410, 744, 630, [
    [0, '#8a5426'],
    [0.45, '#b0783a'],
    [1, '#6d3f1b'],
  ]);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(608, 404);
  ctx.lineTo(706, 404);
  ctx.bezierCurveTo(724, 476, 736, 560, 744, 626);
  ctx.quadraticCurveTo(700, 638, 656, 632);
  ctx.quadraticCurveTo(612, 638, 576, 628);
  ctx.bezierCurveTo(586, 556, 596, 472, 608, 404);
  ctx.closePath();
  ctx.clip();

  // Batik parang and dots on the sarong.
  ctx.strokeStyle = 'rgba(244,230,196,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(560, 470 + i * 38);
    ctx.bezierCurveTo(620, 452 + i * 38, 690, 486 + i * 38, 760, 462 + i * 38);
    ctx.stroke();
  }
  batikDots(ctx, 580, 430, 170, 190, 16, 'rgba(246,232,200,0.5)', 2);

  // Fold shadows.
  for (const fx of [618, 648, 682, 710]) {
    const g = ctx.createLinearGradient(fx, 0, fx + 18, 0);
    g.addColorStop(0, 'rgba(50,26,10,0.26)');
    g.addColorStop(0.5, 'rgba(255,220,170,0.07)');
    g.addColorStop(1, 'rgba(50,26,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(fx, 410, 20, 220);
  }
  ctx.restore();

  // ---------------------------------------------------------- apron
  ctx.beginPath();
  ctx.moveTo(618, 424);
  ctx.lineTo(698, 424);
  ctx.lineTo(714, 566);
  ctx.quadraticCurveTo(656, 580, 604, 566);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 600, 420, 720, 575, [
    [0, '#f2e6c8'],
    [0.6, '#e6d3ac'],
    [1, '#cdb183'],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,84,44,0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Apron ties and pocket.
  ctx.fillStyle = 'rgba(120,84,44,0.6)';
  ctx.beginPath();
  ctx.moveTo(616, 428);
  ctx.lineTo(700, 428);
  ctx.lineTo(698, 433);
  ctx.lineTo(618, 433);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,84,44,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(632, 470);
  ctx.lineTo(692, 466);
  ctx.lineTo(694, 512);
  ctx.quadraticCurveTo(662, 520, 634, 514);
  ctx.closePath();
  ctx.stroke();
  // Indigo stains.
  ctx.fillStyle = 'rgba(38,52,120,0.28)';
  ctx.beginPath();
  ctx.ellipse(640, 540, 12, 17, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(684, 492, 7, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // A narrow batik border along the apron hem.
  ctx.strokeStyle = 'rgba(44,50,104,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(607, 556);
  ctx.quadraticCurveTo(656, 568, 711, 556);
  ctx.stroke();
  ctx.fillStyle = 'rgba(140,48,36,0.45)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(615 + i * 15, 560 + Math.sin((i / 6) * Math.PI) * 5, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---------------------------------------------------------- kebaya
  ctx.beginPath();
  ctx.moveTo(612, 292);
  ctx.quadraticCurveTo(656, 274, 700, 292);
  ctx.bezierCurveTo(714, 330, 712, 386, 706, 424);
  ctx.quadraticCurveTo(656, 436, 606, 424);
  ctx.bezierCurveTo(600, 386, 598, 330, 612, 292);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 596, 280, 716, 424, [
    [0, '#d4513e'],
    [0.45, '#b73c2d'],
    [0.8, '#962c22'],
    [1, '#7a2119'],
  ]);
  ctx.fill();

  // Tailored sheen and folds.
  ctx.strokeStyle = 'rgba(255,190,150,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(620, 300);
  ctx.bezierCurveTo(612, 340, 614, 386, 620, 418);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(80,20,14,0.3)';
  ctx.beginPath();
  ctx.moveTo(690, 300);
  ctx.bezierCurveTo(700, 350, 700, 390, 694, 420);
  ctx.stroke();

  // Collar and placket with gold buttons.
  ctx.strokeStyle = 'rgba(120,32,22,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 278);
  ctx.lineTo(656, 312);
  ctx.lineTo(672, 278);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,208,150,0.45)';
  ctx.beginPath();
  ctx.moveTo(642, 282);
  ctx.lineTo(656, 308);
  ctx.lineTo(670, 282);
  ctx.stroke();
  ctx.fillStyle = '#f0c568';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(656, 322 + i * 20, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(84,22,16,0.55)';
  ctx.fillRect(655, 312, 2, 108);

  // Cream lace scallops along the collar.
  ctx.strokeStyle = 'rgba(247,232,200,0.75)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(641 + i * 7.5, 280 + i * 5.2, 3.4, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();
  }

  // Gold brooch at the collar.
  ctx.fillStyle = '#e9bb58';
  ctx.beginPath();
  ctx.arc(656, 306, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c2c20';
  ctx.beginPath();
  ctx.arc(656, 306, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // ---------------------------------------------------------- selendang
  ctx.beginPath();
  ctx.moveTo(606, 300);
  ctx.bezierCurveTo(590, 336, 588, 378, 600, 412);
  ctx.lineTo(626, 426);
  ctx.bezierCurveTo(614, 386, 620, 344, 638, 310);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 590, 300, 630, 424, [
    [0, '#2e3d80'],
    [1, '#1c2758'],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,226,190,0.5)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    spiral(ctx, 610, 330 + i * 28, 6, 1.3, i % 2 ? 1 : -1);
  }

  // ---------------------------------------------------------- arms
  // Left arm, hand resting at the hip.
  ctx.strokeStyle = '#b97a52';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(608, 316);
  ctx.quadraticCurveTo(582, 364, 594, 418);
  ctx.stroke();
  // Sleeve to the elbow.
  ctx.strokeStyle = '#a83428';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(609, 314);
  ctx.quadraticCurveTo(588, 348, 590, 366);
  ctx.stroke();
  ctx.fillStyle = '#b97a52';
  ctx.beginPath();
  ctx.ellipse(596, 424, 10, 13, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Right arm, raised, holding a canting.
  ctx.strokeStyle = '#b97a52';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(704, 314);
  ctx.quadraticCurveTo(742, 336, 742, 356);
  ctx.stroke();
  ctx.strokeStyle = '#a83428';
  ctx.lineWidth = 21;
  ctx.beginPath();
  ctx.moveTo(705, 314);
  ctx.quadraticCurveTo(734, 328, 738, 340);
  ctx.stroke();
  ctx.fillStyle = '#c08057';
  ctx.beginPath();
  ctx.ellipse(744, 358, 9, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Canting in her hand, raised toward the light.
  ctx.save();
  ctx.translate(748, 354);
  ctx.rotate(-0.55);
  ctx.fillStyle = '#d3a25c';
  rr(ctx, -2.2, -34, 4.4, 36, 2);
  ctx.fill();
  ctx.fillStyle = '#a96a2e';
  ctx.beginPath();
  ctx.ellipse(0, -36, 4.6, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e5b075';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, -37, 2.3, Math.PI * 0.8, Math.PI * 1.6);
  ctx.stroke();
  ctx.strokeStyle = '#7a4a20';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -31);
  ctx.quadraticCurveTo(7, -26, 8, -18);
  ctx.stroke();
  ctx.restore();

  // Bangles.
  ctx.strokeStyle = '#e3b45c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(740, 352, 8, 0.2, Math.PI + 0.6);
  ctx.stroke();

  // ---------------------------------------------------------- neck and head
  ctx.fillStyle = '#a86944';
  ctx.beginPath();
  ctx.moveTo(644, 272);
  ctx.lineTo(670, 272);
  ctx.lineTo(672, 302);
  ctx.quadraticCurveTo(656, 312, 640, 302);
  ctx.closePath();
  ctx.fill();

  // Hair bun.
  ctx.fillStyle = '#241a16';
  ctx.beginPath();
  ctx.ellipse(656, 220, 24, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,150,140,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(656, 220, 16 - i * 2, -0.6 + i * 0.2, 1.8 + i * 0.2);
    ctx.stroke();
  }

  // Face.
  ctx.beginPath();
  ctx.ellipse(656, 262, 33, 40, 0, 0, Math.PI * 2);
  ctx.fillStyle = shade(ctx, 620, 228, 692, 300, [
    [0, '#c98a5e'],
    [0.5, '#b97a52'],
    [1, '#96603d'],
  ]);
  ctx.fill();

  // Hair framing the face.
  ctx.beginPath();
  ctx.moveTo(622, 262);
  ctx.bezierCurveTo(616, 228, 636, 212, 656, 214);
  ctx.bezierCurveTo(678, 212, 696, 228, 690, 262);
  ctx.bezierCurveTo(688, 244, 676, 234, 656, 232);
  ctx.bezierCurveTo(636, 234, 624, 244, 622, 262);
  ctx.closePath();
  ctx.fillStyle = '#2a1c16';
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,168,154,0.55)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(632 + i * 4, 238);
    ctx.quadraticCurveTo(624 + i * 5, 252, 626 + i * 5, 268);
    ctx.stroke();
  }

  // Brows, eyes, nose, smile.
  ctx.strokeStyle = '#4a2a1a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(636, 252);
  ctx.quadraticCurveTo(643, 247, 650, 251);
  ctx.moveTo(662, 251);
  ctx.quadraticCurveTo(669, 247, 676, 252);
  ctx.stroke();
  ctx.fillStyle = '#f6ead2';
  ctx.beginPath();
  ctx.ellipse(643, 260, 5.6, 3.7, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(669, 260, 5.6, 3.7, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#342012';
  ctx.beginPath();
  ctx.arc(644, 260, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(668, 260, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,240,0.85)';
  ctx.beginPath();
  ctx.arc(645, 259, 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(669, 259, 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,55,30,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(637.5, 256.4);
  ctx.quadraticCurveTo(643, 254.6, 648.5, 256.6);
  ctx.moveTo(663.5, 256.6);
  ctx.quadraticCurveTo(669, 254.6, 674.5, 256.4);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(110,66,38,0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(656, 264);
  ctx.quadraticCurveTo(653, 272, 657, 272);
  ctx.stroke();
  ctx.strokeStyle = '#7d3128';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(645, 282);
  ctx.quadraticCurveTo(656, 290, 667, 282);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(648, 284);
  ctx.quadraticCurveTo(656, 288, 664, 284);
  ctx.stroke();

  // A gold hairpin and a few loose strands.
  ctx.strokeStyle = 'rgba(226,178,90,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(638, 222);
  ctx.lineTo(626, 210);
  ctx.stroke();
  ctx.fillStyle = '#e6bb5e';
  ctx.beginPath();
  ctx.arc(625, 209, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,42,30,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(682, 234);
  ctx.quadraticCurveTo(694, 248, 690, 266);
  ctx.moveTo(630, 236);
  ctx.quadraticCurveTo(620, 250, 624, 264);
  ctx.stroke();

  // Cheeks.
  ctx.fillStyle = 'rgba(190,80,60,0.16)';
  ctx.beginPath();
  ctx.ellipse(634, 272, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(678, 272, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Earrings.
  for (const ex of [622, 690]) {
    ctx.fillStyle = '#e6bb5e';
    ctx.beginPath();
    ctx.arc(ex, 280, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ex, 288, 2.2, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,245,200,0.8)';
    ctx.beginPath();
    ctx.arc(ex - 1, 278.6, 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChest(ctx, state) {
  // Floor shadow.
  ctx.fillStyle = 'rgba(28,14,5,0.38)';
  ctx.beginPath();
  ctx.ellipse(914, 626, 106, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  if (state.chestOpen) {
    // Open lid, tilted back against the wall.
    ctx.beginPath();
    ctx.moveTo(838, 512);
    ctx.lineTo(846, 458);
    ctx.quadraticCurveTo(914, 434, 986, 458);
    ctx.lineTo(994, 512);
    ctx.closePath();
    ctx.fillStyle = shade(ctx, 840, 440, 990, 512, [
      [0, '#7a451e'],
      [0.5, '#a06733'],
      [1, '#5e3515'],
    ]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(46,24,10,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Lid interior with a lining and batik stitches.
    ctx.beginPath();
    ctx.moveTo(852, 500);
    ctx.lineTo(858, 468);
    ctx.quadraticCurveTo(914, 448, 972, 468);
    ctx.lineTo(978, 500);
    ctx.closePath();
    ctx.fillStyle = shade(ctx, 852, 460, 978, 500, [
      [0, '#3f2210'],
      [1, '#6e3f1c'],
    ]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,204,156,0.36)';
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(860, 472, 108, 24);
    ctx.setLineDash([]);

    // Warm interior light.
    const glow = ctx.createRadialGradient(914, 512, 6, 914, 512, 92);
    glow.addColorStop(0, 'rgba(255,214,130,0.55)');
    glow.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(824, 440, 190, 130);

    // Chest cavity.
    ctx.fillStyle = '#2a160a';
    ctx.beginPath();
    ctx.moveTo(838, 508);
    ctx.lineTo(990, 508);
    ctx.lineTo(986, 546);
    ctx.lineTo(842, 546);
    ctx.closePath();
    ctx.fill();
  } else {
    // Closed domed lid.
    ctx.beginPath();
    ctx.moveTo(836, 526);
    ctx.lineTo(836, 512);
    ctx.quadraticCurveTo(852, 480, 914, 478);
    ctx.quadraticCurveTo(976, 480, 994, 512);
    ctx.lineTo(994, 526);
    ctx.closePath();
    ctx.fillStyle = shade(ctx, 836, 478, 994, 526, [
      [0, '#8e5726'],
      [0.45, '#b0763b'],
      [1, '#6a3d1a'],
    ]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(48,24,10,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Lid brass bands.
    ctx.strokeStyle = 'rgba(214,168,84,0.75)';
    ctx.lineWidth = 2.6;
    for (const bx of [870, 958]) {
      ctx.beginPath();
      ctx.moveTo(bx, 482);
      ctx.quadraticCurveTo(bx - 4, 502, bx, 526);
      ctx.stroke();
    }
  }

  // Chest body.
  ctx.beginPath();
  ctx.moveTo(836, 512);
  ctx.lineTo(994, 512);
  ctx.lineTo(990, 624);
  ctx.quadraticCurveTo(914, 634, 840, 624);
  ctx.closePath();
  ctx.fillStyle = shade(ctx, 836, 512, 994, 630, [
    [0, '#9a6029'],
    [0.35, '#7f4a1f'],
    [1, '#54300f'],
  ]);
  ctx.fill();

  // Body grain and carved batik panel.
  ctx.strokeStyle = 'rgba(255,214,156,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(840, 520 + i * 12);
    ctx.quadraticCurveTo(914, 516 + i * 12.4, 990, 520 + i * 12);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60,32,12,0.5)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(864, 542, 100, 62);
  spiral(ctx, 890, 572, 10, 1.6, 1);
  spiral(ctx, 938, 572, 10, 1.6, -1);
  ctx.fillStyle = 'rgba(60,32,12,0.45)';
  for (let k = 0; k < 8; k++) {
    ctx.beginPath();
    ctx.arc(878 + k * 12, 556, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(878 + k * 12, 590, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass corner brackets.
  ctx.fillStyle = '#c99c4c';
  for (const [bx, by] of [[836, 512], [978, 512], [840, 608], [974, 608]]) {
    ctx.fillRect(bx, by, 16, 5);
    ctx.fillRect(bx + (bx > 914 ? 11 : 0), by, 5, 16);
  }
  ctx.fillStyle = 'rgba(255,236,180,0.5)';
  for (const [bx, by] of [[836, 512], [978, 512], [840, 608], [974, 608]]) ctx.fillRect(bx + 1, by + 1, 14, 1.5);

  if (!state.chestOpen) {
    // Brass lock plate.
    ctx.fillStyle = shade(ctx, 902, 534, 928, 562, [
      [0, '#f0ce86'],
      [0.5, '#cb9c4a'],
      [1, '#8e6423'],
    ]);
    rr(ctx, 902, 534, 26, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.arc(915, 546, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(913, 546, 4, 8);
    ctx.strokeStyle = 'rgba(80,50,16,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(915, 534, 7, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else {
    // Torn pattern cloth draped out over the front of the chest.
    ctx.save();
    ctx.shadowColor = 'rgba(20,10,4,0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.beginPath();
    ctx.moveTo(872, 512);
    ctx.lineTo(956, 514);
    ctx.lineTo(958, 550);
    ctx.lineTo(946, 578);
    ctx.lineTo(936, 560);
    ctx.lineTo(924, 588);
    ctx.lineTo(912, 566);
    ctx.lineTo(900, 580);
    ctx.lineTo(892, 558);
    ctx.lineTo(880, 548);
    ctx.lineTo(872, 536);
    ctx.closePath();
    ctx.fillStyle = shade(ctx, 872, 512, 958, 588, [
      [0, '#f9edcf'],
      [0.7, '#ecd8b0'],
      [1, '#d3b98a'],
    ]);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(120,86,44,0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(872, 512);
    ctx.lineTo(958, 514);
    ctx.lineTo(958, 548);
    ctx.lineTo(946, 578);
    ctx.lineTo(936, 558);
    ctx.lineTo(924, 588);
    ctx.lineTo(912, 566);
    ctx.lineTo(900, 580);
    ctx.lineTo(892, 556);
    ctx.lineTo(880, 548);
    ctx.stroke();
    // The surviving half of the festival motif.
    ctx.strokeStyle = 'rgba(104,62,28,0.78)';
    ctx.lineWidth = 2;
    spiral(ctx, 914, 542, 13, 1.6, 1);
    ctx.beginPath();
    ctx.moveTo(892, 536);
    ctx.quadraticCurveTo(904, 524, 922, 530);
    ctx.stroke();
    ctx.fillStyle = 'rgba(44,50,104,0.55)';
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(886 + k * 15, 560, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Folded note on the right.
    ctx.save();
    ctx.translate(958, 536);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#fbf1d6';
    rr(ctx, -18, -10, 36, 24, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,96,54,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.lineTo(18, 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(74,42,18,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.quadraticCurveTo(-2, -9, 6, -3);
    ctx.stroke();
    ctx.restore();
  }
}

function drawProps(ctx) {
  // Bolt of batik cloth folded beside Ratna.
  ctx.fillStyle = 'rgba(30,16,6,0.3)';
  ctx.beginPath();
  ctx.ellipse(790, 632, 50, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#d9c39a', '#8a5426', '#3a468a'][i];
    rr(ctx, 756 + i * 4, 596 + i * 10, 68, 16, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,238,200,0.22)';
    ctx.fillRect(762 + i * 4, 599 + i * 10, 54, 2);
  }

  // Potted plant at the right edge.
  ctx.fillStyle = 'rgba(30,16,6,0.3)';
  ctx.beginPath();
  ctx.ellipse(1218, 626, 44, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(ctx, 1186, 574, 1250, 626, [
    [0, '#b06a3c'],
    [1, '#6e3a1c'],
  ]);
  ctx.beginPath();
  ctx.moveTo(1186, 578);
  ctx.lineTo(1250, 578);
  ctx.lineTo(1240, 626);
  ctx.quadraticCurveTo(1218, 634, 1196, 626);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a4f26';
  ctx.fillRect(1182, 572, 72, 10);
  ctx.strokeStyle = 'rgba(58,96,56,0.9)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = -1.9 + i * 0.28;
    ctx.beginPath();
    ctx.moveTo(1218, 572);
    ctx.quadraticCurveTo(1218 + Math.cos(a) * 26, 540 + Math.sin(a) * 22, 1218 + Math.cos(a) * 40, 512 + Math.sin(a) * 36);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? 'rgba(80,132,78,0.9)' : 'rgba(62,112,68,0.9)';
    ctx.beginPath();
    ctx.ellipse(1218 + Math.cos(a) * 40, 512 + Math.sin(a) * 36, 9, 16, a + 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Woven basket of folded cloth, right of the chest.
  ctx.fillStyle = 'rgba(30,16,6,0.32)';
  ctx.beginPath();
  ctx.ellipse(1064, 636, 54, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(ctx, 1020, 590, 1110, 638, [
    [0, '#c99a58'],
    [0.55, '#a06d35'],
    [1, '#6f451c'],
  ]);
  ctx.beginPath();
  ctx.moveTo(1014, 602);
  ctx.lineTo(1114, 602);
  ctx.lineTo(1104, 636);
  ctx.quadraticCurveTo(1064, 646, 1024, 636);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,42,18,0.45)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(1018 + i * 3, 606 + i * 6);
    ctx.lineTo(1110 - i * 2, 606 + i * 6);
    ctx.stroke();
  }
  // Cloth peeking from the basket.
  ctx.fillStyle = '#ede0bd';
  ctx.beginPath();
  ctx.moveTo(1026, 602);
  ctx.quadraticCurveTo(1038, 584, 1058, 596);
  ctx.quadraticCurveTo(1074, 580, 1098, 600);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(104,62,28,0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(1042, 594);
  ctx.quadraticCurveTo(1058, 600, 1066, 592);
  ctx.stroke();
  ctx.fillStyle = 'rgba(178,58,44,0.35)';
  ctx.beginPath();
  ctx.ellipse(1084, 596, 6, 3, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // A clay water jug at the left edge.
  ctx.fillStyle = shade(ctx, 8, 556, 56, 620, [
    [0, '#c98d5c'],
    [1, '#7e4a28'],
  ]);
  ctx.beginPath();
  ctx.moveTo(20, 570);
  ctx.bezierCurveTo(4, 588, 8, 614, 28, 620);
  ctx.bezierCurveTo(46, 624, 54, 604, 48, 580);
  ctx.quadraticCurveTo(42, 566, 34, 566);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e3d1c';
  ctx.beginPath();
  ctx.ellipse(34, 568, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,226,170,0.25)';
  ctx.beginPath();
  ctx.ellipse(22, 592, 4, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
}

let textureCache = null;

function canvasTexture(ctx) {
  if (!textureCache) {
    const size = 384;
    const tile = document.createElement('canvas');
    tile.width = size;
    tile.height = size;
    const tctx = tile.getContext('2d');
    const image = tctx.createImageData(size, size);
    const rnd = mulberry32(777);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = 112 + rnd() * 46;
      image.data[i] = v;
      image.data[i + 1] = v * 0.97;
      image.data[i + 2] = v * 0.9;
      image.data[i + 3] = 255;
    }
    tctx.putImageData(image, 0, 0);
    textureCache = tile;
  }
  return ctx.createPattern(textureCache, 'repeat');
}

function drawVignette(ctx) {
  // Warm bloom top-left, cooler falloff at the edges.
  const bloom = ctx.createRadialGradient(240, 180, 20, 240, 180, 620);
  bloom.addColorStop(0, 'rgba(255,214,146,0.16)');
  bloom.addColorStop(0.5, 'rgba(255,200,120,0.04)');
  bloom.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);

  const vig = ctx.createRadialGradient(W * 0.52, H * 0.44, 300, W * 0.52, H * 0.46, 900);
  vig.addColorStop(0, 'rgba(18,10,4,0)');
  vig.addColorStop(0.72, 'rgba(18,10,4,0.10)');
  vig.addColorStop(1, 'rgba(14,8,3,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Warm dust of the dye house, baked in.
  const rnd = mulberry32(123);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * W;
    const y = 110 + rnd() * 500;
    const r = 0.6 + rnd() * 1.8;
    ctx.fillStyle = `rgba(255,230,170,${0.05 + rnd() * 0.14})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // A soft canvas grain so the painting reads as pigment on cloth, not flat vector.
  const grain = canvasTexture(ctx);
  if (grain) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- public painting

export function renderScene(ctx, state = {}) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  drawWall(ctx);
  drawRoofAndBeams(ctx);
  drawWindow(ctx);
  drawShelf(ctx);
  drawStringLights(ctx);
  drawWallBatik(ctx);
  drawFloor(ctx);
  drawRunner(ctx);
  drawDryingLine(ctx);
  drawCantingRack(ctx);
  drawVat(ctx);
  drawCat(ctx);
  drawTable(ctx);
  drawBook(ctx, state);
  drawRatna(ctx);
  drawChest(ctx, state);
  drawProps(ctx);
  drawVignette(ctx);
  ctx.restore();
}

const WAX = { x: 1031, y: 334, w: 76, h: 54 };

// The wax motif surfacing on the indigo cloth, plus the canting while it is drawn.
export function drawWax(ctx, state, time = 0) {
  const p = Math.min(1, Math.max(0, state.waxProgress ?? 0));
  if (p <= 0) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(WAX.x - 4, WAX.y - 6, WAX.w + 8, WAX.h + 12);
  ctx.clip();

  // The motif is revealed left to right in cloth space.
  ctx.beginPath();
  ctx.rect(WAX.x - 10, WAX.y - 10, (WAX.w + 20) * p, WAX.h + 20);
  ctx.clip();

  const cx = WAX.x + WAX.w / 2;
  ctx.shadowColor = 'rgba(255,222,150,0.85)';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = 'rgba(248,232,194,0.95)';
  ctx.lineWidth = 3;
  spiral(ctx, cx, WAX.y + 26, 19, 1.9, -1);

  ctx.lineWidth = 2.2;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 26, WAX.y + 16);
    ctx.quadraticCurveTo(cx + dir * 34, WAX.y + 28, cx + dir * 24, WAX.y + 40);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + dir * 18, WAX.y + 44);
    ctx.quadraticCurveTo(cx + dir * 26, WAX.y + 50, cx + dir * 33, WAX.y + 44);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(250,235,196,0.92)';
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 30, WAX.y + 28 + Math.sin(a) * 22, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.restore();

  // Molten wax edge, only while the motif is still being drawn.
  if (p < 0.995) {
    const edge = WAX.x + WAX.w * p;
    ctx.save();
    const glow = ctx.createRadialGradient(edge, WAX.y + 26, 2, edge, WAX.y + 26, 34);
    glow.addColorStop(0, 'rgba(255,236,180,0.85)');
    glow.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(edge, WAX.y + 26, 34, 0, Math.PI * 2);
    ctx.fill();

    // Tiny sparks rising off the wax.
    for (let i = 0; i < 5; i++) {
      const t = (time * 0.45 + i / 5) % 1;
      ctx.fillStyle = `rgba(255,226,150,${(1 - t) * 0.8})`;
      ctx.beginPath();
      ctx.arc(edge - 12 + Math.sin(t * 6 + i) * 8, WAX.y + 40 - t * 44, 1.2 + (1 - t), 0, Math.PI * 2);
      ctx.fill();
    }

    // The canting touching the cloth, with a dotted guide from the hand.
    ctx.strokeStyle = 'rgba(255,214,140,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.moveTo(770, 340);
    ctx.bezierCurveTo(900, 300, 960, 400, edge, WAX.y + 30);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.translate(edge + 3, WAX.y + 42);
    ctx.rotate(-0.28);
    // Bamboo handle rising from the copper bowl.
    ctx.fillStyle = '#d8a661';
    rr(ctx, 4, -48, 5, 46, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,180,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(5.4, -44);
    ctx.lineTo(7.6, -8);
    ctx.stroke();
    // Copper bowl where the wax meets the indigo.
    const copper = ctx.createRadialGradient(5, -4, 1, 5, -3, 8);
    copper.addColorStop(0, '#f4d096');
    copper.addColorStop(0.55, '#b9792f');
    copper.addColorStop(1, '#6f4218');
    ctx.fillStyle = copper;
    ctx.beginPath();
    ctx.ellipse(5, -3, 6.4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Fine spout, touching the cloth.
    ctx.strokeStyle = '#8a5522';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0.5, 1);
    ctx.quadraticCurveTo(-3, 6, -5, 11);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,246,205,0.9)';
    ctx.beginPath();
    ctx.arc(3, -8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Slow drifting motes, animated over the cached scene.
export function drawDust(ctx, time) {
  const rnd = mulberry32(88);
  for (let i = 0; i < 34; i++) {
    const bx = rnd() * W;
    const by = 120 + rnd() * 470;
    const speed = 4 + rnd() * 9;
    const drift = 8 + rnd() * 18;
    const x = (bx + Math.sin(time * 0.14 + i * 1.7) * drift + time * speed * 0.4) % (W + 40) - 20;
    const y = by + Math.sin(time * 0.22 + i * 2.3) * 9 - (time * speed * 0.25) % 60;
    const r = 0.8 + rnd() * 1.7;
    const a = 0.10 + 0.24 * (0.5 + 0.5 * Math.sin(time * 0.8 + i * 2.1));
    ctx.fillStyle = `rgba(255,238,190,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
