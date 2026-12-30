// Service worker: permite instalar la app (siempre busca la versión nueva en la red)
// y muestra el recordatorio de entrenamiento que manda el worker "startup-alertas".
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){}
 const n=d.notification||{},m=d.data||{};
 const title=m.title||n.title||'TRABAJOS INDIVIDUALIZADOS';
 const body=m.body||n.body||'¡Hoy hay que entrenar, vamos con todo! ¡Sé cada día mejor!';
 e.waitUntil(self.registration.showNotification(title,{body,icon:'icon-192.png',badge:'icon-192.png',tag:'entreno',renotify:true,data:{url:m.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus' in c)return c.focus()}return self.clients.openWindow(url)}))});
