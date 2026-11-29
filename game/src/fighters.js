// Fighter state and combat resolution: walking, jumping, blocking, three
// moves with different reaches, hit pushback, meter, and knockouts.

import { ARENA, FIGHTER, MOVES } from './config.js';

export class Fighter {
  constructor(name, x, facing, palette) {
    this.name = name;
    this.palette = palette;
    this.homeX = x;
    this.homeFacing = facing;
    this.resetForRound();
    this.roundWins = 0;
  }

  resetForRound() {
    this.x = this.homeX;
    this.y = ARENA.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.homeFacing;
    this.health = FIGHTER.maxHealth;
    this.meter = 20;
    this.attack = null;
    this.attackFrame = 0;
    this.hitDone = false;
    this.stun = 0;
    this.blocking = false;
    this.dashFrames = 0;
    this.ko = false;
    this.flash = 0;
  }

  get airborne() {
    return this.y < ARENA.floorY;
  }

  startMove(name) {
    const move = MOVES[name];
    if (name === 'fireball' && this.meter < move.meterCost) return false;
    if (name === 'fireball') this.meter -= move.meterCost;
    this.attack = name;
    this.attackFrame = 0;
    this.hitDone = false;
    return true;
  }

  update(input, rival, spawnFireball) {
    if (this.ko) return;
    this.flash = Math.max(0, this.flash - 1);
    this.facing = rival.x >= this.x ? 1 : -1;

    if (this.stun > 0) {
      this.stun -= 1;
      this.x += this.vx;
      this.vx *= 0.8;
      this.applyGravity();
      this.clampToArena();
      return;
    }

    this.blocking = input.block && !this.airborne && !this.attack;
    if (!this.attack && !this.blocking) {
      if (input.jab) this.startMove('jab');
      else if (input.kick) this.startMove('kick');
      else if (input.special) this.startMove('fireball');
    }

    if (this.attack) {
      const move = MOVES[this.attack];
      this.attackFrame += 1;
      if (this.attack === 'fireball' && this.attackFrame === move.startup) {
        spawnFireball(this);
      }
      if (this.attackFrame >= move.startup + move.active + move.recovery) {
        this.attack = null;
        this.attackFrame = 0;
      }
    } else if (!this.blocking) {
      if (input.dash && this.dashFrames === 0) this.dashFrames = 9;
      if (this.dashFrames > 0) {
        this.x += this.facing * FIGHTER.dashSpeed;
        this.dashFrames -= 1;
      } else {
        if (input.left) this.x -= FIGHTER.walkSpeed;
        if (input.right) this.x += FIGHTER.walkSpeed;
      }
      if (input.jump && !this.airborne) this.vy = FIGHTER.jumpVelocity;
    }

    this.applyGravity();
    this.clampToArena();
  }

  applyGravity() {
    this.y += this.vy;
    if (this.y < ARENA.floorY) this.vy += FIGHTER.gravity;
    if (this.y >= ARENA.floorY) {
      this.y = ARENA.floorY;
      this.vy = 0;
    }
  }

  clampToArena() {
    this.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, this.x));
  }

  // Returns true when this fighter's active strike connects with the rival.
  strikeConnects(rival) {
    if (!this.attack || this.attack === 'fireball' || this.hitDone) return false;
    const move = MOVES[this.attack];
    const inActive = this.attackFrame >= move.startup && this.attackFrame < move.startup + move.active;
    if (!inActive) return false;
    const dx = (rival.x - this.x) * this.facing;
    const dy = Math.abs(rival.y - this.y);
    return dx > 0 && dx <= move.reach + FIGHTER.width / 2 && dy < 90;
  }

  takeHit(damage, pushback, fromFacing) {
    if (this.ko) return 'ko';
    if (this.blocking) {
      this.health = Math.max(1, this.health - Math.ceil(damage / 5));
      this.x += fromFacing * pushback * 0.5;
      this.stun = 5;
      this.meter = Math.min(FIGHTER.maxMeter, this.meter + 4);
      return 'blocked';
    }
    this.health -= damage;
    this.x += fromFacing * pushback;
    this.vx = fromFacing * 2;
    this.stun = 12;
    this.flash = 6;
    this.attack = null;
    this.meter = Math.min(FIGHTER.maxMeter, this.meter + 5);
    if (this.health <= 0) {
      this.health = 0;
      this.ko = true;
      return 'ko';
    }
    return 'hit';
  }
}

export class Fireball {
  constructor(owner) {
    this.owner = owner;
    this.x = owner.x + owner.facing * 40;
    this.y = owner.y - 78;
    this.vx = owner.facing * 7.5;
    this.radius = 13;
    this.spent = false;
  }

  update(rival) {
    this.x += this.vx;
    if (this.x < ARENA.leftWall - 30 || this.x > ARENA.rightWall + 30) this.spent = true;
    const dx = Math.abs(rival.x - this.x);
    const dy = Math.abs(rival.y - 60 - this.y);
    if (!this.spent && dx < this.radius + FIGHTER.width / 2 && dy < 70) {
      this.spent = true;
      return true;
    }
    return false;
  }
}
