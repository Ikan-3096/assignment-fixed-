window.InitUserScripts = function()
{
var player = GetPlayer();
var object = player.object;
var once = player.once;
var addToTimeline = player.addToTimeline;
var setVar = player.SetVar;
var getVar = player.GetVar;
var update = player.update;
var pointerX = player.pointerX;
var pointerY = player.pointerY;
var showPointer = player.showPointer;
var hidePointer = player.hidePointer;
var slideWidth = player.slideWidth;
var slideHeight = player.slideHeight;
var getKeyDown = player.getKeyDown;
var keydown = player.keydown;
var keyup = player.keyup;
window.Script1 = function()
{
  // Storyline JS API - Arrow key movement + item collection + touch goal (Icon 1)
// Slide: 2.2 Untitled Slide
// Sprite: Picture 1
// Collectibles: Picture 2, Picture 3, Picture 4
// Goal: Icon 1 (touch to trigger jump to 2.3 Untitled Slide via Storyline variable)

const sprite = object('5dr59zaBZQy'); // Picture 1

const collectibles = [
  { obj: object('5pfys8D46pg'), collected: false, name: 'Picture 2' },
  { obj: object('5Uqom7DPeee'), collected: false, name: 'Picture 3' },
  { obj: object('5quRTt3ZRaJ'), collected: false, name: 'Picture 4' }
];

const goal = object('5xUlWA7pttl'); // Icon 1

// Ensure keyboard events are active on the slide
keydown(() => {});
keyup(() => {});

// Movement tuning
const baseSpeed = 380; // pixels per second
const sprintMultiplier = 1.75; // hold Shift to move faster
const padding = 0; // keep within slide

// Collision tuning
const shrink = 10; // shrink hitboxes (px)

// Navigation trigger variable (must exist in Storyline)
// Create a True/False variable named GoTo23 (default False)
// Then add a Storyline trigger: Jump to slide 2.3 Untitled Slide when variable GoTo23 changes
const jumpVarName = 'GoTo23';
let goalFired = false;

let lastTime;

function rectsOverlap(a, b) {
  const ax1 = a.x + shrink;
  const ay1 = a.y + shrink;
  const ax2 = a.x + a.width - shrink;
  const ay2 = a.y + a.height - shrink;

  const bx1 = b.x + shrink;
  const by1 = b.y + shrink;
  const bx2 = b.x + b.width - shrink;
  const by2 = b.y + b.height - shrink;

  return ax1 < bx2 && ax2 > bx1 && ay1 < by2 && ay2 > by1;
}

function collect(item) {
  item.collected = true;

  // Hide and move off-slide (prevents future collisions)
  item.obj.opacity = 0;
  item.obj.x = -9999;
  item.obj.y = -9999;

  // Optional: increment an existing numeric variable named Score
  try {
    const current = getVar('Score');
    if (typeof current === 'number') {
      setVar('Score', current + 1);
    }
  } catch (e) {
    // ignore
  }
}

update((time) => {
  // Time-based movement
  if (lastTime == null) lastTime = time;
  const dt = (time - lastTime) / 1000;
  lastTime = time;

  const keys = getKeyDown();
  const speed = baseSpeed * (keys.Shift ? sprintMultiplier : 1);
  const step = speed * dt;

  // Move with arrow keys (free movement)
  if (keys.ArrowLeft) sprite.x -= step;
  if (keys.ArrowRight) sprite.x += step;
  if (keys.ArrowUp) sprite.y -= step;
  if (keys.ArrowDown) sprite.y += step;

  // Clamp to slide bounds
  const minX = padding;
  const minY = padding;
  const maxX = slideWidth() - sprite.width - padding;
  const maxY = slideHeight() - sprite.height - padding;

  if (sprite.x < minX) sprite.x = minX;
  if (sprite.y < minY) sprite.y = minY;
  if (sprite.x > maxX) sprite.x = maxX;
  if (sprite.y > maxY) sprite.y = maxY;

  // Collectibles collision check
  collectibles.forEach(item => {
    if (item.collected) return;
    if (rectsOverlap(sprite, item.obj)) collect(item);
  });

  // Goal collision (Icon 1) -> set variable to trigger jump
  if (!goalFired && rectsOverlap(sprite, goal)) {
    goalFired = true;

    // This requires an existing True/False variable in Storyline named GoTo23.
    // We set it to true once; Storyline handles the actual jump.
    try {
      setVar(jumpVarName, true);
    } catch (e) {
      // If the variable doesn't exist, nothing will happen.
      // Create it and add the Storyline trigger described below.
    }
  }
});
}

window.Script2 = function()
{
  // Storyline JS API - Movement + collisions + layer control + restart
// Slide: 2.3 Untitled Slide
// Picture 1 moves with arrow keys
// Collect: Picture 2 and Picture 4
// Hazard: Picture 3 -> show Game Over layer
// Goal: Icon 1 -> show Win layer
// On Game Over layer: Button 1 -> restart Scene 2

const sprite = object('6QUL45oFyTY'); // Picture 1
const collectible2 = object('6iBtzoEdq6v'); // Picture 2
const hazard3 = object('6RfA7V25PgP'); // Picture 3
const collectible4 = object('6P0P6kokTTA'); // Picture 4
const goal = object('5pyIxz2tUzO'); // Icon 1

// Storyline variables that must exist (create them if missing):
// - ShowGameOver (T/F) default False
// - ShowWin (T/F) default False
// - RestartScene2 (T/F) default False
const VAR_SHOW_GAME_OVER = 'ShowGameOver';
const VAR_SHOW_WIN = 'ShowWin';
const VAR_RESTART_SCENE2 = 'RestartScene2';

// Ensure keyboard capture
keydown(() => {});
keyup(() => {});

// Optional: hand cursor if Icon 1 is clickable (not required)
try { goal.style.cursor = 'pointer'; } catch (e) {}

// Tuning
const baseSpeed = 380; // px/sec
const sprintMultiplier = 1.75; // Shift to sprint
const padding = 0;
const shrink = 10; // hitbox shrink

let collected2 = false;
let collected4 = false;
let ended = false; // locks movement after win/lose
let lastTime;

function safeSetVar(name, value) {
  try { setVar(name, value); } catch (e) {}
}

function rectsOverlap(a, b) {
  const ax1 = a.x + shrink;
  const ay1 = a.y + shrink;
  const ax2 = a.x + a.width - shrink;
  const ay2 = a.y + a.height - shrink;

  const bx1 = b.x + shrink;
  const by1 = b.y + shrink;
  const bx2 = b.x + b.width - shrink;
  const by2 = b.y + b.height - shrink;

  return ax1 < bx2 && ax2 > bx1 && ay1 < by2 && ay2 > by1;
}

function collect(obj) {
  // Hide + move off stage to prevent repeat collisions
  obj.opacity = 0;
  obj.x = -9999;
  obj.y = -9999;
}

// Reset variables on entry so layers don't auto-show from a previous attempt
safeSetVar(VAR_SHOW_GAME_OVER, false);
safeSetVar(VAR_SHOW_WIN, false);
safeSetVar(VAR_RESTART_SCENE2, false);

update((time) => {
  if (ended) return;

  if (lastTime == null) lastTime = time;
  const dt = (time - lastTime) / 1000;
  lastTime = time;

  const keys = getKeyDown();
  const speed = baseSpeed * (keys.Shift ? sprintMultiplier : 1);
  const step = speed * dt;

  // Movement
  if (keys.ArrowLeft) sprite.x -= step;
  if (keys.ArrowRight) sprite.x += step;
  if (keys.ArrowUp) sprite.y -= step;
  if (keys.ArrowDown) sprite.y += step;

  // Clamp
  const minX = padding;
  const minY = padding;
  const maxX = slideWidth() - sprite.width - padding;
  const maxY = slideHeight() - sprite.height - padding;
  if (sprite.x < minX) sprite.x = minX;
  if (sprite.y < minY) sprite.y = minY;
  if (sprite.x > maxX) sprite.x = maxX;
  if (sprite.y > maxY) sprite.y = maxY;

  // Collect Picture 2
  if (!collected2 && rectsOverlap(sprite, collectible2)) {
    collected2 = true;
    collect(collectible2);
  }

  // Collect Picture 4
  if (!collected4 && rectsOverlap(sprite, collectible4)) {
    collected4 = true;
    collect(collectible4);
  }

  // Hazard Picture 3 -> Game Over layer immediately
  if (rectsOverlap(sprite, hazard3)) {
    ended = true;
    safeSetVar(VAR_SHOW_GAME_OVER, true);
    return;
  }

  // Goal Icon 1 -> Win layer
  if (rectsOverlap(sprite, goal)) {
    ended = true;
    safeSetVar(VAR_SHOW_WIN, true);
    return;
  }
});

// Restart hookup:
// On the Game Over layer, set Button 1 to change variable RestartScene2 to True.
// Then add a Storyline trigger (anywhere on this slide): Jump to scene "2 GAME" when RestartScene2 changes.
// JS does not directly jump scenes; it signals via the variable.
// (We keep this JS-only so you can wire it with Storyline triggers.)

}

};
