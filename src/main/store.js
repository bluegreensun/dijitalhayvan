// Reads and writes the save file in the app's user-data folder.
import { app } from 'electron';
import { readFileSync, openSync, writeSync, fsyncSync, closeSync, renameSync, copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { normalize, catchUp } from '../game/save.js';

const file = () => join(app.getPath('userData'), 'save.json');

function read(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null; // missing or unreadable
  }
}

export function loadSave() {
  // the backup is the save before the last one: used if the main file is damaged
  const raw = read(file()) ?? read(`${file()}.bak`);
  return catchUp(normalize(raw));
}

/** Never throws: a full disk or a locked file must not crash the app. Returns true when saved. */
export function writeSave(save) {
  const path = file();
  try {
    mkdirSync(dirname(path), { recursive: true });
    const tmp = `${path}.tmp`;
    const fd = openSync(tmp, 'w');
    try {
      writeSync(fd, JSON.stringify({ ...normalize(save), savedAt: Date.now() }, null, 2));
      fsyncSync(fd); // on disk before it replaces the old file, even if the power goes
    } finally {
      closeSync(fd);
    }
    if (existsSync(path)) copyFileSync(path, `${path}.bak`);
    renameSync(tmp, path); // atomic: never leaves a half-written save
    return true;
  } catch (err) {
    console.error('could not save:', err.message);
    return false;
  }
}
