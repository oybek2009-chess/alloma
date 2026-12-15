// Offline ishlash: ilova fayllarini qurilmada saqlab qo'yadi. Fayllar o'zgarsa, versiyani oshiring.
const CACHE = "aloma-v37";
const RASM = "aloma-rasmlar";
const FILES = ["./", "index.html", "style.css", "app.js", "data.js", "allomalar.js", "profil.js", "wiki.js", "icons.js", "fonlar.js", "reyting.js", "fon/bosh.jpg", "fon/allomalar.jpg", "fon/ismlar.jpg", "fon/maqollar.jpg", "fon/ilk.jpg", "fon/temur.jpg", "fon/xonlik.jpg", "fon/jadid.jpg", "fon/xx.jpg", "fon/yangi.jpg", "manifest.json", "icon.svg", "icons/telegram.svg", "icons/gmail.svg", "icons/telefon.svg"];

self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== RASM).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Ilova fayllari: avval internetdan (yangi versiya uchun), bo'lmasa — saqlangan nusxa
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  // Portret rasmlari (Wikimedia): bir marta yuklangach, offline ham ko'rinadi
  if (url.hostname === "upload.wikimedia.org" && /\/thumb\//.test(url.pathname)) {
    e.respondWith(caches.open(RASM).then(async k => (await k.match(e.request)) || fetch(e.request).then(r => { k.put(e.request, r.clone()); return r; })));
  }
});
