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
      // Messages can be answered from the pop-up (where the device allows it)
      actions: BUTTONS[data.answer] || [],
      data: { url: data.url || '/dashboard', id: data.tag, answer: data.answer },
    })
  )
})

const MARK = { action: 'read', title: 'Mark as read' }
const BUTTONS = { reply: [{ action: 'reply', type: 'text', title: 'Reply', placeholder: 'Type a reply' }, MARK], read: [MARK] }

// Sends what was typed in the pop-up, or marks the message as read, without opening the app.
async function answer(alert, text) {
  let problem = 'Check your internet connection, then try again.'
  try {
    const res = await fetch('/api/push/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(text ? { id: alert.data.id, text } : { id: alert.data.id }),
    })
    const out = await res.json().catch(() => ({}))
    if (res.ok) {
      if (typeof out.unread === 'number' && self.navigator.setAppBadge) {
        await (out.unread ? self.navigator.setAppBadge(out.unread) : self.navigator.clearAppBadge()).catch(() => {})
      }
      // Older pop-ups from the same chat are dealt with too
      if (/[?&]chat=/.test(alert.data.url)) {
        for (const n of await self.registration.getNotifications()) if (n.data && n.data.url === alert.data.url) n.close()
      }
      return
    }
    problem = out.error || 'Tap to open the chat and try again.'
  } catch { /* no connection */ }
  if (!text) return
  // Never lose what they typed
  await self.registration.showNotification('Reply not sent', {
    body: problem + '\nYour reply: ' + text,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    tag: 'failed-' + alert.data.id,
    actions: BUTTONS.reply,
    data: alert.data,
  })
}

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const text = (event.reply || '').trim(), data = event.notification.data || {}
  if (data.id && (event.action === 'read' || (event.action === 'reply' && text))) {
    event.waitUntil(answer(event.notification, event.action === 'reply' ? text : ''))
    return
  }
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
