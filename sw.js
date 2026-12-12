/* Uso offline. Estratégia: rede primeiro (atualizações aparecem de imediato),
   com cópia local como reserva quando não há conexão. */
importScripts("ferramentas.js");

var CACHE = "central-clinica";
var BASE = [
  "./", "index.html", "ferramentas.js", "css/base.css", "js/portal.js",
  "manifest.webmanifest", "assets/icone-64.png", "assets/icone-180.png", "assets/icone-512.png", "assets/logo/logo.png", "assets/logo/icone-consultorio-64.png", "assets/logo/icone-consultorio-180.png"
];
var PAGINAS = [];
self.FERRAMENTAS.forEach(function (f) {
  if (f.status !== "disponivel") return;
  (f.arquivos || ["index.html"]).forEach(function (a) { PAGINAS.push("ferramentas/" + f.id + "/" + a); });
});

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(BASE.map(function (u) { return new Request(u, { cache: "no-cache" }); })).then(function () {
        // Páginas de ferramentas: falha individual não impede a instalação.
        return Promise.all(PAGINAS.map(function (p) { return c.add(p).catch(function () {}); }));
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" }).then(function (resp) {
      if (resp.ok) {
        var copia = resp.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copia); });
      }
      return resp;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) {
        return r || caches.match("index.html");
      });
    })
  );
});
