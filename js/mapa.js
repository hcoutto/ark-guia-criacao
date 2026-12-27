/* Aba Mapa: recursos, melhores farms e onde os dinos nascem em cada mapa do ASA.
   Os dados (js/mapas.json) só são baixados quando a aba aparece na tela. */
(function(){
var W=document.getElementById("mpw");if(!W)return;
var D=null,MP=null,ST={m:"island",off:{},best:0,dino:"",bp:"",img:1},VB=null,SEL=null;
try{var s0=JSON.parse(localStorage.getItem("arkMapa")||"null");if(s0)ST=Object.assign(ST,s0);ST.dino="";ST.bp=""}catch(e){}
function sv(){try{localStorage.setItem("arkMapa",JSON.stringify({m:ST.m,off:ST.off,best:ST.best,img:ST.img,bases:ST.bases}))}catch(e){}}
function el(t,txt,css){var e=document.createElement(t);if(txt!=null)e.textContent=txt;if(css)e.style.cssText=css;return e}
var NS="http://www.w3.org/2000/svg";function se(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function cc(p){return "Lat "+p[0].toFixed(1)+", Lon "+p[1].toFixed(1)}
var BTN="border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:8px;padding:5px 10px;font-size:.82rem;cursor:pointer;min-height:0;width:auto";

function load(){
  if(D)return;W.textContent="Carregando os mapas…";
  fetch("js/mapas.json?v=2.6.0").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){D=j;build()}).catch(function(){W.textContent="Não consegui carregar os dados dos mapas. Confira a internet e abra a aba de novo.";D=null})
}
var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!D)load()})}):null;
if(io)io.observe(W);else load();

var U={},BAD={},TRY={};
function sug(dl,all,v){dl.innerHTML="";v=(v||"").trim().toLowerCase();if(!v)return;var a=[],b=[];all.forEach(function(c){var l=c.toLowerCase();if(l===v)return;if(l.indexOf(v)===0)a.push(c);else if(l.indexOf(v)>0)b.push(c)});a.sort();b.sort();a.concat(b).slice(0,15).forEach(function(c){var o=el("option");o.value=c;dl.appendChild(o)})}
function build(){
  W.innerHTML="";
  var top=el("div",null,"display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px");
  U.sel=el("select",null,"flex:1 1 200px");D.m.forEach(function(m){var o=el("option",m.n);o.value=m.id;U.sel.appendChild(o)});
  if(!D.m.some(function(m){return m.id===ST.m}))ST.m=D.m[0].id;U.sel.value=ST.m;
  U.sel.setAttribute("aria-label","Escolher o mapa");U.sel.onchange=function(){ST.m=U.sel.value;ST.dino="";ST.bp="";SEL=null;sv();draw(true)};top.appendChild(U.sel);W.appendChild(top);
  U.note=el("small",null,"display:block;color:var(--mut);margin-bottom:6px");W.appendChild(U.note);
  U.chips=el("div",null,"display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px");W.appendChild(U.chips);
  var dr=el("div",null,"display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0");
  U.dino=el("input");U.dino.placeholder="Onde nasce? Digite um dino (ex.: Rex)";U.dino.style.cssText="flex:1 1 200px";U.dino.setAttribute("list","mpdl");U.dino.autocomplete="off";
  U.dl=el("datalist");U.dl.id="mpdl";var cx=el("button","×",BTN);cx.type="button";cx.title="Limpar";cx.setAttribute("aria-label","Limpar busca de dino no mapa");cx.onclick=function(){U.dino.value="";U.dl.innerHTML="";ST.dino="";draw()};
  U.dino.oninput=function(){sug(U.dl,MP.cr,U.dino.value);var v=U.dino.value.trim().toLowerCase();var hit=MP.cr.filter(function(c){return c.toLowerCase()===v})[0];ST.dino=hit||"";draw()};
  dr.appendChild(U.dino);dr.appendChild(cx);W.appendChild(dr);W.appendChild(U.dl);
  U.dres=el("div",null,"font-size:.86rem;margin-bottom:6px");W.appendChild(U.dres);
  var br=el("div",null,"display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0");
  U.bp=el("input");U.bp.placeholder="Onde cai a BP? Digite o item (ex.: Fabricated Sniper Rifle)";U.bp.style.cssText="flex:1 1 200px";U.bp.setAttribute("list","mpbl");U.bp.autocomplete="off";
  U.bl=el("datalist");U.bl.id="mpbl";var bx=el("button","×",BTN);bx.type="button";bx.title="Limpar";bx.setAttribute("aria-label","Limpar busca de BP no mapa");bx.onclick=function(){U.bp.value="";U.bl.innerHTML="";ST.bp="";draw()};
  U.bp.oninput=function(){var v=U.bp.value.trim().toLowerCase(),it=MP.lt?Object.keys(MP.lt.i):[];sug(U.bl,it,U.bp.value);ST.bp=it.filter(function(c){return c.toLowerCase()===v})[0]||"";draw()};
  br.appendChild(U.bp);br.appendChild(bx);W.appendChild(br);W.appendChild(U.bl);
  U.bres=el("div",null,"font-size:.86rem;margin-bottom:6px");W.appendChild(U.bres);
  var box=el("div",null,"position:relative;border:1px solid var(--bd);border-radius:10px;overflow:hidden;background:var(--bg);touch-action:pan-y");
  U.svg=se("svg",{width:"100%",role:"img","aria-label":"Mapa com pontos de recursos e dinos. Arraste para mover, use os botões + e − para aproximar e afastar, e toque num ponto para ver o nome.",style:"display:block;touch-action:pan-y;aspect-ratio:1/1;max-height:78vh;cursor:grab"});box.appendChild(U.svg);
  var zb=el("div",null,"position:absolute;right:6px;top:6px;display:flex;flex-direction:column;gap:4px");
  [["+",0.6,"Aproximar o mapa"],["−",1/0.6,"Afastar o mapa"],["⟲",0,"Voltar o mapa ao tamanho inicial"]].forEach(function(z){var b=el("button",z[0],BTN+";padding:3px 9px;font-weight:700;opacity:.92");b.type="button";b.setAttribute("aria-label",z[2]);b.title=z[2];b.onclick=function(ev){ev.stopPropagation();zoom(z[1])};zb.appendChild(b)});
  box.appendChild(zb);W.appendChild(box);pan();
  U.info=el("div",null,"min-height:1.4em;font-size:.88rem;margin:6px 0");W.appendChild(U.info);
  U.best=el("div");W.appendChild(U.best);
  U.farm=el("details",null,"margin-top:10px");W.appendChild(U.farm);
  U.tips=el("div");W.appendChild(U.tips);
  U.src=el("p",null,"");U.src.className="note";W.appendChild(U.src);
  draw(true)
}
function rng(){return MP.rg||[0,100]}
function zoom(f){var r=rng(),full=r[1]-r[0];if(!f){VB=[r[0],r[0],full,full]}else{var cx=VB[0]+VB[2]/2,cy=VB[1]+VB[3]/2,n=Math.max(8,Math.min(full,VB[2]*f));VB=[cx-n/2,cy-n/2,n,n]}U.svg.setAttribute("viewBox",VB.join(" "));draw()}
function pan(){var s=U.svg,dn=null;
  s.addEventListener("pointerdown",function(e){dn={x:e.clientX,y:e.clientY,vb:VB.slice(),mv:0,t:e.target};});
  s.addEventListener("pointermove",function(e){if(!dn)return;var dx=e.clientX-dn.x,dy=e.clientY-dn.y;if(Math.abs(dx)+Math.abs(dy)>5)dn.mv=1;if(!dn.mv)return;
    var k=dn.vb[2]/s.getBoundingClientRect().width;VB=[dn.vb[0]-dx*k,dn.vb[1]-dy*k,dn.vb[2],dn.vb[3]];s.setAttribute("viewBox",VB.join(" "))});
  function up(){if(dn&&!dn.mv&&dn.t&&dn.t.__p)pick(dn.t.__p);dn=null}
  s.addEventListener("pointerup",up);s.addEventListener("pointercancel",function(){dn=null});
}
function pick(p){SEL=p;var r=D.r[p[2]]||["",""];U.info.innerHTML="";var b=el("b",(p[5]?"⭐ ":"")+p[3]);U.info.appendChild(b);
  U.info.appendChild(el("span"," · "+cc(p)+" · "+r[0]));if(p[4])U.info.appendChild(el("div",p[4],"color:var(--mut)"));draw()}
function dinoZones(){if(!ST.dino)return null;var bs=MP.sp[ST.dino]||[];return MP.z.filter(function(z){return z[5]&&(z[5]==="@"+ST.dino||bs.indexOf(z[5])>=0||(z[5][0]==="@"&&ST.dino.indexOf(z[5].slice(1))>=0))})}
function draw(reset){
  MP=D.m.filter(function(m){return m.id===ST.m})[0];if(reset){var r=rng();VB=[r[0],r[0],r[1]-r[0],r[1]-r[0]];U.svg.setAttribute("viewBox",VB.join(" "));U.info.textContent="Toque num ponto para ver o nome e as coordenadas.";
    U.dl.innerHTML="";U.dino.value=ST.dino||"";
    U.bl.innerHTML="";U.bp.value=ST.bp||"";U.bp.disabled=!MP.lt;U.bp.placeholder=MP.lt?"Onde cai a BP? Digite o item (ex.: Fabricated Sniper Rifle)":"Busca de BP: em breve neste mapa (a wiki ainda não tem as listas)"}
  U.note.textContent=MP.x||"";
  // filtros
  var types=[];MP.p.forEach(function(p){if(types.indexOf(p[2])<0)types.push(p[2])});types.sort(function(a,b){return Object.keys(D.r).indexOf(a)-Object.keys(D.r).indexOf(b)});
  U.chips.innerHTML="";types.forEach(function(t){var r=D.r[t],on=!ST.off[t],b=el("button",null,BTN+";display:inline-flex;align-items:center;gap:5px;"+(on?"":"opacity:.45"));
    var d=el("span",null,"width:10px;height:10px;border-radius:50%;border:1px solid #888;background:"+r[1]);b.appendChild(d);b.appendChild(document.createTextNode(r[0]));
    b.type="button";b.setAttribute("aria-pressed",on?"true":"false");b.onclick=function(){if(ST.off[t])delete ST.off[t];else ST.off[t]=1;sv();draw()};U.chips.appendChild(b)});
  var bb=el("button",ST.best?"⭐ Só os melhores: sim":"⭐ Só os melhores: não",BTN+(ST.best?";background:var(--ac);color:var(--acx,#fff);border-color:var(--ac)":""));bb.type="button";bb.setAttribute("aria-pressed",(ST.best)?"true":"false");bb.onclick=function(){ST.best=ST.best?0:1;sv();draw()};U.chips.appendChild(bb);
  var bb2=el("button",ST.bases===0?"🏠 Bases: não":"🏠 Bases: sim",BTN+(ST.bases!==0?";background:var(--ac);color:var(--acx,#fff);border-color:var(--ac)":""));bb2.type="button";bb2.setAttribute("aria-pressed",(ST.bases!==0)?"true":"false");bb2.onclick=function(){ST.bases=ST.bases===0?1:0;sv();draw()};U.chips.appendChild(bb2);
  if(MP.img){var ib=el("button",ST.img?"🗺️ Imagem do mapa: sim":"🗺️ Imagem do mapa: não",BTN+(ST.img?";background:var(--ac);color:var(--acx,#fff);border-color:var(--ac)":""));ib.type="button";ib.setAttribute("aria-pressed",(ST.img)?"true":"false");ib.onclick=function(){ST.img=ST.img?0:1;sv();draw()};U.chips.appendChild(ib)}
  // dino
  U.dres.innerHTML="";var dz=dinoZones();
  if(ST.dino){var bs=MP.sp[ST.dino]||[];var t=el("div");t.appendChild(el("b",ST.dino+": "));
    if(MP.nb)t.appendChild(document.createTextNode(MP.nb));
    else if(bs.length)t.appendChild(document.createTextNode("pode nascer em "+bs.map(function(b){return MP.bio[b]}).join(", ")+"."));
    else if(dz&&dz.length)t.appendChild(document.createTextNode("nasce em lugar específico deste mapa (veja abaixo)."));
    else t.appendChild(document.createTextNode("a wiki não põe esse dino em nenhum bioma deste mapa. Pode ser chefe, evento, variante ou nascer só num lugar específico."));
    U.dres.appendChild(t);
    if(dz&&dz.length)U.dres.appendChild(el("div","No mapa: "+dz.map(function(z){return z[4]}).join(", ")+" (em laranja).","color:var(--mut)"));
    else U.dres.appendChild(el("div","As áreas exatas deste dino não estão desenhadas neste mapa.","color:var(--mut)"));
    var a=el("a","Ver os pontos exatos no mapa de spawn da wiki");a.href="https://ark.wiki.gg/wiki/Spawn_Map/"+MP.w;a.target="_blank";a.rel="noopener";U.dres.appendChild(a)}
  // bp
  U.bres.innerHTML="";var hb=[];
  if(ST.bp&&MP.lt){var cs=MP.lt.i[ST.bp].map(function(i){return MP.lt.c[i]}),gr={b:[],c:[],m:[],o:[]};cs.forEach(function(c){gr[c[1]].push(c)});
    var t=el("div");t.appendChild(el("b",ST.bp+" (BP) pode cair em:"));U.bres.appendChild(t);
    [["b","Beacons (caixas do céu)"],["c","Cavernas"],["m","Fundo do mar"],["o","Orbital Supply Drops"]].forEach(function(k){if(!gr[k[0]].length)return;
      U.bres.appendChild(el("div","• "+k[1]+": "+gr[k[0]].map(function(c){return c[0].replace(/^(Beacon|Caixa de caverna|Caixa do fundo do mar|Orbital Supply Drop) ?,? ?/,"")}).join("; ")))});
    var cv=MP.p.filter(function(p){return p[2]==="cv"}),sp=function(p,n){return p[3].indexOf(n)>=0};
    gr.c.forEach(function(c){var g=c[2];cv.forEach(function(p){var ok=g==="Snow Cave"?sp(p,"Snow Cave"):g==="Swamp Cave"?sp(p,"Swamp Cave"):g==="Underwater Caves"?sp(p,"Caverns of Lost"):!(MP.id==="island"&&(sp(p,"Snow Cave")||sp(p,"Swamp Cave")||sp(p,"Caverns of Lost")));if(ok&&hb.indexOf(p)<0)hb.push(p)})});
    if(gr.o.length)MP.p.forEach(function(p){if(/OSD|Orbital/.test(p[3]))hb.push(p)});
    U.bres.appendChild(el("div",hb.length?"No mapa: os lugares possíveis ficam com um anel roxo.":(gr.b.length?"Beacons caem em pontos variados do mapa; a cor indica o nível.":""),"color:var(--mut)"));
    if(MP.lt.n)U.bres.appendChild(el("div",MP.lt.n,"color:var(--mut)"))}
  else if(MP.lt&&U.bp.value.trim())U.bres.appendChild(el("div","Não achei esse item nas listas deste mapa. Confira o nome em inglês, como no jogo.","color:var(--mut)"));
  // svg
  var s=U.svg;while(s.firstChild)s.removeChild(s.firstChild);var r=rng(),k=VB[2]/100;
  s.appendChild(se("rect",{x:r[0],y:r[0],width:r[1]-r[0],height:r[1]-r[0],fill:"var(--card)"}));
  var useImg=MP.img&&ST.img&&!BAD[MP.img];
  if(useImg){var f=MP.img,th="https://ark.wiki.gg/images/thumb/"+f+"/1024px-"+f,im=se("image",{x:0,y:0,width:100,height:100,preserveAspectRatio:"none"});
    im.setAttributeNS("http://www.w3.org/1999/xlink","href",TRY[f]?"https://ark.wiki.gg/images/"+f:th);im.setAttribute("href",TRY[f]?"https://ark.wiki.gg/images/"+f:th);
    im.addEventListener("error",function(){if(!TRY[f]){TRY[f]=1}else{BAD[f]=1}draw()});s.appendChild(im)}
  for(var i=0;i<=100;i+=10){var gc=useImg?"rgba(255,255,255,.35)":"var(--bd)";s.appendChild(se("line",{x1:i,y1:r[0],x2:i,y2:r[1],stroke:gc,"stroke-width":0.15*k}));s.appendChild(se("line",{x1:r[0],y1:i,x2:r[1],y2:i,stroke:gc,"stroke-width":0.15*k}));
    var tx=se("text",{x:i+0.4*k,y:VB[1]+2.6*k,"font-size":2.2*k,fill:useImg?"#fff":"var(--mut)"});tx.textContent=i;s.appendChild(tx);var ty=se("text",{x:VB[0]+0.5*k,y:i-0.4*k,"font-size":2.2*k,fill:useImg?"#fff":"var(--mut)"});ty.textContent=i;s.appendChild(ty)}
  MP.z.forEach(function(z){var hl=dz&&dz.indexOf(z)>=0;if(z[5]&&z[5][0]==="@"&&!hl)return;
    s.appendChild(se("rect",{x:z[1],y:z[0],width:z[3]-z[1],height:z[2]-z[0],fill:hl?"#f77f00":"#4361ee","fill-opacity":hl?0.28:0.07,stroke:hl?"#f77f00":"#4361ee","stroke-opacity":hl?0.9:0.35,"stroke-width":(hl?0.5:0.25)*k}));
    var tl=se("text",{x:z[1]+0.5*k,y:z[0]+2.4*k,"font-size":(hl?2.4:2)*k,fill:hl?"#f77f00":(useImg?"#fff":"var(--mut)"),"font-weight":hl?700:400});tl.textContent=z[4];s.appendChild(tl)});
  var pts=MP.p.filter(function(p){return (!ST.off[p[2]]&&(!ST.best||p[5]))||hb.indexOf(p)>=0});
  pts.sort(function(a,b){return a[5]-b[5]}).forEach(function(p){var c=D.r[p[2]][1],R=(p[5]?1.7:1.1)*k;
    var cir=se("circle",{cx:p[1],cy:p[0],r:R,fill:c,stroke:p[5]?"#ffd60a":"#fff","stroke-width":(p[5]?0.5:0.25)*k,style:"cursor:pointer"});cir.__p=p;
    var ti=se("title");ti.textContent=p[3]+" ("+cc(p)+")";cir.appendChild(ti);s.appendChild(cir);
    if(hb.indexOf(p)>=0)s.appendChild(se("circle",{cx:p[1],cy:p[0],r:R+0.9*k,fill:"none",stroke:"#9d4edd","stroke-width":0.6*k}));
    if(p===SEL){var ring=se("circle",{cx:p[1],cy:p[0],r:R+1.2*k,fill:"none",stroke:"#e63946","stroke-width":0.5*k});s.appendChild(ring)}});

  // bases marcadas pelo Tidepup (Vigia de bases): pinos no mapa
  try{
    if(ST.bases===0)throw 0;
    var vg=JSON.parse(localStorage.getItem("arkVigia")||"[]");
    var srvMapa={"5877":"extinction","6040":"astraeos","5674":"center"};
    vg.forEach(function(b){
      var lat=parseFloat(b.lat||b.la), lon=parseFloat(b.lon||b.lo);
      if(isNaN(lat)||isNaN(lon))return;
      // pino só no mapa certo: pelo mapa guardado ou pelo servidor conhecido
      var bm=String(b.m||"").toLowerCase().replace(/[^a-z]/g,"");
      var alvo=srvMapa[String(b.s||"").match(/\d{3,5}/)]||"";
      var mapaNome=String(MP.n||"").toLowerCase().replace(/[^a-z]/g,"");
      if(alvo&&alvo!==ST.m)return;
      if(!alvo&&bm&&bm!==ST.m&&bm!==mapaNome&&mapaNome.indexOf(bm)<0&&bm.indexOf(mapaNome)<0)return;
      var nome=(b.n||b.ow||b.st||b.nome||b.name||"Base")+" · "+(b.s||b.servidor||b.server||"");
      var falta="";
      if(b.e){var ms=b.e-Date.now();if(ms>0){var dd=Math.floor(ms/86400000),hh=Math.floor(ms%86400000/3600000);falta="Cai em "+(dd?dd+"d ":"")+hh+"h"}else falta="Já caiu (decay vencido)"}
      var pin=se("circle",{cx:lon,cy:lat,r:2.2*k,fill:"#e63946",stroke:"#fff","stroke-width":0.5*k,style:"cursor:pointer"});
      var ti2=se("title");ti2.textContent="🏠 "+nome+" (Lat "+lat.toFixed(1)+", Lon "+lon.toFixed(1)+")";pin.appendChild(ti2);
      pin.__p=[lat,lon,"base","🏠 "+nome,(falta?falta+" · ":"")+"Base marcada pelo Tidepup",0];
      s.appendChild(pin);
      var tx2=se("text",{x:lon+2.6*k,y:lat+0.8*k,"font-size":2.4*k,fill:"#e63946","font-weight":700});tx2.textContent="🏠";s.appendChild(tx2);
    });
  }catch(e){}
  // melhores pontos
  U.best.innerHTML="";var _det=el("details");_det.appendChild(el("summary","Melhores pontos de farm, elemento e drops (toque para abrir)","cursor:pointer;font-weight:700;padding:8px 0"));U.best.appendChild(_det);var _bestAlvo=U.best;U.best=_det;
  var bt={};MP.p.forEach(function(p){if(p[5])(bt[p[2]]=bt[p[2]]||[]).push(p)});
  Object.keys(D.r).forEach(function(t){if(!bt[t])return;var row=el("div",null,"padding:5px 0;border-bottom:1px solid var(--bd);font-size:.86rem");row.appendChild(el("b",D.r[t][0]+": "));
    bt[t].forEach(function(p,i){var a=el("a",p[3].replace(/^[^,]*, ?/,"")+" ("+p[0].toFixed(1)+", "+p[1].toFixed(1)+")");a.href="#";a.onclick=function(e){e.preventDefault();delete ST.off[t];pick(p);U.svg.scrollIntoView({block:"nearest",behavior:"smooth"})};if(i)row.appendChild(document.createTextNode(" · "));row.appendChild(a)});
    U.best.appendChild(row)});
  // elemento e drops
  var ep=MP.p.filter(function(p){return p[2]==="el"||p[2]==="od"}),eb=el("div");eb.appendChild(el("h3","Elemento e drops especiais","font-size:1rem;margin:10px 0 4px"));
  if(MP.en)eb.appendChild(el("div",MP.en,"font-size:.86rem;color:var(--mut);margin-bottom:4px"));
  ep.forEach(function(p){var row=el("div",null,"padding:4px 0;border-bottom:1px solid var(--bd);font-size:.86rem"),a=el("a",(p[2]==="od"?"📦 ":"✨ ")+p[3]+" ("+p[0].toFixed(1)+", "+p[1].toFixed(1)+")");a.href="#";
    a.onclick=function(e){e.preventDefault();delete ST.off[p[2]];pick(p);U.svg.scrollIntoView({block:"nearest",behavior:"smooth"})};row.appendChild(a);if(p[4])row.appendChild(el("div",p[4],"color:var(--mut);font-size:.8rem"));eb.appendChild(row)});
  U.best.appendChild(eb);U.best=_bestAlvo;
  // dinos de farm
  U.farm.innerHTML="";var sm=el("summary","Melhor dino para cada farm","cursor:pointer;font-weight:700");U.farm.appendChild(sm);
  D.f.forEach(function(f){var row=el("div",null,"padding:5px 0;border-bottom:1px solid var(--bd);font-size:.86rem");row.appendChild(el("b",f[0]+": "));row.appendChild(document.createTextNode(f[1]));if(f[2])row.appendChild(el("div",f[2],"color:var(--mut);font-size:.8rem"));U.farm.appendChild(row)});
  U.farm.appendChild(el("small","Dicas gerais da comunidade; valem para todos os mapas onde o dino existe.","display:block;color:var(--mut);margin-top:4px"));
  U.tips.innerHTML="";(MP.t||[]).forEach(function(t){U.tips.appendChild(el("p","💡 "+t,"font-size:.86rem;margin:8px 0 0"))});
  U.src.textContent="Coordenadas no formato do GPS do jogo (Lat, Lon). Cada ponto é o centro de um grupo de pedras: procure um pouco em volta. "+(MP.img?"Imagem do mapa: Studio Wildcard, carregada da ARK Wiki (precisa de internet). ":"Este mapa ainda não tem imagem: aparece só a grade. ")+"Fontes: "+D.s.map(function(x){return x[0]+(x[2]?" ("+x[2]+")":"")}).join("; ")+". Onde nascem os dinos: biomas listados na wiki, que podem variar; para o ponto exato use o mapa de spawn da wiki."
}
})();
