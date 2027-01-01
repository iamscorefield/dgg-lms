/* DGG Academy service worker: lets the site be installed as an app, and shows
   pop-up alerts. It does not cache pages, so learners always see live content. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
// A fetch handler is needed for the browser to offer "Install app".
self.addEventListener("fetch", () => {});

self.addEventListener('push', event => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { title: 'DGG Academy', body: event.data ? event.data.text() : '' }
  }
  const title = data.title || 'DGG Academy'
  // The red number on the app icon, where the device supports it
  if (typeof data.unread === 'number' && self.navigator.setAppBadge) {
    event.waitUntil((data.unread ? self.navigator.setAppBadge(data.unread) : self.navigator.clearAppBadge()).catch(() => {}))
  }
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      tag: data.tag || undefined,
      // Ring and buzz for every alert, like a chat app
      renotify: !!data.tag,
      silent: false,
      vibrate: [200, 100, 200],
      timestamp: Date.now(),
      data: { url: data.url || '/dashboard' },
    })
  )
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const url = new URL((event.notification.data && event.notification.data.url) || '/dashboard', self.location.origin)
  if (url.origin !== self.location.origin) return
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if (new URL(client.url).origin === url.origin && 'focus' in client) {
          client.navigate(url.href)
          return client.focus()
        }
      }
      return self.clients.openWindow(url.href)
    })
  )
})
