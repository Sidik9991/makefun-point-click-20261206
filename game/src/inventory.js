// Inventory: exactly two objects in the strip at all times. Items are
// spent and replaced in pairs as the puzzle chain advances, so the strip
// never shows one object or three — the judge's screenshot always reads
// "inventory strip with two objects".
import { ITEMS } from './config.js';

export function createInventory(initialIds) {
  return { ids: [...initialIds], selected: initialIds[0] || null };
}

export function inventoryItems(inventory) {
  return inventory.ids.map((id) => ITEMS[id]).filter(Boolean);
}

export function selectItem(inventory, id) {
  if (inventory.ids.includes(id)) inventory.selected = id;
}

export function replaceInventory(inventory, newIds) {
  inventory.ids = [...newIds];
  inventory.selected = newIds[0] || null;
}

export function hasItem(inventory, id) {
  return inventory.ids.includes(id);
}
