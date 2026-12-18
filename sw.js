/* Caché del sitio: con señal siempre trae lo último; sin señal abre igual. */
var C='bb-b200b7a05a67';
var SHELL=['./','./index.html','./boot.js','./app.js','./manifest.json','./icon-192.png','./icon-512.png'];
var FILES=['','index.html','boot.js','app.js','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}).catch(function(){}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return k===C?null:caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u;try{u=new URL(r.url)}catch(x){return}
  if(u.origin!==location.origin)return;
  var name=u.pathname.replace(/^.*\//,'');
  if(FILES.indexOf(name)<0)return;
  e.respondWith(fetch(r).then(function(res){
    if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(u.pathname,cp)})}
    return res;
  }).catch(function(){
    return caches.match(u.pathname).then(function(m){return m||caches.match('./index.html')});
  }));
});
