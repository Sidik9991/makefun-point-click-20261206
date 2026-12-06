// World: the puzzle state machine. Five stages, one chain, each step
// driven by the story (not by combining objects at random):
//   0 start        — key + tinderbox; unlock the sea-chest
//   1 chest open   — letter + wick; show Bram the letter
//   2 Bram recalls — oil can + wick; oil the lantern
//   3 oiled        — wick + tinderbox; fit the wick
//   4 wicked       — tinderbox + oil can; strike the light
//   5 lit          — the beam burns; ending
// Bram remembers what the player did: his lines change after each step,
// and the window, shelf and chest all answer differently per stage.
import { HOTSPOTS, LAMP_STAGES } from './config.js';
import { createDialogue, setLine } from './dialogue.js';
import { createInventory, hasItem, replaceInventory } from './inventory.js';

export function createWorld(seed, stage) {
  const world = {
    seed,
    stage: stage || 0,
    startedAt: 0,
    elapsed: 0,
    // How far the chain has gone, for the HUD readout.
    lampDone: 0, // 0 dark, 1 oiled, 2 wicked, 3 lit
    hovered: null,
    selectedHotspot: 0,
    dialogue: createDialogue(),
    inventory: createInventory(['brass-key', 'tinderbox']),
    // Per-hotspot memory: what the player already did there.
    visited: {},
    ended: false,
  };
  setLine(world.dialogue, 'intro');
  return world;
}

export function lampLabel(world) {
  if (world.stage >= 5) return 'LIT';
  return LAMP_STAGES[world.stage];
}

export function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x < spot.x + spot.w && y >= spot.y && y < spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

// Use the selected inventory item on a hotspot, or just look/talk when
// nothing sensible applies. Returns true when the click did something.
export function clickHotspot(world, spotId, audio) {
  const stage = world.stage;
  const inv = world.inventory;
  const chime = (name) => audio && audio.play(name);
  world.visited[spotId] = (world.visited[spotId] || 0) + 1;

  if (spotId === 'chest') {
    if (stage === 0) {
      world.stage = 1;
      replaceInventory(inv, ['letter', 'wick']);
      setLine(world.dialogue, 'chestOpen');
      chime('unlock');
      return true;
    }
    setLine(world.dialogue, 'chestReread');
    chime('paper');
    return true;
  }

  if (spotId === 'bram') {
    if (stage === 1) {
      if (inv.selected === 'letter') {
        world.stage = 2;
        replaceInventory(inv, ['oil-can', 'wick']);
        setLine(world.dialogue, 'bramRemembers');
        chime('remember');
        return true;
      }
      setLine(world.dialogue, 'bramAsk');
      chime('talk');
      return true;
    }
    if (stage === 2) {
      setLine(world.dialogue, 'bramAfter');
      chime('talk');
      return true;
    }
    setLine(world.dialogue, stage >= 5 ? 'litAgain' : 'bramAfter');
    chime('talk');
    return true;
  }

  if (spotId === 'lantern') {
    if (stage === 2) {
      if (inv.selected === 'oil-can') {
        world.stage = 3;
        world.lampDone = 1;
        replaceInventory(inv, ['wick', 'tinderbox']);
        setLine(world.dialogue, 'oilDone');
        chime('pour');
        return true;
      }
      setLine(world.dialogue, 'lanternNeedOil');
      chime('wrong');
      return true;
    }
    if (stage === 3) {
      if (inv.selected === 'wick') {
        world.stage = 4;
        world.lampDone = 2;
        replaceInventory(inv, ['tinderbox', 'oil-can']);
        setLine(world.dialogue, 'wickDone');
        chime('fit');
        return true;
      }
      setLine(world.dialogue, 'lanternNeedWick');
      chime('wrong');
      return true;
    }
    if (stage === 4) {
      if (inv.selected === 'tinderbox') {
        world.stage = 5;
        world.lampDone = 3;
        world.ended = true;
        setLine(world.dialogue, 'lit');
        chime('light');
        return true;
      }
      setLine(world.dialogue, 'lanternNeedFlame');
      chime('wrong');
      return true;
    }
    if (stage >= 5) {
      setLine(world.dialogue, 'litAgain');
      chime('light');
      return true;
    }
    setLine(world.dialogue, 'lanternNeedOil');
    chime('wrong');
    return true;
  }

  if (spotId === 'window') {
    setLine(world.dialogue, world.stage >= 5 ? 'windowLit' : 'windowStorm');
    chime('rain');
    return true;
  }

  if (spotId === 'shelf') {
    setLine(world.dialogue, world.stage >= 2 ? 'shelfTake' : 'shelfBefore');
    chime('talk');
    return true;
  }

  return false;
}

export function stepWorld(world, dt) {
  world.elapsed += dt;
}

export function restartWorld(world) {
  const fresh = createWorld(world.seed, 0);
  Object.assign(world, fresh);
}
