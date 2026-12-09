// Bridge between the pages and the main process. Only these channels exist.
const { contextBridge, ipcRenderer } = require('electron');

const INVOKE = ['stage:ready', 'menu:get'];
const SEND = ['stage:save', 'stage:hit', 'stage:open-menu', 'menu:select', 'menu:cmd'];
const LISTEN = ['cmd', 'select', 'menu:state', 'strings', 'cursor', 'follow', 'key', 'control'];

contextBridge.exposeInMainWorld('pets', {
  invoke: (ch, data) => (INVOKE.includes(ch) ? ipcRenderer.invoke(ch, data) : Promise.reject(new Error(ch))),
  send: (ch, data) => SEND.includes(ch) && ipcRenderer.send(ch, data),
  on: (ch, cb) => LISTEN.includes(ch) && ipcRenderer.on(ch, (_e, data) => cb(data)),
});
