/* DGG Academy service worker: lets the site be installed as an app.
   It does not cache pages, so learners always see live content. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
// A fetch handler is needed for the browser to offer "Install app".
self.addEventListener("fetch", () => {});
