/* Modos por tarefa + favoritas + busca de ferramenta (v2.18.0) +
   vigia de uso do Tidepup (v2.19.0): conta so neste aparelho. */
/*
   Camada por cima das abas e das Configurações mostrar/esconder:
   nada é apagado, timers e sincronização continuam rodando. */
(function(){
"use strict";
var SEC=[
["hoje","Hoje — plano e avisos","hoje plano sessao aviso imprint timer decay"],
["saida","Saída segura e recuperação","saida loot morrer kit reserva"],
["bib","Meus dinos","meus dinos biblioteca smart breeding status cor"],
["buscar","Buscar dino","buscar dino tempo maturacao chocar"],
["dinos","Dinos — grade, ficha e doma","dino grade ficha doma kibble narcotico status comida dododex mapa nasce"],
["adicionar","Adicionar dino novo","adicionar dino novo cadastrar"],
["criacao","Criação em andamento (imprint)","criacao imprint filhote timer bebe matriz adulto"],
["calcCriacao","Calculadora de criação — comida na Maeguana","comida maeguana jerky reserva carne filhote calculadora criacao estrago"],
["receber","Receber filhote comprado já bridado","receber filhote comprado bridado"],
["cor","Juntar e passar cor sem perder stats","cor juntar passar stats"],
["doma","Planejador de doma solo","doma domar solo"],
["cruzamentos","Cruzamentos (status e cores)","cruzamento status cor casal"],
["estoque","Estoque e rota de farm","estoque farm rota recurso base minimo"],
["cofres","Cofres-espelho","cofre espelho matriz pronto may maya"],
["bases","Minhas bases e decay","base decay demolish servidor"],
["volta","Volta dos três cofres","volta tres cofres 5877 6040 5674"],
["vigia","Vigia de bases","vigia base decay"],
["vencimentos","Vencimentos e calendário","vencimento calendario aviso"],
["itens","Itens e receitas","item receita fabricar"],
["calcBase","Calculadora de base","calculadora base construcao obra"],
["calcReceitas","Calculadora de receitas","calculadora receita comida buff"],
["lojas","Lojas: dinos novos e estoque","loja comprar dino novo estoque"],
["comprar","Vale comprar?","vale comprar preco mercado"],
["resgates","Meus resgates","resgate loja"],
["mapa","Mapa","mapa coordenada recurso nascimento"],
["chefe","Planejador de chefe, cave e artefato","chefe cave artefato boss"],
["frases","Frases prontas de chat","frase ingles chat traduzir quem"],
["noticias","Notícias do ARK","noticia ark atualizacao"],
["status","Status dos servidores","status servidor online"],
["taxas","Taxas do servidor e eventos","taxa evento maturacao chocar imprint"],
["dados","Meus dados e sincronização","dados sincronizacao backup conta"],
["discord","Aviso no Discord e WhatsApp","discord whatsapp aviso"],
["usuarios","Usuários (admin)","usuario admin"]];
var MODOS=[
["criando","🐣 Criando filhote",["hoje","criacao","calcCriacao","receber","dinos","buscar","adicionar"]],
["farm","🌾 Farm e bases",["hoje","estoque","bases","vigia","vencimentos","volta","saida"]],
["comprar","🛒 Comprar e vender",["comprar","lojas","dinos","cor","cruzamentos","frases","cofres","bib","resgates"]],
["favoritas","⭐ Minhas favoritas",null],
["tudo","☰ Tudo",null]];
var SEMPRE=["taxas","dados","discord","usuarios"],cfgOpen=false; /* só com a engrenagem aberta */
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
var cards=[].slice.call(document.querySelectorAll("main > .card"));
function byTitle(t){return cards.filter(function(c){var h=c.querySelector(":scope > h2, :scope > b");return h&&norm(h.textContent).indexOf(norm(t))===0})}
var els={
hoje:[document.getElementById("hoje")],saida:byTitle("Saída segura"),bib:[document.getElementById("bib")],
buscar:byTitle("Buscar dino").concat([document.getElementById("out")]),dinos:byTitle("Dinos —"),adicionar:byTitle("Adicionar dino"),
criacao:byTitle("Criação em andamento"),calcCriacao:byTitle("Calculadora de criação"),
receber:byTitle("Receber filhote"),cor:byTitle("Juntar e passar cor"),doma:byTitle("Planejador de doma"),cruzamentos:byTitle("Cruzamentos"),
estoque:byTitle("Estoque de recursos"),cofres:byTitle("Cofres"),bases:byTitle("Minhas bases"),
volta:byTitle("Volta dos três cofres"),vigia:byTitle("Vigia de bases"),vencimentos:byTitle("Vencimentos"),
itens:byTitle("Itens e receitas"),calcBase:byTitle("Calculadora de base"),calcReceitas:byTitle("Calculadora de receitas"),
lojas:byTitle("Lojas"),comprar:byTitle("Vale comprar"),resgates:byTitle("Meus resgates"),
mapa:[document.getElementById("mapa")],chefe:byTitle("Planejador de chefe"),frases:byTitle("Frases prontas"),
noticias:byTitle("Notícias do ARK"),status:byTitle("Status dos servidores"),taxas:byTitle("Taxas do servidor"),
dados:byTitle("Meus dados"),discord:byTitle("Aviso no Discord"),usuarios:byTitle("Usuários")};
var fav=null;try{fav=JSON.parse(localStorage.getItem("arkFavFerramentas")||"null")}catch(e){}
if(!Array.isArray(fav)){fav=["calcCriacao","hoje","bases"];try{localStorage.setItem("arkFavFerramentas",JSON.stringify(fav))}catch(e){}}
var modo="tudo";try{modo=localStorage.getItem("arkModo")||"tudo"}catch(e){}
if(!MODOS.some(function(m){return m[0]===modo}))modo="tudo";

/* ===== Vigia de uso (pedido do Flavio em 29/12/2026) =====
   Conta quantas vezes cada ferramenta/modo e usado e quando foi a
   ultima vez, SO neste aparelho (localStorage; nao entra no backup
   nem na sincronizacao). Nada e removido sozinho: o Tidepup so
   responde "o que eu nunca uso?" para ele decidir depois. */
var USO={desde:Date.now(),sec:{},modos:{}};
try{var u0=JSON.parse(localStorage.getItem("arkUsoFerramentas")||"null");if(u0&&u0.sec)USO=u0}catch(e){}
function usoSave(){try{localStorage.setItem("arkUsoFerramentas",JSON.stringify(USO))}catch(e){}}
var usoUltimo={};
function usoConta(grupo,k){
 var agora=Date.now(),ch=grupo+":"+k;
 if(usoUltimo[ch]&&agora-usoUltimo[ch]<300000)return; /* 1x a cada 5 min */
 usoUltimo[ch]=agora;
 var o=USO[grupo][k]||{n:0,last:0};o.n++;o.last=agora;USO[grupo][k]=o;usoSave();usoPinta()}
function usoLista(){
 return SEC.map(function(s){var o=USO.sec[s[0]]||{n:0,last:0};
  return{k:s[0],nome:s[1],n:o.n,last:o.last}})}
function usoData(t){if(!t)return"nunca";
 var d=Math.floor((Date.now()-t)/864e5);
 return d<=0?"hoje":d===1?"ontem":"há "+d+" dias"}
window.arkUsoResumo=function(){
 var L=usoLista(),usadas=L.filter(function(x){return x.n>0}).sort(function(a,b){return b.n-a.n}),
     nunca=L.filter(function(x){return !x.n}),
     modos=MODOS.map(function(m){var o=USO.modos[m[0]]||{n:0,last:0};return{nome:m[1],n:o.n,last:o.last}})
       .filter(function(x){return x.n>0}).sort(function(a,b){return b.n-a.n});
 return{desde:USO.desde,usadas:usadas,nunca:nunca,modos:modos,total:L.length,
  texto:function(){
   var dias=Math.max(1,Math.round((Date.now()-USO.desde)/864e5));
   var t="Estou vigiando o uso aqui neste aparelho há "+dias+(dias===1?" dia":" dias")+" (fica só aqui, não mando para fora).\n";
   t+="Você mais usa: "+(usadas.length?usadas.slice(0,5).map(function(x){return x.nome+" ("+x.n+"x, "+usoData(x.last)+")"}).join("; "):"ainda nada registrado")+".\n";
   t+="Nunca usadas desde que comecei a vigiar ("+nunca.length+" de "+L.length+"): "+
     (nunca.length?nunca.map(function(x){return x.nome}).join("; "):"nenhuma, você usa tudo!")+".\n";
   if(modos.length)t+="Modos: "+modos.map(function(x){return x.nome+" "+x.n+"x"}).join(", ")+".\n";
   t+="Não tiro nada sozinho. Se quiser esconder alguma, me fala ou usa a engrenagem ⚙️ Configurações — dá para voltar quando quiser.";
   return t}}};
/* cartaozinho discreto nas Configuracoes */
var usoBox=null;
function usoPinta(){
 if(!usoBox)return;
 var r=window.arkUsoResumo();
 usoBox.innerHTML="";
 var h=document.createElement("b");h.textContent="👀 O que você mais usa / nunca usa";usoBox.appendChild(h);
 var sm=document.createElement("small");sm.style.cssText="display:block;color:var(--mut);margin:2px 0 6px";
 sm.textContent="O Tidepup conta o uso só neste aparelho, para você decidir depois o que esconder. Nada sai sozinho. Pergunta para ele: “o que eu nunca uso?”";
 usoBox.appendChild(sm);
 var ul=document.createElement("div");ul.style.cssText="font-size:.85rem;line-height:1.5";
 ul.textContent="Mais usadas: "+(r.usadas.length?r.usadas.slice(0,5).map(function(x){return x.nome+" ("+x.n+"x)"}).join(" · "):"ainda nada")+
  "  |  Nunca usadas: "+(r.nunca.length?r.nunca.map(function(x){return x.nome}).join(" · "):"nenhuma");
 usoBox.appendChild(ul);
 var b=document.createElement("button");b.type="button";b.textContent="Zerar contagem de uso";
 b.style.cssText="margin-top:8px;padding:7px 12px;border-radius:8px";
 b.onclick=function(){USO={desde:Date.now(),sec:{},modos:{}};usoUltimo={};usoSave();usoPinta()};
 usoBox.appendChild(b)}
(function(){var vw=document.getElementById("vw");if(!vw)return;
 usoBox=document.createElement("div");
 usoBox.style.cssText="margin-top:12px;padding-top:10px;border-top:1px solid var(--bd)";
 vw.appendChild(usoBox);usoPinta()})();
/* tocar/usar dentro do cartao conta como uso da ferramenta */
SEC.forEach(function(s){(els[s[0]]||[]).forEach(function(c){
 if(!c||!c.addEventListener)return;
 ["pointerdown","input","change"].forEach(function(ev){
  c.addEventListener(ev,function(e){
   if(e.target&&e.target.classList&&e.target.classList.contains("favb"))return;
   usoConta("sec",s[0])},true)})})});
/* barra de modos + busca, logo abaixo do topo */
var bar=document.createElement("div");bar.id="modos";bar.setAttribute("role","region");bar.setAttribute("aria-label","O que você vai fazer agora");
bar.innerHTML='<b class="mdt">O que você vai fazer agora?</b><div class="mdrow"></div>'+
'<input id="mdbusca" type="search" enterkeyhint="search" autocomplete="off" placeholder="🔎 Achar uma ferramenta (ex.: comida, decay, frases)" aria-label="Achar uma ferramenta pelo nome">'+
'<div id="mdres"></div><small class="mdn"></small>';
var tabs=document.getElementById("tabs");tabs.parentNode.insertBefore(bar,tabs);
var row=bar.querySelector(".mdrow"),btns={},note=bar.querySelector(".mdn");
MODOS.forEach(function(m){var b=document.createElement("button");b.type="button";b.className="mdb";b.textContent=m[1];
b.onclick=function(){usoConta("modos",m[0]);setModo(m[0],true)};btns[m[0]]=b;row.appendChild(b)});
function visibleKeys(){
 if(modo==="tudo")return null;
 if(modo==="favoritas")return fav.slice();
 var m=MODOS.filter(function(x){return x[0]===modo})[0];return m?m[2].slice():null}
function apply(){
 var vis=visibleKeys();
 SEC.forEach(function(s){var on=!vis||vis.indexOf(s[0])>=0||(cfgOpen&&SEMPRE.indexOf(s[0])>=0);
  (els[s[0]]||[]).forEach(function(e){if(e)e.classList.toggle("mh",!on)})});
 /* v2.21.1 (bug 31/12/2026): o cartão Configurações (#vw) não está em
    nenhuma seção dos modos, então nunca era escondido: ao tocar em
    Criando filhote ele aparecia no topo, como se o modo abrisse as
    Configurações. Ele só aparece com a engrenagem aberta. */
 var vw=document.getElementById("vw");
 if(vw)vw.classList.toggle("mh",!cfgOpen&&modo!=="tudo");
 MODOS.forEach(function(m){btns[m[0]].classList.toggle("on",modo===m[0]);
  btns[m[0]].setAttribute("aria-pressed",modo===m[0]?"true":"false")});
 tabs.style.display=modo==="tudo"?"":"none";
 var dash=document.getElementById("dash2");if(dash)dash.classList.toggle("mh",modo!=="tudo"&&modo!=="farm");
 note.textContent=modo==="tudo"?"Site completo, com as abas de sempre.":
  modo==="favoritas"?(fav.length?"Só as suas favoritas. Toque na estrela de um cartão para tirar ou pôr.":"Nenhuma favorita ainda: toque na estrela ☆ de um cartão para marcar."):
  "Só as ferramentas deste modo. Nada foi apagado e os timers continuam. Toque em Tudo para ver o site inteiro.";
 try{localStorage.setItem("arkModo",modo)}catch(e){}}
function setModo(m,scroll){modo=m;cfgOpen=false;
 if(m!=="tudo"&&window.goTab)window.goTab("tudo",true);
 apply();if(scroll)window.scrollTo(0,0)}
/* estrela de favorita em cada cartão */
function paintStars(){document.querySelectorAll(".favb").forEach(function(b){
 var on=fav.indexOf(b.dataset.k)>=0;b.textContent=on?"★":"☆";
 b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");
 b.title=on?"Tirar das favoritas":"Pôr nas Minhas favoritas"})}
SEC.forEach(function(s){(els[s[0]]||[]).forEach(function(c){
 if(!c||!c.classList||!c.classList.contains("card"))return;
 var h=c.querySelector(":scope > h2, :scope > b");if(!h||h.querySelector(".favb"))return;
 var b=document.createElement("button");b.type="button";b.className="favb";b.dataset.k=s[0];
 b.setAttribute("aria-label","Favoritar "+s[1]);
 b.addEventListener("click",function(ev){ev.stopPropagation();ev.preventDefault();
  var i=fav.indexOf(s[0]);if(i>=0)fav.splice(i,1);else fav.push(s[0]);
  try{localStorage.setItem("arkFavFerramentas",JSON.stringify(fav))}catch(e){}
  paintStars();if(modo==="favoritas")apply()});
 b.addEventListener("keydown",function(ev){ev.stopPropagation()});
 h.appendChild(b)})});
paintStars();
/* busca rápida de ferramenta */
var inp=bar.querySelector("#mdbusca"),res=bar.querySelector("#mdres");
inp.addEventListener("input",function(){
 var q=norm(inp.value).trim();res.innerHTML="";if(q.length<2)return;
 var hits=SEC.filter(function(s){return norm(s[1]+" "+s[2]).indexOf(q)>=0}).slice(0,8);
 if(!hits.length){res.innerHTML='<small class="mdn">Não achei. Tente: comida, decay, estoque, frases, mapa.</small>';return}
 hits.forEach(function(s){var b=document.createElement("button");b.type="button";b.className="mdr";b.textContent=s[1];
  b.onclick=function(){usoConta("sec",s[0]);setModo("tudo",false);if(window.goTab)window.goTab("tudo",true);inp.value="";res.innerHTML="";
   var c=(els[s[0]]||[]).filter(function(e){return e&&e.classList&&e.classList.contains("card")})[0];
   if(c){c.classList.remove("co");setTimeout(function(){c.scrollIntoView({behavior:"smooth",block:"start"})},60)}};
  res.appendChild(b)})});
/* engrenagem: ao abrir Config, garante que os cartões dela aparecem */
var cfg=document.getElementById("cfg");
if(cfg)cfg.addEventListener("click",function(){cfgOpen=!cfgOpen;setTimeout(apply,0)});
if(window.BK&&BK.indexOf("arkModo")<0){BK.push("arkModo","arkFavFerramentas")}
window.arkSetModo=setModo;
setModo(modo,false);
})();
