// bilya push service worker - /bayti-v19/sw.js
// Receives a push, shows the Arabic update notification, opens the game on tap.
// Nothing here touches the game itself; if the server is down this file just never fires.

const GAME_URL = 'https://maboraya900.github.io/bayti-v19/house3d.html';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let msg = {};
  try {
    msg = event.data ? event.data.json() : {};
  } catch {
    try {
      msg = { body: event.data.text() };
    } catch {
      msg = {};
    }
  }
  const title = msg.title || '✨ فيه تحديث جديد لبليه';
  const url = msg.url || GAME_URL;
  event.waitUntil(
    (async () => {
      await self.registration.showNotification(title, {
        body: msg.body || 'دوس عشان تفتح آخر نسخة',
        tag: msg.tag || 'bilya-build',
        renotify: true,
        dir: 'rtl',
        lang: 'ar',
        vibrate: [80, 40, 80],
        data: { url },
      });
      for (const client of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) {
        client.postMessage({ type: 'bilya-push', text: JSON.stringify(msg) });
      }
    })(),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || GAME_URL;
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of all) {
        if (client.url.startsWith('https://maboraya900.github.io/')) {
          await client.focus();
          if (client.navigate) await client.navigate(url);
          return;
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});
