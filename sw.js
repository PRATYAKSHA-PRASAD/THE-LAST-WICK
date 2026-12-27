const version = "6fb657061b02";
const files = ["0.webp","1.webp","2.webp","3.webp","4.webp","5.webp","6.webp","Cinzel-LICENSE.txt","Lora-LICENSE.txt","Phaser-LICENSE.txt","app.webmanifest","assets/cinzel-latin-600-normal-C4M8-_l5.woff","assets/cinzel-latin-600-normal-DdCmoF-5.woff2","assets/index-DioTp-q6.js","assets/index-hEEZeouR.css","assets/lora-latin-400-normal-BGMs03OI.woff","assets/lora-latin-400-normal-CvHVDnm4.woff2","carefree.mp3","icon-192.png","icon-512.png","index.html"];
// The build supplies version and files. Keep caches isolated to this Pages project.
const prefix = "last-wick-" + self.registration.scope;
const cacheName = prefix + version;
const urls = new Set(files.map(file => new URL(file, self.registration.scope).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...urls].map(url => new Request(url, { cache: "reload" })))));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function serve(request) {
  const cache = await caches.open(cacheName);
  if (request.mode === "navigate") {
    try {
      const page = await fetch(request);
      if (page.ok) return page;
    } catch { /* The saved index works with or without a version query. */ }
    return cache.match("index.html");
  }
  const stored = await cache.match(request.url);
  if (!stored) return fetch(request);
  // Audio elements can request a byte range even for the first play.
  const range = request.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/);
  if (!range) return stored;
  const bytes = await stored.blob();
  const start = Number(range[1]);
  const end = range[2] ? Math.min(Number(range[2]), bytes.size - 1) : bytes.size - 1;
  if (start > end) return new Response(null, { status: 416 });
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": bytes.type,
      "Content-Length": String(end - start + 1),
      "Content-Range": `bytes ${start}-${end}/${bytes.size}`,
      "Accept-Ranges": "bytes",
    },
  });
}

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method === "GET" && (request.mode === "navigate" || urls.has(request.url)))
    event.respondWith(serve(request));
});
