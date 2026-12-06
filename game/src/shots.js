// Screenshot staging: set the world to a deterministic state for one
// named shot, then draw it once. No loop, no input — a screenshot is a
// render of the game's own code at a fixed moment.
import { SHOTS } from './config.js';
import { setLine } from './dialogue.js';
import { replaceInventory } from './inventory.js';

export function stageShot(world, name) {
  const shot = SHOTS[name] || SHOTS.start;
  world.stage = shot.stage;
  world.lampDone = shot.stage >= 5 ? 3 : shot.stage >= 4 ? 2 : shot.stage >= 3 ? 1 : 0;
  world.ended = shot.stage >= 5;
  world.elapsed = 0;
  replaceInventory(world.inventory, shot.inventory);
  setLine(world.dialogue, shot.line);
  world.hovered = shot.hover || null;
  return world;
}
