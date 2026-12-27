// Keeps a copy of the app on the phone, so it opens without internet. It stores no user data.
const C = 'app-v2', U = new URL('./', self.registration.scope).href;
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.add(new Request(U, {cache: 'reload'}))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('app-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const fresh = fetch(U, {cache: 'no-cache'}).then(async r => { if (r.ok) await (await caches.open(C)).put(U, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(C).then(c => c.match(U)).then(r => r || fresh));
});
