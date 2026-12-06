// Gull Rock Light — talk. A small queue of spoken lines with a typewriter
// reveal: click (or Enter) to finish the line, again to hear the next one.
// Bram remembers what you have done, so his lines change as the story moves.

export function makeDialogue() {
  return {
    queue: [],
    speaker: '',
    full: '',
    shown: 0,
    active: false,
    done: false,
    // Called when the queue empties (lets the game resume walking/acting).
    onEmpty: null,
  };
}

export function say(dialogue, speaker, text) {
  dialogue.queue.push({ speaker, text });
  if (!dialogue.active) nextLine(dialogue);
}

export function sayMany(dialogue, lines) {
  for (const [speaker, text] of lines) dialogue.queue.push({ speaker, text });
  if (!dialogue.active) nextLine(dialogue);
}

function nextLine(dialogue) {
  const line = dialogue.queue.shift();
  if (!line) {
    dialogue.active = false;
    dialogue.speaker = '';
    dialogue.full = '';
    dialogue.shown = 0;
    if (dialogue.onEmpty) {
      const cb = dialogue.onEmpty;
      dialogue.onEmpty = null;
      cb();
    }
    return;
  }
  dialogue.active = true;
  dialogue.speaker = line.speaker;
  dialogue.full = line.text;
  dialogue.shown = 0;
  dialogue.done = false;
}

// Advance the typewriter by dt seconds; returns nothing.
export function tickDialogue(dialogue, dt) {
  if (!dialogue.active || dialogue.done) return;
  dialogue.shown = Math.min(dialogue.full.length, dialogue.shown + dt * 55);
  if (dialogue.shown >= dialogue.full.length) dialogue.done = true;
}

// A click while talking: finish the line, or move to the next one.
// Returns true when the click was swallowed by the dialogue.
export function advanceDialogue(dialogue) {
  if (!dialogue.active) return false;
  if (!dialogue.done) {
    dialogue.shown = dialogue.full.length;
    dialogue.done = true;
    return true;
  }
  nextLine(dialogue);
  return true;
}

export function dialogueBusy(dialogue) {
  return dialogue.active;
}

// Wrap text to a pixel width for the dialogue bar.
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const word of words) {
    const test = cur === '' ? word : `${cur} ${word}`;
    if (ctx.measureText(test).width > maxWidth && cur !== '') {
      lines.push(cur);
      cur = word;
    } else {
      cur = test;
    }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}

export function drawDialogue(ctx, dialogue) {
  if (!dialogue.active) return;
  const x = 110;
  const y = 652;
  const w = 1060;
  const h = 78;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 34, 0.92)';
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  // Speaker name on a little brass tab.
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.roundRect(x + 14, y - 14, 150, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#241a08';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(dialogue.speaker.toUpperCase(), x + 89, y + 4);
  // The line itself, revealed letter by letter.
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'left';
  const shownText = dialogue.full.slice(0, Math.floor(dialogue.shown));
  const lines = wrapText(ctx, shownText, w - 48);
  lines.forEach((line, i) => ctx.fillText(line, x + 24, y + 34 + i * 24));
  // A blinking "click to continue" hint once the line is complete.
  if (dialogue.done) {
    ctx.fillStyle = 'rgba(201, 164, 92, 0.9)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', x + w - 16, y + h - 10);
  }
  ctx.restore();
}
