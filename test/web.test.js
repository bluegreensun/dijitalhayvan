import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildWeb } from '../scripts/build-web.js';

test('web demo build: app pages get the bridge before their own script', () => {
  const out = buildWeb(mkdtempSync(join(tmpdir(), 'dh-web-')));
  try {
    for (const f of ['index.html', 'demo.js', 'renderer/bridge.js', 'renderer/stage.js', 'renderer/menu.js', 'game/save.js']) {
      assert.ok(existsSync(join(out, f)), f);
    }
    for (const page of ['stage.html', 'menu.html']) {
      const html = readFileSync(join(out, 'renderer', page), 'utf8');
      assert.ok(html.indexOf('src="bridge.js"') < html.indexOf('type="module"'), page);
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
