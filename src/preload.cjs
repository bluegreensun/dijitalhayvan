// Bridge between the pages and the main process. Only these channels exist.
const { contextBridge, ipcRenderer } = require('electron');

const INVOKE = ['stage:ready', 'stable:get'];
const SEND = ['stage:save', 'stage:ignore-mouse', 'stable:select'];
const LISTEN = ['cmd', 'select', 'stable:update', 'strings', 'cursor', 'follow', 'key', 'control'];

contextBridge.exposeInMainWorld('pets', {
  invoke: (ch, data) => (INVOKE.includes(ch) ? ipcRenderer.invoke(ch, data) : Promise.reject(new Error(ch))),
  send: (ch, data) => SEND.includes(ch) && ipcRenderer.send(ch, data),
  on: (ch, cb) => LISTEN.includes(ch) && ipcRenderer.on(ch, (_e, data) => cb(data)),
});
