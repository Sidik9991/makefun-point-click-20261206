// Input: mouse hover/click on hotspots and inventory, plus keyboard play.
// Tab cycles hotspots, Enter/Space uses the focused one, 1-5 jump straight
// to a hotspot, I cycles the inventory selection, M mutes, R restarts.
import { HOTSPOTS, INVENTORY_Y, INVENTORY_H } from './config.js';
import { hotspotAt, clickHotspot } from './world.js';
import { selectItem } from './inventory.js';

export function createInput(canvas, world, audio, onAction) {
  const input = { hover: null, focusIndex: 0 };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function inventorySlotAt(x, y) {
    if (y < INVENTORY_Y || y >= INVENTORY_Y + INVENTORY_H) return -1;
    // Two slots, left side of the strip.
    if (x >= 24 && x < 168) return 0;
    if (x >= 180 && x < 324) return 1;
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(event);
    const spot = hotspotAt(world, p.x, p.y);
    input.hover = spot ? spot.id : null;
    world.hovered = input.hover;
    canvas.style.cursor = spot || inventorySlotAt(p.x, p.y) >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPos(event);
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0) {
      const id = world.inventory.ids[slot];
      if (id) {
        selectItem(world.inventory, id);
        audio.play('click');
        if (onAction) onAction('inventory', id);
      }
      return;
    }
    const spot = hotspotAt(world, p.x, p.y);
    if (spot) {
      input.focusIndex = HOTSPOTS.findIndex((s) => s.id === spot.id);
      clickHotspot(world, spot.id, audio);
      if (onAction) onAction('hotspot', spot.id);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      input.focusIndex = (input.focusIndex + 1) % HOTSPOTS.length;
      world.hovered = HOTSPOTS[input.focusIndex].id;
      audio.play('click');
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const spot = HOTSPOTS[input.focusIndex];
      clickHotspot(world, spot.id, audio);
      if (onAction) onAction('hotspot', spot.id);
    } else if (event.key >= '1' && event.key <= '5') {
      const idx = Number(event.key) - 1;
      if (idx < HOTSPOTS.length) {
        input.focusIndex = idx;
        world.hovered = HOTSPOTS[idx].id;
        audio.play('click');
      }
    } else if (event.key === 'i' || event.key === 'I') {
      const ids = world.inventory.ids;
      if (ids.length > 1) {
        const cur = ids.indexOf(world.inventory.selected);
        selectItem(world.inventory, ids[(cur + 1) % ids.length]);
        audio.play('click');
      }
    } else if (event.key === 'm' || event.key === 'M') {
      audio.toggleMute();
    } else if (event.key === 'r' || event.key === 'R') {
      if (onAction) onAction('restart');
    }
  });

  return input;
}
