// Ember Clash tuning: arena size, fighter physics, and the move table.
// Every move names its reach in pixels, so range is a real trade-off:
// the jab is fast and short, the kick reaches farther, the fireball
// crosses the whole arena but needs meter.

export const ARENA = {
  width: 960,
  height: 540,
  floorY: 470,
  leftWall: 60,
  rightWall: 900,
};

export const FIGHTER = {
  width: 46,
  height: 118,
  walkSpeed: 3.4,
  dashSpeed: 9,
  jumpVelocity: -13.5,
  gravity: 0.65,
  maxHealth: 100,
  maxMeter: 100,
};

export const MOVES = {
  jab: { reach: 78, damage: 4, startup: 5, active: 5, recovery: 9, pushback: 4, meterGain: 6 },
  kick: { reach: 122, damage: 7, startup: 11, active: 6, recovery: 16, pushback: 8, meterGain: 9 },
  fireball: { reach: 960, damage: 9, startup: 14, active: 1, recovery: 20, pushback: 6, meterGain: 0, meterCost: 30 },
};

export const ROUND = {
  seconds: 60,
  winsNeeded: 2,
  introFrames: 80,
  outroFrames: 170,
};
