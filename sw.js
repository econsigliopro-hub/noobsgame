self.addEventListener('install', e=>{
  self.skipWaiting();
  e.waitUntil(caches.open('noobs-v1').then(c=>c.addAll([
    './','./index.html','./styles.css','./app.js','./manifest.json','./logo.png','./favicon.png','./apple-touch-icon.png'
  ])));
});
self.addEventListener('activate', e=> { self.clients.claim(); });
self.addEventListener('fetch', e=>{
  e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request)));
});
