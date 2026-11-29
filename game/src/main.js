// Ember Clash match flow: title, round intro, fighting with a 60-second
// clock, round and match winners, hit particles, and mouse controls.

import { MOVES, ROUND } from './config.js';
import { Fighter, Fireball } from './fighters.js';
import { cpuInput, endFrame, installKeyboard, playerOneInput, playerTwoInput } from './input.js';
import { drawArena, drawBanner, drawFighter, drawFireball, drawHud, drawParticles } from './render.js';
import { shotScene, stageShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const ember = new Fighter('EMBER', 250, 1, { body: '#ff8a5c', dark: '#a03d2a', skin: '#f2c094', belt: '#ffd98a' });
const tide = new Fighter('TIDE', 710, -1, { body: '#6fd3ff', dark: '#2a5d8a', skin: '#e8b48c', belt: '#eaf6ff' });

const match = {
  fighters: [ember, tide],
  phase: 'title',
  phaseFrame: 0,
  frame: 0,
  roundNumber: 1,
  secondsLeft: ROUND.seconds,
  winner: null,
  roundWinner: null,
  cpuPlayerTwo: false,
  fireballs: [],
  particles: [],
  hitstop: 0,
  spawnFireball(owner) {
    this.fireballs.push(new Fireball(owner));
  },
  burst(x, y, color) {
    for (let i = 0; i < 16; i += 1) {
      this.particles.push({
        x, y,
        vx: (Math.sin(i * 2.4) * 3.2),
        vy: (Math.cos(i * 1.7) * 2.6) - 1,
        life: 18,
        color,
      });
    }
  },
};

function startMatch() {
  ember.roundWins = 0;
  tide.roundWins = 0;
  match.roundNumber = 1;
  match.winner = null;
  startRound();
}

function startRound() {
  ember.resetForRound();
  tide.resetForRound();
  match.fireballs = [];
  match.particles = [];
  match.secondsLeft = ROUND.seconds;
  match.roundWinner = null;
  match.phase = 'intro';
  match.phaseFrame = 0;
}

function endRound(winner, reason) {
  match.roundWinner = winner;
  winner.roundWins += 1;
  match.phase = winner.roundWins >= ROUND.winsNeeded ? 'matchEnd' : 'roundEnd';
  if (match.phase === 'matchEnd') match.winner = winner;
  match.phaseFrame = 0;
  match.endReason = reason;
}

function resolveStrike(attacker, defender) {
  if (!attacker.strikeConnects(defender)) return;
  attacker.hitDone = true;
  const move = MOVES[attacker.attack];
  const result = defender.takeHit(move.damage, move.pushback, attacker.facing);
  attacker.meter = Math.min(100, attacker.meter + move.meterGain);
  match.burst(defender.x, defender.y - 84, result === 'blocked' ? '#fff3c4' : '#ffd98a');
  match.hitstop = result === 'blocked' ? 2 : 4;
  if (result === 'ko') endRound(attacker, 'K.O.');
}

function updateFight() {
  const [left, right] = match.fighters;
  const leftInput = playerOneInput();
  const rightInput = match.cpuPlayerTwo ? cpuInput(right, left, match.frame) : playerTwoInput();
  left.update(leftInput, right, (owner) => match.spawnFireball(owner));
  right.update(rightInput, left, (owner) => match.spawnFireball(owner));
  resolveStrike(left, right);
  resolveStrike(right, left);

  for (const ball of match.fireballs) {
    const target = ball.owner === left ? right : left;
    if (ball.update(target)) {
      const result = target.takeHit(MOVES.fireball.damage, MOVES.fireball.pushback, Math.sign(ball.vx));
      match.burst(ball.x, ball.y, '#ffb35c');
      match.hitstop = 3;
      if (result === 'ko') endRound(ball.owner, 'K.O.');
    }
  }
  match.fireballs = match.fireballs.filter((ball) => !ball.spent);

  if (match.frame % 60 === 0 && match.phase === 'fight') {
    match.secondsLeft -= 1;
    if (match.secondsLeft <= 0) {
      const winner = left.health === right.health ? left : (left.health > right.health ? left : right);
      endRound(winner, 'TIME UP');
    }
  }
}

function update() {
  match.frame += 1;
  match.phaseFrame += 1;
  if (match.hitstop > 0) {
    match.hitstop -= 1;
    endFrame();
    return;
  }
  for (const particle of match.particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.12;
    particle.life -= 1;
  }
  match.particles = match.particles.filter((particle) => particle.life > 0);

  if (match.phase === 'intro' && match.phaseFrame >= ROUND.introFrames) {
    match.phase = 'fight';
    match.phaseFrame = 0;
  } else if (match.phase === 'fight') {
    updateFight();
  } else if (match.phase === 'roundEnd' && match.phaseFrame >= ROUND.outroFrames) {
    match.roundNumber += 1;
    startRound();
  }
  endFrame();
}

function draw() {
  drawArena(ctx, match.frame);
  for (const ball of match.fireballs) drawFireball(ctx, ball, match.frame);
  drawFighter(ctx, ember, match.frame);
  drawFighter(ctx, tide, match.frame);
  drawParticles(ctx, match.particles);
  drawHud(ctx, ember, tide, match.secondsLeft, match.roundNumber);

  if (match.phase === 'title') {
    drawBanner(ctx, 'EMBER CLASH', 'Press Start match, or click the arena');
  } else if (match.phase === 'intro') {
    drawBanner(ctx, `ROUND ${match.roundNumber}`, match.phaseFrame < 45 ? 'Ready?' : 'FIGHT!');
  } else if (match.phase === 'roundEnd') {
    drawBanner(ctx, match.endReason, `${match.roundWinner.name} takes the round`);
  } else if (match.phase === 'matchEnd') {
    drawBanner(ctx, `${match.winner.name} WINS`, 'Click Rematch to run it back');
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

installKeyboard();
document.getElementById('startBtn').addEventListener('click', startMatch);
document.getElementById('rematchBtn').addEventListener('click', startMatch);
document.getElementById('cpuBtn').addEventListener('click', (event) => {
  match.cpuPlayerTwo = !match.cpuPlayerTwo;
  event.currentTarget.textContent = match.cpuPlayerTwo ? 'Player 2: CPU' : 'Player 2: Human';
});
canvas.addEventListener('click', () => {
  if (match.phase === 'title' || match.phase === 'matchEnd') startMatch();
});

const scene = shotScene();
if (scene) {
  stageShot(match, scene);
  draw();
} else {
  loop();
}
