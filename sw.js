/* 浦北全屋定制 PWA Service Worker */
const CACHE = "pb-site-v1";
const SHELL = [
  "./", "./index.html", "./manifest.webmanifest",
  "./assets/css/glass.css?v=52", "./assets/css/fonts.css?v=52",
  "./assets/js/app.js?v=52", "./assets/js/wardrobe.js?v=52",
  "./assets/js/measure.js?v=52", "./assets/js/quote.js?v=52",
  "./assets/js/reviews.js?v=52", "./assets/js/pano.js?v=52",
  "./assets/images/icon-192.png", "./assets/images/icon-512.png",
  "./assets/images/logo.png", "./offline.html"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;

  // 导航请求：网络优先，离线回退缓存，再回退离线页
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }).catch(() =>
        caches.match(req).then((hit) => hit || caches.match("./offline.html"))
      )
    );
    return;
  }

  // 静态资源：缓存优先 + 后台更新
  e.respondWith(
    caches.match(req).then((hit) => {
      const fetching = fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || fetching;
    })
  );
});
