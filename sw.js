/* ==========================================================================
   SIMA Cítricos · v2.1.9 — Service Worker
   --------------------------------------------------------------------------
   Guarda el shell de la app (página, manifiesto e íconos) para que SIMA
   abra también sin conexión. Solo cachea archivos del mismo origen; los
   mapas de OpenStreetMap, las fuentes y Supabase siempre van a la red.
   Al publicar una versión nueva, cambia el nombre del caché (sima-v1954…)
   para que el teléfono tome los archivos nuevos.
   ========================================================================== */
var CACHE = "sima-v2109-mexico-centro-acopio";
var SHELL = [
  "./",
  "./index.html",
  "./privacidad.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./logo.png",
  "./citricos.webp",
  "./simon.webp", /* v1.9.33: primera pantalla Borrosa */
  /* v1.9.16: las librerías viven en el proyecto (./vendor/) y se cachean
     con el shell, para que la app arranque sin depender del CDN. */
  "./vendor/supabase-js.min.js",
  "./vendor/leaflet.js",
  "./vendor/leaflet.css"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* v1.9.16: se cachea archivo por archivo y se tolera que uno falte
         (antes, un solo archivo ausente tumbaba toda la instalación). */
      return Promise.all(SHELL.map(function (url) {
        return c.add(new Request(url, { cache: "reload" })).catch(function () { return null; });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE;
      }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  /* v1.9.23: la página se pide primero a la red (máx. 4 s) para que una
     versión nueva llegue en la primera apertura; sin señal sale del caché. */
  if (e.request.mode === "navigate") {
    var red = fetch(e.request, { cache: "no-cache" }).then(function (res) {
      if (!res || !res.ok) throw new Error("http");
      var copia = res.clone();
      caches.open(CACHE).then(function (c) { c.put("./index.html", copia); });
      return res;
    });
    var limite = new Promise(function (_, no) { setTimeout(no, 4000); });
    e.respondWith(Promise.race([red, limite]).catch(function () {
      return caches.match("./index.html").then(function (hit) { return hit || red; });
    }));
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});

/* v1.9.57: Background Sync — al volver la señal, avisa a la app para que
   envíe la cola de reportes guardados sin conexión. */
self.addEventListener("sync", function (e) {
  if (e.tag !== "sima-reportes") return;
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(function (cs) {
    cs.forEach(function (c) { c.postMessage({ tipo: "sima-sync-reportes" }); });
  }));
});
