/* Modos por tarefa + favoritas + busca de ferramenta (v2.18.0).
   Camada por cima das abas e das Configurações mostrar/esconder:
   nada é apagado, timers e sincronização continuam rodando. */
(function(){
"use strict";
var SEC=[
["hoje","Hoje — plano e avisos","hoje plano sessao aviso imprint timer decay"],
["saida","Saída segura e recuperação","saida loot morrer kit reserva"],
["bib","Meus dinos","meus dinos biblioteca smart breeding status cor"],
["buscar","Buscar dino","buscar dino tempo maturacao chocar"],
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
["criando","🐣 Criando filhote",["hoje","criacao","calcCriacao","receber","buscar","adicionar"]],
["farm","🌾 Farm e bases",["hoje","estoque","bases","vigia","vencimentos","volta","saida"]],
["comprar","🛒 Comprar e vender",["comprar","lojas","cor","cruzamentos","frases","cofres","bib","resgates"]],
["favoritas","⭐ Minhas favoritas",null],
["tudo","☰ Tudo",null]];
var SEMPRE=["taxas","dados","discord","usuarios"],cfgOpen=false; /* só com a engrenagem aberta */
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
var cards=[].slice.call(document.querySelectorAll("main > .card"));
function byTitle(t){return cards.filter(function(c){var h=c.querySelector(":scope > h2, :scope > b");return h&&norm(h.textContent).indexOf(norm(t))===0})}
var els={
hoje:[document.getElementById("hoje")],saida:byTitle("Saída segura"),bib:[document.getElementById("bib")],
buscar:byTitle("Buscar dino").concat([document.getElementById("out")]),adicionar:byTitle("Adicionar dino"),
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
/* barra de modos + busca, logo abaixo do topo */
var bar=document.createElement("div");bar.id="modos";bar.setAttribute("role","region");bar.setAttribute("aria-label","O que você vai fazer agora");
bar.innerHTML='<b class="mdt">O que você vai fazer agora?</b><div class="mdrow"></div>'+
'<input id="mdbusca" type="search" enterkeyhint="search" autocomplete="off" placeholder="🔎 Achar uma ferramenta (ex.: comida, decay, frases)" aria-label="Achar uma ferramenta pelo nome">'+
'<div id="mdres"></div><small class="mdn"></small>';
var tabs=document.getElementById("tabs");tabs.parentNode.insertBefore(bar,tabs);
var row=bar.querySelector(".mdrow"),btns={},note=bar.querySelector(".mdn");
MODOS.forEach(function(m){var b=document.createElement("button");b.type="button";b.className="mdb";b.textContent=m[1];
b.onclick=function(){setModo(m[0],true)};btns[m[0]]=b;row.appendChild(b)});
function visibleKeys(){
 if(modo==="tudo")return null;
 if(modo==="favoritas")return fav.slice();
 var m=MODOS.filter(function(x){return x[0]===modo})[0];return m?m[2].slice():null}
function apply(){
 var vis=visibleKeys();
 SEC.forEach(function(s){var on=!vis||vis.indexOf(s[0])>=0||(cfgOpen&&SEMPRE.indexOf(s[0])>=0);
  (els[s[0]]||[]).forEach(function(e){if(e)e.classList.toggle("mh",!on)})});
 MODOS.forEach(function(m){btns[m[0]].classList.toggle("on",modo===m[0]);
  btns[m[0]].setAttribute("aria-pressed",modo===m[0]?"true":"false")});
 tabs.style.display=modo==="tudo"?"":"none";
 var dash=document.getElementById("dash2");if(dash)dash.classList.toggle("mh",modo!=="tudo"&&modo!=="farm");
 note.textContent=modo==="tudo"?"Site completo, com as abas de sempre.":
  modo==="favoritas"?(fav.length?"Só as suas favoritas. Toque na estrela de um cartão para tirar ou pôr.":"Nenhuma favorita ainda: toque na estrela ☆ de um cartão para marcar."):
  "Só as ferramentas deste modo. Nada foi apagado e os timers continuam. Toque em Tudo para ver o site inteiro.";
 try{localStorage.setItem("arkModo",modo)}catch(e){}}
function setModo(m,scroll){modo=m;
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
  b.onclick=function(){setModo("tudo",false);inp.value="";res.innerHTML="";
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
