// Gull Rock Light — the people (and cat) of the room. Pip walks to whatever
// you click; Bram dozes in his armchair until the moon letter wakes his heart;
// Mackerel the tabby supervises from the rug and remembers being petted.

export function makePip() {
  return {
    x: 640,
    y: 630,
    targetX: 640,
    facing: 1,
    walking: false,
    bob: 0,
    stepAt: 0,
  };
}

// Move Pip toward his target; returns true on the step frames (for footstep
// sounds) and sets walking false when he arrives.
export function walkPip(pip, dt, onStep) {
  const speed = 265;
  const dx = pip.targetX - pip.x;
  if (Math.abs(dx) < 3) {
    pip.x = pip.targetX;
    pip.walking = false;
    return;
  }
  pip.walking = true;
  pip.facing = dx > 0 ? 1 : -1;
  const move = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  pip.x += move;
  pip.bob += dt * 11;
  if (Math.floor(pip.bob / Math.PI) !== Math.floor((pip.bob - dt * 11) / Math.PI)) {
    if (onStep) onStep();
  }
  if (Math.abs(pip.targetX - pip.x) < 3) {
    pip.x = pip.targetX;
    pip.walking = false;
  }
}

function limb(ctx, x, y, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawPip(ctx, pip, t) {
  const x = pip.x;
  const y = pip.y;
  const bob = pip.walking ? Math.abs(Math.sin(pip.bob)) * 4 : Math.sin(t * 1.6) * 1.2;
  const f = pip.facing;
  ctx.save();
  ctx.translate(x, y - bob);
  // Soft shadow on the floorboards.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs: two dark strides when walking, still when standing.
  const swing = pip.walking ? Math.sin(pip.bob) * 10 : 0;
  limb(ctx, -4, -34, -8 + swing, 0, 7, '#2c2c3a');
  limb(ctx, 4, -34, 8 - swing, 0, 7, '#2c2c3a');
  // Blue apprentice coat.
  ctx.fillStyle = '#2e5d8a';
  ctx.beginPath();
  ctx.moveTo(-13, -68);
  ctx.quadraticCurveTo(0, -76, 13, -68);
  ctx.lineTo(16, -34);
  ctx.lineTo(-16, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(-16, -40, 32, 3);
  ctx.fillRect(-2, -68, 4, 30);
  // Arms.
  const armSwing = pip.walking ? Math.sin(pip.bob) * 7 : Math.sin(t * 1.6) * 2;
  limb(ctx, -12, -62, -18 + armSwing, -40, 6, '#2e5d8a');
  limb(ctx, 12, -62, 18 - armSwing, -40, 6, '#2e5d8a');
  // Head, cap and a hopeful face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -80, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#274b6d';
  ctx.beginPath();
  ctx.arc(0, -84, 12.5, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -86, 26, 4);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(4 * f, -81, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(3 * f, -75, 3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

export function drawBram(ctx, t, soft) {
  // The old keeper, asleep in his armchair — or awake and listening, once
  // the moon letter has done its work.
  const x = 240;
  const y = 620;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 74, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Armchair: deep red, worn.
  ctx.fillStyle = '#6d2a2a';
  ctx.beginPath();
  ctx.moveTo(-72, -150);
  ctx.quadraticCurveTo(-78, -190, -60, -196);
  ctx.lineTo(52, -196);
  ctx.quadraticCurveTo(74, -190, 70, -150);
  ctx.lineTo(70, -40);
  ctx.lineTo(-72, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d3434';
  ctx.fillRect(-72, -120, 20, 80);
  ctx.fillRect(52, -120, 20, 80);
  ctx.fillStyle = '#5a2020';
  ctx.fillRect(-72, -48, 144, 10);
  // A blanket over his knees.
  ctx.fillStyle = '#4a6b4f';
  ctx.beginPath();
  ctx.moveTo(-58, -70);
  ctx.quadraticCurveTo(0, -88, 58, -70);
  ctx.lineTo(52, -40);
  ctx.lineTo(-52, -40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8c98a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-58, -70);
  ctx.quadraticCurveTo(0, -88, 58, -70);
  ctx.stroke();
  // Bram himself: round, bearded, capped.
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.ellipse(0, -128, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -168, 22, 0, Math.PI * 2);
  ctx.fill();
  // White beard, long and proud.
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(-16, -158);
  ctx.quadraticCurveTo(-20, -128, -6, -118);
  ctx.quadraticCurveTo(6, -112, 14, -124);
  ctx.quadraticCurveTo(20, -138, 18, -158);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(2, -150, 10, 0, Math.PI * 2);
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#2e4a2e';
  ctx.beginPath();
  ctx.arc(2, -184, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-19, -186, 42, 5);
  // Eyes: closed while he dozes, open and kind once softened.
  if (soft) {
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-6, -170, 2.2, 0, Math.PI * 2);
    ctx.arc(10, -170, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, -158, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    const breathe = Math.sin(t * 0.9) * 1.5;
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -170);
    ctx.lineTo(-2, -170);
    ctx.moveTo(6, -170);
    ctx.lineTo(14, -170);
    ctx.stroke();
    // A soft snore puff, drifting up.
    const puff = (t * 0.5) % 1;
    ctx.fillStyle = `rgba(220, 230, 255, ${0.35 * (1 - puff)})`;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('z', 34, -196 - puff * 26);
    ctx.fillText('z', 44, -204 - puff * 30);
    void breathe;
  }
  // A book, face down on his lap.
  ctx.fillStyle = '#7a2e2e';
  ctx.save();
  ctx.translate(-34, -84);
  ctx.rotate(-0.3);
  ctx.fillRect(0, 0, 30, 20);
  ctx.restore();
  ctx.restore();
}

export function drawCat(ctx, t, petted) {
  // Mackerel: an orange tabby curled on the rug, tail flicking.
  const x = 470;
  const y = 640;
  const flick = Math.sin(t * 2.2) * 6;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 44, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail, curled around, flicking at the tip.
  ctx.strokeStyle = '#c47a2e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-52, -6, -46, -20 + flick * 0.3);
  ctx.stroke();
  ctx.strokeStyle = '#8a4d1a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-44, -16);
  ctx.quadraticCurveTo(-48, -20, -46, -20 + flick * 0.3);
  ctx.stroke();
  // Body: a curled loaf.
  ctx.fillStyle = '#d88a3a';
  ctx.beginPath();
  ctx.ellipse(0, -8, 40, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a35a1a';
  ctx.lineWidth = 3;
  for (const sx of [-24, -8, 8, 24]) {
    ctx.beginPath();
    ctx.moveTo(sx, -26);
    ctx.quadraticCurveTo(sx + 4, -12, sx, 2);
    ctx.stroke();
  }
  // Head, tucked against the body, one ear up.
  ctx.fillStyle = '#d88a3a';
  ctx.beginPath();
  ctx.arc(30, -20, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, -32);
  ctx.lineTo(24, -44);
  ctx.lineTo(30, -33);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(32, -33);
  ctx.lineTo(38, -44);
  ctx.lineTo(42, -32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c98a';
  ctx.beginPath();
  ctx.arc(24, -28, 3, 0, Math.PI * 2);
  ctx.arc(36, -28, 3, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: shut in a doze, or one green eye open after a petting.
  if (petted) {
    ctx.fillStyle = '#2e6b34';
    ctx.beginPath();
    ctx.arc(38, -21, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(38, -21, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#5a3410';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(34, -21);
    ctx.quadraticCurveTo(38, -19, 42, -21);
    ctx.stroke();
  }
  // Pink nose and a whisker or two.
  ctx.fillStyle = '#c96a7a';
  ctx.beginPath();
  ctx.moveTo(44, -16);
  ctx.lineTo(48, -14);
  ctx.lineTo(44, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 220, 190, 0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(46, -15);
  ctx.lineTo(58, -18);
  ctx.moveTo(46, -13);
  ctx.lineTo(58, -11);
  ctx.stroke();
  ctx.restore();
}
