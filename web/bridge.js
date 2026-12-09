// Browser stand-in for src/preload.cjs. The stage and menu pages run in
// iframes; instead of Electron IPC they talk to the demo page (web/demo.js),
// which plays the part of the main process. Same three calls, same channels.
const host = window.parent.__dhHost;
const role = location.pathname.endsWith('menu.html') ? 'menu' : 'stage';
host.attach(role, window); // forget listeners from a previous load of this frame

window.pets = {
  invoke: (ch, data) => host.invoke(ch, data),
  send: (ch, data) => host.send(ch, data),
  on: (ch, cb) => host.on(role, ch, cb),
};
