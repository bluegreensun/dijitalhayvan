// Browser demo: this page does what src/main/main.js does in the app.
// It keeps the save (in localStorage), hosts the stage strip and the menu in
// iframes, passes messages between them and feeds them the cursor and keys.
import { normalize, catchUp } from './game/save.js';
import { stringsFor } from './game/i18n.js';

const KEY = 'dijitalhayvan.save';
const CONTROL_SHORTCUT = 'CommandOrControl+Alt+P';
const REPO = 'https://github.com/bluegreensun/dijitalhayvan';
const $ = (id) => document.getElementById(id);
const clone = (v) => structuredClone(v);

// Page text around the pet (the pet and menu use src/game/i18n.js).
const PAGE = {
  tr: {
    title: 'Dijital Hayvan — tarayıcı demosu',
    lead: 'Ekranının altında yaşayan küçük bir piksel hayvan. Tıkla, sürükleyip fırlat, besle; koşsun, uçsun, yüzsün.',
    note: 'Bu bir demo: uygulamada hayvan tüm pencerelerin üstünde, Dock’un hemen üstünde yaşar.',
    menu: '🐾 Menüyü aç',
    download: '⬇ Uygulamayı indir',
    source: 'GitHub',
    close: 'Kapat',
    phone: 'Dijital Hayvan bir masaüstü uygulaması: telefonda çalışmaz. Denemek için bu sayfayı bilgisayarında aç.',
  },
  en: {
    title: 'Digital Pet — browser demo',
    lead: 'A tiny pixel pet that lives at the bottom of your screen. Click it, drag and throw it, feed it; make it run, fly and swim.',
    note: 'This is a demo: in the app the pet lives on top of every window, just above the Dock / taskbar.',
    menu: '🐾 Open the menu',
    download: '⬇ Download the app',
    source: 'GitHub',
    close: 'Close',
    phone: 'Digital Pet is a desktop app, it does not work on phones. Open this page on your computer to try it.',
  },
  de: {
    title: 'Digitales Haustier — Browser-Demo',
    lead: 'Ein kleines Pixel-Haustier, das unten auf deinem Bildschirm wohnt. Klick es an, zieh und wirf es, füttere es; lass es rennen, fliegen und schwimmen.',
    note: 'Das ist eine Demo: In der App lebt das Haustier über allen Fenstern, direkt über dem Dock / der Taskleiste.',
    menu: '🐾 Menü öffnen',
    download: '⬇ App herunterladen',
    source: 'GitHub',
    close: 'Schließen',
    phone: 'Digitales Haustier ist eine Desktop-App und läuft nicht auf Handys. Öffne diese Seite am Computer, um es auszuprobieren.',
  },
  es: {
    title: 'Mascota Digital — demo en el navegador',
    lead: 'Una pequeña mascota pixelada que vive en la parte de abajo de tu pantalla. Haz clic, arrástrala y lánzala, dale de comer; haz que corra, vuele y nade.',
    note: 'Esto es una demo: en la aplicación la mascota vive encima de todas las ventanas, justo sobre el Dock / la barra de tareas.',
    menu: '🐾 Abrir el menú',
    download: '⬇ Descargar la aplicación',
    source: 'GitHub',
    close: 'Cerrar',
    phone: 'Mascota Digital es una aplicación de escritorio y no funciona en el móvil. Abre esta página en tu ordenador para probarla.',
  },
  fr: {
    title: 'Animal Numérique — démo dans le navigateur',
    lead: 'Un petit animal en pixels qui vit en bas de ton écran. Clique dessus, attrape-le et lance-le, nourris-le ; fais-le courir, voler et nager.',
    note: 'Ceci est une démo : dans l’application, l’animal vit au-dessus de toutes les fenêtres, juste au-dessus du Dock / de la barre des tâches.',
    menu: '🐾 Ouvrir le menu',
    download: '⬇ Télécharger l’application',
    source: 'GitHub',
    close: 'Fermer',
    phone: 'Animal Numérique est une application de bureau, elle ne fonctionne pas sur téléphone. Ouvre cette page sur ton ordinateur pour l’essayer.',
  },
  ja: {
    title: 'デジタルペット — ブラウザ版デモ',
    lead: '画面のいちばん下に住む、小さなピクセルのペット。クリックしたり、つかんで投げたり、ごはんをあげたり。走って、飛んで、泳ぎます。',
    note: 'これはデモです。アプリでは、ペットはすべてのウィンドウの上、Dock / タスクバーのすぐ上に住んでいます。',
    menu: '🐾 メニューを開く',
    download: '⬇ アプリをダウンロード',
    source: 'GitHub',
    close: '閉じる',
    phone: 'デジタルペットはパソコン用のアプリで、スマートフォンでは動きません。パソコンでこのページを開いて試してください。',
  },
  ar: {
    title: 'الحيوان الرقمي — عرض تجريبي في المتصفح',
    lead: 'حيوان صغير بالبكسل يعيش في أسفل شاشتك. انقر عليه، اسحبه وارمه، أطعمه؛ دعه يركض ويطير ويسبح.',
    note: 'هذا عرض تجريبي: في التطبيق يعيش الحيوان فوق كل النوافذ، فوق شريط Dock / شريط المهام مباشرة.',
    menu: '🐾 فتح القائمة',
    download: '⬇ تنزيل التطبيق',
    source: 'GitHub',
    close: 'إغلاق',
    phone: 'الحيوان الرقمي تطبيق لسطح المكتب ولا يعمل على الهاتف. افتح هذه الصفحة على حاسوبك لتجربته.',
  },
};

// ---- save ---------------------------------------------------------------------
function load() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY));
  } catch {
    // no save yet, or storage blocked: start fresh
  }
  return catchUp(normalize(raw));
}
let save = load();
let saveTimer = null;
function persistSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 1000);
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...save, savedAt: Date.now() }));
  } catch {
    // private mode etc.: the demo still works, it just forgets
  }
}
addEventListener('pagehide', persist);

const langOf = (s) => s.lang || navigator.language || 'en';
let strings = stringsFor(langOf(save));
const pageText = () => PAGE[String(langOf(save)).toLowerCase().slice(0, 2)] || PAGE.en;

// ---- the "main process" the frames talk to (see web/bridge.js) --------------------
let following = !!save.follow; // like the app: "follow the mouse" stays on after a reload
let controlling = false;
const listeners = { stage: {}, menu: {} };
const frames = { stage: null, menu: null };
const emit = (role, ch, data) => (listeners[role][ch] || []).forEach((cb) => cb(clone(data)));

const menuState = () => ({ save, strings, following, controlling, login: false, controlShortcut: CONTROL_SHORTCUT });
const refreshMenu = () => emit('menu', 'menu:state', menuState());
const command = (type, value) => emit('stage', 'cmd', { type, value });

window.__dhHost = {
  attach(role, win) {
    listeners[role] = {};
    frames[role] = win;
    win.addEventListener('keydown', onKey);
    win.addEventListener('pointermove', (e) => role === 'stage' && (cursor = { x: e.clientX, y: e.clientY }));
    if (role === 'menu') win.addEventListener('DOMContentLoaded', () => trimMenu(win.document));
  },
  on(role, ch, cb) {
    (listeners[role][ch] ||= []).push(cb);
  },
  invoke(ch) {
    if (ch === 'stage:ready') return Promise.resolve(clone({ save, strings }));
    if (ch === 'menu:get') return Promise.resolve(clone(menuState()));
    return Promise.reject(new Error(ch));
  },
  send(ch, data) {
    data = clone(data);
    if (ch === 'stage:open-menu') return openMenu();
    if (ch === 'menu:select') return emit('stage', 'select', data);
    if (ch === 'stage:save') return onSave(data);
    if (ch === 'menu:cmd') return onMenuCmd(data);
    // 'stage:hit' (click-through rectangles) means nothing in a browser
  },
};

function onSave(next) {
  const langChanged = next.lang !== save.lang;
  save = next;
  persistSoon();
  if (!langChanged) return refreshMenu();
  strings = stringsFor(langOf(save));
  emit('stage', 'strings', strings);
  frames.menu?.location.reload();
  renderPage();
}

function onMenuCmd({ type, value }) {
  if (type === 'follow') return setFollow(!!value);
  if (type === 'control') return setControl(!!value);
  if (type === 'login') return;
  if (type === 'quit') return closeMenu();
  if (type === 'tutorial') closeMenu();
  if (type === 'size') return (menuHeight = Math.max(400, Math.min(1200, Number(value) || 730))), fitMenu();
  command(type, value);
}

// The menu page has app-only buttons (open at login, quit): hide them here.
function trimMenu(doc) {
  const style = doc.createElement('style');
  style.textContent = '#bLogin, #bQuit { display: none !important; }';
  doc.head.appendChild(style);
}

// ---- chase the cursor -------------------------------------------------------------
let cursor = null; // in stage coordinates
addEventListener('pointermove', (e) => {
  const r = $('stage').getBoundingClientRect();
  cursor = { x: e.clientX - r.left, y: e.clientY - r.top };
});
function setFollow(on) {
  following = on;
  emit('stage', 'follow', on);
  refreshMenu();
}
setInterval(() => following && cursor && emit('stage', 'cursor', cursor), 33);

// ---- keyboard control (the app uses global shortcuts; here: keys on this page) -----
const KEYS = { ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', ' ': 'Space' };
function setControl(on) {
  controlling = on;
  emit('stage', 'control', on);
  refreshMenu();
}
function onKey(e) {
  if ((e.metaKey || e.ctrlKey) && e.altKey && e.code === 'KeyP') {
    e.preventDefault();
    return setControl(!controlling);
  }
  if (e.key === 'Escape' && $('menu').classList.contains('open') && !controlling) return closeMenu();
  if (!controlling || e.target?.matches?.('input, select')) return; // typing, not steering
  if (e.key === 'Escape') return e.preventDefault(), setControl(false);
  if (KEYS[e.key]) e.preventDefault(), emit('stage', 'key', KEYS[e.key]);
}
addEventListener('keydown', onKey);

// ---- the menu window ----------------------------------------------------------------
let menuHeight = 730; // the menu page reports its real height (longer in some languages)
function fitMenu() {
  const win = $('menuWin');
  $('menuFrame').style.height = `${menuHeight}px`;
  const scale = Math.min(1, (innerWidth - 24) / 720, (innerHeight - 40) / (menuHeight + 30));
  win.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
function openMenu() {
  $('menu').classList.add('open');
  fitMenu();
  refreshMenu();
  command('menu-opened');
}
function closeMenu() {
  $('menu').classList.remove('open');
}
addEventListener('resize', fitMenu);
$('menuClose').addEventListener('click', closeMenu);
$('menu').addEventListener('click', (e) => e.target === $('menu') && closeMenu());
$('tray').addEventListener('click', openMenu);
$('openMenu').addEventListener('click', openMenu);
$('welcomeClose').addEventListener('click', () => $('welcome').classList.add('hidden'));

// ---- page chrome --------------------------------------------------------------------
function renderPage() {
  const p = pageText();
  document.documentElement.lang = String(langOf(save)).slice(0, 2);
  document.documentElement.dir = strings.dir || 'ltr';
  document.title = p.title;
  $('appName').textContent = strings.appName;
  $('menuTitle').textContent = strings.menuTitle;
  $('welcomeTitle').textContent = strings.appName;
  $('lead').textContent = p.lead;
  $('note').textContent = p.note;
  $('openMenu').textContent = p.menu;
  $('download').textContent = p.download;
  $('download').href = `${REPO}/releases/latest`;
  $('source').textContent = p.source;
  $('source').href = REPO;
  $('menuClose').title = $('welcomeClose').title = p.close;
}
renderPage();

// Phones and tablets: this is a desktop app, so no pet here, just a note.
// (add ?phone to the address to preview this on a computer)
const isPhone =
  new URLSearchParams(location.search).has('phone') ||
  (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches);
if (isPhone) {
  document.body.classList.add('phone');
  $('lead').textContent = pageText().phone;
}

const clock = () => ($('clock').textContent = new Date().toLocaleTimeString(langOf(save), { hour: '2-digit', minute: '2-digit' }));
clock();
setInterval(clock, 10000);

// The frames load only now, so __dhHost exists when their bridge runs.
if (!isPhone) {
  $('stage').src = 'renderer/stage.html';
  $('menuFrame').src = 'renderer/menu.html';
}
