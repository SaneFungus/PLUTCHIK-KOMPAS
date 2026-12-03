// Service worker: aplikacja działa bez internetu (np. na sali prób bez zasięgu).
//
// - Strona (index.html): najpierw sieć, żeby studenci zawsze dostawali
//   najnowszą wersję. Jeśli sieci nie ma albo odpowiada dłużej niż 3 s,
//   pokazujemy kopię zapisaną w telefonie.
// - Ikony i manifest: z pamięci telefonu, w tle odświeżane.
//
// Cała aplikacja (kod + dane emocji) to jeden plik index.html, więc po
// pierwszej wizycie z internetem działa już w całości offline.
// Nazwę CACHE zmieniaj tylko wtedy, gdy zmieni się lista plików niżej.

var CACHE = "kompas-emocji-v1";
var PLIKI = [
  "./",
  "./manifest.webmanifest",
  "./ikony/ikona-192.png",
  "./ikony/ikona-512.png",
  "./ikony/ikona-maskable-512.png",
  "./ikony/apple-touch-icon.png",
  "./ikony/favicon-32.png",
];
var LIMIT_SIECI_MS = 3000;

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(PLIKI);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (klucze) {
      return Promise.all(
        klucze.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function stronaNajpierwSiec(request) {
  var zSieci = fetch(request, { cache: "no-cache" }).then(function (odp) {
    if (odp.ok) {
      var kopia = odp.clone();
      caches.open(CACHE).then(function (c) { c.put("./", kopia); });
    }
    return odp;
  });
  var zPamieci = caches.match("./");

  return new Promise(function (resolve, reject) {
    var gotowe = false;
    function zPamieciAlbo(blad) {
      zPamieci.then(function (odp) {
        if (gotowe) return;
        if (odp) { gotowe = true; resolve(odp); }
        else if (blad) { reject(blad); }
      });
    }
    var licznik = setTimeout(function () { zPamieciAlbo(null); }, LIMIT_SIECI_MS);
    zSieci.then(function (odp) {
      clearTimeout(licznik);
      if (!gotowe) { gotowe = true; resolve(odp); }
    }, function (blad) {
      clearTimeout(licznik);
      zPamieciAlbo(blad);
    });
  });
}

function zPamieciIOdswiez(request) {
  return caches.match(request).then(function (zapisane) {
    var zSieci = fetch(request).then(function (odp) {
      if (odp.ok) {
        var kopia = odp.clone();
        caches.open(CACHE).then(function (c) { c.put(request, kopia); });
      }
      return odp;
    });
    return zapisane || zSieci;
  });
}

self.addEventListener("fetch", function (e) {
  var request = e.request;
  if (request.method !== "GET") return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    e.respondWith(stronaNajpierwSiec(request));
  } else {
    e.respondWith(zPamieciIOdswiez(request));
  }
});
