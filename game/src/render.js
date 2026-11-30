// Canvas rendering: the dusk arena, articulated fighters posed by their
// combat state, health and meter bars, round pips, timer, and banners.

import { ARENA, FIGHTER, MOVES } from './config.js';

export function drawArena(ctx, frame) {
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  sky.addColorStop(0, '#2b1d4d');
  sky.addColorStop(0.55, '#7a3b5e');
  sky.addColorStop(1, '#e08a4c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);

  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(480, 300, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3a2757';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.lineTo(180, 290);
  ctx.lineTo(340, 400);
  ctx.lineTo(560, 270);
  ctx.lineTo(760, 400);
  ctx.lineTo(960, 300);
  ctx.lineTo(960, 470);
  ctx.lineTo(0, 470);
  ctx.fill();

  ctx.fillStyle = '#241a33';
  ctx.fillRect(120, 300, 16, 170);
  ctx.fillRect(824, 300, 16, 170);
  ctx.fillRect(96, 284, 768, 16);
  ctx.fillRect(150, 330, 660, 10);

  // Paper lanterns sway from the beam, each with a warm halo.
  for (let i = 0; i < 7; i += 1) {
    const lx = 170 + i * 103 + Math.sin(frame / 26 + i * 1.7) * 3;
    const ly = 316 + (i % 2) * 10;
    const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
    halo.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
    halo.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, ly, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#191024';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, 300);
    ctx.lineTo(lx, ly - 12);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#ff9d5c' : '#ffd98a';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a3b2e';
    ctx.fillRect(lx - 5, ly - 16, 10, 4);
    ctx.fillRect(lx - 5, ly + 12, 10, 4);
  }

  ctx.fillStyle = 'rgba(255, 240, 210, 0.85)';
  for (let i = 0; i < 40; i += 1) {
    const sx = (i * 137) % ARENA.width;
    const sy = (i * 61) % 150;
    ctx.fillRect(sx, sy, 2, 2);
  }

  ctx.fillStyle = '#191024';
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 53) % ARENA.width;
    const bob = Math.sin(frame / 18 + i) * 2;
    ctx.beginPath();
    ctx.arc(x, 438 + bob + (i % 3) * 7, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const floor = ctx.createLinearGradient(0, ARENA.floorY, 0, ARENA.height);
  floor.addColorStop(0, '#6b4632');
  floor.addColorStop(1, '#3d2718');
  ctx.fillStyle = floor;
  ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
  ctx.strokeStyle = 'rgba(255, 200, 130, 0.35)';
  for (let x = 40; x < ARENA.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, ARENA.floorY);
    ctx.lineTo(x - 18, ARENA.height);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffb35c';
  ctx.fillRect(0, ARENA.floorY - 3, ARENA.width, 4);
}

function limb(ctx, x1, y1, x2, y2, x3, y3, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.stroke();
}

export function drawFighter(ctx, fighter, frame) {
  const p = fighter.palette;
  const x = fighter.x;
  const groundY = fighter.y;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(1.32, 1.32);
  ctx.translate(-x, -groundY);
  const bounce = fighter.ko ? 0 : Math.sin(frame / 9 + (fighter.facing > 0 ? 0 : 2)) * 2.5;
  const hipY = groundY - 56 + bounce;
  const chestY = groundY - 96 + bounce;
  const headY = groundY - 112 + bounce;
  const f = fighter.facing;

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, ARENA.floorY + 8, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (fighter.ko) {
    ctx.fillStyle = p.body;
    ctx.beginPath();
    ctx.ellipse(x, ARENA.floorY - 12, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.arc(x + f * 56, ARENA.floorY - 14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const flash = fighter.flash > 0;
  const body = flash ? '#ffffff' : p.body;
  const dark = flash ? '#dddddd' : p.dark;

  let leadHand = [x + f * 26, chestY + 12];
  let leadElbow = [x + f * 14, chestY + 20];
  let backHand = [x - f * 18, chestY + 16];
  let leadFoot = [x + f * 24, groundY];
  let leadKnee = [x + f * 14, hipY + 26];
  let backFoot = [x - f * 26, groundY];
  let backKnee = [x - f * 12, hipY + 26];

  if (fighter.attack === 'jab') {
    const move = MOVES.jab;
    const t = Math.min(1, fighter.attackFrame / move.startup);
    leadHand = [x + f * (26 + 44 * t), chestY + 8];
    leadElbow = [x + f * (16 + 20 * t), chestY + 14];
  } else if (fighter.attack === 'kick') {
    const move = MOVES.kick;
    const t = Math.min(1, fighter.attackFrame / move.startup);
    leadFoot = [x + f * (24 + 66 * t), groundY - 44 * t];
    leadKnee = [x + f * (14 + 34 * t), hipY + 18 - 16 * t];
  } else if (fighter.attack === 'fireball') {
    leadHand = [x + f * 34, chestY + 4];
    backHand = [x + f * 30, chestY + 16];
  } else if (fighter.blocking) {
    leadHand = [x + f * 18, chestY + 2];
    backHand = [x + f * 16, chestY + 22];
    ctx.strokeStyle = 'rgba(255, 235, 170, 0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + f * 16, chestY + 14, 30, -1.1, 1.1, f < 0);
    ctx.stroke();
  }
  if (fighter.airborne) {
    leadFoot = [x + f * 20, groundY - 22];
    backFoot = [x - f * 16, groundY - 12];
  }

  limb(ctx, x, hipY, backKnee[0], backKnee[1], backFoot[0], backFoot[1], dark, 11);
  limb(ctx, x, hipY, leadKnee[0], leadKnee[1], leadFoot[0], leadFoot[1], dark, 11);
  ctx.strokeStyle = body;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(x + f * 4, chestY);
  ctx.stroke();
  ctx.strokeStyle = p.belt;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 10, hipY - 2);
  ctx.lineTo(x + 10, hipY - 2);
  ctx.stroke();
  limb(ctx, x + f * 4, chestY + 4, leadElbow[0], leadElbow[1], leadHand[0], leadHand[1], body, 10);
  limb(ctx, x + f * 4, chestY + 4, x - f * 10, chestY + 18, backHand[0], backHand[1], body, 10);
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(x + f * 6, headY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.belt;
  ctx.fillRect(x + f * 6 - 12, headY - 10, 24, 5);
  ctx.fillRect(x - f * 8, headY - 8, f * -14, 4);

  if (flash) {
    // Impact starburst at the chest so a landed hit reads at a glance.
    const ix = x + f * 10;
    const iy = chestY + 16;
    ctx.fillStyle = 'rgba(255, 240, 180, 0.95)';
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2 + frame / 7;
      const r = i % 2 ? 12 : 30;
      const px = ix + Math.cos(angle) * r;
      const py = iy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawFireball(ctx, ball, frame) {
  const pulse = 1 + Math.sin(frame / 3) * 0.15;
  const dir = ball.vx ? Math.sign(ball.vx) : 1;
  for (let i = 4; i >= 1; i -= 1) {
    ctx.fillStyle = `rgba(255, 150, 60, ${0.1 + (4 - i) * 0.05})`;
    ctx.beginPath();
    ctx.arc(ball.x - dir * i * 15, ball.y + Math.sin(frame / 4 + i) * 3, ball.radius * (1 - i * 0.14), 0, Math.PI * 2);
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(ball.x, ball.y, 2, ball.x, ball.y, ball.radius * 2.4 * pulse);
  glow.addColorStop(0, '#fff3c4');
  glow.addColorStop(0.4, '#ffb35c');
  glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius * 2.4 * pulse, 0, Math.PI * 2);
  ctx.fill();
}

export function drawParticles(ctx, particles) {
  for (const particle of particles) {
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = Math.max(0, particle.life / 18);
    ctx.fillRect(particle.x - 3, particle.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
}

function healthBar(ctx, x, y, width, fighter, flip) {
  ctx.fillStyle = '#14101f';
  ctx.fillRect(x - 3, y - 3, width + 6, 24);
  ctx.fillStyle = '#5e2430';
  ctx.fillRect(x, y, width, 18);
  const filled = (fighter.health / FIGHTER.maxHealth) * width;
  const gradient = ctx.createLinearGradient(x, y, x + width, y);
  gradient.addColorStop(0, '#ffd98a');
  gradient.addColorStop(1, '#7ee787');
  ctx.fillStyle = gradient;
  ctx.fillRect(flip ? x + width - filled : x, y, filled, 18);
  ctx.fillStyle = '#f3ead8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(fighter.name, flip ? x + width : x, y - 8);
  ctx.fillStyle = '#14101f';
  ctx.fillRect(x - 3, y + 22, width + 6, 12);
  ctx.fillStyle = '#4cc9f0';
  const meterWidth = (fighter.meter / FIGHTER.maxMeter) * width;
  ctx.fillRect(flip ? x + width - meterWidth : x, y + 24, meterWidth, 8);
  for (let i = 0; i < fighter.roundWins; i += 1) {
    ctx.fillStyle = '#ffb35c';
    ctx.beginPath();
    ctx.arc(flip ? x + width - 10 - i * 22 : x + 10 + i * 22, y + 48, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawHud(ctx, left, right, secondsLeft, roundNumber) {
  healthBar(ctx, 28, 34, 360, left, false);
  healthBar(ctx, ARENA.width - 388, 34, 360, right, true);
  ctx.fillStyle = '#14101f';
  ctx.fillRect(ARENA.width / 2 - 34, 22, 68, 52);
  ctx.fillStyle = '#ffb35c';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, secondsLeft)), ARENA.width / 2, 62);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f3ead8';
  ctx.fillText(`ROUND ${roundNumber}`, ARENA.width / 2, 96);
}

export function drawBanner(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(20, 16, 31, 0.55)';
  ctx.fillRect(0, 190, ARENA.width, 150);
  ctx.fillStyle = '#ffb35c';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, ARENA.width / 2, 262);
  if (subtitle) {
    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = '#f3ead8';
    ctx.fillText(subtitle, ARENA.width / 2, 302);
  }
}
