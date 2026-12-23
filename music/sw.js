// 인터넷이 없어도 앱이 열리게 한다. 파일을 고쳐서 올릴 때마다 VERSION 을 바꾼다.
// 같은 주소를 쓰는 다른 앱의 저장분은 건드리지 않도록 'jiomusic-' 으로 시작하는 것만 다룬다.
const VERSION = 'jiomusic-v16';
const FILES = ['./', 'index.html', 'style.css', 'config.js', 'manifest.webmanifest',
  ...['app', 'util', 'store', 'cloud', 'tags', 'mp3gain', 'audio-worker', 'theme', 'player', 'covers', 'sync', 'ui', 'upload', 'mom', 'lrclib', 'autolrc', 'tapsync', 'fx', 'coverfind', 'find', 'fill', 'ear-worker', 'print', 'aid', 'kana', 'recheck', 'ask'].map(f => `js/${f}.js`),
  'vendor/lamejs.iife.js', 'vendor/jua-korean-400-normal.woff2', 'vendor/jua-latin-400-normal.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('jiomusic-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); if (e.data === 'version' && e.ports[0]) e.ports[0].postMessage(VERSION.replace('jiomusic-', '')); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
