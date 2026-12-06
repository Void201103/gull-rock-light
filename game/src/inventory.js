// Gull Rock Light — the inventory strip. A wooden rail along the bottom of
// the screen with two slots: the moon letter and the flint. Click an item to
// pick it up in your hand, then click something in the room to use it on.

export const STRIP = { x: 0, y: 744, w: 1280, h: 56 };
export const SLOT = { w: 150, h: 44, gap: 12 };

export const ITEMS = {
  letter: {
    id: 'letter',
    name: 'Moon Letter',
    blurb: 'A letter sealed with blue wax, smelling of lavender and the sea.',
  },
  flint: {
    id: 'flint',
    name: 'Flint',
    blurb: 'A grey flint, dry as bone, wrapped in oilcloth. It sparks true.',
  },
  compass: {
    id: 'compass',
    name: 'Compass',
    blurb: 'Bram’s brass compass. Its needle has never once pointed home.',
  },
};

export function makeInventory() {
  return {
    items: [],
    selected: null,
  };
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

export function giveItem(inv, id) {
  if (!inv.items.includes(id)) inv.items.push(id);
}

export function takeItem(inv, id) {
  inv.items = inv.items.filter((i) => i !== id);
  if (inv.selected === id) inv.selected = null;
}

// The screen rectangles of the slots, in order, for hit testing.
export function slotRects(inv) {
  const startX = 190;
  return inv.items.map((id, i) => ({
    id,
    x: startX + i * (SLOT.w + SLOT.gap),
    y: STRIP.y + 6,
    w: SLOT.w,
    h: SLOT.h,
  }));
}

function drawLetterIcon(ctx, x, y) {
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(x, y, 34, 24);
  ctx.strokeStyle = '#8a7a55';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, 34, 24);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 17, y + 13);
  ctx.lineTo(x + 34, y);
  ctx.stroke();
  ctx.fillStyle = '#3a5a9a';
  ctx.beginPath();
  ctx.arc(x + 17, y + 13, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8ddc0';
  ctx.font = 'bold 7px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('M', x + 17, y + 15.5);
}

function drawFlintIcon(ctx, x, y) {
  ctx.fillStyle = '#6d6d72';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 22);
  ctx.lineTo(x + 10, y + 4);
  ctx.lineTo(x + 24, y + 2);
  ctx.lineTo(x + 32, y + 12);
  ctx.lineTo(x + 28, y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9a9aa0';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 4);
  ctx.lineTo(x + 24, y + 2);
  ctx.lineTo(x + 20, y + 12);
  ctx.lineTo(x + 12, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 2);
  ctx.lineTo(x + 32, y + 7);
  ctx.lineTo(x + 35, y + 3);
  ctx.closePath();
  ctx.fill();
}

function drawCompassIcon(ctx, x, y) {
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.arc(x + 17, y + 12, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e8d0';
  ctx.beginPath();
  ctx.arc(x + 17, y + 12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a33a2e';
  ctx.beginPath();
  ctx.moveTo(x + 17, y + 4);
  ctx.lineTo(x + 20, y + 12);
  ctx.lineTo(x + 17, y + 20);
  ctx.lineTo(x + 14, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2c3a';
  ctx.beginPath();
  ctx.arc(x + 17, y + 12, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

export function drawInventory(ctx, inv, hoverSlot) {
  ctx.save();
  // Wooden rail.
  const rail = ctx.createLinearGradient(0, STRIP.y, 0, STRIP.y + STRIP.h);
  rail.addColorStop(0, '#4a3220');
  rail.addColorStop(1, '#2c1e10');
  ctx.fillStyle = rail;
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, 2);
  // Label.
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('PIP’S POCKETS', 16, STRIP.y + 34);
  // Slots.
  const rects = slotRects(inv);
  rects.forEach((slot) => {
    const isSelected = inv.selected === slot.id;
    const isHover = hoverSlot === slot.id;
    ctx.fillStyle = isSelected ? '#5a4a22' : isHover ? '#4a3a22' : '#241a10';
    ctx.strokeStyle = isSelected ? '#f7c948' : '#8a6d2f';
    ctx.lineWidth = isSelected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fill();
    ctx.stroke();
    const item = ITEMS[slot.id];
    if (slot.id === 'letter') drawLetterIcon(ctx, slot.x + 10, slot.y + 10);
    if (slot.id === 'flint') drawFlintIcon(ctx, slot.x + 10, slot.y + 10);
    if (slot.id === 'compass') drawCompassIcon(ctx, slot.x + 10, slot.y + 10);
    ctx.fillStyle = '#f2e8d0';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.name, slot.x + 52, slot.y + 27);
  });
  // Empty-state hint when nothing is carried yet.
  if (inv.items.length === 0) {
    ctx.fillStyle = 'rgba(232, 201, 138, 0.75)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Empty for now — click something in the room to pick it up.', 400, STRIP.y + 34);
  }
  // The selected item's blurb, at the right end of the rail.
  if (inv.selected) {
    const item = ITEMS[inv.selected];
    ctx.fillStyle = '#e8c98a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(item.blurb, STRIP.w - 40, STRIP.y + 34);
  }
  ctx.restore();
}
