/* ARK – Guia de Criação: base que roda antes do app */
/* Trava de endereço: o app só roda no seu site do Netlify e no seu PC.
   Vale no Netlify (lista SITES) e no Cloudflare Pages com projeto "ark-guia-criacao". Se mudar o nome, ajuste aqui. */
(function(){
  var SITES=["relaxed-pie-7aec4a.netlify.app","hcoutto.github.io"];
  var LOCAIS=["localhost","127.0.0.1","[::1]"];
  var h=(location.hostname||"").toLowerCase(),p=location.protocol;
  var ok=p==="file:"||!h||LOCAIS.indexOf(h)>=0||
    SITES.some(function(s){return h===s||h.slice(-(s.length+2))==="--"+s})||
    /^([a-z0-9]+\.)?ark-guia-criacao(-[a-z0-9]+)?\.pages\.dev$/.test(h)||
    /(^|\.)claudeusercontent\.com$/.test(h)||/(^|\.)claude\.ai$/.test(h);
  window.__ark={a:"© 2026 ARK – Guia de Criação",id:"7f35070d593e4c09",d:"2026-12-10",v:"2.0"};
  if(!ok){document.documentElement.innerHTML='<body style="font-family:system-ui;padding:32px;text-align:center"><h2>Cópia não autorizada</h2><p>Este app só funciona no endereço oficial.</p></body>';throw new Error("dominio")}
})();
/* Segurança: texto vindo de fora nunca vira HTML, e links só abrem se forem http(s). */
function arkEsc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]})}
function arkUrl(u){try{var x=new URL(String(u||""),location.href);return /^https?:$/.test(x.protocol)?x.href:"#"}catch(e){return "#"}}
/* Sincronização: marca a hora de cada alteração guardada */
(function(){try{var S=Storage.prototype,si=S.setItem,gi=S.getItem;window.__rawSet=function(k,v){si.call(localStorage,k,v)};window.__syncFrozen=false;window.__syncHook=null;
function T(){try{return JSON.parse(gi.call(localStorage,"arkSyncT")||"{}")}catch(e){return{}}}
S.setItem=function(k,v){if(this===localStorage&&/^ark/.test(k)&&!/^(arkSyncT|arkSync|arkSyncUndo|arkDc|arkSeen|arkLockKey|arkSeId_)/.test(k)){if(window.__syncFrozen)return;var o=gi.call(this,k);if(o!==String(v)){si.call(this,k,v);var t=T();t[k]=Date.now();si.call(this,"arkSyncT",JSON.stringify(t));try{if(window.__syncHook)window.__syncHook(k)}catch(e){}}return}return si.call(this,k,v)}}catch(e){}})();
/* Tema salvo (escuro por padrão) */
try{var u0=localStorage.getItem("arkUi");document.documentElement.setAttribute("data-ui",u0==="std"?"std":"dx")}catch(e){document.documentElement.setAttribute("data-ui","dx")}
/* Avisos do sistema: usa o service worker quando existe (funciona melhor no celular) */
window.arkNotify=function(t,b){try{
  if(!window.Notification||Notification.permission!=="granted")return;
  var o={body:b,tag:t+"|"+b,icon:"icons/icon-192.png",badge:"icons/icon-192.png",requireInteraction:true};
  if(navigator.serviceWorker&&navigator.serviceWorker.controller){navigator.serviceWorker.ready.then(function(r){return r.showNotification(t,o)}).catch(function(){});return}
  var n=new Notification(t,o);n.onclick=function(){try{window.focus();n.close()}catch(e){}}
}catch(e){}};
