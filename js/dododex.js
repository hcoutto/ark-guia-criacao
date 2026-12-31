/* Ajuda ARK v2.21.0 — grade de dinos + ficha em abas + calculadora de doma,
   no jeito Dododex, melhorando o nosso (pedido do Flavio em 31/12/2026).
   Dados: lista L (261 dinos), js/spdata.json (status base, Smart Breeding),
   js/mapas.json (onde nasce, por mapa), js/comida.json (dieta do filhote).
   Sem numero inventado: o que nao tem dado confiavel fica marcado
   "conferir no jogo" e os campos da doma sao editaveis. */
(function(){
"use strict";
var root=document.getElementById("dxw");if(!root||typeof L==="undefined")return;
var css=".dxbar{position:sticky;top:calc(58px + env(safe-area-inset-top,0px));z-index:15;background:var(--card);padding:8px 0 6px;margin:-4px 0 2px}"
+".dxbar input{width:100%;min-height:52px;font-size:16px}"
+".dxf{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}"
+".dxf select{min-width:0;width:100%;min-height:50px;font-size:16px}"
+"@media(min-width:640px){.dxf{grid-template-columns:repeat(4,1fr)}}"
+".dxg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:8px}"
+"@media(min-width:640px){.dxg{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}}"
+".dxc{border:1px solid var(--bd);border-radius:16px;background:var(--bg);color:var(--tx);padding:12px 8px;cursor:pointer;text-align:center;font:inherit;min-height:150px;content-visibility:auto;contain-intrinsic-size:auto 160px}"
+".dxc:hover,.dxc.on{border-color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac)}"
+".dxc .im{height:84px;display:flex;align-items:center;justify-content:center;font-size:2.6rem}"
+".dxc img{max-height:84px;max-width:100%;object-fit:contain}"
+".dxc b{display:block;font-size:.98rem;line-height:1.2;margin-top:6px;overflow-wrap:anywhere}"
+".dxc small{display:block;color:var(--mut);font-size:.8rem;margin-top:3px;line-height:1.3}"
+".dxt{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0 8px;position:sticky;top:calc(58px + env(safe-area-inset-top,0px));z-index:14;background:var(--card);padding:6px 0}"
+".dxt button{border:1px solid var(--bd);background:var(--bg);color:var(--tx);border-radius:12px;padding:12px 2px;font-weight:700;cursor:pointer;min-height:54px;font-size:.92rem}"
+".dxt button.on{background:var(--ac);color:var(--acx,#fff);border-color:var(--ac)}"
+".dxbig{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;margin:8px 0}"
+".dxbig div{border:1px solid var(--bd);border-radius:12px;padding:12px 8px;background:var(--bg);text-align:center}"
+".dxbig .n{font-size:1.6rem;font-weight:800;color:var(--ac);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}"
+".dxbig .l{font-size:.82rem;color:var(--mut)}"
+".dxhd{display:flex;gap:12px;align-items:center;margin-top:10px;scroll-margin-top:130px}"
+".dxhd .im{flex:none;width:118px;height:88px;display:flex;align-items:center;justify-content:center;font-size:2.8rem;border:1px solid var(--bd);border-radius:14px;background:var(--bg)}"
+".dxhd img{max-height:84px;max-width:114px;object-fit:contain}"
+".dxhd h3{margin:0;font-size:1.35rem}"
+".dxback{display:block;width:100%;margin-top:16px;padding:15px;border:1px solid var(--bd);border-radius:12px;background:var(--bg);color:var(--tx);font-weight:700;cursor:pointer;min-height:54px}"
+"@media(max-width:420px){.dxhd .im{width:96px;height:76px}.dxt button{font-size:.84rem}}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function el(t,txt,c){var e=document.createElement(t);if(txt!=null)e.textContent=txt;if(c)e.className=c;return e}
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").trim()}
function nf(v,d){return Number(v).toLocaleString("pt-BR",{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
var DIETA={C:"Carnívoro",H:"Herbívoro",O:"Onívoro",B:"Sanguívoro",S:"Comida especial","?":"Conferir no jogo","":"Conferir no jogo"};
var EMOJI={C:"🦖",H:"🦕",O:"🐗",B:"🦇",S:"🥚","?":"🦎","":"🦎"};

/* ---------- dados externos (status, mapas, comida, imagens) ---------- */
var SPD=null,MAPS=null,FOOD=null,MAN=null;
function jget(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(){return null})}
jget("js/spdata.json?v=2.21.0").then(function(d){SPD=d;if(sel)paintFicha()});
jget("js/mapas.json?v=2.21.0").then(function(d){MAPS=d;fillMaps();paintGrid();if(sel)paintFicha()});
jget("js/comida.json?v=2.21.0").then(function(d){FOOD=d;if(sel)paintFicha()});
var IMG="https://raw.githubusercontent.com/arkutils/species-images/main/images/";
jget(IMG+"_manifest.json").then(function(d){if(d&&d.files){MAN={};Object.keys(d.files).forEach(function(n){MAN[n]=1});paintGrid();if(sel)paintFicha()}});
var PFX=/^(Aberrant|Tek|R-|X-|Lost|Corrupted|Brute|Alpha|Enraged|Polar|Volcanic|Toxic|Bog|Snow|Lunar|Ocean|Desert|Primal|Elemental|Malfunctioned)\s+/i;
function imgUrl(name){if(!MAN)return null;var ns=[name],n=name;while(PFX.test(n)){n=n.replace(PFX,"");ns.push(n)}
  for(var i=0;i<ns.length;i++){var c=[ns[i]+"_ASA",ns[i]];for(var j=0;j<c.length;j++)if(MAN[c[j]+".png"])return IMG+encodeURIComponent(c[j])+".png"}return null}
function spInfo(name){if(!SPD)return null;var best=null,bk="";
  Object.keys(SPD).forEach(function(k){var s=SPD[k];if(!s||s.n!==name)return;
    if(/_STA|Retrieve|ExpG|UmbraTaming|LuminaTaming/.test(k))return;
    var score=(/_Character_BP$/.test(k)?0:100)+k.length;
    if(!best||score<bk){best=s;bk=score}});
  return best}
function mapsOf(name){if(!MAPS||!MAPS.m)return[];var out=[];
  MAPS.m.forEach(function(m){if(m.sp&&m.sp[name])out.push({mapa:m.n,onde:m.sp[name]})});return out}

/* ---------- grade ---------- */
var q=el("input");q.type="search";q.placeholder="🔎 Buscar dino (ex.: Rex, Argentavis, Maeguana)";
q.setAttribute("aria-label","Buscar dino na grade");q.enterKeyHint="search";q.autocomplete="off";
var bar=el("div",null,"dxbar");bar.appendChild(q);root.appendChild(bar);
var filt=el("div",null,"dxf");
function mkSel(label,opts){var s=el("select");s.setAttribute("aria-label",label);
  opts.forEach(function(o){var op=el("option",o[1]);op.value=o[0];s.appendChild(op)});filt.appendChild(s);return s}
var fDieta=mkSel("Filtrar por dieta",[["","Toda dieta"],["C","🦖 Carnívoro"],["H","🦕 Herbívoro"],["O","🐗 Onívoro"],["B","🦇 Sanguívoro"],["S","🥚 Comida especial"]]);
var fTipo=mkSel("Filtrar por tipo",[["","Ovo ou gestação"],["e","🥚 Ovo"],["m","🤰 Gestação"]]);
var fMapa=mkSel("Filtrar por mapa",[["","Todos os mapas"]]);
var fOrd=mkSel("Ordenar",[["n","Ordem: nome"],["t","Ordem: cria mais rápido"],["T","Ordem: cria mais devagar"]]);
bar.appendChild(filt);
var cnt=el("small");root.appendChild(cnt);
var grid=el("div",null,"dxg");root.appendChild(grid);
var ficha=el("div");root.appendChild(ficha);
function fillMaps(){if(!MAPS||!MAPS.m||fMapa.options.length>1)return;
  MAPS.m.forEach(function(m){if(m.sp&&Object.keys(m.sp).length){var op=el("option","🗺️ "+m.n);op.value=m.n;fMapa.appendChild(op)}})}
var sel=null,tab="doma";
function filtered(){var qq=norm(q.value);
  var list=L.filter(function(l){
    if(qq&&norm(l.n).indexOf(qq)<0)return false;
    if(fDieta.value&&l.d!==fDieta.value)return false;
    if(fTipo.value&&l.k!==fTipo.value)return false;
    if(fMapa.value&&!mapsOf(l.n).some(function(m){return m.mapa===fMapa.value}))return false;
    return true});
  if(fOrd.value==="t")list.sort(function(a,b){return (a.t||9e9)-(b.t||9e9)});
  else if(fOrd.value==="T")list.sort(function(a,b){return (b.t||0)-(a.t||0)});
  else list.sort(function(a,b){return a.n<b.n?-1:1});
  return list}
function paintGrid(){var list=filtered();grid.innerHTML="";
  cnt.textContent=list.length+" de "+L.length+" dinos"+(fMapa.value?" em "+fMapa.value:"")+" · toque num dino para abrir a ficha";
  list.slice(0,120).forEach(function(l){
    var b=el("button",null,"dxc"+(sel&&sel.n===l.n?" on":""));b.type="button";
    var im=el("div",null,"im"),u=imgUrl(l.n);
    if(u){var img=el("img");img.loading="lazy";img.decoding="async";img.alt=l.n;img.src=u;
      img.onerror=function(){im.textContent=EMOJI[l.d]||"🦎"};im.appendChild(img)}
    else im.textContent=EMOJI[l.d]||"🦎";
    b.appendChild(im);b.appendChild(el("b",l.n));
    b.appendChild(el("small",(DIETA[l.d]||"")+(l.t?" · adulto em "+fmt(l.t):" · tempo conferir")));
    b.onclick=function(){sel=l;paintGrid();paintFicha();
      ficha.scrollIntoView({behavior:"smooth",block:"start"})};
    grid.appendChild(b)});
  if(list.length>120)grid.appendChild(el("small","Mostrando 120 de "+list.length+". Digite mais letras ou use os filtros."));
  if(!list.length)grid.appendChild(el("small","Nenhum dino com esse filtro. Confira a escrita ou limpe os filtros."))}
[q,fDieta,fTipo,fMapa,fOrd].forEach(function(x){x.addEventListener("input",paintGrid);x.addEventListener("change",paintGrid)});

/* ---------- ficha em abas ---------- */
function bigs(items){var g=el("div",null,"dxbig");
  items.forEach(function(i){var d=el("div");d.appendChild(el("div",i[0],"n"));d.appendChild(el("div",i[1],"l"));g.appendChild(d)});return g}
function row(a,b){var r=el("div",null,"row");r.appendChild(el("span",a));var bb=el("b");bb.textContent=b;r.appendChild(bb);return r}
function note(t){var p=el("p",t,"note");return p}
var SNM=["Vida","Estamina","Entorpecimento","Oxigênio","Comida","Água","Temperatura","Peso","Dano","Velocidade","Fortitude","Artesanato"];
function paintFicha(){ficha.innerHTML="";if(!sel)return;var l=sel,sp=spInfo(l.n);
  var hd=el("div",null,"dxhd"),im=el("div",null,"im"),u=imgUrl(l.n);
  if(u){var img=el("img");img.decoding="async";img.alt=l.n;img.src=u;img.onerror=function(){im.textContent=EMOJI[l.d]||"🦎"};im.appendChild(img)}
  else im.textContent=EMOJI[l.d]||"🦎";
  hd.appendChild(im);
  var tt=el("div");tt.appendChild(el("h3",l.n));
  tt.appendChild(el("small",(DIETA[l.d]||"")+" · "+(l.k==="m"?"gestação":"ovo")+
    (l.t?" · adulto em "+fmt(l.t)+" no 1x":" · tempo de criação conferir no jogo")));
  var mp=mapsOf(l.n);
  if(mp.length)tt.appendChild(el("small"," · nasce em: "+mp.map(function(m){return m.mapa}).join(", ")));
  hd.appendChild(tt);ficha.appendChild(hd);
  var tabs=el("div",null,"dxt");
  [["doma","🎯 Doma"],["criacao","🐣 Criação"],["status","📊 Status"],["comida","🍖 Comida"]].forEach(function(t){
    var b=el("button",t[1],tab===t[0]?"on":"");b.type="button";
    b.onclick=function(){tab=t[0];paintFicha()};tabs.appendChild(b)});
  ficha.appendChild(tabs);
  var body=el("div");ficha.appendChild(body);
  if(tab==="criacao")tabCriacao(body,l);
  else if(tab==="status")tabStatus(body,l,sp);
  else if(tab==="comida")tabComida(body,l);
  else tabDoma(body,l,sp);
  var bk=el("button","⬆ Voltar para a grade de dinos","dxback");bk.type="button";
  bk.onclick=function(){bar.scrollIntoView({behavior:"smooth",block:"start"})};ficha.appendChild(bk)}
function tabCriacao(body,l){
  if(!l.t){body.appendChild(note("Tempo de incubação/maturação ainda não publicado para esta espécie — conferir no jogo. Se souber, cadastre em “Adicionar dino novo”."));return}
  var E=(typeof effNow==="function")?effNow():{mat:1,hat:1,iv:480};
  var T=l.t/E.mat,I=l.i/E.hat,iv=E.iv,n=Math.ceil(T/iv);
  body.appendChild(bigs([[fmt(T),"até adulto (taxa de agora)"],[String(n),"imprints para 100%"],[fmt(iv),"entre imprints"]]));
  body.appendChild(row(l.k==="m"?"Gestação":"Incubação do ovo",fmt(I)));
  body.appendChild(row("Baby (0–10%)",fmt(T*.1)));
  body.appendChild(row("Juvenil (10–50%)",fmt(T*.4)));
  body.appendChild(row("Adolescente (50–100%)",fmt(T*.5)));
  body.appendChild(row("No 1x (sem evento)",fmt(l.t)+" até adulto"));
  body.appendChild(note("Comida do filhote e reserva de jerky na Maeguana: veja a aba Comida e a Calculadora de criação. Taxa de agora: maturação "+E.mat+"x, chocar/gestar "+E.hat+"x."))}
function tabStatus(body,l,sp){
  if(!sp){body.appendChild(note("Status base desta espécie ainda não está nos dados do site — conferir no jogo."));return}
  var tb=el("table"),tr=el("tr");
  ["Status","Base","Por nível selvagem"].forEach(function(h){tr.appendChild(el("th",h))});
  tb.appendChild(tr);
  for(var s=0;s<12;s++){var raw=sp.s[s];if(!raw||!raw[0])continue;
    if(sp.d!=null&&!(sp.d&(1<<s)))continue;
    var r=el("tr");r.appendChild(el("td",SNM[s]));
    var pct=(s===8||s===9||s===11);
    r.appendChild(el("td",pct?nf(raw[0]*100)+"%" : nf(raw[0])));
    r.appendChild(el("td",raw[1]?("+"+nf(raw[1]*100,1)+"% da base"):"–"));
    tb.appendChild(r)}
  body.appendChild(tb);
  body.appendChild(note("Status base da espécie (dados do Smart Breeding). O dino selvagem ganha pontos nesses status conforme o nível; o que vale para criar é o stat base ao acordar da doma / ao nascer."))}
function tabComida(body,l){
  body.appendChild(row("Dieta",(DIETA[l.d]||"Conferir no jogo")));
  if(typeof DIET!=="undefined"&&DIET[l.d])body.appendChild(row("Filhote come",DIET[l.d]));
  var c=FOOD&&FOOD.c?FOOD.c[l.n]:null;
  if(c){body.appendChild(row("Tipo de comida (dados do site)",String(c[0])));
    var foods=FOOD.l&&FOOD.l[c[0]];
    if(foods)body.appendChild(row("Aceita",foods.join(", ")))}
  else body.appendChild(note("Lista de comidas desta espécie ainda não está nos dados do site — conferir no jogo."));
  body.appendChild(note("Na Maeguana (seu cocho principal) deixe sempre Cooked Meat Jerky de reserva: dura muito mais e os dinos comem as outras carnes primeiro. Quantidade certa: Calculadora de criação."))}
function tabDoma(body,l,sp){
  var mp=mapsOf(l.n);
  if(mp.length)mp.forEach(function(m){body.appendChild(row("Nasce em "+m.mapa,m.onde.join(", "))) });
  else body.appendChild(note("Onde nasce: sem dado confiável no site para esta espécie — conferir no jogo / aba Mapa."));
  var torporBase=sp&&sp.s[2]?sp.s[2][0]:0,torporInc=sp&&sp.s[2]?sp.s[2][1]:0;
  var g=el("div",null,"g3");
  function campo(label,val,step){var d=el("div");d.appendChild(el("label",label));
    var i=el("input");i.type="number";i.value=val;i.min="0";i.step=step||"1";i.inputMode="decimal";
    d.appendChild(i);g.appendChild(d);return i}
  var taxaPadrao=1;
  try{if(typeof OF!=="undefined"&&OF.v&&OF.v.tam)taxaPadrao=OF.v.tam}catch(e){}
  var iNivel=campo("Nível selvagem",150);
  var iTaxa=campo("Taxa de doma (x)",taxaPadrao,"0.1");
  var iTE=campo("Eficiência % (TE)",100,"1");
  body.appendChild(g);
  var out=el("div");body.appendChild(out);
  function calc(){out.innerHTML="";
    var nivel=Math.max(1,parseInt(iNivel.value,10)||1);
    var taxa=Math.max(.1,parseFloat(iTaxa.value)||1);
    var te=Math.min(100,Math.max(0,parseFloat(iTE.value)||0));
    var bonus=Math.floor(nivel*te/200);
    var items=[[String(nivel+bonus),"nível ao acordar (+"+bonus+" bônus)"]];
    if(torporBase)items.push([nf(torporBase*(1+(nivel-1)*(torporInc||.06))),"entorpecimento total (estimativa)"]);
    items.push([taxa+"x","taxa de doma usada"]);
    out.appendChild(bigs(items));
    out.appendChild(note("Níveis bônus ≈ nível selvagem × eficiência ÷ 2. "+
      (torporBase?"Entorpecimento estimado pelo status base da espécie e o nível — conferir no jogo, porque a queda do torpor muda por espécie. ":"Sem status base desta espécie no site: entorpecimento conferir no jogo. ")+
      "Comida/kibble preferida e quantidade exata de narcótico: sem dado confiável por espécie no site, então não chuto — confira no jogo e leve reserva, porque solo não tem quem busque o que faltou. Kit completo: Planejador de doma solo."))}
  [iNivel,iTaxa,iTE].forEach(function(i){i.addEventListener("input",calc)});
  calc()}
paintGrid();
window.arkDinoGrade={abrir:function(nome){var l=L.filter(function(x){return norm(x.n)===norm(nome)})[0];
  if(l){sel=l;paintGrid();paintFicha()}return !!l},total:L.length};
})();
