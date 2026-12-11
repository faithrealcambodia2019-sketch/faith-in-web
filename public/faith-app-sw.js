// Faith App offline helper. Always tries the internet first, so people get the newest version;
// when there is no internet, it uses the last copy saved on this device.
const CACHE = "faith-app-v1";
const SHELL = ["/faith-app/index.html", "/faith-app/manifest.webmanifest", "/faith-app/icons/icon-180.png", "/faith-app/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("faith-app-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const mine = (u) => u.pathname === "/" || u.pathname.startsWith("/faith-app") || u.pathname.startsWith("/api/bible/chapter") || u.pathname.startsWith("/api/faith-app/");
const stable = (u) => /^\/faith-app\/(fonts|scenes|icons)\//.test(u.pathname);

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !mine(u)) return;
  if (stable(u)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })));
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true })).then((hit) => hit || (req.mode === "navigate" ? caches.match("/faith-app/index.html") : Response.error())))
  );
});
