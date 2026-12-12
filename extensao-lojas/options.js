var st=document.getElementById("st");
function db(){return new Promise(function(ok,ko){var q=indexedDB.open("arkLojas",1);q.onupgradeneeded=function(){q.result.createObjectStore("h")};q.onsuccess=function(){ok(q.result)};q.onerror=ko})}
function put(h){return db().then(function(d){return new Promise(function(ok){var t=d.transaction("h","readwrite");t.objectStore("h").put(h,"asb");t.oncomplete=ok})})}
function get(){return db().then(function(d){return new Promise(function(ok){var q=d.transaction("h").objectStore("h").get("asb");q.onsuccess=function(){ok(q.result||null)};q.onerror=function(){ok(null)}})})}
function load(text,name){try{var lib=asbParse(text,name);chrome.runtime.sendMessage({type:"setLib",lib:lib}).then(function(){st.textContent="Pronto: "+lib.lib.length+" dinos de "+lib.sp.length+" espécies carregados de "+name+". Pode voltar para a loja e recarregar a página."})}catch(e){st.textContent="Não consegui ler esse arquivo: "+e.message}}
function readH(h){return h.getFile().then(function(f){return f.text().then(function(t){load(t,f.name)})})}
document.getElementById("pick").onclick=function(){
  if(!window.showOpenFilePicker){document.getElementById("f").click();return}
  showOpenFilePicker({types:[{description:"Smart Breeding",accept:{"application/octet-stream":[".asb"],"application/json":[".json"]}}]}).then(function(a){return put(a[0]).then(function(){return readH(a[0])})}).catch(function(){})};
document.getElementById("upd").onclick=function(){get().then(function(h){if(!h){st.textContent="Escolha o arquivo primeiro.";return}
  h.queryPermission({mode:"read"}).then(function(p){return p==="granted"?p:h.requestPermission({mode:"read"})}).then(function(p){if(p==="granted")return readH(h);st.textContent="O Chrome não liberou a leitura. Toque de novo e permita."})})};
document.getElementById("f").onchange=function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){load(r.result,f.name)};r.readAsText(f)};
chrome.storage.local.get("lib").then(function(g){st.textContent=g.lib?"Biblioteca atual: "+g.lib.lib.length+" dinos ("+(g.lib.src==="app"?"copiada do app":"arquivo .asb")+").":"Ainda sem biblioteca."});
