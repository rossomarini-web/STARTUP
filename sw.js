// Service worker mínimo: permite instalar la app. Siempre busca la versión nueva en la red.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{});
