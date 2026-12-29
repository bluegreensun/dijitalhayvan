import { test } from 'node:test';
import assert from 'node:assert/strict';
import { x11Args } from '../src/main/platform.js';

const wayland = { WAYLAND_DISPLAY: 'wayland-0', DISPLAY: ':0' };

test('on Wayland the app starts again under X11, once, keeping its arguments', () => {
  const args = x11Args({ platform: 'linux', env: wayland, argv: ['/app', '--hidden'] });
  assert.deepEqual(args, ['--hidden', '--ozone-platform=x11']);
  assert.equal(x11Args({ platform: 'linux', env: wayland, argv: ['/app', ...args] }), null);
});

test('nothing changes on X11, without XWayland, or on macOS and Windows', () => {
  assert.equal(x11Args({ platform: 'linux', env: { DISPLAY: ':0' }, argv: ['/app'] }), null);
  assert.equal(x11Args({ platform: 'linux', env: { WAYLAND_DISPLAY: 'wayland-0' }, argv: ['/app'] }), null);
  for (const platform of ['darwin', 'win32']) assert.equal(x11Args({ platform, env: wayland, argv: ['/app'] }), null);
});
