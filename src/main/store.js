// Reads and writes the save file in the app's user-data folder.
import { app } from 'electron';
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { normalize, catchUp } from '../game/save.js';

const file = () => join(app.getPath('userData'), 'save.json');

export function loadSave() {
  let raw = null;
  try {
    raw = JSON.parse(readFileSync(file(), 'utf8'));
  } catch {
    // first launch or unreadable file: start fresh
  }
  return catchUp(normalize(raw));
}

export function writeSave(save) {
  const path = file();
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, JSON.stringify({ ...save, savedAt: Date.now() }, null, 2));
  renameSync(tmp, path); // atomic: never leaves a half-written save
}
