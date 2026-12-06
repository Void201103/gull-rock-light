// Gull Rock Light — the painted room. Everything on screen is drawn by hand in
// code: stone walls, a round window over the night sea, a rug, a desk, a
// sea-chest and the great lamp. No image files, so the scene is the same on
// every machine and the screenshots are renders of this code alone.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const FLOOR_Y = 600;

// A tiny deterministic generator, so the stonework and wood grain never move
// between runs (screenshots stay identical for the same game state).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------------------------------------------------------------- the room

export function paintRoom(ctx, t, lampLit, chestOpen) {
  // Dusk wall: deep blue at the top warming toward lamplight at the floor.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#1c2c4e');
  wall.addColorStop(0.55, '#27395f');
  wall.addColorStop(1, '#3a3a55');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);

  // Stonework: staggered courses with a little per-stone shade.
  const rand = mulberry32(20261206);
  ctx.strokeStyle = 'rgba(10, 16, 34, 0.55)';
  ctx.lineWidth = 2;
  const courseH = 54;
  for (let row = 0; row * courseH < FLOOR_Y; row++) {
    const y = row * courseH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
    const off = row % 2 === 0 ? 0 : 90;
    for (let x = off; x < VIEW_W; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, Math.min(y + courseH, FLOOR_Y));
      ctx.stroke();
      const shade = rand();
      ctx.fillStyle = `rgba(255, 235, 190, ${0.02 + shade * 0.035})`;
      ctx.fillRect(x + 2, y + 2, 176, courseH - 4);
    }
  }

  // Wooden beams across the top and down the sides.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 0, VIEW_W, 26);
  ctx.fillStyle = '#5a3d27';
  ctx.fillRect(0, 22, VIEW_W, 6);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(0, 26, VIEW_W, 4);
  for (const bx of [96, 1184]) {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(bx, 26, 34, FLOOR_Y - 26);
    ctx.fillStyle = '#5a3d27';
    ctx.fillRect(bx + 4, 26, 8, FLOOR_Y - 26);
  }

  // Floor: warm planks with grain lines.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW_H);
  floor.addColorStop(0, '#6b4a2c');
  floor.addColorStop(1, '#3d2a18');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(20, 10, 4, 0.5)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 26; y < VIEW_H; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  const grain = mulberry32(77);
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    const gy = FLOOR_Y + 8 + grain() * (VIEW_H - FLOOR_Y - 16);
    const gx = grain() * VIEW_W;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.bezierCurveTo(gx + 40, gy + 2, gx + 90, gy - 2, gx + 150, gy + 1);
    ctx.stroke();
  }
  // Skirting board where wall meets floor.
  ctx.fillStyle = '#2c1e10';
  ctx.fillRect(0, FLOOR_Y - 8, VIEW_W, 10);

  paintWindow(ctx, t);
  paintRug(ctx);
  paintDesk(ctx, t);
  paintChest(ctx, chestOpen);
  paintLamp(ctx, t, lampLit);
}

// ------------------------------------------------------------- round window

function paintWindow(ctx, t) {
  const cx = 640;
  const cy = 178;
  const r = 108;
  // Stone ring.
  ctx.fillStyle = '#5d5a52';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f3d38';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 16, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.stroke();
  // Night sky and sea through the glass.
  const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  sky.addColorStop(0, '#0a1230');
  sky.addColorStop(0.6, '#16294f');
  sky.addColorStop(1, '#0e2f4a');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  // Stars.
  const stars = mulberry32(4242);
  ctx.fillStyle = '#dfe8ff';
  for (let i = 0; i < 26; i++) {
    const sx = cx - r + stars() * 2 * r;
    const sy = cy - r + stars() * r * 0.9;
    const s = stars();
    ctx.globalAlpha = 0.35 + s * 0.6;
    ctx.fillRect(sx, sy, s > 0.8 ? 3 : 2, s > 0.8 ? 3 : 2);
  }
  ctx.globalAlpha = 1;
  // The moon, low and bright, with a soft halo.
  const halo = ctx.createRadialGradient(cx + 44, cy - 42, 4, cx + 44, cy - 42, 52);
  halo.addColorStop(0, 'rgba(240, 238, 210, 0.9)');
  halo.addColorStop(0.4, 'rgba(230, 228, 200, 0.35)');
  halo.addColorStop(1, 'rgba(230, 228, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - 8, cy - 94, 104, 104);
  ctx.fillStyle = '#f2eeda';
  ctx.beginPath();
  ctx.arc(cx + 44, cy - 42, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 175, 150, 0.7)';
  ctx.beginPath();
  ctx.arc(cx + 36, cy - 48, 5, 0, Math.PI * 2);
  ctx.arc(cx + 52, cy - 32, 4, 0, Math.PI * 2);
  ctx.arc(cx + 54, cy - 50, 3, 0, Math.PI * 2);
  ctx.fill();
  // The sea: dark bands with a moonlit path.
  ctx.fillStyle = '#0b2233';
  ctx.fillRect(cx - r, cy + 34, 2 * r, r);
  ctx.fillStyle = 'rgba(240, 238, 210, 0.28)';
  for (let i = 0; i < 5; i++) {
    const wy = cy + 48 + i * 12;
    const wob = Math.sin(t * 0.7 + i * 1.3) * 5;
    ctx.fillRect(cx + 22 + wob, wy, 46 - i * 5, 3);
  }
  ctx.fillStyle = 'rgba(200, 220, 255, 0.5)';
  ctx.fillRect(cx - r, cy + 34, 2 * r, 2);
  // A little ship waiting for the light, far out.
  ctx.fillStyle = '#0a0f1e';
  ctx.fillRect(cx - 58, cy + 52, 34, 7);
  ctx.fillRect(cx - 44, cy + 30, 3, 24);
  ctx.fillStyle = 'rgba(240, 238, 210, 0.85)';
  ctx.beginPath();
  ctx.moveTo(cx - 44, cy + 30);
  ctx.lineTo(cx - 30, cy + 50);
  ctx.lineTo(cx - 44, cy + 50);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Mullions: the cross bars of the round window.
  ctx.strokeStyle = '#2e2b26';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

// ---------------------------------------------------------------------- rug

function paintRug(ctx) {
  ctx.save();
  ctx.translate(470, 640);
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 150, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 128, 33, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8c98a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 104, 25, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#7a2e2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 17, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------- desk

function paintDesk(ctx, t) {
  // A small writing desk under the right side of the window.
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(856, 470, 190, 16);
  ctx.fillStyle = '#6d4c2e';
  ctx.fillRect(856, 470, 190, 6);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(866, 486, 12, 150);
  ctx.fillRect(1024, 486, 12, 150);
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(886, 520, 130, 86);
  ctx.fillStyle = '#2c1e10';
  ctx.fillRect(896, 530, 110, 30);
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.arc(951, 545, 4, 0, Math.PI * 2);
  ctx.fill();
  // Inkwell and quill.
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath();
  ctx.arc(886, 478, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(892, 476);
  ctx.quadraticCurveTo(912, 452, 928, 446);
  ctx.stroke();
  // Candle, burning low.
  const flick = Math.sin(t * 9) * 1.5;
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(1010, 448, 10, 26);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.ellipse(1015, 440 + flick * 0.4, 4, 7 + flick, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 201, 72, 0.25)';
  ctx.beginPath();
  ctx.arc(1015, 442, 16, 0, Math.PI * 2);
  ctx.fill();
}

// --------------------------------------------------------------------- chest

function paintChest(ctx, open) {
  // Sea-chest: dark wood, brass bands, a heavy lock.
  ctx.fillStyle = '#4a2f1c';
  roundRect(ctx, 566, 540, 190, 92, 10);
  ctx.fill();
  ctx.fillStyle = '#5d3d24';
  roundRect(ctx, 566, 540, 190, 30, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(566, 564, 190, 8);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(600, 540, 12, 92);
  ctx.fillRect(710, 540, 12, 92);
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(600, 540, 12, 6);
  ctx.fillRect(710, 540, 12, 6);
  // The lock.
  if (!open) {
    ctx.fillStyle = '#d8b25e';
    roundRect(ctx, 648, 570, 26, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#6b5322';
    ctx.beginPath();
    ctx.arc(661, 585, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d8b25e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(661, 570, 9, Math.PI, 0);
    ctx.stroke();
  } else {
    // Lid swung open and leaning back, the dark inside showing.
    ctx.fillStyle = '#6d4c2e';
    ctx.beginPath();
    ctx.moveTo(566, 540);
    ctx.lineTo(528, 476);
    ctx.lineTo(708, 476);
    ctx.lineTo(756, 540);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6a42';
    ctx.beginPath();
    ctx.moveTo(528, 476);
    ctx.lineTo(708, 476);
    ctx.lineTo(706, 486);
    ctx.lineTo(532, 486);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.fillRect(576, 528, 170, 14);
  }
}

// ---------------------------------------------------------------------- lamp

function paintLamp(ctx, t, lampLit) {
  const x = 1145;
  // Brass stand.
  ctx.fillStyle = '#3a2c14';
  ctx.beginPath();
  ctx.ellipse(x, 640, 74, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(x - 8, 330, 16, 310);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(x - 8, 330, 6, 310);
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.ellipse(x, 330, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // The great lamp: a glass house with a wick and a brass cap.
  const glow = lampLit ? 1 : 0;
  if (lampLit) {
    const halo = ctx.createRadialGradient(x, 250, 10, x, 250, 330);
    halo.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
    halo.addColorStop(0.5, 'rgba(255, 190, 90, 0.18)');
    halo.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 330, -80, 660, 660);
    // Beams out of the window.
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(x - 20, 250);
    ctx.lineTo(500, 120);
    ctx.lineTo(500, 260);
    ctx.lineTo(x - 20, 268);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Glass.
  ctx.fillStyle = lampLit ? 'rgba(255, 236, 180, 0.5)' : 'rgba(190, 210, 230, 0.28)';
  ctx.beginPath();
  ctx.moveTo(x - 52, 330);
  ctx.lineTo(x - 40, 190);
  ctx.lineTo(x + 40, 190);
  ctx.lineTo(x + 52, 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b5322';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 52, 330);
  ctx.lineTo(x - 40, 190);
  ctx.lineTo(x + 40, 190);
  ctx.lineTo(x + 52, 330);
  ctx.closePath();
  ctx.stroke();
  // Brass cap and finial.
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.moveTo(x - 44, 190);
  ctx.lineTo(x + 44, 190);
  ctx.lineTo(x + 30, 162);
  ctx.lineTo(x - 30, 162);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.arc(x, 156, 8, 0, Math.PI * 2);
  ctx.fill();
  // Wick.
  ctx.fillStyle = '#2c2014';
  ctx.fillRect(x - 4, 300, 8, 30);
  if (lampLit) {
    const fl = Math.sin(t * 11) * 2 + Math.sin(t * 23) * 1;
    const flame = ctx.createRadialGradient(x, 282, 2, x, 282, 34);
    flame.addColorStop(0, 'rgba(255, 246, 200, 0.95)');
    flame.addColorStop(0.45, 'rgba(255, 190, 80, 0.75)');
    flame.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(x, 282 + fl * 0.4, 14, 30 + fl, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath();
    ctx.ellipse(x, 288, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(240, 240, 240, 0.5)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('cold and dark', x, 130);
  }
  void glow;
}
