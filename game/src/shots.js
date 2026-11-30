// Deterministic screenshot scenes. The ?shot= query freezes the match in
// three readable states — title, mid-fight, and the winner — so screenshots
// show the complete loop without depending on live play.

export function shotScene() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function stageShot(match, scene) {
  const [ember, tide] = match.fighters;
  if (scene === 'start') {
    match.phase = 'title';
    ember.x = 300;
    tide.x = 660;
    return;
  }
  if (scene === 'play') {
    match.phase = 'fight';
    match.roundNumber = 2;
    match.secondsLeft = 37;
    ember.x = 390;
    tide.x = 520;
    ember.health = 64;
    tide.health = 41;
    ember.meter = 55;
    tide.meter = 30;
    ember.roundWins = 1;
    tide.roundWins = 0;
    ember.attack = 'kick';
    ember.attackFrame = 12;
    tide.flash = 6;
    match.spawnFireball(tide);
    match.burst(505, 400, '#ffd98a');
    match.burst(500, 380, '#ff9d5c');
    return;
  }
  if (scene === 'end') {
    match.phase = 'matchEnd';
    match.roundNumber = 3;
    match.secondsLeft = 12;
    ember.x = 420;
    tide.x = 590;
    ember.health = 38;
    tide.health = 0;
    tide.ko = true;
    ember.roundWins = 2;
    tide.roundWins = 1;
    match.winner = ember;
    match.burst(590, 430, '#6fd3ff');
  }
}
