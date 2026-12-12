function fmt(t){return new Date(t).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
chrome.storage.local.get(["lib","off"]).then(function(g){
  var l=g.lib,st=document.getElementById("st");
  st.textContent=l?("Biblioteca: "+l.lib.length+" dinos, "+(l.src==="app"?"copiada do app":"do arquivo .asb")+" em "+fmt(l.at)+"."):"Ainda sem biblioteca. Abra o app uma vez ou escolha o arquivo .asb.";
  document.getElementById("on").checked=!g.off});
document.getElementById("on").onchange=function(e){chrome.storage.local.set({off:!e.target.checked})};
document.getElementById("asb").onclick=function(){chrome.tabs.create({url:chrome.runtime.getURL("options.html")})};
document.getElementById("app").onclick=function(){chrome.tabs.create({url:"https://hcoutto.github.io/ark-guia-criacao/"})};
document.getElementById("clr").onclick=function(){chrome.runtime.sendMessage({type:"clearOcr"}).then(function(r){document.getElementById("st").textContent="Leituras apagadas ("+(r&&r.n||0)+"). Recarregue a loja."})};
