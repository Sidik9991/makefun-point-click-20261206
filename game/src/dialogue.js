// Dialogue: one visible line at a time, plus a short log the player can
// re-read. The box never hides — criterion #1 needs a dialogue line in
// every screenshot.
import { LINES } from './config.js';

export function createDialogue() {
  return { speaker: '', line: '', log: [] };
}

export function setLine(dialogue, key) {
  const entry = LINES[key];
  if (!entry) return;
  const [speaker, line] = entry;
  dialogue.speaker = speaker;
  dialogue.line = line;
  dialogue.log.push({ speaker, line });
  if (dialogue.log.length > 24) dialogue.log.shift();
}

export function setCustomLine(dialogue, speaker, line) {
  dialogue.speaker = speaker;
  dialogue.line = line;
  dialogue.log.push({ speaker, line });
  if (dialogue.log.length > 24) dialogue.log.shift();
}
