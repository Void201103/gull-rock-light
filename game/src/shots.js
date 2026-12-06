// Gull Rock Light — staged states for screenshots. A `?shot=` query makes
// the game open in one of its story moments, so the screenshots are real
// renders of the game's own code: the same scene, dialogue and inventory a
// player would see at that point. Time is frozen while a shot is staged, so
// the flame and the sea never move between takes.
//
//   ?shot=cover   both objects in the pockets, Bram softened, the lamp waiting
//   ?shot=letter  the moon letter on the desk, Pip beside it
//   ?shot=chest   the sea-chest open, the flint just found
//   ?shot=lit     the great lamp burning, the win banner up

import { giveItem } from './inventory.js';
import { say, sayMany } from './dialogue.js';

const STAGES = {
  cover(state) {
    const { flags, inv, pip, dialogue } = state;
    flags.letterTaken = true;
    flags.letterGiven = true;
    flags.bramSoft = true;
    flags.chestOpen = true;
    flags.flintTaken = true;
    giveItem(inv, 'letter');
    giveItem(inv, 'flint');
    // The letter was given, so it leaves the pockets again — keep the flint
    // and a second keepsake: Bram's own brass compass, found in the chest.
    takeLetterBack(state);
    pip.x = 1000;
    pip.targetX = 1000;
    pip.facing = -1;
    say(dialogue, 'Bram', 'Light her, Pip, and mind the wick. The ships are waiting.');
    state.hoverId = 'lamp';
  },

  letter(state) {
    const { pip, dialogue } = state;
    pip.x = 900;
    pip.targetX = 900;
    pip.facing = 1;
    say(dialogue, 'Pip', 'A moon letter, sealed with blue wax. Bram’s sister writes every winter.');
    state.hoverId = 'letter';
  },

  chest(state) {
    const { flags, inv, pip, dialogue } = state;
    flags.letterTaken = true;
    flags.letterGiven = true;
    flags.bramSoft = true;
    flags.chestOpen = true;
    flags.flintTaken = true;
    giveItem(inv, 'flint');
    pip.x = 800;
    pip.targetX = 800;
    pip.facing = -1;
    sayMany(dialogue, [
      ['Pip', 'Inside: coils of rope, a brass compass… and the flint, wrapped in oilcloth, dry as bone.'],
      ['Bram', 'That flint lit this lamp forty winters, boy. It’ll not fail you now.'],
    ]);
    state.hoverId = 'chest';
  },

  lit(state) {
    const { flags, inv, pip } = state;
    flags.bramSoft = true;
    flags.chestOpen = true;
    flags.flintTaken = true;
    flags.lampLit = true;
    flags.won = true;
    giveItem(inv, 'flint');
    pip.x = 1000;
    pip.targetX = 1000;
    pip.facing = -1;
    state.hoverId = 'lamp';
  },
};

// The cover shows two objects in the inventory: the flint, and the brass
// compass Bram pressed into Pip's hand when the chest opened.
function takeLetterBack(state) {
  const { inv } = state;
  inv.items = inv.items.filter((id) => id !== 'letter');
  if (!inv.items.includes('compass')) inv.items.push('compass');
}

export function applyShot(state) {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name || !STAGES[name]) return null;
  STAGES[name](state);
  // The staged line shows whole: a screenshot is a finished moment, not a
  // typewriter caught mid-sentence.
  if (state.dialogue.active) {
    state.dialogue.shown = state.dialogue.full.length;
    state.dialogue.done = true;
  }
  // Freeze the clock: the same staged moment renders identically every time.
  return { name, frozenTime: 1.2 };
}

export function isShotMode() {
  return new URLSearchParams(window.location.search).has('shot');
}
