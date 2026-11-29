// Keyboard input for two players on one keyboard, plus a tiny CPU brain
// that can stand in for Player 2 when the mouse toggle selects it.

const held = new Set();
const pressed = new Set();

export function installKeyboard() {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!held.has(key)) pressed.add(key);
    held.add(key);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => held.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => held.clear());
}

export function endFrame() {
  pressed.clear();
}

function pad(map) {
  return {
    left: held.has(map.left),
    right: held.has(map.right),
    jump: pressed.has(map.jump),
    block: held.has(map.block),
    jab: pressed.has(map.jab),
    kick: pressed.has(map.kick),
    special: pressed.has(map.special),
    dash: pressed.has(map.dash),
  };
}

export function playerOneInput() {
  return pad({ left: 'a', right: 'd', jump: 'w', block: 's', jab: 'f', kick: 'g', special: 'h', dash: 'r' });
}

export function playerTwoInput() {
  return pad({ left: 'arrowleft', right: 'arrowright', jump: 'arrowup', block: 'arrowdown', jab: 'k', kick: 'l', special: ';', dash: '.' });
}

// The CPU walks toward its rival, strikes inside each move's reach, blocks
// some incoming attacks, and spends meter on a fireball from distance.
export function cpuInput(me, rival, frame) {
  const gap = Math.abs(rival.x - me.x);
  const toward = rival.x > me.x ? 'right' : 'left';
  const input = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false, dash: false };
  input[toward] = gap > 70;
  if (rival.attack && gap < 150 && frame % 3 !== 0) input.block = true;
  if (gap <= 76 && frame % 17 === 0) input.jab = true;
  if (gap > 76 && gap <= 118 && frame % 23 === 0) input.kick = true;
  if (gap > 260 && me.meter >= 30 && frame % 41 === 0) input.special = true;
  if (gap > 200 && frame % 53 === 0) input.dash = true;
  if (frame % 211 === 0) input.jump = true;
  return input;
}
