function fmt(t){return new Date(t).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
chrome.storage.local.get(["lib","off","omFeed","omEp"]).then(function(g){
  var l=g.lib,st=document.getElementById("st");
  st.textContent=l?("Biblioteca: "+l.lib.length+" dinos, "+(l.src==="app"?"copiada do app":"do arquivo .asb")+" em "+fmt(l.at)+"."):"Ainda sem biblioteca. Abra o app uma vez ou escolha o arquivo .asb.";
  document.getElementById("on").checked=!g.off;omTxt(g.omFeed,g.omEp)});
function omTxt(f,ep){var e=document.getElementById("om");
  e.textContent=!f?"Vigia OldManSurvivor: abra a loja logado no Chrome uma vez.":("Vigia OldManSurvivor: "+f.items.length+" dinos, lidos em "+fmt(f.t)+" ("+f.src+")"+(f.err?". Aviso: "+f.err:"")+(ep?". Confere sozinha a cada 15 min.":". Ainda não achou a lista completa da loja; abra a loja de novo."))}
document.getElementById("omgo").onclick=function(){var e=document.getElementById("om");e.textContent="Conferindo…";chrome.runtime.sendMessage({type:"omNow"}).then(function(r){chrome.storage.local.get(["omFeed","omEp"]).then(function(g){omTxt(g.omFeed,g.omEp);if(r&&!r.ok)e.textContent+=" ("+r.err+")"})})};
document.getElementById("on").onchange=function(e){chrome.storage.local.set({off:!e.target.checked})};
document.getElementById("asb").onclick=function(){chrome.tabs.create({url:chrome.runtime.getURL("options.html")})};
document.getElementById("app").onclick=function(){chrome.tabs.create({url:"https://hcoutto.github.io/ark-guia-criacao/"})};
document.getElementById("clr").onclick=function(){chrome.runtime.sendMessage({type:"clearOcr"}).then(function(r){document.getElementById("st").textContent="Leituras apagadas ("+(r&&r.n||0)+"). Recarregue a loja."})};
