// Gull Rock Light — the puzzle. One room, one chain of story, solved by
// listening rather than by combining everything with everything:
//   the moon letter softens Bram → the sea-chest opens → the flint strikes
//   the lamp. Bram and Mackerel remember what you did; wrong pairings get
//   their own answers instead of a shrug.

import { giveItem, hasItem, takeItem } from './inventory.js';
import { sayMany } from './dialogue.js';

// Where Pip stands to use each hotspot, and the hotspot's hit box.
export const HOTSPOTS = [
  { id: 'window', label: 'The round window', x: 500, y: 70, w: 280, h: 220, walkTo: 640 },
  { id: 'lamp', label: 'The great lamp', x: 1050, y: 120, w: 190, h: 380, walkTo: 1000 },
  { id: 'bram', label: 'Old Bram', x: 150, y: 400, w: 190, h: 250, walkTo: 360 },
  { id: 'letter', label: 'A moon letter', x: 850, y: 430, w: 180, h: 110, walkTo: 900 },
  { id: 'chest', label: 'The sea-chest', x: 560, y: 520, w: 200, h: 120, walkTo: 800 },
  { id: 'cat', label: 'Mackerel the cat', x: 380, y: 598, w: 180, h: 90, walkTo: 480 },
];

export function hotspotAt(px, py) {
  for (const h of HOTSPOTS) {
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
  }
  return null;
}

export function makeFlags() {
  return {
    letterTaken: false,
    letterGiven: false,
    bramSoft: false,
    chestOpen: false,
    flintTaken: false,
    lampLit: false,
    catPetted: false,
    windowSeen: false,
    won: false,
    clicks: 0,
    minutes: 0, // minutes past 11:20 PM; the night presses on, gently
  };
}

export function clockText(flags) {
  const total = 20 + flags.minutes;
  const hour = 11 + Math.floor(total / 60);
  const min = total % 60;
  const shownHour = hour > 12 ? hour - 12 : hour;
  return `${shownHour}:${String(min).padStart(2, '0')} PM`;
}

// The one entry point for a hotspot click: Pip walks there first, then this
// runs. `say` is the dialogue helper, `sfx` the sound bank.
export function interact(state, hotspotId, say, sfx) {
  const { flags, inv, dialogue } = state;
  flags.minutes += 1;

  if (hotspotId === 'letter') {
    if (!flags.letterTaken) {
      flags.letterTaken = true;
      giveItem(inv, 'letter');
      sfx.paper();
      sfx.pickup();
      say(dialogue, 'Pip', 'A moon letter, sealed with blue wax. Bram’s sister writes every winter — and he never answers.');
    } else {
      say(dialogue, 'Pip', 'The desk is bare now, apart from the inkwell and Bram’s cold candle.');
    }
    return;
  }

  if (hotspotId === 'bram') {
    if (!flags.bramSoft) {
      if (hasItem(inv, 'letter')) {
        flags.letterGiven = true;
        flags.bramSoft = true;
        takeItem(inv, 'letter');
        sfx.paper();
        sayMany(dialogue, [
          ['Pip', 'Bram — it’s from your sister. She writes that the gulls came back early this year.'],
          ['Bram', '…From my sister? Let me see that. Hmph. “The gulls came back early.” She always did notice.'],
          ['Bram', 'Well. You’ve a kind heart, boy. Take the key — the flint’s in my sea-chest, wrapped in oilcloth.'],
          ['Pip', 'Thank you, Bram. I’ll have her lit before midnight, I promise.'],
        ]);
      } else {
        sayMany(dialogue, [
          ['Bram', 'No light tonight, boy. My chest stays shut and so does my heart.'],
          ['Pip', '(He’s not angry, exactly. He’s lonely. Something from home might soften him…)'],
        ]);
      }
    } else if (!flags.flintTaken) {
      sayMany(dialogue, [
        ['Bram', 'The chest, boy. Flint’s in there. Mind you wrap your hand — it bites cold.'],
        ['Pip', 'On it. And Bram — thank you.'],
      ]);
    } else if (!flags.lampLit) {
      say(dialogue, 'Bram', 'Go on, then. Strike her. A lamp lit by a kind hand burns brighter — my mother said so.');
    } else {
      say(dialogue, 'Bram', 'There she burns. Gull Rock shines again, and so do you, Pip.');
    }
    return;
  }

  if (hotspotId === 'chest') {
    if (!flags.bramSoft) {
      sfx.denied();
      say(dialogue, 'Pip', 'Locked tight. Bram keeps the key — and his temper — close.');
    } else if (!flags.chestOpen) {
      flags.chestOpen = true;
      flags.flintTaken = true;
      giveItem(inv, 'flint');
      sfx.chest();
      sfx.pickup();
      sayMany(dialogue, [
        ['Pip', 'Inside: coils of rope, a brass compass… and the flint, wrapped in oilcloth, dry as bone.'],
        ['Bram', 'That flint lit this lamp forty winters, boy. It’ll not fail you now.'],
      ]);
    } else {
      say(dialogue, 'Pip', 'Rope, a compass, and the smell of salt and old summers. Nothing else I need in here.');
    }
    return;
  }

  if (hotspotId === 'lamp') {
    if (flags.lampLit) {
      say(dialogue, 'Pip', 'The great lamp burns warm and steady. Ships will find their way home tonight.');
    } else if (!hasItem(inv, 'flint')) {
      say(dialogue, 'Pip', 'The great lamp, cold and dark. The wick is dry as old rope — it needs a spark, and I’ve none.');
    } else {
      lightTheLamp(state, say, sfx);
    }
    return;
  }

  if (hotspotId === 'cat') {
    if (!flags.catPetted) {
      flags.catPetted = true;
      sfx.purr();
      sayMany(dialogue, [
        ['Mackerel', 'Purrrr.'],
        ['Pip', 'Mackerel purrs like a small engine. She approves of you. Probably.'],
      ]);
    } else if (flags.lampLit) {
      say(dialogue, 'Mackerel', 'Purrrr. Mackerel settles by the lamplight, exactly where she belongs.');
    } else {
      say(dialogue, 'Pip', 'Mackerel has decided you may stay. High praise, from a cat.');
    }
    return;
  }

  if (hotspotId === 'window') {
    if (!flags.windowSeen) {
      flags.windowSeen = true;
      sayMany(dialogue, [
        ['Pip', 'The moon hangs over Gull Rock like a silver coin. Somewhere out there, ships are waiting for the light.'],
        ['Pip', 'Before midnight, Bram says. The lamp must burn before midnight.'],
      ]);
    } else {
      say(dialogue, 'Pip', 'Still dark out there. The ships are waiting. So am I, I suppose.');
    }
  }
}

// Using a carried item on a hotspot: the story answers each pairing.
export function useItemOn(state, itemId, hotspotId, say, sfx) {
  const { flags, inv, dialogue } = state;
  flags.minutes += 1;

  if (itemId === 'letter' && hotspotId === 'bram') {
    interact(state, 'bram', say, sfx);
    return;
  }
  if (itemId === 'flint' && hotspotId === 'lamp') {
    lightTheLamp(state, say, sfx);
    return;
  }
  if (itemId === 'letter' && hotspotId === 'lamp') {
    say(dialogue, 'Pip', 'Paper burns, Pip. The lamp needs a spark, not a letter.');
    return;
  }
  if (itemId === 'letter' && hotspotId === 'chest') {
    say(dialogue, 'Pip', 'The letter is paper, not a key. Bram’s chest wants iron, not words.');
    return;
  }
  if (itemId === 'flint' && hotspotId === 'bram') {
    sfx.denied();
    say(dialogue, 'Bram', 'Not for my beard, boy. The flint’s for the lamp.');
    return;
  }
  if (itemId === 'flint' && hotspotId === 'chest') {
    say(dialogue, 'Pip', 'The chest is already open. The flint did its job getting here.');
    return;
  }
  if (itemId === 'flint' && hotspotId === 'cat') {
    say(dialogue, 'Pip', 'Mackerel sniffs the flint, sneezes once, and forgives me.');
    return;
  }
  if (itemId === 'letter' && hotspotId === 'cat') {
    say(dialogue, 'Pip', 'Mackerel bats at the wax seal, then loses interest. Cats are critics, not readers.');
    return;
  }
  say(dialogue, 'Pip', 'That doesn’t work here. The room keeps its secrets for the right moment.');
}

function lightTheLamp(state, say, sfx) {
  const { flags, dialogue } = state;
  flags.lampLit = true;
  sfx.strike();
  sfx.win();
  sayMany(dialogue, [
    ['Pip', '…There. A spark — and the wick catches, warm and gold.'],
    ['Bram', 'There she burns! Gull Rock shines again, boy. You did it.'],
    ['Mackerel', 'Purrrr.'],
  ]);
  // The win banner appears once the lamp's lines have been heard.
  dialogue.onEmpty = () => {
    flags.won = true;
  };
}
