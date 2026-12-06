// Gull Rock Light — mouse and keyboard. The canvas scales to its box, so
// every pointer position is mapped back into the game's 1280×800 space.
// Tab cycles the hotspots, Enter uses the focused one, Esc closes a line.

import { VIEW_W, VIEW_H } from './scene.js';
import { HOTSPOTS, hotspotAt } from './puzzles.js';
import { slotRects } from './inventory.js';

export function makeInput(canvas, hooks) {
  const input = {
    mouse: { x: -1, y: -1 },
    hoverHotspot: null,
    hoverSlot: null,
    focusIndex: -1,
    // A hotspot the keyboard has focused (drawn with a dashed outline).
    focusedHotspot: null,
  };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  function pickHover(pos) {
    input.hoverHotspot = hotspotAt(pos.x, pos.y);
    const slots = slotRects(hooks.inventory());
    input.hoverSlot = null;
    for (const slot of slots) {
      if (pos.x >= slot.x && pos.x <= slot.x + slot.w && pos.y >= slot.y && pos.y <= slot.y + slot.h) {
        input.hoverSlot = slot.id;
      }
    }
    canvas.style.cursor = input.hoverHotspot || input.hoverSlot ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    input.mouse = toGameCoords(event);
    pickHover(input.mouse);
  });

  canvas.addEventListener('mouseleave', () => {
    input.mouse = { x: -1, y: -1 };
    input.hoverHotspot = null;
    input.hoverSlot = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    hooks.sound().unlock();
    const pos = toGameCoords(event);
    hooks.onClick(pos);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      input.focusIndex = (input.focusIndex + 1) % HOTSPOTS.length;
      input.focusedHotspot = HOTSPOTS[input.focusIndex];
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (input.focusedHotspot) {
        event.preventDefault();
        hooks.onHotspot(input.focusedHotspot.id);
      } else {
        hooks.onClick(input.mouse);
      }
      return;
    }
    if (event.key === 'Escape') {
      hooks.onEscape();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
    }
    if (event.key >= '1' && event.key <= '9') {
      hooks.onSlotKey(Number(event.key) - 1);
    }
  });

  return input;
}
