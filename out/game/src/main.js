// Gull Rock Light — the game itself. One room, one lamp, one long evening:
// Pip, apprentice keeper, must light the great lamp before midnight. This
// file owns the state, the loop and the click handling; the room, the people,
// the talk and the pockets live in their own files.

import { VIEW_W, VIEW_H, paintRoom } from './scene.js';
import { makePip, walkPip, drawPip, drawBram, drawCat } from './actors.js';
import { makeDialogue, say, tickDialogue, advanceDialogue, dialogueBusy, drawDialogue } from './dialogue.js';
import { makeInventory, drawInventory, slotRects, hasItem, ITEMS } from './inventory.js';
import { HOTSPOTS, hotspotAt, makeFlags, clockText, interact, useItemOn } from './puzzles.js';
import { makeSoundBank } from './audio.js';
import { makeInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function newState() {
  return {
    flags: makeFlags(),
    inv: makeInventory(),
    pip: makePip(),
    dialogue: makeDialogue(),
    sound: makeSoundBank(),
    hoverId: null,
    pending: null, // a hotspot id Pip is walking toward
    shot: null,
    muted: false,
    startedAt: performance.now(),
  };
}

const state = newState();

// A read-only handle for automated play-testing (and nothing else): the
// test driver reads flags through it to check the puzzle chain.
window.__gull = state;

// A staged screenshot state, if the page opened with ?shot=...
state.shot = applyShot(state);

function hotspotLabel(id) {
  const h = HOTSPOTS.find((s) => s.id === id);
  return h ? h.label : '';
}

// ------------------------------------------------------------------ acting

function walkToHotspot(id) {
  const spot = HOTSPOTS.find((s) => s.id === id);
  if (!spot) return;
  state.pip.targetX = spot.walkTo;
  state.pending = id;
}

function actOnHotspot(id) {
  state.flags.clicks += 1;
  const selected = state.inv.selected;
  if (selected) {
    state.inv.selected = null;
    useItemOn(state, selected, id, say, state.sound);
    return;
  }
  interact(state, id, say, state.sound);
}

function onCanvasClick(pos) {
  state.sound.unlock();
  if (state.flags.won) {
    if (pos.y > 560 && pos.y < 620 && pos.x > 540 && pos.x < 740) {
      restart();
    }
    return;
  }
  // A line of talk swallows the click first.
  if (dialogueBusy(state.dialogue)) {
    advanceDialogue(state.dialogue);
    return;
  }
  // The mute button, top right.
  if (pos.x > 1210 && pos.x < 1250 && pos.y > 14 && pos.y < 54) {
    state.muted = state.sound.toggleMute();
    return;
  }
  // An inventory slot: pick the item up (or put it back down).
  const slots = slotRects(state.inv);
  for (const slot of slots) {
    if (pos.x >= slot.x && pos.x <= slot.x + slot.w && pos.y >= slot.y && pos.y <= slot.y + slot.h) {
      state.sound.click();
      state.inv.selected = state.inv.selected === slot.id ? null : slot.id;
      return;
    }
  }
  // A hotspot: walk there, then act.
  const spot = hotspotAt(pos.x, pos.y);
  if (spot) {
    state.sound.click();
    walkToHotspot(spot.id);
  }
}

function restart() {
  const fresh = newState();
  state.flags = fresh.flags;
  state.inv = fresh.inv;
  state.pip = fresh.pip;
  state.dialogue = fresh.dialogue;
  state.hoverId = null;
  state.pending = null;
  state.startedAt = performance.now();
  say(state.dialogue, 'Pip', 'Again, then. The lamp won’t light itself — and midnight won’t wait.');
}

// ------------------------------------------------------------------- input

const input = makeInput(canvas, {
  inventory: () => state.inv,
  sound: () => state.sound,
  onClick: onCanvasClick,
  onHotspot: (id) => {
    if (dialogueBusy(state.dialogue)) {
      advanceDialogue(state.dialogue);
      return;
    }
    walkToHotspot(id);
  },
  onEscape: () => {
    if (dialogueBusy(state.dialogue)) advanceDialogue(state.dialogue);
    state.inv.selected = null;
  },
  onMute: () => {
    state.muted = state.sound.toggleMute();
  },
  onSlotKey: (index) => {
    const slots = slotRects(state.inv);
    const slot = slots[index];
    if (slot) state.inv.selected = state.inv.selected === slot.id ? null : slot.id;
  },
});

// -------------------------------------------------------------------- loop

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = state.shot ? state.shot.frozenTime : now / 1000;

  // Pip walks; arriving runs whatever he walked to.
  const wasWalking = state.pip.walking;
  walkPip(state.pip, dt, () => state.sound.step());
  if (wasWalking && !state.pip.walking && state.pending) {
    const id = state.pending;
    state.pending = null;
    actOnHotspot(id);
  }
  tickDialogue(state.dialogue, dt);

  render(t);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ render

function render(t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintRoom(ctx, t, state.flags.lampLit, state.flags.chestOpen);

  // The moon letter, waiting on the desk until Pip takes it.
  if (!state.flags.letterTaken) {
    const bob = Math.sin(t * 2) * 2;
    const lx = 946;
    const ly = 452 + bob;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(-0.06);
    ctx.fillStyle = 'rgba(247, 201, 72, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8ddc0';
    ctx.fillRect(-17, -11, 34, 22);
    ctx.strokeStyle = '#8a7a55';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-17, -11, 34, 22);
    ctx.beginPath();
    ctx.moveTo(-17, -11);
    ctx.lineTo(0, 2);
    ctx.lineTo(17, -11);
    ctx.stroke();
    ctx.fillStyle = '#3a5a9a';
    ctx.beginPath();
    ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // The flint, glinting in the open chest.
  if (state.flags.chestOpen && !state.flags.flintTaken) {
    const glint = 0.5 + Math.sin(t * 3) * 0.3;
    ctx.fillStyle = `rgba(247, 201, 72, ${glint})`;
    ctx.beginPath();
    ctx.moveTo(660, 520);
    ctx.lineTo(666, 530);
    ctx.lineTo(660, 540);
    ctx.lineTo(654, 530);
    ctx.closePath();
    ctx.fill();
  }

  drawBram(ctx, t, state.flags.bramSoft);
  drawCat(ctx, t, state.flags.catPetted);
  drawPip(ctx, state.pip, t);

  // Hover: a warm ring and a label on the hotspot under the mouse, or the
  // staged one in a screenshot.
  const hovered = state.hoverId || (input.hoverHotspot ? input.hoverHotspot.id : null);
  const focused = input.focusedHotspot ? input.focusedHotspot.id : null;
  const shown = hovered || focused;
  if (shown) {
    const spot = HOTSPOTS.find((s) => s.id === shown);
    if (spot) {
      const pulse = 0.55 + Math.sin(t * 4) * 0.2;
      ctx.save();
      ctx.strokeStyle = `rgba(247, 201, 72, ${pulse})`;
      ctx.lineWidth = focused && !hovered ? 2 : 3;
      if (focused && !hovered) ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 14);
      ctx.stroke();
      ctx.restore();
      // Label above the hotspot.
      ctx.save();
      ctx.font = 'bold 16px Georgia, serif';
      const label = hotspotLabel(shown);
      const lw = ctx.measureText(label).width + 24;
      const lx = Math.max(8, Math.min(VIEW_W - lw - 8, spot.x + spot.w / 2 - lw / 2));
      const ly = Math.max(34, spot.y - 34);
      ctx.fillStyle = 'rgba(12, 16, 34, 0.9)';
      ctx.strokeStyle = '#c9a45c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, 26, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f2e8d0';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx + lw / 2, ly + 18);
      ctx.restore();
    }
  }

  drawDialogue(ctx, state.dialogue);
  drawInventory(ctx, state.inv, input.hoverSlot);

  // Title and the creeping clock, top left; mute, top right.
  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 34, 0.65)';
  ctx.beginPath();
  ctx.roundRect(14, 14, 330, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('GULL ROCK LIGHT', 28, 38);
  ctx.fillStyle = '#cbbd97';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(`Light the lamp before midnight — ${clockText(state.flags)}`, 28, 57);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 34, 0.65)';
  ctx.beginPath();
  ctx.roundRect(1210, 14, 40, 40, 8);
  ctx.fill();
  ctx.fillStyle = state.muted ? '#8a7a55' : '#e8c98a';
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? '✕' : '♪', 1230, 42);
  ctx.restore();

  // The selected item rides the cursor.
  if (state.inv.selected) {
    const item = ITEMS[state.inv.selected];
    ctx.save();
    ctx.fillStyle = 'rgba(12, 16, 34, 0.85)';
    ctx.strokeStyle = '#f7c948';
    ctx.lineWidth = 1.5;
    const label = `Using: ${item.name}`;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const x = Math.max(8, Math.min(VIEW_W - w - 8, input.mouse.x + 14));
    const y = Math.max(8, Math.min(VIEW_H - 34, input.mouse.y + 16));
    ctx.beginPath();
    ctx.roundRect(x, y, w, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2e8d0';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + 18);
    ctx.restore();
  }

  // The win banner, once the lamp is lit and its lines are heard.
  if (state.flags.won) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 26, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const bw = 620;
    const bh = 210;
    const bx = (VIEW_W - bw) / 2;
    const by = 250;
    ctx.fillStyle = '#141b31';
    ctx.strokeStyle = '#f7c948';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7c948';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS LIT', VIEW_W / 2, by + 58);
    ctx.fillStyle = '#f2e8d0';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('Gull Rock shines again, and the ships will find their way home.', VIEW_W / 2, by + 98);
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillStyle = '#cbbd97';
    const mins = Math.max(1, Math.round((performance.now() - state.startedAt) / 60000));
    ctx.fillText(`Pip lit the lamp in ${state.flags.clicks} clicks and about ${mins} minute${mins === 1 ? '' : 's'}.`, VIEW_W / 2, by + 130);
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath();
    ctx.roundRect(540, 560, 200, 60, 10);
    ctx.fill();
    ctx.fillStyle = '#241a08';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('PLAY AGAIN', VIEW_W / 2, 597);
    ctx.restore();
  }

  // Opening line, once, so a first-time player is never left guessing.
  if (!state.opened) {
    state.opened = true;
    if (!state.shot) {
      say(state.dialogue, 'Pip', 'Eleven twenty, and the great lamp is still dark. Bram won’t talk, the chest is locked — and midnight is coming.');
    }
  }
}

requestAnimationFrame(frame);
