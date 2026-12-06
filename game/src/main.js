// The Last Light of Marrowick — entry point. Live play runs on
// requestAnimationFrame; ?shot=start|play|npc|end stages one deterministic
// scene synchronously and draws it once, for screenshots.
import { W, H, DEFAULT_SEED, STEP_MS } from './config.js';
import { createWorld, stepWorld, restartWorld } from './world.js';
import { render } from './render.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) ? seedParam : DEFAULT_SEED;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const audio = createAudio();
const world = createWorld(seed, 0);
const input = createInput(canvas, world, audio, (kind) => {
  if (kind === 'restart') restartWorld(world);
});

function setStatus(text) {
  if (status) status.textContent = text;
}

if (shot) {
  // Screenshot staging: no loop, no input, one deterministic render.
  const staged = stageShot(world, shot);
  render(ctx, staged);
  setStatus(`The Last Light of Marrowick — shot ${shot} staged (seed ${seed}, stage ${staged.stage})`);
} else {
  let last = performance.now();
  let accumulator = 0;

  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP_MS / 1000) {
      stepWorld(world, STEP_MS / 1000);
      accumulator -= STEP_MS / 1000;
    }
    render(ctx, world);
    requestAnimationFrame(frame);
  }

  setStatus('The Last Light of Marrowick — click a glowing hotspot, or press Tab and Enter. Light the lamp before the tenth bell.');
  requestAnimationFrame(frame);
}
