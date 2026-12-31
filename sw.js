/* ARK – Guia de Criação: guarda o app no aparelho para abrir rápido e sem internet.
   Só guarda os arquivos do próprio app. Dados de fora (Supabase, lojas, notícias, taxas) sempre vêm da internet. */
var V="ark-2.21.0";
var APP=["./","index.html","css/app.css","js/core.js","js/data.js","js/app.js","js/ficha.js","js/busca-dino.js","js/icones-itens.js","js/comida.js","js/comida.json","js/taxas.js","js/receitas.js","js/itens.js","js/itens.json","js/obra.js","js/obra.json","js/mapa.js","js/mapas.json","js/spdata.json","js/estoque-bases.js","js/sessao.js","js/ferramentas.js","js/tidepup.js","js/dododex.js","js/modos.js","manifest.webmanifest",
  "icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png","icons/favicon-32.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(APP)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf("ark-")===0&&k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==self.location.origin)return;
  if(r.mode==="navigate"){ /* página: tenta a internet primeiro, senão usa a cópia */
    e.respondWith(fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(function(res){if(res.ok){var c=res.clone();caches.open(V).then(function(ca){ca.put("index.html",c)})}return res}).catch(function(){return caches.match("index.html")}));return}
  if(!APP.some(function(a){return a!=="./"&&u.pathname.slice(-a.length)===a}))return;
  /* arquivos do app: internet primeiro (29/12/2026 o aparelho ficou
     rodando JS velho com taxa 1x porque a copia vinha antes); a copia
     so entra sem internet. */
  e.respondWith(caches.open(V).then(function(ca){
    return fetch(r,{cache:"no-cache"}).then(function(res){if(res.ok)ca.put(r,res.clone());return res})
      .catch(function(){return ca.match(r,{ignoreSearch:true})})}));
});
self.addEventListener("notificationclick",function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(cs){for(var i=0;i<cs.length;i++){if("focus" in cs[i])return cs[i].focus()}return self.clients.openWindow("./")}))});
