// The Last Light of Marrowick — configuration: canvas, palette, hotspots,
// items, dialogue lines and shot staging. One job: constants the other
// modules share, so a balance tweak never touches game logic.
export const W = 1280;
export const H = 720;
export const DEFAULT_SEED = 1;
export const STEP_MS = 1000 / 60;

// Layout bands: scene 0..576, dialogue 576..656, inventory 656..720.
export const SCENE_H = 576;
export const DIALOGUE_Y = 576;
export const DIALOGUE_H = 80;
export const INVENTORY_Y = 656;
export const INVENTORY_H = 64;

export const PALETTE = {
  wall: '#8a6b4f',
  wallDark: '#6b4f38',
  wood: '#5a3d26',
  woodLight: '#7a5233',
  brass: '#c9973f',
  brassLight: '#f2c96b',
  glass: '#ffe9a8',
  sea: '#1d3a4d',
  seaDark: '#122636',
  storm: '#2c4a5e',
  fire: '#ff9a3c',
  fireCore: '#ffd76b',
  parchment: '#efe3c2',
  ink: '#2b2118',
  night: '#0e1a26',
};

export const ITEMS = {
  'brass-key': { id: 'brass-key', name: 'Brass Key', blurb: 'Cold, heavy — the chest key.' },
  tinderbox: { id: 'tinderbox', name: 'Tinderbox', blurb: 'Flint, steel, dry char cloth.' },
  letter: { id: 'letter', name: "Mara's Letter", blurb: "'Father — the light must burn tonight.'" },
  wick: { id: 'wick', name: 'Fresh Wick', blurb: 'Clean cotton, trimmed and ready.' },
  'oil-can': { id: 'oil-can', name: 'Oil Can', blurb: 'Lamp oil, half full. Smells of the sea.' },
};

// Hotspots: id, rect in scene coords, label shown on hover, hint when used wrong.
export const HOTSPOTS = [
  { id: 'lantern', x: 618, y: 300, w: 150, h: 150, label: 'Brass Lantern' },
  { id: 'chest', x: 940, y: 448, w: 240, h: 128, label: 'Locked Sea-Chest' },
  { id: 'bram', x: 330, y: 218, w: 150, h: 358, label: 'Keeper Bram' },
  { id: 'window', x: 968, y: 64, w: 252, h: 268, label: 'Storm Window' },
  { id: 'shelf', x: 52, y: 78, w: 260, h: 84, label: 'Shelf & Oil Can' },
];

// Stage names for the lamp-progress readout (top right of the scene).
export const LAMP_STAGES = ['dark', 'dark', 'dark', 'oiled', 'wicked', 'LIT'];

// Dialogue lines: [speaker, line]. The box always shows one line.
export const LINES = {
  intro: ['Bram', '\u201CStorm\u2019s coming off the sea, and the great lamp is dark. Mara\u2019s ship is out there, boy.\u201D'],
  chestLockedHint: ['You', 'Locked tight. The brass key on my belt should fit — it always has.'],
  chestOpen: ['You', 'Inside: a fresh wick, and a letter in Mara\u2019s hand. \u201CFather \u2014 the light must burn tonight.\u201D'],
  chestReread: ['Mara\u2019s letter', '\u201CIf the lamp is dark, I cannot find the harbour. Light it before the tenth bell.\u201D'],
  bramAsk: ['Bram', '\u201CWhat did the sea bring you, boy? Show me, if it\u2019s worth showing.\u201D'],
  bramRemembers: ['Bram', '\u201CMara\u2019s hand\u2026 I remember now. The oil \u2014 take the can, boy. Oil first, then wick, then flame.\u201D'],
  bramAfter: ['Bram', '\u201CThe lamp takes oil, then wick, then flame. In that order, like always.\u201D'],
  oilDone: ['You', 'Oil glugs into the brass reservoir. The lamp smells of the sea again.'],
  wickDone: ['You', 'The fresh wick seats true. Now it only wants a spark.'],
  lit: ['Bram', '\u201CThere she burns. Look \u2014 the beam cuts the storm. Mara will find her way home.\u201D'],
  windowStorm: ['You', 'Rain hammers the glass. Somewhere past the breakwater, a ship\u2019s light bobs and vanishes.'],
  windowLit: ['You', 'Through the glass: our own beam, sweeping the black water. Mara\u2019s ship turns for home.'],
  shelfTake: ['You', 'The shelf holds jars of nails and one dented oil can. Bram already handed it over.'],
  shelfBefore: ['You', 'An oil can on the high shelf — out of reach until Bram says the word.'],
  lanternNeedOil: ['You', 'The lamp is dry as bone. It wants oil before anything else.'],
  lanternNeedWick: ['You', 'Oiled, but wickless. The wick goes in before the flame.'],
  lanternNeedFlame: ['You', 'Oiled and wicked. One strike of the tinderbox and she\u2019ll burn.'],
  lanternWrong: ['You', 'That won\u2019t help the lamp. Oil first, then wick, then flame.'],
  wrongItem: ['You', 'Not that. The lamp is patient — but the storm isn\u2019t.'],
  litAgain: ['Bram', '\u201CShe burns, boy. Best light Marrowick has thrown in thirty years.\u201D'],
};

// Shot staging: which world state each screenshot shows.
export const SHOTS = {
  start: { stage: 0, line: 'intro', hover: 'lantern', inventory: ['brass-key', 'tinderbox'] },
  play: { stage: 1, line: 'chestOpen', hover: 'bram', inventory: ['letter', 'wick'] },
  npc: { stage: 2, line: 'bramRemembers', hover: 'lantern', inventory: ['oil-can', 'wick'] },
  end: { stage: 5, line: 'lit', hover: 'window', inventory: ['tinderbox', 'oil-can'] },
};
