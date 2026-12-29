/* ARK – Guia de Criação: código principal */
/* dados em js/data.js */
var DIET={C:"Carnívoro: carne crua, prime ou peixe, ou a ração preferida",H:"Herbívoro: berries (Mejoberry rende mais), cultivos ou a ração preferida",O:"Onívoro: carne e berries, ou a ração preferida",B:"Sanguívoro: Blood Pack (200 pts, 40 s de recarga) ou carne crua (só 10 pts)",S:"Filhote de ovo especial: só aceita uma comida própria (veja a wiki do dino)","?":"Conferir no jogo ou na página do dino na wiki"};
var L=D.split(";").map(function(s){var p=s.split("|");return{n:p[0],k:p[1],i:mn(p[2]),t:mn(p[3]),d:p[4]}});
function mn(s){var m=/(?:(\d+)d)?\s*(\d+):(\d+)/.exec(s);return (+m[1]||0)*1440+ +m[2]*60+ +m[3]}
function fmt(x){x=Math.round(x);var d=Math.floor(x/1440),h=Math.floor(x%1440/60),m=x%60;return (d?d+"d ":"")+h+"h "+m+"min"}
function dec(x){return (x/1440).toFixed(2).replace(".",",")+" dias reais"}
var CU=[];try{CU=JSON.parse(localStorage.getItem("arkCustom")||"[]")}catch(e){}
CU.forEach(function(c){L=L.filter(function(l){return l.n.toLowerCase()!==c.n.toLowerCase()});L.push({n:c.n,k:c.k,i:mn(c.i),t:mn(c.t),d:c.d})});
/* dragões do Dragontopia (10/12/2026) ainda sem tempo de criação publicado: entram na busca, sem cálculo */
["Xeranox","Khoron","Zuffin","Silvanor","Vitryon","Nanuqo","Pyraxus","Qilin","Drathorak"].forEach(function(n){if(!L.some(function(l){return l.n.toLowerCase()===n.toLowerCase()}))L.push({n:n,k:"e",i:0,t:0,d:"",u:1})});
L.sort(function(a,b){return a.n<b.n?-1:1});
var sel=null;
function num(id){var v=parseFloat(document.getElementById(id).value);return v>0?v:1}
function show(){
  if(!sel){document.getElementById("out").innerHTML="";return}
  var l=sel,E=effNow(),mat=E.mat,hat=E.hat,cud=E.iv/480;
  if(l.u){document.getElementById("out").innerHTML='<div class="card"><h2>'+arkEsc(l.n)+'</h2><p>Dragão do Dragontopia. O tempo de incubação e de maturação ainda não foi publicado, então não dá para calcular aqui. Se você souber, cadastre em “Adicionar dino novo” com os tempos e o cálculo passa a funcionar.</p></div>';return}
  var T=l.t/mat,I=l.i/hat,iv=480*cud,n=Math.ceil(T/iv),pc=Math.min(100,iv/T*100);
  function r(a,b){return '<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'}
  document.getElementById("out").innerHTML='<div class="card"><h2>'+arkEsc(l.n)+'</h2>'
   +r(l.k==="e"?"Incubação do ovo":"Gestação",fmt(I))
   +r("Baby (0–10%)",fmt(T*.1))
   +r("Juvenil (10–50%)",fmt(T*.4)+" <small>(termina em "+fmt(T*.5)+")</small>")
   +r("Adolescente (50–100%)",fmt(T*.5))
   +r("Total até adulto 100%","<span class='big'>"+dec(T)+"</span><br><small>"+fmt(T)+"</small>")
   +r("Imprints para 100%","<span class='big'>"+n+"</span>")
   +r("Cada imprint dá","≈ "+pc.toFixed(1).replace(".",",")+"%")
   +r("Intervalo entre imprints","a cada "+fmt(iv))
   +r("O que o filhote come",DIET[l.d])
   +r("Intervalo de cruzamento da fêmea","18h a 48h")
   +'</div><p class="note">Imprints = tempo total de maturação ÷ intervalo (8h na taxa 1x, segundo a wiki). Se um evento mudar o intervalo, use o valor que o HUD do filhote mostra.</p>';
}
var RECENT=[];try{RECENT=JSON.parse(localStorage.getItem("arkRecent")||"[]")}catch(e){}
function pick(l){sel=l;RECENT=[l.n].concat(RECENT.filter(function(x){return x!==l.n})).slice(0,8);try{localStorage.setItem("arkRecent",JSON.stringify(RECENT))}catch(e){}show();LK=1;lst();LK=0}
var LK=0;
function lst(){
  var norm=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};
  var q=norm(document.getElementById("q").value).trim();
  var f=q?L.filter(function(l){return norm(l.n).indexOf(q)>-1}):RECENT.map(function(n){return L.filter(function(l){return l.n===n})[0]}).filter(Boolean);
  var el=document.getElementById("list");el.innerHTML="";
  if(!q&&f.length){var h=document.createElement("div");h.className="rec";h.textContent="Vistos recentemente:";el.appendChild(h)}
  f.slice(0,60).forEach(function(l){var b=document.createElement("button");b.type="button";b.textContent=l.n;b.onclick=function(){pick(l)};el.appendChild(b)});
  if(f.length>60){var more=document.createElement("div");more.className="rec";more.textContent="Mostrando 60 de "+f.length+". Digite mais letras para afinar.";el.appendChild(more)}
  if(q&&!f.length){var none=document.createElement("div");none.className="rec";none.textContent="Nenhum dino com esse nome. Confira a escrita.";el.appendChild(none)}
  if(!q&&sel&&!LK){sel=null;show()}
  if(q&&f.length===1&&sel!==f[0]){sel=f[0];show()}
}
["q"].forEach(function(i){document.getElementById(i).addEventListener("input",lst)});
document.getElementById("q").addEventListener("keydown",function(e){if(e.key==="Enter"){var norm=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")};var q=norm(this.value).trim();var f=L.filter(function(l){return norm(l.n).indexOf(q)>-1});if(q&&f.length){e.preventDefault();pick(f[0]);this.blur()}}});
["mat","hat","cud"].forEach(function(i){document.getElementById(i).addEventListener("input",show)});
lst();show();
var B=[];try{B=JSON.parse(localStorage.getItem("arkDecay")||"[]")}catch(e){}
function svd(){try{localStorage.setItem("arkDecay",JSON.stringify(B))}catch(e){}}
function cd(ms){if(ms<=0)return"Decay: a base já pode ter caído";var s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return (d?d+"d ":"")+h+"h "+m+"min "+s%60+"s"}
function mk(tag,txt,cls){var e=document.createElement(tag);if(tag==="button")e.type="button";if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}
var MD={m:15*864e5,t:20*864e5},MN={m:"Metal · 15 dias",t:"Tek · 20 dias"};
var BS=[];
try{BS=JSON.parse(localStorage.getItem("arkBases2")||"null")}catch(e){BS=null}
if(!BS){BS=[];
  var oldMV=null;try{oldMV=JSON.parse(localStorage.getItem("arkBases")||"null")}catch(e){}
  if(oldMV&&oldMV.bs)oldMV.bs.forEach(function(x){var sv=(oldMV.sv||[]).filter(function(y){return y.n===x.s})[0];BS.push({id:x.id,s:x.s,m:sv?sv.m:"",la:x.la,lo:x.lo,n:x.n,mt:"m",d:MD.m,e:0,r:0})});
  B.forEach(function(x,i){BS.push({id:Date.now()+i,s:x.s,m:"",la:"",lo:"",n:x.n,mt:x.d===MD.m?"m":x.d===MD.t?"t":"c",d:x.d,e:x.e,r:x.e-x.d})});
  try{localStorage.setItem("arkBases2",JSON.stringify(BS))}catch(e){}
}
function sbs(){try{localStorage.setItem("arkBases2",JSON.stringify(BS))}catch(e){}}
var BSD=true,BSR={};
function bsT(b){return (b.s||"Sem servidor")+(b.m?" · "+b.m:"")}
function bsLabel(b){return "Base "+(b.n?b.n+" ":"")+"do servidor "+bsT(b)}
function dur(d,h,m){return ((Math.max(0,+d||0)*24+Math.max(0,+h||0))*60+Math.max(0,+m||0))*60000}
function bsArm(b){[["24",864e5],["6",216e5],["1",36e5]].forEach(function(t){if(b.d<=t[1])FIRED["d"+b.e+":"+t[0]]=1})}
function bsBuild(){
  var el=document.getElementById("bls");el.innerHTML="";BSR={};BSD=false;
  BS.slice().sort(function(a,b){return (a.e||9e15)-(b.e||9e15)}).forEach(function(b){
    var box=mk("div",null,"dl"),o={box:box};box.dataset.id="b"+b.id;BSR[b.id]=o;
    box.appendChild(mk("div",bsT(b)+(b.n?" · "+b.n:"")));
    var co=(b.la!==""&&b.la!=null&&b.lo!==""&&b.lo!=null)?"Lat "+b.la+" / Lon "+b.lo:"";
    if(co)box.appendChild(mk("small",co));
    var trow=mk("div",null,"keep");trow.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px";
    o.t=mk("div",null,"keep");o.t.style.cssText="font-size:.95rem;font-weight:700;font-variant-numeric:tabular-nums";trow.appendChild(o.t);
    var sm=mk("button","↻ Resetei","sm-up");sm.title="Já resetei o decay";sm.style.cssText="flex:none;border:1px solid var(--ac);background:var(--ac);color:var(--acx,#fff);border-radius:8px;padding:3px 9px;font-size:.75rem;font-weight:700;cursor:pointer;min-height:0";
    trow.appendChild(sm);box.appendChild(trow);
    var sy=mk("div",null,"sy"),sl=document.createElement("select");
    sl.style.cssText="padding:6px;border-radius:8px;border:1px solid var(--bd);background:var(--bg);color:var(--tx);font-size:.85rem";
    [["m",MN.m],["t",MN.t]].concat(b.mt==="c"?[["c","Personalizado ("+Math.round(b.d/864e5*10)/10+" dias)"]]:[]).forEach(function(x){var op=document.createElement("option");op.value=x[0];op.textContent=x[1];sl.appendChild(op)});
    sl.value=b.mt||"m";
    sl.onchange=function(){if(sl.value==="c")return;b.mt=sl.value;b.d=MD[b.mt];if(b.r){b.e=b.r+b.d}sbs();rd()};
    var tl=b.mt==="c"?"Personalizado ("+Math.round(b.d/864e5*10)/10+" dias)":(MN[b.mt||"m"]||"");var tg=mk("small",tl);tg.style.cssText="display:block;color:var(--mut);font-size:.72rem;margin-top:1px";box.appendChild(tg);
    o.l=mk("small");o.l.style.display="block";o.l.style.marginTop="6px";box.appendChild(o.l);
    var up=mk("button","Já resetei o decay","pri");up.style.marginTop="6px";
    up.onclick=sm.onclick=function(){b.pr=b.r;b.pe=b.e;b.pd=b.d;b.d=MD[b.mt]||b.d;b.r=Date.now();b.e=b.r+b.d;sbs();BSD=true;rd()};
    box.appendChild(up);
    var a=mk("div",null,"a");
    if(co){var cp=mk("button","Copiar coordenadas");cp.onclick=function(){try{navigator.clipboard.writeText(co);cp.textContent="Copiado"}catch(e){}};a.appendChild(cp)}
    if(b.pr!==undefined){var un=mk("button","Desfazer reset");un.onclick=function(){b.r=b.pr;b.e=b.pe;b.d=b.pd;delete b.pr;delete b.pe;delete b.pd;sbs();BSD=true;rd()};a.appendChild(un)}
    var rm=mk("button","Remover");rm.onclick=function(){BS=BS.filter(function(y){return y!==b});sbs();BSD=true;rd()};
    a.appendChild(rm);box.appendChild(a);el.appendChild(box);
  });
  if(!BS.length)el.appendChild(mk("small","Nada salvo ainda."));
}
function rd(){
  var dl=document.getElementById("dsl");if(BSD||!dl.firstChild){dl.innerHTML="";var seen={};BS.forEach(function(b){if(b.s&&!seen[b.s]){seen[b.s]=1;var o=document.createElement("option");o.value=b.s;dl.appendChild(o)}})}
  if(BSD)bsBuild();
  BS.forEach(function(b){
    var o=BSR[b.id];if(!o)return;
    if(!b.e){if(o.l)o.l.textContent="Ainda não resetado pelo app";o.t.textContent="Decay: toque em “Renovei o decay” para iniciar o timer";o.box.className="dl";return}
    if(o.l)o.l.textContent=b.r?"Último reset: "+(function(m){m=Math.floor(m/60000);return m<1?"agora":m<60?m+" min":m<1440?Math.floor(m/60)+"h "+m%60+"min":Math.floor(m/1440)+"d "+Math.floor(m%1440/60)+"h"})(Date.now()-b.r)+(Date.now()-b.r<6e4?"":" atrás"):"Ainda não resetado pelo app";
    var ms=b.e-Date.now();
    o.t.textContent=(ms<=0?"Decay: já pode ter caído":"Decay: "+cd(ms))+" ("+new Date(b.e).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+")";
    o.box.className="dl"+(ms<=0?" x":ms<216e5?" u":ms<864e5?" w":"");
    var L0=bsLabel(b),sy=(b.s||"")+(b.n?" "+b.n:"");
    chk("d"+b.e+":24",ms<=864e5,"Decay em 24h",L0+" cai em menos de 24 horas");
    chk("d"+b.e+":6",ms<=216e5,"Decay em 6h",L0+" cai em menos de 6 horas");
    chk("d"+b.e+":1",ms<=36e5,"Decay em 1h",L0+" cai em menos de 1 hora","Base "+sy+" vai cair");
    chk("d"+b.e+":0",ms<=0,"Decay",L0+" já pode ter caído","Base "+sy+" caiu");
  });
}
document.getElementById("badd").onclick=function(){
  var sv=document.getElementById("bsv").value.trim();if(!sv){ring("Base","preencha o servidor",true);return}
  var V=function(i){return document.getElementById(i)},mt=V("bmt").value,d=MD[mt],now=Date.now();
  var nb={id:now,s:sv,m:V("bmp").value.trim(),la:V("bla").value.trim(),lo:V("blo").value.trim(),n:V("bnm").value.trim(),mt:mt,d:d,e:now+d,r:now};BS.push(nb);
  ["bla","blo","bnm"].forEach(function(i){V(i).value=""});
  sbs();BSD=true;rd();
};
/* Vigia de bases: bases de outros vistas em decay no mapa */
var VG=[];try{VG=JSON.parse(localStorage.getItem("arkVigia")||"[]")||[]}catch(e){VG=[]}
var VGM={p:["Palha",4],w:["Madeira",8],a:["Adobe",8],s:["Pedra",12],m:["Metal",16],t:["Tek",20],d:["Dinos soltos",8]},VGR={},VGD=true;
function svg2(){try{localStorage.setItem("arkVigia",JSON.stringify(VG))}catch(e){}VGD=true;setTimeout(function(){try{window.pushAlarms&&window.pushAlarms()}catch(e){}},500)}
/* lê o "Demolish In: 05:12:09:46" do jogo (dias:horas:minutos:segundos; com 3 partes vira horas:minutos:segundos) e o resto da placa */
function vgParse(t){t=String(t||"");var o={},m=t.match(/(?:demolish\s*in|demoli\w*\s*em)?\s*:?\s*(\d{1,3}(?:\s*:\s*\d{1,2}){1,3})/i);
  if(m){var p=m[1].split(":").map(function(x){return+x.trim()});while(p.length<4)p.unshift(0);o.ms=((p[0]*24+p[1])*60+p[2])*60000+p[3]*1000}
  var w=t.match(/owner\s*:\s*([^\n\r]+?)(?=\s*(demolish|health|offline|$))/i);if(w)o.ow=w[1].trim();
  var s=t.match(/^\s*([^\n:]+?)\s*(\(locked\)|\(unlocked\))?\s*(\n|health)/i);if(s&&!/demolish|owner/i.test(s[1]))o.st=s[1].trim();return o}
function vgLbl(v){return [v.st,v.s?(/^\d+$/.test(v.s)?"Servidor "+v.s:v.s):"",v.m,(v.la!==""&&v.la!=null)?v.la+"/"+v.lo:""].filter(Boolean).join(" · ")||"Base"}
/* campo do timer: digita só números e o app põe os dois-pontos (DD:HH:MM:SS, como no jogo); colar a placa também funciona */
function vgFmt(ms){var t=Math.round(ms/1000),d=Math.floor(t/86400),h=Math.floor(t%86400/3600),m=Math.floor(t%3600/60),x=t%60,p=function(n){return(n<10?"0":"")+n};return p(d)+":"+p(h)+":"+p(m)+":"+p(x)}
function vgMs(v){v=String(v||"");if(/[a-z]/i.test(v))return vgParse(v).ms;var a=v.split(":").filter(function(x){return x!==""}).map(Number);if(!a.length||a.some(isNaN))return null;while(a.length<4)a.push(0);return((a[0]*24+a[1])*60+a[2])*60000+a[3]*1000}
function vgMap(n){n=String(n||"").match(/\d{3,5}/);if(!n)return"";var e=typeof SS!=="undefined"&&SS.st[n[0]];if(e&&e.map)return e.map;var b=(typeof BS!=="undefined"?BS:[]).filter(function(x){return String(x.s||"").indexOf(n[0])>=0&&x.m})[0];return b?b.m:""}
function vgBuild(){var el=g("vgl");if(!el)return;el.innerHTML="";VGR={};VGD=false;
  VG.slice().sort(function(a,b){return a.e-b.e}).forEach(function(v){var box=mk("div",null,"dl"),o={box:box};VGR[v.id]=o;
    box.appendChild(mk("div",vgLbl(v)));var mt=VGM[v.mt]||["?",0];if(v.n){box.appendChild(mk("small",v.n)).style.display="block"}
    o.t=mk("div");o.t.style.cssText="font-size:.95rem;font-weight:700;font-variant-numeric:tabular-nums;margin-top:2px";box.appendChild(o.t);
    var a=mk("div",null,"a"),co=(v.la!==""&&v.la!=null&&v.lo!==""&&v.lo!=null)?v.la+" "+v.lo:"";
    if(co){var cp=mk("button","Copiar coordenadas");cp.onclick=function(){try{navigator.clipboard.writeText(co);cp.textContent="Copiado"}catch(e){}};a.appendChild(cp)}
    var rn=mk("button","Vi de novo (reiniciar)");rn.title="Alguém renovou: o tempo volta ao cheio a partir de agora";rn.onclick=function(){v.e=Date.now()+(VGM[v.mt]||[0,8])[1]*864e5;svg2();vgTick()};a.appendChild(rn);
    var up=mk("button","Novo Demolish In");up.title="Cole o tempo que o jogo mostra agora";up.onclick=function(){var r=prompt("Cole o Demolish In que aparece agora (ex.: 05:12:09:46)");var q=vgParse(r);if(q.ms==null)return;v.e=Date.now()+q.ms;if(q.ow)v.ow=q.ow;svg2();vgTick()};a.appendChild(up);
    var rm=mk("button","Remover");rm.onclick=function(){if(rm.dataset.s!=="1"){rm.dataset.s="1";rm.textContent="Tocar de novo para remover";return}VG=VG.filter(function(x){return x!==v});svg2();vgTick()};a.appendChild(rm);
    box.appendChild(a);el.appendChild(box)});
  if(!VG.length)el.appendChild(mk("small","Nenhuma base vigiada ainda."))}
function vgTick(){if(VGD)vgBuild();VG.forEach(function(v){var o=VGR[v.id];if(!o)return;var ms=v.e-Date.now();
  o.t.textContent=(ms<=0?"Já pode ter caído":"Cai em "+cd(ms))+" ("+new Date(v.e).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+")";
  o.box.className="dl"+(ms<=0?" x":ms<36e5?" u":ms<216e5?" w":"");var L=vgLbl(v);
  chk("vg"+v.id+":"+v.e+":10",ms<=6e5,"Vigia de bases","Base em "+L+" cai em menos de 10 minutos","Base vigiada cai em 10 minutos");
  chk("vg"+v.id+":"+v.e+":1",ms<=36e5,"Vigia de bases","Base em "+L+" cai em menos de 1 hora","Base vigiada vai cair");
  chk("vg"+v.id+":"+v.e+":0",ms<=0,"Vigia de bases","Base em "+L+" já pode ter caído","Base vigiada caiu")})}
window.addEventListener("storage",function(e){if(e.key==="arkVigia"){try{VG=JSON.parse(e.newValue||"[]")||[]}catch(x){}VGD=true}});
if(g("vgadd"))g("vgadd").onclick=function(){var V=function(i){var e=g(i);return e?e.value.trim():""},mp=vgMap(V("vgs"));if(!V("vgs")&&!V("vgla")){ring("Vigia de bases","preencha o servidor ou a localização",true);return}
  var tm=vgMs(V("vgdi"));if(tm==null||tm<=0){g("vgdp").textContent="Digite o Demolish In que o jogo mostra (dias, horas, min, seg).";g("vgb0").focus();return}
  var mt=g("vgmt")?g("vgmt").value:"m",q=Object.assign(vgParse(g("vgdi").dataset.plate||""),{ms:tm}),left=q.ms!=null?q.ms:dur(V("vgd"),V("vgh"),V("vgmi")),now=Date.now(),e=now+(left>0?left:(VGM[mt]||[0,8])[1]*864e5);
  VG.push({id:now,m:mp,s:V("vgs"),la:V("vgla"),lo:V("vglo"),mt:mt,n:V("vgn"),st:V("vgst")||q.st||"",ow:V("vgow")||q.ow||"",e:e,a:now});g("vgdp").textContent="";g("vgdi").dataset.plate="";try{window.vgClear()}catch(e){}["vgla","vglo","vgn","vgd","vgh","vgmi","vgdi","vgst","vgow"].forEach(function(i){var e=g(i);if(e)e.value=""});svg2();vgTick()};
/* timer em 4 caixas (dias, horas, min, seg): digita e pula sozinho; espaço, ponto ou dois-pontos também pulam; colar a placa distribui */
(function(){var B=[0,1,2,3].map(function(i){return g("vgb"+i)}),H=g("vgdi"),MX=[3,2,5,5];if(!B[0]||!H)return;
  function upd(){var a=B.map(function(b){return+(b.value||0)}),any=B.some(function(b){return b.value!==""});H.value=any?a.join(":"):"";var ms=any?vgMs(H.value):null,p=g("vgdp");
    p.textContent=ms?"Cai em "+cd(ms)+" · "+new Date(Date.now()+ms).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):""}
  function fill(ms){var t=Math.round(ms/1000),v=[Math.floor(t/86400),Math.floor(t%86400/3600),Math.floor(t%3600/60),t%60];B.forEach(function(b,i){b.value=v[i]<10?"0"+v[i]:String(v[i])});upd();B[3].focus()}
  function put(i,parts,endSep){var k=0;for(;k<parts.length&&i+k<4;k++)B[i+k].value=parts[k].slice(0,2);var last=i+k-1;upd();B[Math.max(i,Math.min(3,endSep?last+1:last))].focus()}
  B.forEach(function(b,i){
    b.oninput=function(){var v=b.value;
      if(/[a-z]/i.test(v)){var ms=vgParse(v).ms;H.dataset.plate=v;if(ms!=null){fill(ms);return}b.value="";upd();return}
      if(/[\s.:,\/-]/.test(v)){var es=/[\s.:,\/-]$/.test(v),parts=v.split(/[\s.:,\/-]+/).map(function(x){return x.replace(/\D/g,"")}).filter(function(x){return x!==""});if(!parts.length){b.value="";upd();if(b.dataset.aj==="1"){b.dataset.aj="";return}if(i<3)B[i+1].focus();return}put(i,parts,es);return}
      v=v.replace(/\D/g,"");if(v.length>2){var rest=v.slice(2);v=v.slice(0,2);b.value=v;if(i<3){B[i+1].value="";B[i+1].focus();B[i+1].value=rest;B[i+1].oninput();return}}
      b.value=v;b.dataset.aj="";upd();if(i<3&&(v.length===2||(v.length===1&&+v>MX[i]))){B[i+1].dataset.aj="1";B[i+1].focus()}};
    b.onkeydown=function(e){if(e.key==="Backspace"&&b.value===""&&i>0){B[i-1].focus();e.preventDefault()}else if(e.key==="Enter"){g("vgadd").click()}};
    b.onfocus=function(){try{b.select()}catch(e){}};b.onclick=function(){b.dataset.aj=""}});
  window.vgClear=function(){B.forEach(function(b){b.value=""});H.value="";upd()}})();

/* Estoque de recursos das dedicadas (Tidepup): ?tidepup_estoque_rec=1&r=Metal&q=12345&srv=5877 */
var EST={};try{EST=JSON.parse(localStorage.getItem("arkEstoqueRec")||"{}");if(!EST||typeof EST!=="object"||Array.isArray(EST))EST={}}catch(e){EST={}}
function estSave(){try{localStorage.setItem("arkEstoqueRec",JSON.stringify(EST))}catch(e){}}
function estRender(){var el=document.getElementById("estlist");if(!el)return;var ks=Object.keys(EST);
  if(!ks.length){el.innerHTML="<small style='color:var(--mut)'>Nada lido ainda. Abra uma dedicada no jogo e aperte Alt+Espaço.</small>";return}
  ks.sort(function(a,b){return EST[a].q-EST[b].q});
  var ICONES={"Metal Ingot": "🪙", "Metal": "⛏️", "Element": "✨", "Element Dust": "🌫️", "Black Pearl": "⚫", "Crystal": "💎", "Obsidian": "🖤", "Polymer": "🧴", "Organic Polymer": "🦑", "Cementing Paste": "🧱", "Silica Pearls": "🤍", "Oil": "🛢️", "Gasoline": "⛽", "Electronics": "🔌", "Sparkpowder": "💥", "Gunpowder": "🧨", "Charcoal": "⚫", "Stone": "🪨", "Wood": "🪵", "Thatch": "🌾", "Fiber": "🧵", "Hide": "🐄", "Chitin": "🦂", "Keratin": "🦏", "Pelt": "🧥", "Flint": "🔥", "Sand": "🏖️", "Clay": "🏺", "Sulfur": "🟡", "Rare Flower": "🌸", "Rare Mushroom": "🍄", "Sap": "🍯", "Ambergris": "🐋", "Blue Gem": "🔵", "Red Gem": "🔴", "Green Gem": "🟢"};el.innerHTML=ks.map(function(k){var e=EST[k],baixo=e.q<5000;
    return "<div style='padding:6px 0;border-bottom:1px solid var(--bd);font-size:.92rem'>"+(baixo?"⚠️ ":"")+"<img src=\"https://ark.wiki.gg/images/"+encodeURIComponent(k.replace(/ /g,"_"))+".png\" alt=\"\" loading=\"lazy\" style=\"width:28px;height:28px;vertical-align:middle;object-fit:contain\"> <b>"+arkEsc(k)+"</b> — "+(+e.q||0).toLocaleString("pt-BR")+(e.srv?" · "+arkEsc(e.srv):"")+(baixo?" <small style='color:var(--mut)'>(farm sugerido)</small>":"")+"</div>"}).join("")}
(function(){try{var q=new URLSearchParams(location.search);if(q.get("tidepup_estoque_rec")==="1"){
  var r=q.get("r"),n=parseInt(q.get("q")||"0",10);
  if(r&&r.length<=60&&!/^(__proto__|constructor|prototype)$/.test(r)){EST[r]={q:isNaN(n)?0:Math.max(0,n),srv:String(q.get("srv")||"").slice(0,30),t:Date.now()};estSave()}
  history.replaceState(null,"",location.pathname);
}}catch(e){}})();
setTimeout(estRender,800);setInterval(function(){if(!document.hidden)estRender()},5000);
(function(){var b=document.getElementById("estzero");if(b)b.onclick=function(){if(confirm("Zerar todo o estoque de recursos?")){EST={};estSave();estRender()}}})();

/* Estoque pelo arquivo do Tidepup (igual Smart Breeding): site le o arquivo conectado */
(function(){var b=document.getElementById("estfile"),st=document.getElementById("estfilest");
  if(!b||!window.showOpenFilePicker){if(st)st.textContent="Neste aparelho, o estoque chega pela sincronizacao da conta.";if(b)b.style.display="none";return}
  var H=null,seen=0;
  function ler(){if(!H)return;H.getFile().then(function(f){if(f.lastModified===seen)return;seen=f.lastModified;return f.text()}).then(function(t){
    if(!t)return;var d=JSON.parse(t);EST={};
    Object.keys(d).forEach(function(k){var v=d[k];EST[k]={q:Array.isArray(v)?v.reduce(function(a,b){return a+b},0):v,srv:"5877",t:Date.now()}});
    estSave();estRender();if(st)st.textContent="Estoque atualizado do arquivo do Tidepup.";
  }).catch(function(){})}
  b.onclick=function(){window.showOpenFilePicker({types:[{description:"Estoque do Tidepup",accept:{"application/json":[".json"]}}],multiple:false})
    .then(function(a){H=a[0];seen=0;ler();setInterval(ler,10000)}).catch(function(){})};
})();


/* Tidepup (assistente no PC) adiciona decay pela URL: ?tidepup_decay=1&s=6040&la=50.1&lo=60.5&d=4&h=5&mi=33&se=52&ow=Tribo&st=Base */
(function(){try{var q=new URLSearchParams(location.search);if(q.get("tidepup_decay")!=="1")return;
  var ms=(((+q.get("d")||0)*24+(+q.get("h")||0))*60+(+q.get("mi")||0))*60000+(+q.get("se")||0)*1000;
  if(ms<=0)return;var now=Date.now(),s=q.get("s")||"",la=q.get("la")||"",lo=q.get("lo")||"";
  var dup=VG.some(function(v){return String(v.s||"")===s&&String(v.la||"")===la&&String(v.lo||"")===lo&&Math.abs(v.e-(now+ms))<36e5});
  if(!dup){VG.push({id:now,m:vgMap(s),s:s,la:la,lo:lo,mt:q.get("mt")||"m",n:q.get("n")||"",st:q.get("st")||"",ow:q.get("ow")||"",e:now+ms,a:now});svg2();VGD=true;
    setTimeout(function(){try{ring("Vigia de bases","Tidepup adicionou: "+vgLbl(VG[VG.length-1]),true)}catch(e){}},800)}
  history.replaceState(null,"",location.pathname+location.hash)}catch(e){}})();
setInterval(vgTick,1000);
var SV=[];try{SV=JSON.parse(localStorage.getItem("arkSave")||"[]")}catch(e){}
function ssv2(){try{localStorage.setItem("arkSave",JSON.stringify(SV))}catch(e){}}
function svRe(n){return new RegExp("(^|\\D)"+n+"(\\D|$)")}
/* servidor reiniciou: t = hora estimada (0 = reiniciou com o app fechado, não dá para saber a hora) */
function svRestart(n,t,quiet){var re=svRe(n),ch=[];SV.forEach(function(v){if(!re.test(v.s))return;if(v.rz&&Math.abs((t||Date.now())-v.rz)<4*60000)return;if(t){v.a=Math.round(t);v.rz=v.a;v.u=0;v.est=1}else{v.u=1}ch.push(v.s)});
  if(ch.length){ssv2();rs();if(!quiet&&t)ring("Save sincronizado",ch.join(", ")+": o servidor reiniciou às "+new Date(t).toLocaleTimeString("pt-BR").slice(0,5)+", o contador de save recomeçou daí.",true)}}
/* cria sozinho o contador de save de cada servidor vigiado (uma vez; se você remover, não volta) */
function svAuto(n){if(typeof SS==="undefined")return;SS.svOff=SS.svOff||[];if(SS.svOff.indexOf(n)>=0)return;var re=svRe(n);if(SV.some(function(v){return re.test(v.s)}))return;var e=SS.st[n]||{};
  SV.push({s:(e.name||"Servidor "+n).replace(/\s*-\s*\(v[\d.]+\)\s*$/i,""),n:n,i:15,a:Date.now(),u:1,auto:1});ssv2();rs()}
function p2(n){return(n<10?"0":"")+n}
function rs(){
  var el=document.getElementById("sls");el.innerHTML="";
  SV.forEach(function(v){
    var I=v.i*60000,now=Date.now(),nx=v.a+(Math.floor((now-v.a)/I)+1)*I,left=nx-now,s=Math.ceil(left/1000);var cy=Math.floor((now-v.a)/I),sk=v.s+v.a;if(SC[sk]===undefined){SC[sk]=cy}else if(SC[sk]!==cy){SC[sk]=cy;if(document.getElementById("sal").checked&&!v.u)svNote(v.s)}
    var box=mk("div",null,"dl"+(left<60000?" w":""));
    box.appendChild(mk("div",v.s));
    if(v.u){box.className="dl";box.appendChild(mk("div","Hora do save ainda não sincronizada","t"));var hu=mk("small","Toque em Salvou agora quando o jogo mostrar o save. Se o servidor reiniciar com o app aberto, o app acerta sozinho.");hu.style.display="block";box.appendChild(hu)}
    else{box.appendChild(mk("div","Próximo save em "+p2(Math.floor(s/60))+":"+p2(s%60),"t"));
    box.appendChild(mk("small","Às "+new Date(nx).toLocaleTimeString("pt-BR")+" (a cada "+v.i+" min)"));
    if(v.est){box.className="dl w";var es=mk("small","⚠ Estimado: o servidor caiu ou reiniciou às "+new Date(v.a).toLocaleTimeString("pt-BR").slice(0,5)+" e o contador recomeçou daí. Toque em Salvou agora no próximo save para acertar.");es.style.cssText="display:block;font-weight:700";box.appendChild(es)}}
    var ca=mk("small",v.cal?"Última calibração (Salvou agora): há "+ssDur(now-v.cal)+(now-v.cal>6*36e5?". Pode estar fora; lag e quedas mudam o horário.":""):"Ainda não calibrado com Salvou agora.");ca.style.cssText="display:block;opacity:.75";box.appendChild(ca);
    if(v.rz&&v.rz===v.a&&!v.est){var rzs=mk("small","↻ Reiniciado às "+new Date(v.rz).toLocaleTimeString("pt-BR")+" (servidor voltou)");rzs.style.cssText="display:block;color:#2e9e4f";box.appendChild(rzs)}
    var a=mk("div",null,"a"),r=mk("button","Salvou agora"),iv=mk("button","Intervalo ("+v.i+" min)"),x=mk("button","Remover");
    r.onclick=function(){v.a=Date.now();v.cal=v.a;v.u=0;v.est=0;v.rz=0;ssv2();rs()};
    iv.onclick=function(){var q=prompt("O jogo salva a cada quantos minutos?",v.i);if(q==null)return;q=Math.round(+String(q).replace(",","."));if(q>=1&&q<=180){v.i=q;ssv2();rs()}};
    x.onclick=function(){if(v.n&&typeof SS!=="undefined"){SS.svOff=SS.svOff||[];if(SS.svOff.indexOf(v.n)<0)SS.svOff.push(v.n);sss()}SV=SV.filter(function(y){return y!==v});ssv2();rs()};
    a.appendChild(r);a.appendChild(iv);a.appendChild(x);box.appendChild(a);el.appendChild(box);
  });
}
document.getElementById("sadd").onclick=function(){
  var i=Math.max(1,+document.getElementById("si").value||15),g=Math.max(0,+document.getElementById("sa").value||0);
  SV.push({s:document.getElementById("ssv").value.trim()||"Servidor sem nome",i:i,a:Date.now()-g*60000});
  document.getElementById("ssv").value="";document.getElementById("sa").value=0;ssv2();rs();
};
var PF=[];try{PF=JSON.parse(localStorage.getItem("arkRates")||"[]")}catch(e){}
function spf(){try{localStorage.setItem("arkRates",JSON.stringify(PF))}catch(e){}}
function ap(p){if(document.getElementById("mat").disabled)return;document.getElementById("mat").value=p.m;document.getElementById("hat").value=p.h;document.getElementById("cud").value=p.c;if(window.rdBase)rdBase();show()}
function rp(){
  var el=document.getElementById("pfl");el.innerHTML="";
  [{n:"Oficial (1x)",m:1,h:1,c:1}].concat(PF).forEach(function(p,i){
    var w=mk("span",null,"chip"),b=mk("button",p.n);
    b.style.cssText="border:1px solid var(--bd);background:var(--bg);color:var(--tx);border-radius:999px;padding:5px 11px;font-size:.85rem;cursor:pointer";
    b.onclick=function(){ap(p)};w.appendChild(b);
    if(i>0){var x=mk("button","×");x.title="Remover perfil";x.style.cssText="border:0;background:none;color:var(--mut);cursor:pointer;font-size:1rem";x.onclick=function(){PF=PF.filter(function(y){return y!==p});spf();rp()};w.appendChild(x)}
    el.appendChild(w);
  });
}
document.getElementById("pfs").onclick=function(){
  var n=document.getElementById("pfn").value.trim();if(!n)return;
  PF.push({n:n,m:num("mat"),h:num("hat"),c:num("cud")});
  document.getElementById("pfn").value="";spf();rp();
};
rp();
document.getElementById("cadd").onclick=function(){
  var n=document.getElementById("cn").value.trim(),i=document.getElementById("ci").value.trim(),t=document.getElementById("ct").value.trim();
  var ok=/^(\d+d\s*)?\d+:\d+$/;
  if(!n||!ok.test(i)||!ok.test(t)){alert("Preencha o nome e use h:mm (4:59) e d h:mm (3d20:35).");return}
  var c={n:n,k:document.getElementById("ck").value,i:i,t:t,d:document.getElementById("cd").value};
  CU=CU.filter(function(x){return x.n.toLowerCase()!==n.toLowerCase()});CU.push(c);
  try{localStorage.setItem("arkCustom",JSON.stringify(CU))}catch(e){}
  L=L.filter(function(l){return l.n.toLowerCase()!==n.toLowerCase()});
  L.push({n:c.n,k:c.k,i:mn(i),t:mn(t),d:c.d});L.sort(function(a,b){return a.n<b.n?-1:1});
  sel=L.filter(function(l){return l.n===c.n})[0];document.getElementById("cn").value="";LK=1;lst();LK=0;show();
};
var SOM=true;try{SOM=localStorage.getItem("arkSom")!=="0"}catch(e){}
var T0=document.title,FIRED={},FIRST=true,SC={},AC=null,RB={};
function beep(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);o.frequency.value=880;g.gain.value=.15;o.start();setTimeout(function(){o.stop()},500)}catch(e){}}
var VF=/maria|francisca|luciana|fernanda|vit[oó]ria|heloisa|yara|thalita|camila|brenda|leila|raquel|giovanna|juliana|google portugu[eê]s|female|feminin/i,VM=/daniel|felipe|antonio|ant[oô]nio|donato|humberto|ricardo|jorge|male\b|masculin/i;
function vpt(){try{return (window.speechSynthesis.getVoices()||[]).filter(function(v){return /^pt/i.test(v.lang)})}catch(e){return []}}
function vscore(v){var n=v.name,sc=0;if(VM.test(n))return -1;
  if(/pt[-_]BR/i.test(v.lang))sc+=20;if(/natural|neural/i.test(n))sc+=40;if(/online/i.test(n))sc+=20;
  if(/juliana/i.test(n))sc+=30;if(/google portugu/i.test(n))sc+=15;if(VF.test(n))sc+=10;return sc}
function pickVoice(){var l=vpt();if(!l.length)return null;return l.slice().sort(function(a,b){return vscore(b)-vscore(a)})[0]}
function speak(name,n){
  try{var ss=window.speechSynthesis;if(!ss)return;ss.cancel();var v=pickVoice();
    for(var i=0;i<(n||4);i++){var u=new SpeechSynthesisUtterance(name);u.lang="pt-BR";if(v){u.voice=v;u.lang=v.lang}u.rate=.95;u.pitch=(v&&VF.test(v.name))?1:1.15;u.volume=1;ss.speak(u)}}catch(e){}
}
var SVQ=[],SVT=0;
function svNote(n){SVQ.push(n);clearTimeout(SVT);SVT=setTimeout(function(){SVQ=[]},7000);ring("💾 Save",(SVQ.length>1?"Salvaram: ":"Salvou: ")+SVQ.join(", "),true,null,null,{key:"save",auto:6000})}
function ring(t,b,quiet,say,times,opt){
  if(!quiet){try{window.dcSend&&window.dcSend(t,b)}catch(e){}try{if(/^Vigia de bases/.test(t))window.waSend&&window.waSend(t,b)}catch(e){}}
  if(!quiet){if(SOM){beep();if(say)setTimeout(function(){speak(say,times||4)},700)}try{window.arkNotify&&window.arkNotify(t,b)}catch(e){}}
  var al=document.getElementById("al"),d=mk("div",null,"al"+(/loja/i.test(t)?" lj":"")),w=mk("div");w.appendChild(mk("b",t));w.appendChild(mk("span",b));d.appendChild(w);
  var x=mk("button","×");x.title="Fechar";x.setAttribute("aria-label","Fechar");
  var cl=function(){d.remove();if(!al.children.length)document.title=T0};x.onclick=function(e){e.stopPropagation();cl()};d.onclick=cl;
  if(opt&&opt.key){d.dataset.k=opt.key;var ex=al.querySelector('[data-k="'+opt.key+'"]');if(ex)ex.remove()}
   d.appendChild(x);al.appendChild(d);while(al.children.length>8)al.removeChild(al.firstChild);if(opt&&opt.auto)setTimeout(cl,opt.auto);if(!quiet){try{document.title="⏰ "+t}catch(e){}}
}
function chk(k,c,t,b,say){if(c&&!FIRED[k]){FIRED[k]=1;if(!FIRST)ring(t,b,false,say)}}
(function(){function un(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.resume)AC.resume();var ss=window.speechSynthesis;if(ss){var u=new SpeechSynthesisUtterance(" ");u.volume=0;ss.speak(u)}}catch(e){}document.removeEventListener("touchend",un);document.removeEventListener("click",un)}document.addEventListener("touchend",un);document.addEventListener("click",un)})();
(function(){var sm=document.getElementById("som");
  function pic(){sm.textContent=SOM?"🔔":"🔕";sm.classList.toggle("off",!SOM);sm.title=SOM?"Som dos alertas ligado (toque para silenciar)":"Som dos alertas desligado (toque para ligar)"}
  function perm(){try{if(SOM&&window.Notification&&Notification.permission==="default")Notification.requestPermission()}catch(e){}}
  sm.onclick=function(e){e.stopPropagation();SOM=!SOM;try{localStorage.setItem("arkSom",SOM?"1":"0")}catch(x){}pic();if(SOM){perm();beep();speak("Alertas ligados",1)}};
  pic();
  function first(){perm();document.removeEventListener("click",first);document.removeEventListener("touchend",first)}
  document.addEventListener("click",first);document.addEventListener("touchend",first);
})();
try{document.getElementById("sal").checked=localStorage.getItem("arkSaveAlert")==="1"}catch(e){}
document.getElementById("sal").onchange=function(){try{localStorage.setItem("arkSaveAlert",this.checked?"1":"0")}catch(e){}};

var SCH={wk:{on:true},ev:[]};
var BASE={mat:1,hat:1,iv:480},WK={sd:5,sh:0,ed:1,eh:0,mat:2,hat:2,ivf:0.625};
try{var sv0=JSON.parse(localStorage.getItem("arkSched")||"null");if(sv0&&sv0.ev){SCH.ev=sv0.ev;SCH.wk={on:!sv0.wk||sv0.wk.on!==false}}}catch(e){}
function ssch(){try{localStorage.setItem("arkSched",JSON.stringify(SCH))}catch(e){}}
function g(i){return document.getElementById(i)}
function pf(v,d){v=parseFloat(String(v).replace(",","."));return v>0?v:d}
function hms(ms){var t=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60,z=function(n){return("0"+n).slice(-2)};return z(h)+":"+z(m)+":"+z(x)}
function parseT(t){t=String(t||"").trim().toLowerCase().replace(/([hms])[.,]\s*(?=\d)/g,"$1 ").replace(",",".");if(!t)return null;
  var m3=/^(\d+):(\d{1,2}):(\d{1,2})$/.exec(t);if(m3)return +m3[1]*60+ +m3[2]+ +m3[3]/60;
  var m2=/^(\d+):(\d{1,2})$/.exec(t);if(m2)return +m2[1]*60+ +m2[2];
  var mh=/^(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hora|horas)\s*(?:(\d+(?:\.\d+)?)\s*(?:m|min|mins|minuto|minutos)?)?\s*(?:(\d+(?:\.\d+)?)\s*(?:s|seg|segundos?))?$/.exec(t);if(mh)return +mh[1]*60+(+mh[2]||0)+(+mh[3]||0)/60;
  var mm=/^(\d+(?:\.\d+)?)\s*(?:m|min|mins|minuto|minutos)\s*(?:(\d+(?:\.\d+)?)\s*(?:s|seg|segundos?))?$/.exec(t);if(mm)return +mm[1]+(+mm[2]||0)/60;
  var ms=/^(\d+(?:\.\d+)?)\s*(?:s|seg|segundos?)$/.exec(t);if(ms)return +ms[1]/60;
  var n=parseFloat(t);return /^\d+(\.\d+)?$/.test(t)&&n>=0?n*60:null}
function hm(m){m=Math.round(m);return Math.floor(m/60)+":"+("0"+m%60).slice(-2)}
function cdx(ms){if(ms<=0)return"0s";var s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return (d?d+"d ":"")+h+"h "+m+"min "+s%60+"s"}
var DN=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
function fdt(t){return new Date(t).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
function base(){if(!BASE)return{mat:num("mat"),hat:num("hat"),iv:480*num("cud"),name:null};return{mat:BASE.mat,hat:BASE.hat,iv:BASE.iv,name:null}}
function rdBase(){BASE={mat:num("mat"),hat:num("hat"),iv:480*num("cud")}}
function inWk(t){var w=WK,d=new Date(t),m=(d.getDay()*24+d.getHours())*60+d.getMinutes(),a=w.sd*1440+w.sh*60,b=w.ed*1440+w.eh*60;if(a===b)return false;return a<b?(m>=a&&m<b):(m>=a||m<b)}
function nextAt(t,day,hour){var c=new Date(t);c.setHours(hour,0,0,0);for(var i=0;i<9;i++){if(c.getDay()===day&&c.getTime()>t)return c.getTime();c.setDate(c.getDate()+1);c.setHours(hour,0,0,0)}return Infinity}
function eff(t){
  if(!SCH)return base();
  for(var i=0;i<SCH.ev.length;i++){var e=SCH.ev[i];if(t>=e.s&&t<e.e)return{mat:e.mat,hat:e.hat,iv:e.iv,name:e.n||"Evento"}}
  if(typeof OF!=="undefined"&&OF.on&&OF.v&&OF.t&&Date.now()-OF.t<3*36e5){var r=OF.v,hh=new Date(OF.t).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});return{mat:r.mat,hat:r.hat,iv:Math.abs(r.cud-0.6)<.02?300:480*r.cud,name:"Taxas oficiais"+(r.src==="arkstatus"?" (arkstatus)":"")+", lidas às "+hh}}
  /* reserva: evento oficial com data conhecida (Winter Wonderland
     22/12/2026 a 11/01/2027, PvE 2x). So entra se a leitura oficial
     falhar ou estiver velha; leitura fresca sempre manda. */
  if(t>=Date.UTC(2026,11,22)&&t<Date.UTC(2027,0,12))return{mat:2,hat:2,iv:300,name:"Winter Wonderland 2x (até 11/01)"};
  if(SCH.wk.on&&inWk(t)){var b=base();return{mat:b.mat*WK.mat,hat:b.hat*WK.hat,iv:b.iv*WK.ivf,name:"Fim de semana 2x"}}
  return base();
}
function effNow(){return eff(Date.now())}
function nxtB(t){var m=Infinity;if(SCH.wk.on)m=Math.min(m,nextAt(t,WK.sd,WK.sh),nextAt(t,WK.ed,WK.eh));SCH.ev.forEach(function(e){if(e.s>t)m=Math.min(m,e.s);if(e.e>t)m=Math.min(m,e.e)});return m}
function stt(){
  fsync();
  var now=Date.now(),e=eff(now),nb=nxtB(now);
  var xr=Math.max(e.mat,e.hat),t="Agora: "+(+xr.toFixed(2))+"x · "+(e.name?e.name:"taxas normais")+" · maturação "+e.mat+"x · chocar "+e.hat+"x · imprint a cada "+fmt(e.iv);
  if(nb<Infinity&&!(e.name&&/^Taxas oficiais/.test(e.name)))t+=" · muda em "+cdx(nb-now)+" ("+fdt(nb)+")";
  g("stt").textContent=t;g("stt2").textContent=t;
  var rb=g("rtb");if(rb){var rv=+xr.toFixed(2);rb.textContent="Taxa: "+rv+"x";rb.title="Maturação "+e.mat+"x · chocar "+e.hat+"x · fonte: "+(e.name||"taxas que você digitou");rb.style.background=rv>1.01?"var(--ac)":rv<.99?"#d33":"var(--bd)";rb.style.color=rv>1.01?"var(--acx,#fff)":rv<.99?"#fff":"var(--tx)";rb.classList.toggle("hi",rv>1.01)}
  var bd=g("sbd");if(bd){var x=Math.max(e.mat,e.hat),lab,col;
    if(x>1.01||e.iv<479){lab="SERVIDORES "+(+x.toFixed(2))+"x";col="#d89a00"}else if(x<.99){lab="TAXA REDUZIDA "+(+x.toFixed(2))+"x";col="#d33"}else{lab="SERVIDORES 1x (normal)";col="#2e9e4f"}
    var src=e.name?(/^Taxas oficiais/.test(e.name)?"taxa oficial":e.name):"taxas que você digitou";
    var w="";
    bd.innerHTML=w?'<div style="color:#d33;font-size:.85rem"></div>':"";if(w)bd.children[0].textContent=w}
}
function wload(){g("wkon").checked=SCH.wk.on}
function wsave(){SCH.wk.on=g("wkon").checked;ssch();fsync();show();stt()}
wload();
g("wkon").addEventListener("change",wsave);
var FSD=false;
function fsync(){
  var e=eff(Date.now()),ids=["mat","hat","cud"];
  if(e.name){g("mat").value=+e.mat.toFixed(3);g("hat").value=+e.hat.toFixed(3);g("cud").value=+(e.iv/480).toFixed(4);ids.forEach(function(i){g(i).disabled=true});FSD=true}
  else if(FSD){g("mat").value=BASE.mat;g("hat").value=BASE.hat;g("cud").value=BASE.iv/480;ids.forEach(function(i){g(i).disabled=false});FSD=false}
}
function revl(){
  var el=g("evl");el.innerHTML="";var now=Date.now();
  SCH.ev.sort(function(a,b){return a.s-b.s}).forEach(function(e){
    var box=mk("div",null,"dl"+(e.e<=now?" x":""));
    box.appendChild(mk("div",(e.n||"Evento")+(e.e<=now?" (encerrado)":e.s<=now?" (ativo)":"")));
    box.appendChild(mk("small",fdt(e.s)+" até "+fdt(e.e)+" · maturação "+e.mat+"x · chocar "+e.hat+"x · imprint a cada "+fmt(e.iv)));
    var a=mk("div",null,"a"),x=mk("button","Remover");x.onclick=function(){SCH.ev=SCH.ev.filter(function(y){return y!==e});ssch();revl();show();stt()};
    a.appendChild(x);box.appendChild(a);el.appendChild(box);
  });
}
g("eadd").onclick=function(){
  var s0=new Date(g("es").value).getTime(),e0=new Date(g("ee").value).getTime();
  if(!(s0>0)||!(e0>s0)){ring("Evento","preencha começo e fim (o fim precisa ser depois do começo)",true);return}
  SCH.ev.push({id:Date.now(),n:g("en").value.trim(),s:s0,e:e0,mat:pf(g("emat").value,1),hat:pf(g("ehat").value,1),iv:parseT(g("eiv").value)||BASE.iv});
  g("en").value="";ssch();revl();show();stt();
};

var OF={on:true,t:0,v:null,err:""};try{var o0=JSON.parse(localStorage.getItem("arkOfic")||"null");if(o0)OF=Object.assign(OF,o0)}catch(e){}
var OFB=false;
function sof(){try{localStorage.setItem("arkOfic",JSON.stringify(OF))}catch(e){}}
var OF_INI="https://cdn2.arkdedicated.com/asa/dynamicconfig.ini";
function ofIni(t){t=String(t||"");if(!/Multiplier\s*=/i.test(t))return null;
  function v(k,d){var m=new RegExp("^\\s*"+k+"\\s*=\\s*([\\d.]+)","im").exec(t);return m?parseFloat(m[1]):d}
  return{tam:v("TamingSpeedMultiplier",1),har:v("HarvestAmountMultiplier",1),xp:v("XPMultiplier",1),mat:v("BabyMatureSpeedMultiplier",1),hat:v("EggHatchSpeedMultiplier",1),mi:v("MatingIntervalMultiplier",1),cud:v("BabyCuddleIntervalMultiplier",1),imp:v("BabyImprintAmountMultiplier",1),src:"oficial"}}
function ofParse(h){
  var t=String(h).replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/\s+/g," ");
  var N="(\\d+(?:[.,]\\d+)?)\\s*[x×]";
  function v(lab){
    var m=new RegExp(lab+"\\D{0,22}?"+N,"i").exec(t);
    if(!m)m=new RegExp(N+"\\s{0,3}"+lab,"i").exec(t);
    return m?parseFloat(m[1].replace(",",".")):null}
  var r={tam:v("taming(?: speed)?"),har:v("harvest(?: amount)?"),xp:v("xp(?: gain)?"),mat:v("(?:baby )?matur(?:ation|e)(?: speed)?"),hat:v("(?:egg )?hatch(?:ing)?(?: speed)?"),mi:v("mating interval"),cud:v("(?:baby )?cuddle interval"),imp:v("(?:baby )?imprint(?:ing)?(?: amount)?")};
  return(r.mat>0&&r.hat>0&&r.cud>0)?r:null
}
function ofApply(r,now){
  SCH.ev=SCH.ev.filter(function(e){return !e.auto||e.e>now-864e5});
  var dev=Math.abs(r.mat-1)>.01||Math.abs(r.hat-1)>.01||Math.abs(r.cud-1)>.01,a=SCH.ev.filter(function(e){return e.auto})[0];
  if(dev){
    var iv=Math.abs(r.cud-0.6)<.02?300:480*r.cud;
    if(a&&Math.abs(a.mat-r.mat)<.01&&Math.abs(a.hat-r.hat)<.01&&Math.abs(a.iv-iv)<1){a.e=now+25*60000}
    else{SCH.ev=SCH.ev.filter(function(e){return !e.auto});SCH.ev.push({id:now,auto:1,n:"Taxas oficiais"+(r.src==="arkstatus"?" (arkstatus)":""),s:now,e:now+25*60000,mat:r.mat,hat:r.hat,iv:iv})}
  }else if(a){a.e=Math.min(a.e,now)}
  ssch();revl();show();stt()
}
var OH={};try{OH=JSON.parse(localStorage.getItem("arkOfHist")||"{}")}catch(e){}
function dkey(d){var x=new Date(d);return x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2)}
function ofHist(r,now){
  var k=dkey(now),o=OH[k]||{tam:0,mat:0};if(r.tam>o.tam)o.tam=r.tam;if(r.mat>o.mat)o.mat=r.mat;OH[k]=o;
  var ks=Object.keys(OH).sort();while(ks.length>40)delete OH[ks.shift()];
  try{localStorage.setItem("arkOfHist",JSON.stringify(OH))}catch(e){}
}
function ofCard(){
  var el=g("ofbox");if(!el)return;
  if(!OF.v){el.innerHTML="<small>"+(OF.err?"Taxas oficiais: "+arkEsc(OF.err):"Lendo as taxas…")+"</small>";return}
  var r=OF.v,boost=Math.abs(r.mat-1)>.01||Math.abs(r.hat-1)>.01||Math.abs(r.cud-1)>.01||(r.tam&&r.tam>1.01);
  function f(x){return x==null?"–":(Math.round(x*100)/100)+"×"}
  var items=[["Taming",r.tam],["Harvest",r.har],["XP",r.xp],["Maturation",r.mat],["Egg Hatch",r.hat],["Mating Interval",r.mi],["Cuddle Interval",r.cud],["Imprint",r.imp]];
  var h='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><b>Official</b>'+(boost?'<span style="background:#b8f060;color:#1b2a1f;font-size:.65rem;font-weight:800;letter-spacing:.05em;padding:2px 7px;border-radius:99px">BOOSTED</span>':'<span style="background:var(--bd);font-size:.65rem;font-weight:800;padding:2px 7px;border-radius:99px">NORMAL</span>')+(OF.since?'<small>desde '+new Date(OF.since).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+'</small>':'')+'</div>';
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:10px 8px">'+items.map(function(i){return '<div><div style="font-size:1.35rem;font-weight:800;color:'+(i[1]!=null&&i[1]!==1?'var(--ac)':'var(--tx)')+'">'+f(i[1])+'</div><small>'+i[0]+'</small></div>'}).join("")+'</div>';
  var days=[],now=Date.now(),mx=1;
  for(var d=13;d>=0;d--){var dt=new Date(now-d*864e5),o=OH[dkey(dt)];days.push([dt,o]);if(o&&o.tam>mx)mx=o.tam}
  h+='<div style="margin-top:12px"><small style="font-weight:700">Histórico (14 dias, visto por este app)</small><div style="display:flex;gap:3px;align-items:flex-end;height:78px;margin-top:4px">'+days.map(function(x,i){
    var o=x[1],hh=o?Math.round(14+Math.min(o.tam,4)/Math.min(Math.max(mx,2),4)*34):10,on=o&&o.tam>1.01;
    return '<div style="flex:1;text-align:center;font-size:.6rem"><div style="color:var(--mut)">'+(o?(Math.round(o.tam*10)/10)+"×":"")+'</div><div title="'+x[0].toLocaleDateString("pt-BR")+'" style="height:'+hh+'px;border-radius:4px;background:'+(on?"var(--ac)":"var(--bd)")+';opacity:'+(o?1:.45)+';'+(i===13?"outline:1px solid var(--tx);":"")+'"></div><div style="color:var(--mut)">'+x[0].getDate()+'</div></div>'}).join("")+'</div><small style="display:block;margin-top:4px">Dias em cinza claro: o app não estava aberto para ler. Taxa '+ofIdade()+'.</small></div>';
  el.innerHTML=h
}
function ofRender(){
  ofCard();
  var el=g("ost");if(!el)return;
  el.textContent=OF.err?"Taxas oficiais: "+OF.err:(OF.v?"Oficial agora: maturação "+OF.v.mat+"x · chocar "+OF.v.hat+"x · intervalo de imprint "+OF.v.cud+"x"+(OF.v.imp?" · imprint amount "+OF.v.imp+"x":"")+" ("+ofIdade()+")":"")
}
/* Reserva conhecida do evento: Winter Wonderland oficial PvE 2x ate
   11/01/2027 (conferido no arquivo oficial em 28-29/12/2026). So vale
   quando NAO ha leitura fresca dizendo outra coisa: leitura fresca
   (espelho ou ini de ate 3h) sempre vence a reserva. */
var OF_RES={tam:2,har:2,xp:2,mat:2,hat:2,mi:.5,cud:.6,imp:2,src:"evento"},OF_RES_ATE=new Date(2027,0,11,23,59,59).getTime();
function ofReserva(){return Date.now()<=OF_RES_ATE?OF_RES:null}
function ofUsar(o){
  var r=o.v,now=Date.now();
  var bo=Math.abs(r.mat-1)>.01||Math.abs(r.hat-1)>.01||Math.abs(r.cud-1)>.01||(r.tam&&r.tam>1.01),pb=OF.v&&(Math.abs(OF.v.mat-1)>.01||Math.abs(OF.v.hat-1)>.01||Math.abs(OF.v.cud-1)>.01||(OF.v.tam&&OF.v.tam>1.01));if(!OF.v||bo!==pb||!OF.since)OF.since=o.t||now;
  OF.v=r;OF.t=o.t||now;OF.velho=now-OF.t>9e5;OF.reserva=r.src==="evento";sof();ofHist(r,now);ofApply(r,now);ofRender();
}
function ofCheck(manual){
  if(OFB||(!OF.on&&!manual))return;OFB=true;OF.err="";
  /* Causa do 1x em 29/12/2026: espelho velho (2x, ~6h) era segurado
     enquanto proxies mortos tentavam ler o ini (sem CORS) e o
     arkstatus (bloqueado/parse solto podendo gravar 1x por cima);
     na tela ficava o 1x salvo no aparelho. Agora: espelho entra na
     hora, mesmo velho; ini so atualiza se conseguir; arkstatus saiu
     do caminho; sem leitura nenhuma, vale a reserva do evento. */
  var espelho=null;
  fetch("https://raw.githubusercontent.com/hcoutto/ark-guia-criacao/dados/taxas.json?_="+Date.now()).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).then(function(j){
    if(!j||!j.v||!(j.v.mat>0))throw new Error("espelho vazio");
    espelho={v:j.v,t:j.t||0};ofUsar(espelho);
    if(Date.now()-espelho.t<9e5)return espelho;
    throw new Error("espelho velho");
  }).catch(function(){return nwTxt(OF_INI).then(function(t){var r=ofIni(t);if(!r||!(r.mat>0))throw new Error("x");var o={v:r,t:Date.now()};ofUsar(o);return o})})
  .catch(function(){
    if(espelho){if(Date.now()-espelho.t>9e5)setTimeout(function(){ofCheck()},300000);return espelho}
    var res=ofReserva();
    if(res&&(!OF.v||!(Math.abs(OF.v.mat-1)>.01||OF.v.tam>1.01))){ofUsar({v:res,t:OF.t||Date.now()});setTimeout(function(){ofCheck()},300000);return null}
    throw new Error("não consegui ler as taxas oficiais")})
  .catch(function(e){OF.err=/Failed to fetch|NetworkError|Load failed|AbortError/i.test(e.message)?"não consegui ler agora (tentando de novo em 2 min)":e.message;ofRender();setTimeout(function(){ofCheck()},120000)}).then(function(){OFB=false})
}
function ofIdade(){if(OF.reserva)return"reserva do evento Winter Wonderland até 11/01/2027 (leitura ao vivo falhou, tentando de novo)";if(!OF.t)return"";var m=Math.round((Date.now()-OF.t)/60000);
  return m<2?"lido agora":m<90?"lido há "+m+" min":"⚠️ última leitura há "+Math.round(m/60)+"h — pode ter mudado, tentando de novo"}
g("oon").checked=OF.on;g("oon").onchange=function(){OF.on=this.checked;sof();if(OF.on)ofCheck();else{SCH.ev=SCH.ev.filter(function(e){return !e.auto});ssch();revl();show();stt()}};
g("ogo").onclick=function(){ofCheck(true)};ofRender();setTimeout(ofCheck,4000);setInterval(function(){ofCheck()},600000);

/* relógio digital (7 segmentos) para digitar o intervalo */
var SEGS={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"};
function segPoly(k){
  function H(cy,x1,x2){return [[x1,cy],[x1+.9,cy-.9],[x2-.9,cy-.9],[x2,cy],[x2-.9,cy+.9],[x1+.9,cy+.9]]}
  function V(cx,y1,y2){return [[cx,y1],[cx+.9,y1+.9],[cx+.9,y2-.9],[cx,y2],[cx-.9,y2-.9],[cx-.9,y1+.9]]}
  var m={a:H(1,1.2,8.8),g:H(9,1.2,8.8),d:H(17,1.2,8.8),f:V(1,1.8,8.2),b:V(9,1.8,8.2),e:V(1,9.8,16.2),c:V(9,9.8,16.2)};
  return m[k].map(function(p){return p[0]+","+p[1]}).join(" ")
}
function digSvg(d,sc){sc=sc||1;var sm=false;
  var on=SEGS[d]||"",h='<svg viewBox="-1 -1 12 20" width="'+Math.round(26*sc)+'" height="'+Math.round(43*sc)+'" style="transform:skewX(-6deg)">';
  "abcdefg".split("").forEach(function(k){h+='<polygon points="'+segPoly(k)+'" fill="'+(on.indexOf(k)>=0?'var(--clkon,var(--tx))':'var(--clkoff,rgba(128,128,128,.13))')+'"/>'});
  return h+"</svg>"
}
function clkHtml(d,sc){var h="",dot=Math.max(3,Math.round(5*sc));
  for(var i=0;i<6;i++){h+=digSvg(d[i],sc);if(i===1||i===3)h+='<span style="display:flex;flex-direction:column;gap:'+Math.round(12*sc)+'px;padding:0 2px '+Math.round(12*sc)+'px;color:var(--clkon,var(--tx))"><i style="width:'+dot+'px;height:'+dot+'px;background:currentColor;display:block;border-radius:1px"></i><i style="width:'+dot+'px;height:'+dot+'px;background:currentColor;display:block;border-radius:1px"></i></span>'}
  return h}
function clkFmt(v){var d=String(v||"").replace(/\D/g,"").slice(-6);while(d.length<6)d="0"+d;return d.slice(0,2)+":"+d.slice(2,4)+":"+d.slice(4,6)}
function mkClock(sc,onCommit){
  var root=document.createElement("div");root.style.cssText="display:flex;justify-content:center;align-items:flex-end;gap:3px;padding:6px;border:1px solid var(--bd);border-radius:10px;background:var(--bg);max-width:360px";
  var G=[],ed=-1,buf="",cur=[0,0,0];
  function p2(n){n=Math.max(0,Math.min(99,Math.floor(n)));return(n<10?"0":"")+n}
  function render(){G.forEach(function(x,i){var v=(ed===i)?(buf.length===1?"0"+buf:buf.length?buf:p2(cur[i])):p2(cur[i]);x.d.innerHTML=digSvg(v[0],sc)+digSvg(v[1],sc);x.w.style.outline=(ed===i)?"2px solid var(--ac,#2f7d4f)":"none"})}
  [0,1,2].forEach(function(i){
    if(i>0){var c=document.createElement("span");c.style.cssText="display:flex;flex-direction:column;gap:"+Math.round(12*sc)+"px;padding:0 1px "+Math.round(12*sc)+"px;color:var(--clkon,var(--tx))";c.innerHTML='<i style="width:4px;height:4px;background:currentColor;display:block;border-radius:1px"></i><i style="width:4px;height:4px;background:currentColor;display:block;border-radius:1px"></i>';root.appendChild(c)}
    var w=document.createElement("div");w.style.cssText="position:relative;display:flex;padding:2px 3px;border-radius:6px;cursor:text";
    var d=document.createElement("div");d.style.cssText="display:flex;gap:2px";
    var inp=document.createElement("input");inp.setAttribute("inputmode","numeric");inp.setAttribute("autocomplete","off");inp.setAttribute("aria-label",["Horas","Minutos","Segundos"][i]);inp.style.cssText="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:text";
    w.appendChild(d);w.appendChild(inp);root.appendChild(w);G.push({w:w,d:d,i:inp});
    var cancel=false;
    inp.onfocus=function(){ed=i;buf="";cancel=false;inp.value="";render()};
    inp.oninput=function(){buf=inp.value.replace(/\D/g,"").slice(-2);inp.value=buf;render();if(buf.length===2&&i<2)G[i+1].i.focus()};
    inp.onkeydown=function(e){if(e.key==="Enter")inp.blur();else if(e.key==="Escape"){cancel=true;inp.blur()}};
    inp.onblur=function(){var was=ed===i;if(was&&buf!==""&&!cancel){var n=parseInt(buf,10);if(i>0)n=Math.min(59,n);onCommit(i,n)}if(was){ed=-1;buf=""}render()};
  });
  return{root:root,render:function(v){cur=v;if(ed<0)render()},editing:function(){return ed>=0}}
}
function secToHms(t){t=Math.max(0,Math.floor(t));return[Math.floor(t/3600),Math.floor(t%3600/60),t%60]}
var CCV=[0,0,0],CCK=mkClock(.7,function(i,n){CCV[i]=n;CCK.render(CCV)});
g("clk").appendChild(CCK.root);CCK.render(CCV);
function ccvMin(){return CCV[0]*60+CCV[1]+CCV[2]/60}
g("clk5").onclick=function(){CCV=[5,0,0];CCK.render(CCV)};g("clk8").onclick=function(){CCV=[8,0,0];CCK.render(CCV)};g("clkx").onclick=function(){CCV=[0,0,0];CCK.render(CCV)};

var R=[];try{R=JSON.parse(localStorage.getItem("arkRaise")||"[]")}catch(e){}
var RKN={};R.forEach(function(r){RKN[r.id]=1});
/* varias abas abertas: traz para esta aba os bebes que outra aba criou (nao conhecidos aqui), para nao sobrescrever a lista */
function rmerge(){var add=0;try{(JSON.parse(localStorage.getItem("arkRaise")||"[]")||[]).forEach(function(x){if(x&&x.id!=null&&!RKN[x.id]){RKN[x.id]=1;R.push(x);add++}})}catch(e){}R.forEach(function(r){RKN[r.id]=1});return add}
function sr(){rmerge();try{localStorage.setItem("arkRaise",JSON.stringify(R))}catch(e){}}
window.addEventListener("storage",function(e){if(e.key==="arkRaise"&&rmerge()){try{rb();rt()}catch(x){}}});
R.forEach(function(r){if(r.v===2&&r.ivc>0&&r.ivc<20)r.ivc=null});
R.forEach(function(r){
  if(r.v===2)return;var now=Date.now(),A=(r.acc||0)+(r.run?now-r.at:0);
  r.v=2;r.T1=r.T;r.accM=A;r.rem=(r.nxt||0)-A;r.last=now;r.ip=(r.done||0)*r.iv/r.T*100;r.ivc=(r.iv===480?null:r.iv);
});
function sync(r){
  var now=Date.now();
  if(r.run){var t=r.last||now,n=0;while(t<now&&n++<5000){var m=eff(t),nb=Math.min(nxtB(t),now),dt=nb-t;if(dt<=0)break;r.accM+=dt*m.mat;r.rem-=dt;t=nb}}
  r.last=now;
}
function eta(r){
  var need=r.T1*60000-r.accM;if(need<=0)return 0;var t=Date.now(),tot=0,n=0;
  while(need>0&&n++<200){var m=eff(t),nb=nxtB(t),dt=need/m.mat;if(t+dt<=nb)return tot+dt;need-=(nb-t)*m.mat;tot+=nb-t;t=nb}
  return tot+need/eff(t).mat;
}
function ivOf(r){return r.ivc||eff(Date.now()).iv}
function pcOf(r){var e=eff(Date.now());return Math.min(100,ivOf(r)/(r.T1/e.mat)*100)}
L.forEach(function(l){var o=document.createElement("option");o.value=l.n;g("rdl").appendChild(o)});
function rb(){
  var el=g("rls");el.innerHTML="";RB={};
  R.forEach(function(r){
    var box=mk("div",null,"dl"),o={box:box};box.dataset.id="r"+r.id;RB[r.id]=o;
    box.appendChild(mk("div",(r.l?r.l+" · ":"")+r.n));
    o.p=mk("div",null,"t keep");box.appendChild(o.p);
    var bar=mk("div",null,"bar");bar.style.cssText="height:9px;border-radius:9px;margin:4px 0 6px;background:rgba(160,175,205,.28)";o.b=document.createElement("i");o.b.style.cssText="border-radius:9px;transition:width .6s;background:#5cb88a";bar.appendChild(o.b);box.appendChild(bar);
    o.i=mk("div");box.appendChild(o.i);o.pv=mk("div");o.pv.style.cssText="font-size:.85rem;opacity:.9;margin:2px 0";box.appendChild(o.pv);
    o.n=mk("div",null,"t keep");o.n.style.cssText="font-size:1rem;font-weight:700";box.appendChild(o.n);
    o.kc=mkClock(.55,function(i,n){sync(r);var a=secToHms(r.rem/1000);a[i]=n;r.rem=(a[0]*3600+a[1]*60+a[2])*1000;sr();rt()});
    o.k=o.kc.root;box.appendChild(o.k);
    o.il=mk("small");o.il.style.cssText="display:block;margin:2px 0 4px";box.appendChild(o.il);var ib=mk("div",null,"bar");ib.style.cssText="height:9px;border-radius:9px;margin:0 0 6px;background:rgba(160,175,205,.28)";o.ib=document.createElement("i");o.ib.style.cssText="border-radius:9px;transition:width .6s";o.ib.style.background="#5cb88a";ib.appendChild(o.ib);o.ibw=ib;box.appendChild(ib);
    box.appendChild(mk("small","Toque nas horas, nos minutos ou nos segundos e digite só aquela parte (Enter confirma). Copie o “Wants Care In” do jogo."));
    if(window.cmdPanel)window.cmdPanel(r,box);
    var a=mk("div",null,"a"),pa=mk("button",r.run?"Guardar (pausar)":"Retomar"),im=mk("button","Imprint feito"),rm=mk("button","Remover");
    /* dino matriz: ele não dá imprint, então sem avisos de imprint em lugar nenhum */
    var ni=mk("button",r.noImp?"Sem imprint ✓ (matriz) — desfazer":"Não vou dar imprint (matriz)");
    ni.type="button";ni.setAttribute("aria-pressed",r.noImp?"true":"false");
    ni.title=r.noImp?"Voltar a receber avisos de imprint deste dino":"Marcar como dino matriz: sem avisos de imprint na aba Hoje nem no plano da sessão; só avisa quando ficar adulto";
    if(r.noImp)ni.style.cssText="background:rgba(92,184,138,.18);border-color:#5cb88a;font-weight:700";
    ni.onclick=function(){sync(r);r.noImp=!r.noImp;sr();rb();rt();try{window.hjPlan()}catch(e){}try{window.pushAlarms()}catch(e){}};
    pa.onclick=function(){sync(r);if(r.run){r.run=false}else{r.run=true;r.last=Date.now()}sr();rb();rt()};
    im.onclick=function(){sync(r);try{window.impLog(r)}catch(e){}r.ip=Math.min(100,(r.ip||0)+pcOf(r));r.done++;r.rem=ivOf(r)*60000;sr();rb();rt()};
    rm.onclick=function(){R=R.filter(function(y){return y!==r});sr();rb()};
    a.appendChild(pa);if(!r.noImp)a.appendChild(im);a.appendChild(ni);a.appendChild(rm);box.appendChild(a);
    var sy=mk("div",null,"sy");sy.appendChild(mk("small","Do jogo:"));
    var i1=document.createElement("input");i1.placeholder="Wants Care In (ex.: 01:46:20)";
    var i2=document.createElement("input");i2.placeholder="Maturation % (ex.: 4,7)";i2.setAttribute("inputmode","decimal");i1.style.width="190px";i2.style.width="170px";
    var b1=mk("button","Definir maturação");
    b1.onclick=function(){var m=parseT(i1.value),q=parseFloat(String(i2.value).replace(",","."));var okm=m!==null,okq=q>=0&&q<=100;if(!okm&&!okq)return;sync(r);if(okm)r.rem=m*60000;if(okq)r.accM=q/100*r.T1*60000;i1.value="";i2.value="";sr();rt()};
    var i3=document.createElement("input");i3.placeholder="intervalo (h:mm)";
    var b3=mk("button","Definir intervalo");
    b3.onclick=function(){var m=parseT(i3.value);r.ivc=m>0?m:null;sr();rt()};
    sy.appendChild(i2);sy.appendChild(b1);sy.appendChild(i3);sy.appendChild(b3);
    box.appendChild(sy);box.appendChild(mk("small","Intervalo: deixe vazio e clique em “Definir intervalo” para voltar a seguir fim de semana e eventos."));
    el.appendChild(box);
  });
}
var TK=0;
function rt(){
  var sv=(++TK%60===0);
  /* adulto (100% de maturacao) sai sozinho da lista de criacao */
  var adultos=R.filter(function(r){sync(r);return r.T1>0&&r.accM>=r.T1*60000});
  if(adultos.length){
    adultos.forEach(function(r){var msg=((r.l?r.l+" · ":"")+r.n)+" chegou a 100% de maturação e saiu da lista de criação";
      /* matriz sem imprint: o único aviso é o de adulto, mesmo se ficou adulto com o app fechado */
      if(r.noImp&&!FIRED["a"+r.id]){FIRED["a"+r.id]=1;ring("Adulto",msg+" (dino matriz, sem imprint)")}
      else chk("a"+r.id,true,"Adulto",msg)});
    R=R.filter(function(r){return adultos.indexOf(r)<0});
    sr();rb();
  }
  R.forEach(function(r){
    var o=RB[r.id];if(!o)return;
    sync(r);
    var TM=r.T1*60000,p=Math.min(100,r.accM/TM*100),done=p>=100,due=!done&&!r.noImp&&r.rem<=0,nm=(r.l?r.l+" ":"")+r.n;
    var et=eta(r);
    o.p.textContent=done?"Adulto! 100%":p.toFixed(1).replace(".",",")+"% · "+(r.run?"rodando":"guardado (pausado)")+" · adulto em "+cdx(et)+(r.run?" ("+fdt(Date.now()+et)+")":"");
    o.b.style.width=p+"%";
    var pc=pcOf(r);
    o.i.textContent=r.noImp?"Sem imprint (dino matriz): sem avisos de imprint — só avisa quando ficar adulto.":"Imprint: "+(r.ip||0).toFixed(1).replace(".",",")+"% ("+r.done+" feitos, cerca de "+Math.ceil(100/pc)+" no total) · intervalo "+fmt(ivOf(r))+(r.ivc?" (fixo)":"");
    var ivm=ivOf(r)*60000,rem0=Math.max(0,r.rem),np=done?0:(rem0<et?Math.floor((et-rem0)/ivm)+1:0);o.pv.textContent=(done||r.noImp)?"":"Previsão: ainda dá para fazer ~"+np+" imprint"+(np===1?"":"s")+" · chega a ~"+Math.round(Math.min(100,(r.ip||0)+np*pc))+"% se fizer todos";
    var xm=Math.max(eff(Date.now()).mat,eff(Date.now()).hat),xt=(+xm.toFixed(2))+"x · ";
    o.n.textContent=done?"Maturação completa, sem mais imprints":r.noImp?"Crescendo sem imprint (matriz)":due?(r.run?"IMPRINT DISPONÍVEL AGORA":"Imprint disponível, mas o filhote está guardado (retome para fazer)"):xt+"Próximo imprint"+(r.run?"":" (pausado)");
    o.k.style.display=(done||r.noImp)?"none":"flex";
    var iv=ivOf(r)*60000,ip=Math.max(0,Math.min(100,(1-Math.max(0,r.rem)/iv)*100));o.ibw.style.display=o.il.style.display=(done||r.noImp)?"none":"block";o.ib.style.width=ip+"%";o.ib.style.background=due?"#ffb020":"#5cb88a";o.il.textContent=due?"Imprint pronto · "+r.done+" feitos":"próximo imprint · "+r.done+" feitos · "+Math.round(ip)+"%";
    o.kc.render(secToHms(r.rem/1000));
    o.box.className="dl"+(due?" u":done?" x":"");
    chk("r"+r.id+":"+r.done,due&&r.run&&!r.noImp,"Imprint",nm+": hora de fazer o imprint",r.l||r.n);
    chk("a5"+r.id,!done&&r.run&&et<=300000,"Adulto",nm+" vira adulto em menos de 5 minutos");
  });
  if(sv)sr();
}

/* Cofres-espelho 5877 Extinction x 6040 Astraeos (criacao 5674) */
var COF=[];try{COF=JSON.parse(localStorage.getItem("arkCofres")||"[]")}catch(e){COF=[]}
function cofSave(){try{localStorage.setItem("arkCofres",JSON.stringify(COF))}catch(e){}}
function cofKey(x){return (x.t||"")+"|"+String(x.n||"").trim().toLowerCase().replace(/\s+/g," ")}
function cofRender(){
  var el=g("cfls");if(!el)return;el.innerHTML="";
  var mp=g("cfmap");if(mp){var cnt=function(v){return COF.filter(function(x){return x.v===v}).length};
    var box=function(x,y,t,sub,c){return '<g><rect x="'+x+'" y="'+y+'" width="150" height="64" rx="12" fill="'+c+'" opacity="0.16"/><rect x="'+x+'" y="'+y+'" width="150" height="64" rx="12" fill="none" stroke="'+c+'" stroke-width="2"/><text x="'+(x+75)+'" y="'+(y+26)+'" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">'+t+'</text><text x="'+(x+75)+'" y="'+(y+47)+'" text-anchor="middle" font-size="12" fill="currentColor">'+sub+'</text></g>'};
    mp.innerHTML='<svg viewBox="0 0 560 210" style="width:100%;height:auto;color:var(--tx)">'
      +'<path d="M280 74 L130 130 M280 74 L430 130" stroke="var(--mut)" stroke-width="2" stroke-dasharray="5 4" fill="none"/>'
      +box(205,10,"5674 The Center","criação · "+cnt("5674")+" itens","#5cb88a")
      +box(55,130,"5877 Extinction","cofre 1 · "+cnt("5877")+" itens","#3a7bd5")
      +box(355,130,"6040 Astraeos","cofre 2 · "+cnt("6040")+" itens","#e59d00")
      +'</svg>'}
  if(!COF.length){el.appendChild(mk("small","Nada registrado ainda. Guarde pelo formulário acima ou pelo Tidepup (Alt+G no jogo)."));return}
  var by={};COF.forEach(function(x){var k=cofKey(x);by[k]=by[k]||{n:x.n,t:x.t,sp:x.sp||"",prio:!!x.prio,st:x.st||"",v:{}};if(x.sp)by[k].sp=x.sp;if(x.prio)by[k].prio=true;if(x.st)by[k].st=x.st;by[k].v[x.v]=x});
  var falta=[],ok=[];
  Object.keys(by).forEach(function(k){var e=by[k];if(e.t==="venda"||e.t==="filhote"||e.t==="cor")return;if(e.v["5877"]&&e.v["6040"]&&e.v["5674"])ok.push(e);else falta.push(e)});
  function linha(e){var d=mk("div",null,"dl");var onde=["5877","6040","5674"].filter(function(v){return e.v[v]}).map(function(v){return v+(e.v[v].l?" · "+e.v[v].l:"")}).join("  |  ");
    d.appendChild(mk("div",(e.t==="bp"?"BP · ":e.t==="recurso"?"Recurso · ":"")+e.n));d.appendChild(mk("small",onde));
    if(e.t==="dino"||e.t==="bp"||e.t==="recurso"){
    var lb=mk("label");lb.style.display="block";lb.appendChild(document.createTextNode("Cópia: "));
    var sel=document.createElement("select");sel.style.width="auto";sel.style.padding="6px";sel.style.borderRadius="8px";
    [["","falta fazer"],["crescendo","crescendo"],["pronto","pronto"]].forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];sel.appendChild(op)});
    sel.value=e.st||(e.prio?"crescendo":"");
    sel.onchange=function(){COF.forEach(function(x){if(cofKey(x)===cofKey(e)){x.st=sel.value;x.prio=sel.value==="crescendo"}});cofSave();cofRender()};
    lb.appendChild(sel);d.appendChild(lb);}
    var rm=mk("button","Remover");rm.onclick=function(){COF=COF.filter(function(x){return cofKey(x)!==cofKey(e)});cofSave();cofRender()};d.appendChild(rm);return d}
  var _fd=document.createElement("details");var _fs=document.createElement("summary");_fs.textContent="Falta espelhar ("+falta.length+") — por espécie (toque para abrir)";_fs.style.cursor="pointer";_fs.style.fontWeight="800";_fd.appendChild(_fs);el.appendChild(_fd);var _elOrig=el;el=_fd;
  var cresc=falta.filter(function(e){return e.st==="crescendo"||e.prio});
  if(cresc.length){el.appendChild(mk("b","Cópias crescendo ("+cresc.length+")"));cresc.forEach(function(e){el.appendChild(linha(e))})}
  var prontas=falta.filter(function(e){return e.st==="pronto"});
  if(prontas.length){el.appendChild(mk("b","Cópias prontas, falta registrar no outro servidor ("+prontas.length+")"));prontas.forEach(function(e){el.appendChild(linha(e))})}
  var grupos={};falta.forEach(function(e){var sp=e.sp||"Sem espécie";(grupos[sp]=grupos[sp]||[]).push(e)});
  Object.keys(grupos).sort().forEach(function(sp){var det=document.createElement("details");
    var sum=document.createElement("summary");sum.textContent=sp+" ("+grupos[sp].length+")";sum.style.cursor="pointer";sum.style.fontWeight="700";
    det.appendChild(sum);grupos[sp].forEach(function(e){det.appendChild(linha(e))});el.appendChild(det)});
  el=_elOrig;el.appendChild(mk("b","Nos três lugares ("+ok.length+")"));ok.forEach(function(e){el.appendChild(linha(e))});
  ["venda","filhote","cor"].forEach(function(t){var lst=Object.keys(by).map(function(k){return by[k]}).filter(function(e){return e.t===t});
    if(lst.length){el.appendChild(mk("b",(t==="venda"?"Para vender":t==="filhote"?"Filhotes crescendo":"Cores / coleção")+" ("+lst.length+")"));lst.forEach(function(e){el.appendChild(linha(e))})}});
  var casais={};COF.filter(function(x){return x.t==="dino"}).forEach(function(x){var sp=String(x.n).split(" ")[0].toLowerCase();casais[sp]=casais[sp]||{};if(/\.m\b/i.test(x.n))casais[sp].m=1;if(/\.f\b/i.test(x.n))casais[sp].f=1});
  var inc=Object.keys(casais).filter(function(sp){return !(casais[sp].m&&casais[sp].f)});
  if(inc.length)el.appendChild(mk("small","Casais incompletos (falta macho ou fêmea): "+inc.join(", ")));
}
(function(){var b=g("cfadd");if(!b)return;b.onclick=function(){var n=g("cfn").value.trim();if(!n)return;
  COF.push({t:g("cft").value,v:g("cfv").value,n:n,l:g("cfl").value.trim()});cofSave();g("cfn").value="";g("cfl").value="";cofRender()};cofRender()})();
/* Prontos (imprint, crescidos): contagem por especie e conta May/Maya */
var PRON={};try{PRON=JSON.parse(localStorage.getItem("arkProntos")||"{}")}catch(e){PRON={}}
function pronSave(){try{localStorage.setItem("arkProntos",JSON.stringify(PRON))}catch(e){}}
function pronRender(){var el=g("prls");if(!el)return;el.innerHTML="";var ks=Object.keys(PRON).sort();
  if(!ks.length){el.appendChild(mk("small","Nenhuma contagem ainda."));return}
  ks.forEach(function(k){var e=PRON[k],d=mk("div",null,"dl");
    d.appendChild(mk("div",k+" — May: "+(e.may||0)+" · Maya: "+(e.maya||0)+" · Total: "+((e.may||0)+(e.maya||0))));
    var rm=mk("button","Remover");rm.onclick=function(){delete PRON[k];pronSave();pronRender()};d.appendChild(rm);el.appendChild(d)})}
(function(){var b=g("pradd");if(!b)return;b.onclick=function(){var n=g("prn").value.trim();if(!n)return;
  PRON[n]=PRON[n]||{};PRON[n][g("prc").value]=Math.max(0,parseInt(g("prq").value||"0",10)||0);pronSave();pronRender()};pronRender()})();
/* Tidepup conta prontos: ?tidepup_prontos=1&especie=Rex&conta=may&qtd=71 */
(function(){try{var q=new URLSearchParams(location.search);if(q.get("tidepup_prontos")!=="1")return;
  var esp=q.get("especie")||"",conta=q.get("conta")==="maya"?"maya":"may",qtd=parseInt(q.get("qtd")||"0",10)||0;
  if(esp&&esp.length<=60&&!/^(__proto__|constructor|prototype)$/.test(esp)){PRON[esp]=PRON[esp]||{};PRON[esp][conta]=q.get("add")==="1"?(PRON[esp][conta]||0)+qtd:qtd;pronSave();setTimeout(pronRender,600)}
  history.replaceState(null,"",location.pathname+location.hash)}catch(e){}})();
/* Tidepup registra no cofre: ?tidepup_cofre=1&nome=...&cofre=6040&local=...&tipo=dino */
(function(){try{var q=new URLSearchParams(location.search);if(q.get("tidepup_cofre")!=="1")return;
  var x={t:q.get("tipo")||"dino",v:q.get("cofre")||"",n:q.get("nome")||"",l:q.get("local")||""};
  if(x.n&&x.v&&!COF.some(function(y){return cofKey(y)===cofKey(x)&&y.v===x.v})){COF.push(x);cofSave()}
  setTimeout(function(){cofRender();try{ring("Cofres","Tidepup guardou "+x.n+" no cofre "+x.v,true)}catch(e){}},600);
  history.replaceState(null,"",location.pathname+location.hash)}catch(e){}})();
/* Tidepup manda bebe para Criacao em andamento: ?tidepup_bebe=1&n=Rex&mat=4.7&care=6240&ip=25&l=apelido */
(function(){try{var q=new URLSearchParams(location.search);if(q.get("tidepup_bebe")!=="1")return;
  /* varios bebes de uma vez: &b=<JSON [{n,l,mat,care,ip},...]>; sem &b usa os parametros simples n,l,mat,care,ip */
  var lista=[];try{if(q.get("b"))lista=JSON.parse(q.get("b"))}catch(e){}
  if(!lista.length)lista=[{n:q.get("n"),l:q.get("l"),mat:q.get("mat"),care:q.get("care"),ip:q.get("ip")}];
  var nomes=[],k=0,falhas=[],nz=function(t){return String(t||"").toLowerCase().replace(/[^a-z0-9]/g,"")};
  lista.slice(0,60).forEach(function(it){
  var nome=String(it.n||"").trim(),l=L.filter(function(x){return x.n.toLowerCase()===nome.toLowerCase()})[0]
    ||L.filter(function(x){return nz(x.n)===nz(nome)})[0]
    ||L.filter(function(x){return x.n.toLowerCase().indexOf(nome.toLowerCase())>=0||nome.toLowerCase().indexOf(x.n.toLowerCase())>=0}).sort(function(a,b){return a.n.length-b.n.length})[0];
  if(nome&&(!l||l.u))falhas.push(nome+(l?" (tempo não publicado)":" (não está na lista)"));
  if(!nome||!l||l.u)return;var mat=parseFloat(String(it.mat||"").replace(",",".")),care=+it.care||0,ip=parseFloat(it.ip||"")||0,lab=String(it.l||"");
  var ex=R.filter(function(r){return r.n===l.n&&(r.l||"")===lab})[0];
  if(ex){sync(ex);if(care>0)ex.rem=care*1000;if(mat>=0&&mat<=100)ex.accM=mat/100*ex.T1*60000;if(ip>0)ex.ip=Math.min(100,ip);ex.run=true;ex.last=Date.now()}
  else R.push({v:2,id:Date.now()+(k++),n:l.n,l:lab,T1:l.t,accM:(mat>=0&&mat<=100?mat/100*l.t*60000:0),rem:(care>0?care*1000:eff(Date.now()).iv*60000),last:Date.now(),run:true,done:0,ip:Math.min(100,ip),ivc:null});
  nomes.push((lab?lab+" · ":"")+l.n)});
  if(falhas.length)setTimeout(function(){try{ring("Tidepup: não consegui adicionar",falhas.join(", ")+". Cadastre em “Adicionar dino novo” (com o tempo de maturação) e mande de novo.",true)}catch(e){}},1200);
  if(!nomes.length)return;
  sr();rb();rt();setTimeout(function(){try{ring("Criação","Tidepup mandou vigiar "+nomes.length+" bebê(s): "+nomes.slice(0,3).join(", ")+(nomes.length>3?"…":""),true);var els=document.querySelectorAll("#rls .dl");if(els.length)els[els.length-1].scrollIntoView({behavior:"smooth",block:"center"})}catch(e){}},800);
  history.replaceState(null,"",location.pathname+location.hash)}catch(e){}})();
g("radd").onclick=function(){
  var q=g("rn").value.trim().toLowerCase(),l=L.filter(function(x){return x.n.toLowerCase()===q})[0];
  if(!l){ring("Dino não encontrado","escolha um nome da lista (ou cadastre em “Adicionar dino novo”)",true);return}
  if(l.u){ring(l.n+": tempo ainda não publicado","cadastre o tempo de maturação em “Adicionar dino novo” para acompanhar a criação",true);return}
  var iv=ccvMin()>0?ccvMin():null;
  var qty=Math.max(1,Math.min(50,Math.round(+((g("rq")||{}).value)||1))),baseId=Date.now();
  for(var qi=0;qi<qty;qi++)R.push({v:2,id:baseId+qi,n:l.n,l:qty>1?(qi+1)+"/"+qty:"",T1:l.t,accM:0,rem:(iv>0?iv:eff(Date.now()).iv)*60000,last:baseId,run:true,done:0,ip:0,ivc:null});
  g("rn").value="";if(g("rq"))g("rq").value="1";CCV=[0,0,0];CCK.render(CCV);sr();rb();rt();
  if(qty>1)ring("Criação",qty+" "+l.n+" entraram em Criação em andamento de uma vez",true);
};


/* Configurações: mostrar/esconder cada parte do site (um sistema só).
   Antes havia três jeitos para a mesma coisa (botões "Mostrar na tela",
   olhinho em cada cartão e arkOcultos); ficou só este, na engrenagem. */
var SEC=[["resumo","Resumo no topo","Hoje"],["hoje","Hoje","Hoje"],["saida","Saída segura e recuperação","Hoje"],
["bib","Meus dinos","Dinos"],["buscar","Buscar dino","Dinos"],["adicionar","Adicionar dino novo","Dinos"],["criacao","Criação em andamento","Dinos"],["calcCriacao","Calculadora de criação","Dinos"],
["receber","Receber filhote comprado","Dinos"],["cor","Juntar e passar cor","Dinos"],["doma","Planejador de doma solo","Dinos"],
["estoque","Estoque","Estoque"],
["cofres","Cofres-espelho","Bases"],["bases","Minhas bases e decay","Bases"],["volta","Volta dos três cofres","Bases"],["vigia","Vigia de bases","Bases"],["vencimentos","Vencimentos e calendário","Bases"],
["itens","Itens e receitas","Fabricar"],["calcBase","Calculadora de base","Fabricar"],["calcReceitas","Calculadora de receitas","Fabricar"],
["lojas","Lojas","Lojas"],["comprar","Vale comprar?","Lojas"],["resgates","Meus resgates","Lojas"],
["mapa","Mapa","Mundo"],["chefe","Planejador de chefe/cave","Mundo"],["frases","Frases prontas de chat","Mundo"],["noticias","Notícias do ARK","Mundo"],["status","Status dos servidores","Mundo"],
["dados","Meus dados e sincronização","Config"],["discord","Aviso no Discord e WhatsApp","Config"],["usuarios","Usuários (admin)","Config"],
["tidepup","Tidepup","Tela"]];
var MOSTRAR={};try{MOSTRAR=JSON.parse(localStorage.getItem("arkMostrar")||"null")||null}catch(e){}
if(!MOSTRAR){MOSTRAR={};try{var _v=JSON.parse(localStorage.getItem("arkView")||"{}"),_m={hoje:"hoje",bib:"bib",dino:"buscar",cri:"criacao",est:"estoque",cof:"cofres",srv:"bases",vig:"vigia",ven:"vencimentos",fab:"itens",mapa:"mapa",news:"noticias",loja:"lojas",ssv:"status"};Object.keys(_m).forEach(function(k){if(_v[k]===false)MOSTRAR[_m[k]]=false})}catch(e){}}
window.arkSecOn=function(k){return MOSTRAR[k]!==false};
(function(){
  var cs=[].slice.call(document.querySelectorAll("main > .card:not(#vw)")),F=function(t){return cs.filter(function(c){var h=c.querySelector(":scope > h2, :scope > b");return h&&h.textContent.trim().indexOf(t)===0})};
  var map={resumo:[document.getElementById("dash2")],hoje:[document.getElementById("hoje")],saida:F("Saída segura"),receber:F("Receber filhote"),cor:F("Juntar e passar cor"),doma:F("Planejador de doma"),comprar:F("Vale comprar"),volta:F("Volta dos três cofres"),chefe:F("Planejador de chefe"),frases:F("Frases prontas"),bib:[document.getElementById("bib")],buscar:F("Buscar dino").concat([document.getElementById("out")]),adicionar:F("Adicionar dino"),criacao:F("Criação em andamento"),calcCriacao:F("Calculadora de criação"),estoque:F("Estoque de recursos"),cofres:F("Cofres"),bases:F("Minhas bases"),vigia:F("Vigia de bases"),vencimentos:F("Vencimentos"),itens:F("Itens e receitas"),calcBase:F("Calculadora de base"),calcReceitas:F("Calculadora de receitas"),lojas:F("Lojas"),resgates:F("Meus resgates"),mapa:F("Mapa"),noticias:F("Notícias do ARK"),status:F("Status dos servidores"),dados:F("Meus dados"),discord:F("Aviso no Discord"),usuarios:F("Usuários")};
  var bar=document.getElementById("vwc"),btn={};
  function apply(){SEC.forEach(function(s){var on=MOSTRAR[s[0]]!==false;
    if(s[0]==="tidepup"){["tpBtn","tpBox"].forEach(function(id){var e=document.getElementById(id);if(e)e.classList.toggle("vh",!on)})}
    else (map[s[0]]||[]).forEach(function(e){if(e)e.classList.toggle("vh",!on)});
    if(btn[s[0]]){btn[s[0]].classList.toggle("on",on);btn[s[0]].setAttribute("aria-pressed",on?"true":"false")}});
    try{localStorage.setItem("arkMostrar",JSON.stringify(MOSTRAR))}catch(e){}
    try{document.dispatchEvent(new CustomEvent("arkMostrar"))}catch(e){}}
  var grupo="";
  SEC.forEach(function(s){if(s[2]!==grupo){grupo=s[2];var h=mk("small",grupo);h.style.cssText="flex:1 1 100%;font-weight:700;color:var(--mut);margin-top:6px";bar.appendChild(h)}
    var b=mk("button",s[1],"vp");b.type="button";b.onclick=function(){MOSTRAR[s[0]]=MOSTRAR[s[0]]===false;apply()};btn[s[0]]=b;bar.appendChild(b)});
  var PRE={"Mostrar tudo":null,"Do meu jeito":["resumo","hoje","saida","bib","criacao","calcCriacao","receber","cor","estoque","cofres","bases","volta","vigia","lojas","comprar","mapa","frases","tidepup"],"Só timers":["hoje","criacao","bases","vigia","vencimentos"],"Mínimo":["hoje","criacao"]};
  var pre=mk("div",null,"");pre.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;align-items:center";pre.appendChild(mk("small","Atalhos:"));
  Object.keys(PRE).forEach(function(k){var b=mk("button",k);b.type="button";b.style.cssText="border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:8px;padding:6px 12px;font-size:.85rem;cursor:pointer";
    b.onclick=function(){MOSTRAR={};if(PRE[k])SEC.forEach(function(s){MOSTRAR[s[0]]=PRE[k].indexOf(s[0])>=0});apply()};pre.appendChild(b)});
  document.getElementById("vw").appendChild(pre);
  apply();setTimeout(apply,1500); /* Tidepup entra depois */
})();

(function(){
  var CO={};try{CO=JSON.parse(localStorage.getItem("arkCollapse")||"{}")||{}}catch(e){}
  function save(){try{localStorage.setItem("arkCollapse",JSON.stringify(CO))}catch(e){}}
  var cards=[].slice.call(document.querySelectorAll("main > .card")).map(function(c){var h=c.querySelector(":scope > h2, :scope > b");return h?{c:c,h:h,k:(h.textContent||"").trim().slice(0,30)}:null}).filter(Boolean);
  cards.forEach(function(o){
    o.h.classList.add("ch");o.h.setAttribute("role","button");o.h.tabIndex=0;
    o.c.classList.toggle("co",!!CO[o.k]);o.h.setAttribute("aria-expanded",CO[o.k]?"false":"true");
    function tg(){var v=!o.c.classList.contains("co");o.c.classList.toggle("co",v);o.h.setAttribute("aria-expanded",v?"false":"true");CO[o.k]=v;save()}
    o.h.addEventListener("click",tg);
    o.h.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tg()}});
  });
  var vw=document.getElementById("vw"),row=mk("div");row.style.cssText="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap";
  [["Recolher tudo",true],["Expandir tudo",false]].forEach(function(x){
    var b=mk("button",x[0]);b.style.cssText="border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:8px;padding:4px 10px;font-size:.8rem;cursor:pointer";
    b.onclick=function(){cards.forEach(function(o){if(o.c.id==="vw")return;o.c.classList.toggle("co",x[1]);CO[o.k]=x[1]});save()};row.appendChild(b)});
  vw.appendChild(row);
})();

(function(){
  var C2={};try{C2=JSON.parse(localStorage.getItem("arkCollapse2")||"{}")||{}}catch(e){}
  function sv(){try{localStorage.setItem("arkCollapse2",JSON.stringify(C2))}catch(e){}}
  function deco(root){
    [].forEach.call(root.querySelectorAll(".dl[data-id]"),function(d){
      var h=d.firstElementChild;if(!h)return;
      if(!h.classList.contains("ch2")){h.classList.add("ch2");h.setAttribute("role","button");h.tabIndex=0;h.setAttribute("aria-expanded",C2[d.dataset.id]?"false":"true");
        var tg2=function(){var v=d.getAttribute("data-ci")==="1";if(v){d.removeAttribute("data-ci");delete C2[d.dataset.id]}else{d.setAttribute("data-ci","1");C2[d.dataset.id]=1}h.setAttribute("aria-expanded",v?"true":"false");sv()};
        h.addEventListener("click",tg2);h.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tg2()}})}
      if(C2[d.dataset.id])d.setAttribute("data-ci","1");
    });
  }
  ["bls","rls"].forEach(function(id){var el=document.getElementById(id);deco(el);new MutationObserver(function(){deco(el)}).observe(el,{childList:true})});
  var out=document.getElementById("out"),RC=!!C2.res;
  function decoOut(){var c=out.querySelector(".card"),h=c&&c.querySelector(":scope > h2");if(!h||h.classList.contains("ch"))return;
    h.classList.add("ch");h.setAttribute("role","button");h.tabIndex=0;c.classList.toggle("co",RC);h.setAttribute("aria-expanded",RC?"false":"true");
    var tg3=function(){RC=!c.classList.contains("co");c.classList.toggle("co",RC);h.setAttribute("aria-expanded",RC?"false":"true");if(RC)C2.res=1;else delete C2.res;sv()};
    h.addEventListener("click",tg3);h.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tg3()}})}
  decoOut();new MutationObserver(decoOut).observe(out,{childList:true});
})();

var LJ={on:true,st:{},hist:[],t:0,err:"",wl:[],only:false,up:{},cs:{},seen:0};
try{var lj0=JSON.parse(localStorage.getItem("arkLoja")||"null");if(lj0&&lj0.st){for(var k in lj0)LJ[k]=lj0[k]}}catch(e){}
function slj(){try{localStorage.setItem("arkLoja",JSON.stringify(LJ))}catch(e){}}
var LBUSY=false,LFIRST=true;
function wn(w){return typeof w==="string"?w:w.n}
function wc(w){return typeof w==="string"?0:(w.c||0)}
function ljNorm(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()}
function ljHas(item,q){q=ljNorm(q);if(!q)return false;var nm=ljNorm(item);if(nm.indexOf(q)>=0)return true;var b=ljNorm(typeof ljBase==="function"?ljBase(item):"");return b.length>=4&&q.indexOf(b)===0}
function wMatch(w,n,d){if(!ljHas(n,wn(w)))return false;var c=wc(w);return !c||ljNums(String(n||"")+" "+String(d||"")).indexOf(c)>=0}
function wHave(w){var c=wc(w);if(!c||typeof AS==="undefined"||!AS||!AS.lib)return false;var sp=ljSpecies(wn(w));if(sp<0)return false;
  return AS.lib.some(function(d){return d[0]===sp&&(d[4]||[]).indexOf(c)>=0})}
function wLabel(w){var c=wc(w);return wn(w)+(c?" · cor "+c+" "+(typeof ASB_COL!=="undefined"&&ASB_COL[c]?ASB_COL[c][0]:""):"")}
function isW(n,d){return LJ.wl.some(function(w){return wMatch(w,n,d)})}
function ldw(t){return new Date(t).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
function ldt(t){return new Date(t).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
function ljNums(t){
  if(typeof ASB_COL==="undefined")return [];
  t=String(t||"").replace(/\b(?:lvl|lv|level|n[ií]vel)\s*\.?\s*\d+/gi," ").replace(/\d+\s*(?:lvl|lv|level)\b/gi," ");
  var out=[],m,re=/(^|[^\w.,])(\d{1,3})(?![\w.,%])/g;
  while((m=re.exec(t))){var n=+m[2];if(n>=1&&n<=254&&ASB_COL[n]&&out.indexOf(n)<0)out.push(n)}
  return out
}
function ljSpecies(t){
  t=" "+String(t).toLowerCase()+" ";var best=-1,bl=0;
  AS.sp.forEach(function(n,i){var k=n.toLowerCase();if(t.indexOf(k)>=0&&k.length>bl){bl=k.length;best=i}});
  if(best>=0)return best;
  /* nomes curtos ou em português da loja (Bronto, Megalossauro, Quetzal…) */
  var nz=function(x){return String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ss/g,"s").replace(/auro\b/g,"aurus").replace(/[^a-z0-9 ]/g," ")},tk=nz(t).split(/\s+/).filter(Boolean),bs=0;
  AS.sp.forEach(function(n,i){var ws=nz(n).split(/\s+/).filter(Boolean),sc=0;if(!ws.length)return;
    if(ws.every(function(w){return tk.some(function(x){return x===w||(x.length>=4&&w.indexOf(x)===0)||(w.length>=4&&x.indexOf(w)===0)})})){sc=ws.join("").length*10-ws.join("").length+ws.length;if(sc>bs){bs=sc;best=i}}});
  return best
}
var LJSN={0:"Vida",1:"Estamina",3:"Oxigênio",4:"Comida",7:"Peso",8:"Dano",9:"Velocidade"};
function ljStats(t){var st={},sx=0,re=/(^|[^A-Za-zÀ-ú])(hp|vida|health|stam|stamina|st|ox|oxy|oxig[eê]nio|food|fo|comida|weight|peso|we|dmg|dano|damage|dm|speed|sp|vel|h|s|w|d)\s*[:=]?\s*(\d{1,3})(?!\d)/gi,
  map={hp:0,vida:0,health:0,h:0,stam:1,stamina:1,st:1,s:1,ox:3,oxy:3,"oxigênio":3,oxigenio:3,food:4,fo:4,comida:4,weight:7,peso:7,we:7,w:7,dmg:8,dano:8,damage:8,dm:8,d:8,speed:9,sp:9,vel:9};
  var clean=String(t||"").replace(re,function(m,pre,k,v){var i=map[k.toLowerCase()];if(i==null)return m;st[i]=Math.max(st[i]||0,+v);return pre+" "});
  if(/(^|[^A-Za-zÀ-ú])(f|fêmea|femea|female)(?![A-Za-zÀ-ú])/i.test(clean))sx=2;else if(/(^|[^A-Za-zÀ-ú])(m|macho|male)(?![A-Za-zÀ-ú])/i.test(clean))sx=1;if(/casal/i.test(clean))sx=0;
  return{st:st,clean:clean,sx:sx}}
/* cores da loja na ordem das regiões 0-5 (sem tirar repetidas); 1 número só = dino sólido nessa cor */
function ljSlots(t){if(typeof ASB_COL==="undefined")return null;
  t=String(t||"").replace(/\b(?:lvl|lv|level|n[ií]vel)\s*\.?\s*\d+/gi," ").replace(/\d+\s*(?:lvl|lv|level)\b/gi," ");
  var out=[],m,re=/(^|[^\w.,])(\d{1,3})(?![\w.,%])/g;while((m=re.exec(t))){var n=+m[2];if(n>=0&&n<=255&&(ASB_COL[n]||n===0))out.push(n)}
  if(out.length>=6)return{s:out.slice(0,6),k:"6"};if(out.length===1)return{s:[out[0],out[0],out[0],out[0],out[0],out[0]],k:"1"};if(out.length)return{s:out,k:"p"};return null}
var LJST=[0,1,3,4,7,8,9];
/* compara a loja dino com dino: mesma espécie e mesmo build (status com pontos), depois a combinação dos 6 slots de cor */
function ljJudge(name,desc){var txt=String(name||"")+" "+String(desc||""),P=ljStats(txt),sp=ljSpecies(name);if(sp<0)sp=ljSpecies(txt);
  var lib=sp<0?[]:AS.lib.filter(function(d){return d[0]===sp}),keys=Object.keys(P.st).map(Number),SL=ljSlots(P.clean);
  var nums=ljNums(P.clean),cols=nums.map(function(n){return{n:n,have:false}});
  function bk(st){return keys.filter(function(i){return (st[i]||0)>0}).join(",")}
  var sb=bk(P.st),same=keys.length?lib.filter(function(d){return bk(d[3]||[])===sb}):lib.slice();
  function cmpCol(d){var c=(d[4]||[]).map(Number),used=[],diff=[];for(var r=0;r<6;r++){if((c[r]||0)>0)used.push(r)}
    if(!SL)return{ok:null,diff:[],used:used};
    if(SL.k==="p"){var cs=used.map(function(r){return c[r]}),ok=cs.every(function(x){return SL.s.indexOf(x)>=0})&&SL.s.every(function(x){return x===0||cs.indexOf(x)>=0});return{ok:ok,diff:[],used:used}}
    used.forEach(function(r){if(c[r]!==SL.s[r])diff.push(r)});return{ok:used.length>0&&!diff.length,diff:diff,used:used}}
  var best=null,bs=-1e9;same.forEach(function(d){var cc=cmpCol(d),sc=(cc.ok?1e6:0)-cc.diff.length*1000-keys.reduce(function(t,i){return t+Math.abs(((d[3]||[])[i]||0)-(P.st[i]||0))},0)+(P.sx&&d[2]===P.sx?50:0);if(sc>bs){bs=sc;best={d:d,cc:cc}}});
  var combo=!!SL&&same.some(function(d){return cmpCol(d).ok});
  var stats=keys.map(function(i){var mx=0;same.forEach(function(d){var v=(d[3]||[])[i]||0;if(v>mx)mx=v});var mine=best?((best.d[3]||[])[i]||0):0;return{i:i,v:P.st[i],best:mx,mine:mine,have:same.length>0&&mx>=P.st[i]}});
  var up=stats.filter(function(x){return same.length&&!x.have&&x.v>0}).length,nb=sp>=0&&keys.length>0&&!same.length;
  var v=sp<0?"Espécie que você não tem na biblioteca: dino novo para você.":nb?"Build novo para você: nenhum "+AS.sp[sp]+" seu com esses status.":!SL&&!keys.length?"A loja não diz cor nem status deste dino.":[combo?"Você já tem esse build com essa combinação de cores":SL?"Combinação de cores nova para esse build":"",up?up+" status acima do seu melhor nesse build":""].filter(Boolean).join(" · ")+".";
  var dup=sp>=0&&!nb&&(combo||!SL)&&!up&&(!!SL||keys.length>0);
  return{sp:sp,sx:P.sx,cols:cols,stats:stats,slots:SL,best:best,same:same.length,combo:combo,newBuild:nb,up:up,nw:(sp<0||nb?1:0)+(SL&&!combo&&!nb?1:0)+up,dup:dup,verdict:v}}
window.ljJudge=ljJudge;
function ljBox(j){var b=mk("div");b.style.cssText="margin-top:6px;padding:6px 8px;border-radius:8px;font-size:.85rem;border:1px solid "+(j.dup?"#d9534f":"var(--ac)")+";background:"+(j.dup?"#d9534f22":"transparent");
  b.appendChild(mk("b",(j.dup?"⚠ ":"")+j.verdict));
  if(j.best){var d=j.best.d,hd=mk("div","Seu mais parecido no mesmo build ("+j.same+" "+(j.same>1?"dinos":"dino")+"): "+(d[1]||"(sem nome)")+" "+(d[2]===2?"♀":d[2]===1?"♂":""));hd.style.cssText="margin-top:4px;font-weight:600";b.appendChild(hd);
    j.stats.forEach(function(x){var r=mk("div",(LJSN[x.i]||"Status "+x.i)+": loja "+x.v+" · seu "+x.mine+(x.best>x.mine?" (melhor do build "+x.best+")":"")+(x.have?"":" ⬆ melhor na loja"));if(!x.have&&x.v>0)r.style.fontWeight="700";b.appendChild(r)});
    if(j.slots&&j.slots.k!=="p"){var t=document.createElement("table");t.style.cssText="border-collapse:collapse;margin-top:4px;font-size:.78rem";
      [["Região",null],["Loja",j.slots.s],["Seu",d[4]||[]]].forEach(function(rw,ri){var tr=document.createElement("tr");var th=mk("td",rw[0]);th.style.cssText="padding:2px 6px 2px 0;opacity:.8";tr.appendChild(th);
        for(var k=0;k<6;k++){var td=document.createElement("td");td.style.cssText="padding:2px 5px;text-align:center;border-radius:4px";
          if(ri===0)td.textContent="C"+k;else{var id=+(rw[1][k]||0),un=!((d[4]||[])[k]>0);if(id>0&&!un){var x=xcol(id);td.textContent=id;td.style.background=x[1];td.style.color=x[1]&&/^#/.test(x[1])&&parseInt(x[1].slice(1,3),16)*0.299+parseInt(x[1].slice(3,5),16)*0.587+parseInt(x[1].slice(5,7),16)*0.114>140?"#000":"#fff";td.title=x[0]}else td.textContent=un?"–":id;
            if(ri===1&&j.best.cc.diff.indexOf(k)>=0)td.style.outline="2px solid #ffb84d"}tr.appendChild(td)}t.appendChild(tr)});b.appendChild(t);
      if(j.best.cc.diff.length)b.appendChild(mk("div","Slots diferentes do seu: "+j.best.cc.diff.map(function(k){return "C"+k}).join(", ")))}}
  return b}
function ljColors(){
  var el=g("lcor");if(!el||typeof ASB_COL==="undefined"||typeof AS==="undefined"||!AS||!AS.lib)return;el.innerHTML="";
  (function(){var n={Doon:0,Torres:0},cs0=LJ.cs||{},any=0;Object.keys(cs0).forEach(function(i){var k=cs0[i].s||"Doon";n[k]=(n[k]||0)+1;any=1});
    [].forEach.call(g("lcs").options,function(o){o.textContent="Loja do "+o.value+(any?" · "+(n[o.value]||0)+" dinos":"")})})();
  (function(){var n={},cs0=LJ.cs||{};Object.keys(cs0).forEach(function(i){var k=cs0[i].s||"Doon";n[k]=(n[k]||0)+1});var e=g("lccnt");if(e)e.textContent=ljStores().map(function(x){return x.k+" "+(n[x.k]||0)}).join(" · ")+" itens · busca em todas as lojas"})();
  var only=g("lcst").checked,qs=g("lcq").value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""),ids=Object.keys(LJ.cs||{}),rows=[];
  if(!ids.length){g("lcinfo").textContent="Toque em ↻ para verificar a loja primeiro.";return}
  ids.forEach(function(id){var c=LJ.cs[id];if(only&&!(c.en&&c.c>0))return;if(qs&&!ljHas(c.n,qs))return;if(!qs)return;var J=ljJudge(c.n,c.d);rows.push({c:c,sp:J.sp,st:[],J:J,nw:J.nw})});
  rows.sort(function(a,b){return (b.nw>0)-(a.nw>0)||(b.c.c>0)-(a.c.c>0)||(a.c.n<b.c.n?-1:1)});
  g("lcinfo").textContent=!qs&&ids.length?"":!ids.length?"Toque em ↻ para verificar a loja primeiro.":rows.length?rows.length+(rows.length>1?" dinos encontrados.":" dino encontrado."):(qs?"Nenhum item encontrado para “"+g("lcq").value.trim()+"”.":"Nenhum item com número de cor encontrado.");
  rows.forEach(function(r){var box=mk("div",null,"dl");
    var h=mk("div",r.c.n);h.style.fontWeight="700";box.appendChild(h);
    box.appendChild(mk("small","Loja "+(r.c.s||"Doon")+" · "+(r.c.en&&r.c.c>0?"em estoque "+r.c.c+"/"+r.c.t:"sem estoque")+(r.sp>=0?" · comparando com seus "+AS.sp[r.sp]+" do mesmo build":""))).style.display="block";
    var w=mk("div");w.style.marginTop="4px";
    r.st.forEach(function(x){var ch=mk("span");ch.style.cssText="display:inline-flex;align-items:center;gap:4px;border:1px solid "+(x.have?"var(--bd)":"var(--ac)")+";border-radius:99px;padding:2px 8px 2px 4px;margin:2px 4px 2px 0;font-size:.8rem;background:"+(x.have?"var(--bg)":"var(--ac)")+";color:"+(x.have?"var(--tx)":"#fff");
      ch.appendChild(xsw(x.n));ch.appendChild(document.createTextNode(x.n+" "+xcol(x.n)[0]+" · "+(x.have?"já tenho essa cor":"cor nova")));w.appendChild(ch)});
    box.appendChild(w);box.appendChild(ljBox(r.J));
    var inSt=!!(r.c.en&&r.c.c>0),stS=ljStores().filter(function(x){return x.k===(r.c.s||"Doon")})[0];if(inSt&&stS&&stS.ch){var a=document.createElement("a");a.href="https://streamelements.com/"+encodeURIComponent(stS.ch)+"/store";a.target="_blank";a.rel="noopener";a.textContent="Abrir na loja "+stS.k+" ↗";a.title="Abre a loja; procure “"+r.c.n+"” e resgate com a sua conta";a.style.cssText="display:inline-block;margin-top:6px;padding:6px 12px;border-radius:8px;background:var(--ac);color:var(--bg);font-weight:600;text-decoration:none;font-size:.85rem";
      a.onclick=function(){try{navigator.clipboard&&navigator.clipboard.writeText(r.c.n)}catch(e){}};a.textContent="🛒 Comprar na loja "+stS.k+" ↗";box.appendChild(a)}
    var wnm=ljBase(r.c.n)||(r.sp>=0?AS.sp[r.sp]:r.c.n),ja=ljWatching(wnm),wb=mk("button",ja?"✓ Vigiando":"⭐ Vigiar");wb.style.cssText="display:inline-block;margin:6px 0 0 6px;padding:6px 12px;border-radius:8px;border:1px solid var(--ac);background:transparent;color:var(--ac);font-weight:600;font-size:.85rem;width:auto;min-height:0;cursor:pointer";wb.disabled=ja;wb.title="Avisa quando "+wnm+" entrar ou voltar ao estoque";if(!inSt)wb.style.marginLeft="0";
    wb.onclick=function(){ljPick(wnm,wb)};box.appendChild(wb);
    if(inSt&&stS&&stS.ch)box.appendChild(mk("small","Comprar abre a loja e copia o nome do dino para colar na busca de lá. O resgate é você quem faz.")).style.cssText="display:block;opacity:.7;margin-top:4px";
    el.appendChild(box)});
  if(qs&&!rows.length){var raw=g("lcq").value.trim(),ja2=ljWatching(raw),wb2=mk("button",ja2?"✓ Já está vigiando “"+raw+"”":"⭐ Vigiar “"+raw+"” e avisar quando chegar");wb2.disabled=ja2;wb2.style.cssText="margin-top:6px;padding:8px 12px;border-radius:8px;border:1px solid var(--ac);background:transparent;color:var(--ac);font-weight:600;width:auto;min-height:0;cursor:pointer";wb2.onclick=function(){ljPick(raw,wb2)};el.appendChild(wb2)}
}
try{var ls0=localStorage.getItem("arkLcs");if(ls0)g("lcs").value=ls0}catch(e){}
g("lcs").onchange=function(){try{localStorage.setItem("arkLcs",g("lcs").value)}catch(e){}ljColors()};if(g("lck"))g("lck").oninput=function(){var o=g("lckr");o.innerHTML="";var t=g("lck").value.trim();if(!t||typeof AS==="undefined"||!AS||!AS.lib)return;o.appendChild(ljBox(ljJudge(t,"")))};g("lcst").onchange=ljColors;g("lcq").oninput=ljColors;
function ljRender(){
  try{ljSel();ljCus();if(window.hjNews)window.hjNews()}catch(e){}
  ljColors();
  g("ldon").checked=LJ.on;g("lonly").checked=!!LJ.only;
  g("ldst").textContent=LJ.err?"Erro: "+LJ.err:LJ.t?"Última verificação: "+ldt(LJ.t)+" · "+Object.keys(LJ.st).length+" itens acompanhados":"Ainda não verificada.";
  var wl=g("lwl");wl.innerHTML="";
  LJ.wl.forEach(function(w){
    var m=Object.keys(LJ.cs).filter(function(id){return wMatch(w,LJ.cs[id].n,LJ.cs[id].d)}),ins=m.filter(function(id){var c=LJ.cs[id];return c.en&&c.c>0});
    var st=!m.length?"não está na loja":ins.length?(ins.length>1?ins.length+" itens em estoque":"em estoque "+LJ.cs[ins[0]].c+"/"+LJ.cs[ins[0]].t):"sem estoque";
    var row=mk("div");row.className="lwr";row.style.cssText="display:flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid var(--bd);border-radius:8px;margin-top:4px;font-size:.85rem";
    var nm=mk("span","⭐ "+wLabel(w));nm.style.cssText="font-weight:600;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";row.appendChild(nm);
    var sb=mk("span",(wHave(w)?"⚠ já tem · ":"")+st);sb.style.cssText="flex:none;font-size:.78rem;color:"+(ins.length?"var(--ac)":"var(--mut)")+";font-weight:"+(ins.length?"700":"400");row.appendChild(sb);
    row.title=m.map(function(id){var c=LJ.cs[id],up=LJ.up[id];return c.n+": "+(c.en&&c.c>0?"em estoque "+c.c+"/"+c.t:"sem estoque")+" · reabastecido: "+(up?ldt(up):"ainda não visto")}).join("\n")||"Nenhum item da loja com esse nome agora.";
    var x=mk("button","✕");x.title="Parar de vigiar";x.setAttribute("aria-label","Parar de vigiar "+wLabel(w));x.style.cssText="flex:none;width:26px;height:26px;min-height:0;padding:0;border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:6px;font-size:.75rem;cursor:pointer";
    x.onclick=function(){LJ.wl=LJ.wl.filter(function(y){return y!==w});slj();ljRender()};row.appendChild(x);
    wl.appendChild(row)});
  var el=g("lhist");el.innerHTML="";
  if(!LJ.hist.length)el.appendChild(mk("small","Nenhuma novidade registrada ainda."));
  LJ.hist.slice(0,15).forEach(function(h){var d=mk("div",null,"dl");d.appendChild(mk("div",(h.w?"⭐ ":"")+h.l+": "+h.n));d.appendChild(mk("small",h.k+" · adicionado "+ldw(h.t)+(h.p?" · reabastecimento anterior: "+ldw(h.p):"")));el.appendChild(d)});
}
function ljMsg(e,now){return e.n+": "+e.k+"\nAdicionado: "+ldw(now)+"\nReabastecimento anterior: "+(e.prev?ldw(e.prev):"primeira vez que o app vê")}
function sn(al){var u=[];al.forEach(function(e){var k=e.s||"Doon";if(u.indexOf(k)<0)u.push(k)});return u.join(" e ")}
function ljAlert(al,sess,pre,now){
  now=now||Date.now();if(!al.length)return;
  if(sess){
    var nm=al.slice(0,8).map(function(e){return (e.w?"⭐ ":"")+e.n+" ("+e.k.split(" (")[0]+")"}).join(", ");
    ring(pre+"Loja "+sn(al)+": "+al.length+(al.length>1?" novidades":" novidade")+" desde a última visita",nm+(al.length>8?"…":"")+"\nVeja as datas em “Últimas novidades”",false,"Loja "+sn(al)+", "+al.length+" novidades",1);
  }else if(al.length>6)ring(pre+"Loja "+sn(al),al.length+" novidades na loja (veja a lista no card Lojas)",false,"Loja "+sn(al),1);
  else al.forEach(function(e){ring(pre+(e.w?"⭐ Dino vigiado · ":"")+"Loja "+(e.s||"Doon"),ljMsg(e,now),false,"Loja "+(e.s||"Doon")+", "+e.n,e.w?2:1)});
}
function ljSim(kind){
  var now=Date.now(),H=36e5,D=864e5;
  if(kind==="visita")ljAlert([{n:"Giganotosaurus",k:"estoque renovado (0 → 5/5)",w:true,prev:now-3*D},{n:"Yutyrannus",k:"dino novo (1/1)",w:false,prev:0},{n:"Rex Alpha",k:"estoque renovado (1 → 4/5)",w:false,prev:now-5*H}],true,"Simulação · ",now);
  else ljAlert([{n:"Giganotosaurus",k:"estoque renovado (0 → 5/5)",w:true,prev:now-2*D-3*H},{n:"Yutyrannus",k:"dino novo (1/1)",w:false,prev:0}],false,"Simulação · ",now);
}
var LBASE=[],LCUS={};
function ljStores(){return LBASE.concat((LJ.custom||[]).map(function(c){return LCUS[c.k]||(LCUS[c.k]={k:c.k,ch:c.ch,id:c.id})}))}
function ljSel(){var sel=g("lcs"),cur=sel.value,L=ljStores();if(sel.options.length===L.length&&L.every(function(x,i){return sel.options[i].value===x.k}))return;sel.innerHTML="";L.forEach(function(x){var o=document.createElement("option");o.value=x.k;o.textContent="Loja do "+x.k;sel.appendChild(o)});if(L.some(function(x){return x.k===cur}))sel.value=cur}
function ljCus(){var el=g("lnlist");if(!el)return;el.innerHTML="";(LJ.custom||[]).forEach(function(c){var row=mk("div",null,"hr");row.appendChild(mk("span","Loja "+c.k+(c.ch?" ("+c.ch+")":"")));var x=mk("button","Remover");x.style.cssText="width:auto;min-height:0;padding:3px 10px;font-size:.78rem;border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:8px;cursor:pointer";row.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0";x.onclick=function(){LJ.custom=LJ.custom.filter(function(y){return y.ch!==c.ch});[].concat(Object.keys(LJ.cs||{})).forEach(function(id){if(LJ.cs[id].s===c.k){delete LJ.cs[id];delete LJ.st[id]}});slj();ljCus();ljSel();ljRender()};row.appendChild(x);el.appendChild(row)})}
g("lnt").onclick=function(){var b=g("lnb"),o=b.style.display==="none";b.style.display=o?"flex":"none";this.setAttribute("aria-expanded",o);this.textContent=o?"×":"＋";this.title=o?"Fechar":"Adicionar outra loja";if(o)g("lnl").focus()};
g("lna").onclick=function(){var v=g("lnl").value.trim(),m=g("lnm"),ch="";
  var u=v.match(/streamelements\.com\/([^\/?#\s]+)/i);ch=u?u[1]:(/^[\w.-]+$/.test(v)?v:"");ch=ch.toLowerCase();
  if(!ch||ch==="dashboard"||ch==="overlay"){m.textContent="Não achei o canal nesse link. Use o endereço da loja, por exemplo streamelements.com/nomedocanal/store.";return}
  if(ljStores().some(function(x){return (x.ch||"").toLowerCase()===ch})){m.textContent="Essa loja já está na lista.";return}
  m.textContent="Procurando a loja…";var st={k:ch.charAt(0).toUpperCase()+ch.slice(1),ch:ch};
  lsId(st).then(function(){return lsJ("https://api.streamelements.com/kappa/v2/store/"+st.id+"/items")}).then(function(it){
    if(ljStores().some(function(x){return x.k===st.k}))st.k=st.k+" 2";
    LJ.custom=(LJ.custom||[]).concat([{k:st.k,ch:ch}]);slj();g("lnl").value="";g("lnb").style.display="none";g("lnt").textContent="＋";g("lnt").title="Adicionar outra loja";g("lnt").setAttribute("aria-expanded",false);m.textContent="Loja "+st.k+" adicionada ("+it.length+" itens). Os novos dinos dela aparecem a partir da próxima verificação.";ljCus();ljSel();ljCheck(true)
  },function(e){m.textContent="Não consegui abrir essa loja ("+(e&&e.message||"erro")+"). Confira o link."})};
var LSTORES=LBASE;
function lsJ(u){return fetch(u).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})}
function lsId(st){
  if(st.id)return Promise.resolve(st.id);
  var c="";try{c=localStorage.getItem("arkSeId_"+st.ch)||""}catch(e){}
  if(c){st.id=c;return Promise.resolve(c)}
  return lsJ("https://api.streamelements.com/kappa/v2/channels/"+encodeURIComponent(st.ch)).then(function(j){if(!j||!j._id)throw new Error("loja "+st.k+" não encontrada");st.id=j._id;try{localStorage.setItem("arkSeId_"+st.ch,st.id)}catch(e){}return st.id})
}
function lsItems(st){return lsId(st).then(function(id){return lsJ("https://api.streamelements.com/kappa/v2/store/"+id+"/items")}).then(function(it){return{s:st.k,ok:1,items:it}},function(e){return{s:st.k,ok:0,items:[],err:e}})}
/* OldManSurvivor: a extensão do Chrome lê a loja com o seu login e deixa a lista aqui (chave extLojaOM); o app só lê */
function ljOM(){var f=null;try{f=JSON.parse(localStorage.getItem("extLojaOM")||"null")}catch(e){}
  if(!f||!Array.isArray(f.items))return null;
  if(f.err&&!f.items.length)return{s:"OldMan",ok:0,items:[],err:new Error(f.err)};
  if(Date.now()-(f.t||0)>3*3600000)return{s:"OldMan",ok:0,items:[],err:new Error("sem leitura recente da extensão (abra a loja no Chrome)")};
  return{s:"OldMan",ok:1,items:f.items}}
window.addEventListener("ext-loja-om",function(){setTimeout(function(){try{ljCheck()}catch(e){}},500)});
function ljCheck(manual){
  if(LBUSY||(!LJ.on&&!manual))return;LBUSY=true;
  Promise.all(ljStores().map(lsItems).concat([ljOM()])).then(function(res){res=res.filter(Boolean);
    var ev=[],now=Date.now(),ns={},cs={},errs=[],old=LJ.cs||{};
    res.forEach(function(R){
      var first=!Object.keys(old).some(function(id){return (old[id].s||"Doon")===R.s});
      if(!R.ok){
        Object.keys(LJ.st).forEach(function(id){if(old[id]&&(old[id].s||"Doon")===R.s){ns[id]=LJ.st[id];cs[id]=old[id]}});
        var m=R.err&&R.err.message||"erro";errs.push(R.s+": "+(/Failed to fetch|NetworkError|Load failed/i.test(m)?"o navegador bloqueou o acesso (use o arquivo baixado)":m));return}
      R.items.forEach(function(it){
        var q=it.quantity||{},cur=q.current==null?0:q.current,tot=q.total==null?cur:q.total,en=it.enabled!==false,av=en&&cur>0,pv=LJ.st[it._id];
        ns[it._id]=[cur,en?1:0];cs[it._id]={n:it.name,c:cur,t:tot,en:en,s:R.s,d:String(it.description||"").slice(0,400)};
        if(first)return;
        var k=null;
        if(!pv){if(av)k="dino novo ("+cur+"/"+tot+")"}
        else if(av){if(cur>pv[0])k="estoque renovado ("+pv[0]+" → "+cur+"/"+tot+")";else if(!pv[1])k="voltou à loja ("+cur+"/"+tot+")"}
        if(k){var pr=LJ.up[it._id]||0;LJ.up[it._id]=now;ev.push({n:it.name,k:k,w:isW(it.name,it.description),prev:pr,s:R.s})}
      })
    });
    var sess=LFIRST&&LJ.t>0;LFIRST=false;
    LJ.st=ns;LJ.cs=cs;LJ.t=now;LJ.err=errs.join(" · ");
    ev.forEach(function(e){LJ.hist.unshift({l:"Loja "+e.s,n:e.n,k:e.k+(sess?" · desde a última visita":""),t:now,w:e.w,p:e.prev})});LJ.hist=LJ.hist.slice(0,40);
    slj();ljRender();
    ljAlert(LJ.only?ev.filter(function(e){return e.w}):ev,sess,"");
  }).then(function(){LBUSY=false},function(){LBUSY=false})
}
g("ldon").onchange=function(){LJ.on=this.checked;slj();if(LJ.on)ljCheck()};
g("lonly").onchange=function(){LJ.only=this.checked;slj()};
g("ldgo").onclick=function(){ljCheck(true)};
function lwCol(t){
  t=String(t||"").trim();if(!t)return 0;
  var m=/^(\d{1,3})\b/.exec(t);if(m&&ASB_COL[+m[1]])return +m[1];
  var k=t.toLowerCase(),f=0;Object.keys(ASB_COL).forEach(function(id){if(!f&&ASB_COL[id][0].toLowerCase()===k)f=+id});
  return f||-1
}

/* nome do dino dentro do nome do item da loja: "Clone De Bronto F Level 1 254" vira "Bronto" (o vigiar procura esse trecho no nome dos itens) */
function ljBase(n){var w=String(n||"").replace(/[^\wÀ-ÿ\s-]/g," ").split(/\s+/).filter(Boolean),o=[],i=0;
  while(i<w.length&&/^(clone|clones|casal|casaj|casais|par|kit|de|do|da|dos|das)$/i.test(w[i]))i++;
  for(;i<w.length;i++){if(/\d/.test(w[i])||/^(f|m|femea|fêmea|macho|level|lvl|lv|nivel|nível|solido|sólido|solid|hp|st|dm|com|e|x)$/i.test(w[i]))break;o.push(w[i])}
  return o.join(" ").toLowerCase().replace(/(^|\s)\S/g,function(m){return m.toUpperCase()})}
/* Dragões de ARK: Dragontopia, conforme as notas oficiais da versão v101.8 (lançamento em 10/12/2026, survivetheark.com) */
var LJNEW=["Umbra","Lumina","Gargantar","Xeranox","Khoron","Zuffin","Silvanor","Vitryon","Nanuqo","Pyraxus","Qilin","Drathorak"];
(function(){var q=g("lcq");if(!q)return;q.removeAttribute("list");
  function names(){var seen={},o=[];L.map(function(d){return d.n}).concat(typeof AS!=="undefined"&&AS&&AS.sp?AS.sp:[]).concat(LJNEW).forEach(function(n){var k=ljNorm(n);if(!n||seen[k])return;seen[k]=1;o.push(n)});return o}
  window.ljSuggest=function(t){var k=ljNorm(t);if(k.length<2)return "";var c=names().filter(function(n){return ljNorm(n).indexOf(k)===0});c.sort(function(a,b){return a.length-b.length||(a<b?-1:1)});return c[0]||""};
  q.addEventListener("input",function(e){if(e.inputType&&e.inputType.indexOf("delete")===0)return;var t=q.value,s=ljSuggest(t);
    if(s&&s.length>t.length&&q.selectionEnd===t.length){q.value=t+s.slice(t.length);try{q.setSelectionRange(t.length,q.value.length)}catch(x){}ljColors()}},true);
  q.addEventListener("keydown",function(e){if((e.key==="Tab"||e.key==="Enter"||e.key==="ArrowRight")&&q.selectionStart<q.selectionEnd&&q.selectionEnd===q.value.length){e.preventDefault();q.setSelectionRange(q.value.length,q.value.length)}});
  })();
function ljWatching(v){v=String(v||"").trim().toLowerCase();return !!v&&LJ.wl.some(function(y){return wn(y).toLowerCase()===v&&!wc(y)})}
function ljWatchAdd(v){v=String(v||"").trim();if(!v||ljWatching(v))return;LJ.wl.push(v);slj();ljRender()}
function lwAdd2(v,ct,me){v=String(v||"").trim();me=me||g("lwm");if(!v)return false;
  var c=lwCol(ct||"");if(c<0){me.textContent="Não reconheci essa cor. Digite o número (ex.: 245) ou escolha na lista.";return false}
  var w=c?{n:v,c:c}:v;
  g("lwm").textContent=wHave(w)?"⚠ Atenção: você já tem um "+v+" com a cor "+c+" "+(ASB_COL[c]?ASB_COL[c][0]:"")+" na sua biblioteca. Adicionei mesmo assim; remova se não quiser.":"";
  if(!LJ.wl.some(function(y){return wn(y).toLowerCase()===v.toLowerCase()&&wc(y)===c}))LJ.wl.push(w);
  slj();ljRender();return true}
function lwadd(){if(lwAdd2(g("lwn").value,g("lwc").value)){g("lwn").value="";g("lwc").value=""}}
function ljPick(nm,btn){var nx=btn.nextSibling;if(nx&&nx.className==="ljpk"){nx.remove();return}
  var d=mk("div");d.className="ljpk";d.style.cssText="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px";
  var i=document.createElement("input");i.setAttribute("list","lwcl");i.placeholder="Cor (opcional: 245 ou Gold)";i.autocomplete="off";i.style.cssText="flex:1 1 160px";
  var b=mk("button","Vigiar "+nm);b.style.cssText="flex:none;width:auto;min-height:0;padding:8px 12px;border-radius:8px;background:var(--ac);color:var(--bg);font-weight:600;border:0;cursor:pointer";
  var e=mk("small");e.style.cssText="display:block;width:100%;color:#c0392b";
  function go(){e.textContent="";lwAdd2(nm,i.value,e)}
  b.onclick=go;i.addEventListener("keydown",function(k){if(k.key==="Enter")go()});
  d.appendChild(i);d.appendChild(b);d.appendChild(e);btn.parentNode.insertBefore(d,btn.nextSibling);try{i.focus()}catch(x){}}
g("lwa").onclick=lwadd;g("lwn").addEventListener("keydown",function(e){if(e.key==="Enter")lwadd()});
ljRender();
var SS={on:true,key:"",man:[],st:{}};try{var s0=JSON.parse(localStorage.getItem("arkSrvSt")||"null");if(s0)SS=Object.assign(SS,s0)}catch(e){}
var SSB=false,SSE="",SST=0;
function sss(){try{localStorage.setItem("arkSrvSt",JSON.stringify(SS))}catch(e){}}
function ssNums(){var o={};(typeof BS!=="undefined"?BS:[]).forEach(function(b){var m=String(b.s||"").match(/\d{3,5}/);if(m)o[m[0]]=1});SS.man.forEach(function(n){o[n]=1});return Object.keys(o)}
function ssDur(ms){var m=Math.max(0,Math.round(ms/60000));if(m<60)return m+" min";var h=Math.floor(m/60);if(h<48)return h+"h"+(m%60?" "+("0"+(m%60)).slice(-2)+"min":"");return Math.floor(h/24)+" dias "+(h%24)+"h"}
function ssFmt(t){var d=new Date(t),n=new Date(),h=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2);return d.toDateString()===n.toDateString()?"hoje "+h:("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+" "+h}
var SHSPAN=864e5;
function ssRender(){
  var L=g("ssl");if(!L)return;L.innerHTML="";var ns=ssNums(),now=Date.now();
  if(!ns.length){L.innerHTML='<small>Adicione o número de um servidor (ou cadastre uma base com servidor).</small>'}
  ns.sort(function(a,b){var x=SS.st[a],y=SS.st[b],ox=x&&x.on===false?0:1,oy=y&&y.on===false?0:1;return ox-oy||(+a)-(+b)});
  ns.forEach(function(n){var e=SS.st[n],r=mk("div");r.style.cssText="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--bd);font-size:.9rem";
    var dot='<span style="width:10px;height:10px;border-radius:50%;flex:none;background:'+(!e||e.on==null?"#999":e.on?"#2e9e4f":"#d33")+'"></span>';
    var t='<div style="flex:1;min-width:0"><b>'+arkEsc(e&&e.name?e.name:"Servidor "+n)+'</b>';
    if(!e||e.on==null)t+='<br><small>aguardando verificação</small>';
    else{t+='<br><small>'+(e.on?"ON há "+ssDur(now-e.since)+(e.pl!=null?" · "+e.pl+(e.mx?"/"+e.mx:"")+" jogadores":"")+(e.map?" · "+arkEsc(e.map):"")+(e.ver?" · v"+arkEsc(e.ver):""):"OFF há "+ssDur(now-e.since)+" ("+(e.seen?"visto ligado por último "+ssFmt(e.seen):"desde "+ssFmt(e.since))+")");
      if(e.ld)t+='<br>Última queda: '+ssFmt(e.ld[0])+' · durou '+ssDur(e.ld[1]-e.ld[0])+'</small>';else t+='</small>'}
    r.innerHTML=dot+t+'</div>';r.style.flexWrap='wrap';var ch=shChart(n,SHSPAN),cw=mk('div');cw.style.cssText='flex:1 0 100%;margin:4px 0 2px';cw.innerHTML=ch.svg;var ct=mk('small',ch.txt);ct.style.cssText='display:block;opacity:.75;font-size:.72rem';cw.appendChild(ct);
    if(SS.man.indexOf(n)>=0){var x=mk("button");x.textContent="✕";x.title="Remover";x.style.cssText="border:0;background:none;color:var(--tx);cursor:pointer";x.onclick=function(){SS.man=SS.man.filter(function(m){return m!==n});delete SS.st[n];sss();ssRender()};r.appendChild(x)}
    r.appendChild(cw);L.appendChild(r)});
  if(ns.length){var sw=mk('div');sw.style.cssText='display:flex;gap:6px;margin-top:6px;align-items:center;font-size:.8rem';sw.appendChild(mk('span','Gráfico:'));[['24 horas',864e5],['7 dias',7*864e5]].forEach(function(o){var b=mk('button',o[0]);b.style.cssText='width:auto;min-height:0;padding:3px 10px;border-radius:99px;border:1px solid var(--bd);background:'+(SHSPAN===o[1]?'var(--ac)':'var(--bg)')+';color:'+(SHSPAN===o[1]?'var(--bg)':'var(--tx)');b.onclick=function(){SHSPAN=o[1];ssRender()};sw.appendChild(b)});var lg=mk('small','verde on · vermelho off · cinza sem dados'+(SS.key?' (histórico do arkstatus incluído)':' (sem a chave do arkstatus, só registra com o app aberto)')+' · linha azul jogadores');lg.style.opacity='.7';sw.appendChild(lg);L.appendChild(sw)}
  var sr=mk("div");sr.style.cssText="margin-top:8px;font-size:.8rem;display:flex;gap:6px;align-items:center;flex-wrap:wrap";var hs=sxHits();sr.appendChild(mk("span","Lista de desligamento da Wildcard: "+(SXB?"conferindo…":SXE?"erro: "+SXE:SX.t?(hs.length?hs.length+" servidor(es) seu(s) na lista":"nenhum servidor seu nas listas")+" · conferido "+ssFmt(SX.t)+(SX.nt!=null?" ("+SX.nt+" comunicado(s))":""):"ainda não conferido")));var sb=mk("button","Conferir agora");sb.style.cssText="width:auto;min-height:0;padding:3px 10px;border-radius:99px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)";sb.onclick=function(){sxCheck(true);ssRender()};sr.appendChild(sb);if(ns.length)L.appendChild(sr);
  var st=g("ssst");st.textContent=SSE?"Erro: "+SSE:(SST?"Última verificação: "+ssFmt(SST)+(SSSRC?" · fonte: "+SSSRC:"")+(SS.on?" · verifica a cada 2 min":" · vigia desligado"):(SS.on?"":"Vigia desligado"))
}
function ssApply(n,o,now,quiet){
  var e=SS.st[n]||(SS.st[n]={on:null,since:now,name:"",ld:null}),on=o.on,pck=e.ck||0;
  /* o SessionID da lista oficial muda quando o servidor reinicia: é aí que o ciclo de save de 15 min recomeça */
  if(on&&o.sid){if(e.sid&&o.sid!==e.sid&&e.on!==false){var gap=now-pck;svRestart(n,gap<6*60000?pck+gap/2:0,quiet)}e.sid=o.sid;setTimeout(function(){svAuto(n)},0)}try{shRec(n,on,o.pl,now)}catch(x){}if(o.name)e.name=o.name;e.pl=o.pl;if(o.mx)e.mx=o.mx;if(o.map)e.map=o.map;if(o.ver)e.ver=o.ver;if(o.sun!==undefined)e.sun=o.sun;e.ck=now;e.seen=on?now:(o.seen||e.seen||0);
  if(e.on==null){e.on=on;e.since=on?now:(o.seen||now);return}
  if(e.on&&!on){e.on=false;e.since=now;e.down=now;if(!quiet)ring("Servidor caiu: "+(e.name||n),"Servidor "+n+" ficou fora do ar.",false,"Servidor "+n+" caiu",1)}
  else if(!e.on&&on){var d=e.down||e.since;e.ld=[d,now];e.on=true;e.since=now;var re=new RegExp("(^|\\D)"+n+"(\\D|$)"),rz=[];SV.forEach(function(v){if(re.test(v.s)){v.a=now;v.rz=now;v.u=0;v.est=1;rz.push(v.s)}});if(rz.length){ssv2();rs();if(!quiet)setTimeout(function(){ring("Save reiniciado","Timer de save de "+rz.join(", ")+" voltou para o início (servidor voltou).",true)},1500)}if(!quiet)ring("Servidor voltou: "+(e.name||n),"Servidor "+n+" está online de novo (ficou fora "+ssDur(now-d)+").",false,"Servidor "+n+" voltou",1)}
}
/* histórico dos servidores visto por este app (junta o que PC e celular viram pela sincronização) */
var SH={};try{SH=JSON.parse(localStorage.getItem("arkSrvH")||"{}")||{}}catch(e){SH={}}
function shRec(n,on,pl,now){var a=SH[n]||(SH[n]=[]),l=a[a.length-1];if(l&&l[1]===(on?1:0)&&now-l[0]<10*60000)return;a.push([Math.round(now/1000)*1000,on?1:0,pl==null?-1:pl]);
  var lim=now-7*864e5;while(a.length&&a[0][0]<lim)a.shift();try{localStorage.setItem("arkSrvH",JSON.stringify(SH))}catch(e){}}
/* histórico do arkstatus (quando há chave): cobre o tempo com o app fechado; fica só neste aparelho */
var SHX={};try{SHX=JSON.parse(localStorage.getItem("ssHistX")||"{}")||{}}catch(e){SHX={}}
function shMerged(n){var a=(SH[n]||[]).map(function(p){return[p[0],p[1],p[2],15*60000]}),x=(SHX[n]&&SHX[n].p)||[];
  x.forEach(function(q){for(var i=0;i<a.length;i++)if(a[i][0]>=q[0]&&a[i][0]<q[0]+q[3])return;a.push(q)});return a.sort(function(p,q){return p[0]-q[0]})}
function shXGet(ns){if(!SS.key)return Promise.resolve();var H={headers:{"X-API-Key":SS.key}},now=Date.now(),due=ns.filter(function(n){return !SHX[n]||now-SHX[n].t>30*60000}).slice(0,3);
  var J=function(u){return fetch("https://arkstatus.com/api/v1"+u,H).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})};
  return due.reduce(function(pr,n){return pr.then(function(){var e=SS.st[n]||{};
    return(e.aid?Promise.resolve(e.aid):J("/servers?status=all&per_page=20&search="+encodeURIComponent(n)).then(function(j){var a=j.data;if(a&&!Array.isArray(a))a=a.servers||a.items||[a];var re=new RegExp("(^|\\D)"+n+"(\\D|$)"),m=(a||[]).filter(function(x){return re.test(x.name||x.server_name||"")});if(!m.length||m[0].id==null)throw new Error("sem id");if(SS.st[n]){SS.st[n].aid=m[0].id;sss()}return m[0].id}))
    .then(function(id){return J("/servers/"+id+"/history?hours=168&resolution=15min")}).then(function(j){var d=(j.data&&j.data.data)||[],pts=d.map(function(q){var ts=String(q.timestamp||"");if(ts&&!/[zZ]|[+-]\d\d:?\d\d$/.test(ts))ts+="Z";var t=Date.parse(ts),u=q.uptime==null?(q.players?100:0):+q.uptime,pl=q.players&&typeof q.players==="object"?Math.round(q.players.average!=null?q.players.average:(q.players.peak||0)):(q.players==null?-1:+q.players);return[t,u>=50?1:0,u>=50?pl:-1]}).filter(function(q){return q[0]>0}).sort(function(p,q){return p[0]-q[0]});
      var st=15*60000;if(pts.length>2){var ds=[];for(var i=1;i<pts.length;i++)ds.push(pts[i][0]-pts[i-1][0]);ds.sort(function(p,q){return p-q});st=ds[ds.length>>1]||st}
      SHX[n]={t:Date.now(),p:pts.map(function(q){return[q[0],q[1],q[2],st]})};try{localStorage.setItem("ssHistX",JSON.stringify(SHX))}catch(e){}}).catch(function(){if(SHX[n])SHX[n].t=Date.now();else SHX[n]={t:Date.now(),p:[]}})})},Promise.resolve())}
function shChart(n,span){var a=shMerged(n),now=Date.now(),t0=now-span,W=300,H=46,GAP=15*60000,x=function(t){return((t-t0)/span*W).toFixed(1)};
  var seg=[],mx=0,downs=0,onT=0,obs=0;a.forEach(function(p){if(p[2]>mx)mx=p[2]});
  for(var i=0;i<a.length;i++){var p=a[i],nx=a[i+1],end=nx?Math.min(nx[0],p[0]+(p[3]||GAP)):Math.min(now,p[0]+(p[3]||GAP));if(end<=t0)continue;var st=Math.max(p[0],t0);
    seg.push('<rect x="'+x(st)+'" y="0" width="'+Math.max(.6,(end-st)/span*W).toFixed(1)+'" height="14" fill="'+(p[1]?"#2e9e4f":"#d33")+'"/>');obs+=end-st;if(p[1])onT+=end-st;
    if(i&&!p[1]&&a[i-1][1]&&p[0]>=t0)downs++}
  var pl=a.filter(function(p){return p[0]>=t0&&p[2]>=0&&p[1]}).map(function(p){return x(p[0])+","+(44-(mx?p[2]/mx*26:0)).toFixed(1)});
  var ticks=[];var step=span>2*864e5?864e5:6*36e5;for(var t=Math.ceil(t0/step)*step;t<now;t+=step)ticks.push('<line x1="'+x(t)+'" y1="0" x2="'+x(t)+'" y2="46" stroke="currentColor" stroke-opacity=".15"/>');
  var svg='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto;display:block;color:var(--tx)" role="img" aria-label="Histórico on e off"><rect x="0" y="0" width="'+W+'" height="14" fill="currentColor" fill-opacity=".12"/>'+ticks.join("")+seg.join("")+(pl.length>1?'<polyline points="'+pl.join(" ")+'" fill="none" stroke="#2f6fd8" stroke-width="1.5"/>':"")+'</svg>';
  var cov=Math.round(obs/span*100),txt=obs?("online "+Math.round(onT/obs*100)+"% do tempo observado · "+downs+" queda"+(downs===1?"":"s")+" · dados de "+cov+"% do período"+(mx?" · até "+mx+" jogadores":"")):"sem dados neste período ainda";
  return{svg:svg,txt:txt}}
/* status: 1º a lista oficial de servidores do ASA (Wildcard, sem chave); se o navegador não conseguir ler, usa o arkstatus com a chave */
var SSOFF="https://cdn2.arkdedicated.com/servers/asa/officialserverlist.json",SSSRC="";
function ssOfficial(){return fetch(SSOFF,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("lista oficial respondeu "+r.status);return r.json()}).then(function(a){if(!Array.isArray(a)||a.length<50)throw new Error("lista oficial vazia");var m={};
  a.forEach(function(x){var nm=String(x.Name||x.SessionName||""),k=nm.match(/(\d{3,5})\s*$/)||String(x.SessionName||"").match(/(\d{3,5})\s*-\s*\(/);if(k)m[k[1]]=x});return m})}
function ssArk(ns,now){var H={headers:{"X-API-Key":SS.key}};
  return Promise.all(ns.map(function(n){
    return fetch("https://arkstatus.com/api/v1/servers?status=all&search="+encodeURIComponent(n)+"&per_page=20",H).then(function(r){if(r.status===401||r.status===403)throw new Error("chave da API recusada");if(r.status===429)throw new Error("limite de consultas (aguarde 1 min)");if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).then(function(j){
      var a=j.data;if(a&&!Array.isArray(a))a=a.servers||a.items||[a];a=a||[];
      var re=new RegExp("(^|\\D)"+n+"(\\D|$)"),m=a.filter(function(x){return re.test(x.name||x.server_name||"")});
      if(!m.length)throw new Error("servidor "+n+" não encontrado");
      var x=m[0],on=x.status==="online",ls=x.last_seen?Date.parse(x.last_seen):0;
      ssApply(n,{on:on,name:x.name||x.server_name,pl:x.players==null?null:x.players,seen:ls||0},now,false)})
  }).map(function(p){return p.catch(function(e){return e})})).then(function(rs){var er=rs.filter(function(x){return x instanceof Error});if(er.length)throw er[0]})}
function ssCheck(manual){
  var kv=g("ssk").value.trim();if(kv!==SS.key&&kv){SS.key=kv;sss()}
  if(SSB||(!SS.on&&!manual))return;if(!manual&&document.hidden)return;
  var ns=ssNums();if(!ns.length)return;SSB=true;SSE="";var now=Date.now();
  ssOfficial().then(function(m){SSSRC="lista oficial do ASA";ns.forEach(function(n){var x=m[n];var on=!!x&&(!x.LastUpdated||now-x.LastUpdated<20*60000);
      ssApply(n,on?{on:true,name:String(x.SessionName||x.Name).replace(/\s*-\s*\(v[\d.]+\)\s*$/i,""),pl:x.NumPlayers==null?null:x.NumPlayers,mx:x.MaxPlayers,map:String(x.MapName||"").replace(/_WP$/,"").replace(/([a-z])([A-Z])/g,"$1 $2"),ver:(x.BuildId?x.BuildId+"."+(x.MinorBuildId||0):""),sun:/sunset/i.test(String(x.Name)+" "+String(x.SessionName)),sid:x.SessionID||""}:{on:false,sun:!!x&&/sunset/i.test(String(x.Name)+" "+String(x.SessionName))},now,false)});sxAlert();SST=Date.now()},
    function(e){if(!SS.key)throw new Error("não consegui ler a lista oficial ("+(/Failed to fetch|NetworkError|Load failed/i.test(e.message)?"o navegador bloqueou":e.message)+"); cole a chave do arkstatus como reserva");SSSRC="arkstatus";return ssArk(ns,now).then(function(){SST=Date.now()})})
    .catch(function(e){SSE=/Failed to fetch|NetworkError|Load failed/i.test(e.message)?"o navegador bloqueou o acesso ao arkstatus":e.message})
    .then(function(){sss();ssRender();return shXGet(ns)}).then(function(){ssRender();SSB=false},function(){SSB=false})
}
g("sson").checked=SS.on;g("ssk").value=SS.key;
g("sson").onchange=function(){SS.on=this.checked;sss();if(SS.on)ssCheck();ssRender()};
g("sskb").onclick=function(){SS.key=g("ssk").value.trim();sss();ssCheck(true)};
g("ssa").onclick=g("ssn").onkeydown=function(e){if(e&&e.type==="keydown"&&e.key!=="Enter")return;var v=g("ssn").value.trim().match(/\d{3,5}/);if(!v)return;if(SS.man.indexOf(v[0])<0)SS.man.push(v[0]);g("ssn").value="";sss();ssRender();if(SS.on)ssCheck()};
g("ssg").onclick=function(){ssCheck(true)};
/* lista de desligamento da Wildcard: confere os comunicados oficiais (fórum Anúncios e Community Crunch) e o prefixo SUNSET na lista oficial */
var SX={t:0,top:{},al:[]},SXB=false,SXE="";try{var x0=JSON.parse(localStorage.getItem("ssSunset")||"null");if(x0)SX=Object.assign(SX,x0)}catch(e){}
function sxs(){try{localStorage.setItem("ssSunset",JSON.stringify(SX))}catch(e){}}
var SXT=/sunset|phase[- ]?out|server (removal|merge|shutdown|retire)|inactive (official )?servers?|decommission|low[- ]pop|servers? (being )?removed|legacy server/i;
function sxText(h){return String(h||"").replace(/<(br|\/p|\/div|\/li|\/blockquote|p|li)[^>]*>/gi,"\n").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&#0?39;|&rsquo;|&#8217;/g,"'")}
function sxParse(txt,title){
  var re=/(?:^|[^A-Za-z])((?:SUNSET[- ]?)?(?:NA|EU|Asia|OC|OCE|SA|AS|JP|LA)[A-Za-z]*-PV[PE]-[A-Za-z0-9-]*?)(\d{2,5})(?!\d)/gi,m,mk=[],out={},
    safe=/removed from the sunset list|no longer (be )?(sunset|removed|shut)|will (remain|stay) (online|up|active)|(have been|were) spared|not be (sunset|removed|shut)/gi,
    doom=/(we['’]?ll|we will|will) be sunsetting|will be sunset|sunsetting these|the following servers will|will be (removed|taken offline|shut ?down|decommissioned|deleted|retired)|to be (removed|sunset|deleted)|phase[- ]?out list|shutting down the following/gi;
  while(m=safe.exec(txt))mk.push([m.index,0]);while(m=doom.exec(txt))mk.push([m.index,1]);mk.sort(function(a,b){return a[0]-b[0]});
  var dflt=SXT.test(title||"")?1:0,dd=[];
  var last=-1e9,lk=0,lkp=-1;
  while(m=re.exec(txt)){var p=m.index,k=0,kp=-1,mp=-1e9;mk.forEach(function(x){if(x[0]<p){k=x[1];kp=x[0];mp=x[0]}});
    /* só conta nomes em sequência logo depois do aviso (lista da citação); nome solto mais longe (ex.: barra lateral) não conta */
    if(mp>last&&p-mp<400){lk=k;lkp=kp}else if(p-last<300){k=lk;kp=lkp}else{k=mp<0&&dflt&&p-last>=300&&last<0?dflt:0;kp=-1;lk=k;lkp=kp}last=p+m[0].length;var n=m[2],nm=(m[1]+m[2]).replace(/^SUNSET[- ]?/i,"");
    if(!out[n])out[n]=[];if(!out[n].some(function(o){return o.nm===nm&&o.k===k}))out[n].push({nm:nm,k:k,kp:kp})}
  var dt={};mk.filter(function(x){return x[1]}).forEach(function(x){var d=nwDates(txt.slice(Math.max(0,x[0]-120),x[0]+260),Date.now());if(d[0])dt[x[0]]=d[0]});
  var td=nwDates(title||"",Date.now())[0]||0;Object.keys(out).forEach(function(n){out[n].forEach(function(o){o.d=dt[o.kp]||td})});
  return out}
function sxHits(){var ns=ssNums(),hits=[];Object.keys(SX.top).forEach(function(u){var tp=SX.top[u];if(!tp.s)return;
    ns.forEach(function(n){var L=tp.s[n];if(!L)return;var e=SS.st[n]||{},full=String(e.name||"").replace(/^SUNSET[- ]?/i,"").replace(/\s.*$/,"");
      var c=L.filter(function(o){return !full||!/-PV[PE]-/i.test(full)||o.nm.toLowerCase()===full.toLowerCase()});if(!c.length)return;
      var dm=c.filter(function(o){return o.k});if(!dm.length)return;var dd=dm[0].d||tp.d;if(dd&&Date.now()>dd+2*864e5&&e.on&&!e.sun&&Date.now()-(e.ck||0)<36e5)return;var sp=c.filter(function(o){return !o.k});
      hits.push({n:n,u:u,t:tp.ti,d:dm[0].d||tp.d,nm:dm[0].nm,ex:!(full&&/-PV[PE]-/i.test(full)),sv:sp.length>0})})});
  ns.forEach(function(n){var e=SS.st[n];if(e&&e.sun&&!hits.some(function(h){return h.n===n}))hits.push({n:n,u:"",t:"Nome do servidor com SUNSET na lista oficial",d:0,nm:e.name})});
  return hits.sort(function(a,b){return(a.d||9e15)-(b.d||9e15)})}
function sxCheck(manual){
  if(SXB)return;if(!manual&&Date.now()-SX.t<6*36e5)return;SXB=true;SXE="";
  var ok=0;nwTxt("https://survivetheark.com/index.php?/forums/forum/6-announcements/").then(function(h){ok++;return nwList(h)},function(){return[]}).then(function(L0){
    var L=L0.filter(function(x){return /\/topic\//.test(x.u)&&SXT.test(x.t)});
    /* a lista costuma vir dentro do Community Crunch (ex.: "On November 29th, we'll be sunsetting these inactive servers:") */
    return nwTxt("https://survivetheark.com/index.php?/articles.html/").then(function(h){ok++;return nwList(h)},function(){return[]}).then(function(A){if(!ok&&!(typeof NW!=="undefined"&&NW.items.length))throw new Error("não consegui ler o fórum oficial");
    var C=A.filter(function(x){return /articles\.html\//.test(x.u)&&(/community crunch/i.test(x.t)||SXT.test(x.t))});
    (typeof NW!=="undefined"?NW.items:[]).forEach(function(i){if((SXT.test(i.t)||/community crunch/i.test(i.t))&&!C.some(function(x){return x.u===i.u}))C.push({u:i.u,t:i.t,d:i.d})});
    C.sort(function(a,b){return(b.d||0)-(a.d||0)});L.sort(function(a,b){return(b.d||0)-(a.d||0)});L=L.slice(0,4).concat(C.slice(0,5));
    return L.reduce(function(pr,x){return pr.then(function(){var o=SX.top[x.u];if(o&&o.s&&Date.now()-o.c<864e5)return;
      return nwTxt(x.u).then(function(hh){var d=nwDoc(hh),e=d.querySelector('article [data-role="commentContent"],[data-role="commentContent"],article .ipsType_richText,.ipsType_richText,.ipsRichText');
        var tx=e?sxText(e.innerHTML):sxText(hh);SX.top[x.u]={ti:x.t,d:(x.d||0)*1000,c:Date.now(),s:sxParse(tx,x.t)}}).catch(function(){})})},Promise.resolve()).then(function(){return L.length})})
  }).then(function(n){SX.t=Date.now();var ks=Object.keys(SX.top);if(ks.length>12)ks.sort(function(a,b){return SX.top[a].c-SX.top[b].c}).slice(0,ks.length-12).forEach(function(k){delete SX.top[k]});SX.nt=n;sxs()})
  .catch(function(e){SXE=/Failed to fetch|NetworkError|Load failed/i.test(e.message)?"não consegui ler o fórum oficial":e.message})
  .then(function(){SXB=false;sxAlert();ssRender()})}
function sxFd(t){var d=new Date(t);return("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+d.getFullYear()}
function sxAlert(){var hs=sxHits(),b=g("sxb");
  hs.forEach(function(h){var k=h.n+"|"+(h.u||"sun");if(SX.al.indexOf(k)<0){SX.al.push(k);SX.al=SX.al.slice(-100);sxs();ring("⚠ Servidor na lista de desligamento","Servidor "+h.n+(h.d?(Date.now()>h.d+864e5?" foi desligado em ":" será desligado em ")+sxFd(h.d):" está na lista de desligamento da Wildcard")+".",false,"Atenção, servidor "+h.n+" está na lista de desligamento",2)}});
  if(!b)return;b.innerHTML="";b.style.display=hs.length?"block":"none";
  hs.forEach(function(h){var r=mk("div");var past=h.d&&Date.now()>h.d+864e5;
    r.innerHTML='<b>⚠ Servidor '+arkEsc(h.n)+(past?' foi desligado em '+sxFd(h.d):h.d?' será desligado em '+sxFd(h.d):' está na lista de desligamento')+'</b><br><small>'+arkEsc(h.nm||"")+' · '+arkEsc(h.t||"")+(h.ex?' · confira o nome completo, achei pelo número':'')+(h.sv?' · aparece também numa lista de servidores que foram poupados, confira':'')+'</small>'+(h.u?' <a target="_blank" rel="noopener"></a>':'');
    var a=r.querySelector("a");if(a){a.href=arkUrl(h.u);a.textContent="Ver comunicado ↗"}b.appendChild(r)})}

function seTime(x){var t=x.timestamp||x.time||x.recorded_at||x.created_at||x.snapshot_time||x.date||x.last_updated;if(typeof t==="number")return t<1e12?t*1000:t;return t?Date.parse(t):NaN}
function seOn(x){if(x.status!=null)return x.status==="online"||x.status===1||x.status===true;if(x.is_online!=null)return !!x.is_online;if(x.online!=null)return !!x.online;if(x.ping!=null)return x.ping>0;return x.players!=null&&x.players>=0}
function seEval(pts){
  pts=pts.map(function(x){return{t:seTime(x),on:seOn(x),pl:x.players==null?(x.player_count==null?null:x.player_count):x.players}}).filter(function(x){return x.t>0}).sort(function(a,b){return a.t-b.t});
  if(pts.length<4)return null;
  var on=0,outs=[],cur=null,sum=0,n=0,span=pts[pts.length-1].t-pts[0].t,step=span/(pts.length-1);
  pts.forEach(function(x,i){if(x.on){on++;if(cur){outs.push(x.t-cur);cur=null}}else if(cur==null)cur=i?pts[i-1].t:x.t;if(x.pl!=null&&x.on){sum+=x.pl;n++}});
  if(cur!=null)outs.push(pts[pts.length-1].t+step-cur);
  var up=on/pts.length*100,lg=outs.length?Math.max.apply(null,outs):0;
  return{up:up,k:outs.length,lg:lg,avg:n?Math.round(sum/n):null,days:span/864e5,last:pts[pts.length-1].on}
}
function seVer(r){
  var v,c,why=[];
  if(r.up>=99&&r.lg<=3600e3*2){v="Bom para jogar";c="#2e9e4f"}
  else if(r.up>=95&&r.lg<=3600e3*8){v="Razoável";c="#d89a00"}
  else{v="Instável, melhor evitar";c="#d33"}
  if(!r.last){v="Está fora do ar agora";c="#d33"}
  return[v,c]
}

var NW={on:true,t:0,seen:[],items:[],man:[]},NWF="nv";try{var n0=JSON.parse(localStorage.getItem("arkNews")||"null");if(n0)NW=Object.assign(NW,n0)}catch(e){}
var NWB=false,NWE="",NMO={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
function nws(){try{localStorage.setItem("arkNews",JSON.stringify(NW))}catch(e){}}
function nwClean(t){return String(t||"").replace(/\[\/?[a-z0-9*]+(=[^\]]*)?\]/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()}
function nwDates(txt,ref){
  var M="(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?",y=new Date(ref).getFullYear(),all=[],m;
  var r1=new RegExp("\\b"+M+"\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:\\s*,?\\s*(20\\d\\d))?","gi"),r2=new RegExp("\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?"+M+"(?:\\s*,?\\s*(20\\d\\d))?","gi");
  while(m=r1.exec(txt))all.push({p:m.index,mo:m[1],d:m[2],y:m[3]});
  while(m=r2.exec(txt))all.push({p:m.index,mo:m[2],d:m[1],y:m[3]});
  all.sort(function(a,b){return a.p-b.p});var o=[];
  all.slice(0,2).forEach(function(x){var d=new Date(+(x.y||y),NMO[x.mo.toLowerCase()],+x.d,12);if(!x.y&&d.getTime()<ref-60*864e5)d=new Date(y+1,NMO[x.mo.toLowerCase()],+x.d,12);o.push(d.getTime())});
  return o
}
function nwKind(title,txt,ref){
  var a=(title+" "+txt),T=title;
  if(/servers? (only|update)|server[- ]only/i.test(T)&&!/clients?/i.test(T))return{k:"srv",l:"Só servidor (não precisa atualizar na Steam)",c:"#2e9e4f"};
  if(/servers? and clients?|clients? and servers?|clients? (update|patch)/i.test(T))return{k:"cli",l:"Precisa atualizar o jogo na Steam e os servidores",c:"#d89a00"};
  var ev=/event|boost|weekend|festival|celebration|x2|2x|rates|fear|evolved|season/i.test(T)&&!/patch|hotfix/i.test(T);
  if(/server[- ]side|server only|servers? only|no client (update|patch)|without a client|backend|sem atualiz/i.test(a)&&!/client update required/i.test(a))return{k:"srv",l:"Só servidor (provável: não precisa atualizar na Steam)",c:"#2e9e4f"};
  if(/patch|hotfix|\bv\d+\.\d+|update \d|changelog|\bupdate\b/i.test(T))return{k:"cli",l:"Atualização: provável que precise atualizar o jogo na Steam e os servidores",c:"#d89a00"};
  if(/maintenance|downtime|restart|manuten|outage|rollback/i.test(a)&&/server/i.test(a))return{k:"mnt",l:"Manutenção dos servidores",c:"#d33"};
  if(ev)return{k:"evt",l:"Evento",c:"#3a7bd5"};
  return null
}
function nwNew(it){return /\bdlc\b|expansion|new map|\bmaps?\b|new creatures?|creatures?|\bdinos?\b|dinosaurs?|dragon|boss|tame|release|launch|arriv|coming/i.test(it.t)||!!(it.lc&&it.lc.length)}
function nwWant(it){return nwNew(it)||/community crunch/i.test(it.t)||it.c==="cli"||it.c==="srv"||/patch|hotfix/i.test(it.t)}
function nwRel(it){return /patch|update|hotfix|maintenance|downtime|restart|event|boost|server|weekend|season|changelog|rates|x2|2x/i.test(it.title+" "+it.tx.slice(0,600))}
function nwEvState(d,now){if(!d.length)return"";var a=d[0],b=d[1]||d[0]+864e5;if(now<a)return"começa em "+Math.max(1,Math.ceil((a-now)/864e5))+" dia(s)";if(now<=b+864e5)return"em andamento";return"encerrado"}
function nwLaunch(txt,ref){
  var out=[],now=Date.now();
  txt.split(/[.!?]\s+/).forEach(function(sn){
    if(sn.length<15||!/arriv|releas|launch|coming|debut|available|out on|will be/i.test(sn)||!/\bmap\b|dino|creature|dragon|expansion|dlc|ark:|boss|new /i.test(sn))return;
    var d=nwDates(sn,ref);if(d.length&&d[0]>now&&d[0]<now+400*864e5)out.push({n:sn.trim().slice(0,150),ts:d[0]})});
  return out.slice(0,3)
}
var NSEED=[{n:"Dragontopia: novo mapa, dragões e criaturas (expansão) · fonte: ARK Wiki",ts:new Date(2026,11,10,12).getTime(),u:"https://ark.wiki.gg/wiki/Dragontopia"}];
function nwWiki(){
  var T=["ARK:_Survival_Ascended","Dragontopia"];
  return Promise.all(T.map(function(t){return fetch("https://ark.wiki.gg/api.php?action=query&prop=extracts&explaintext=1&exlimit=1&titles="+t+"&format=json&origin=*").then(function(r){return r.json()}).then(function(j){var p=j.query.pages,k=Object.keys(p)[0];return{t:t,x:nwClean(p[k].extract||"")}}).catch(function(){return null})})).then(function(a){
    var o=[];a.forEach(function(e){if(e)nwLaunch(e.x,Date.now()).forEach(function(l){l.u="https://ark.wiki.gg/wiki/"+e.t;o.push(l)})});return o})
}
function nwCd(ts){var ms=ts-Date.now();return ms<=0?"hoje":ssDur(ms)}
function nwRender(){
  var L=g("nwl");if(!L)return;L.innerHTML="";var now=Date.now();
  var F=g("nwf");F.innerHTML="";[["nv","Novidades"],["cc","Community Crunch"],["pn","Patch notes"]].forEach(function(f){var b=mk("button",f[1]);b.style.cssText="border:1px solid var(--bd);border-radius:999px;padding:4px 12px;cursor:pointer;background:"+(NWF===f[0]?"var(--ac,#2f7d4f)":"var(--card)")+";color:"+(NWF===f[0]?"#fff":"var(--tx)");b.onclick=function(){NWF=f[0];nwRender()};F.appendChild(b)});
  var LC=g("nwlc");LC.innerHTML="";var seen={},ls=[];var dk=function(t){return Math.floor(t/864e5)},sd={};NSEED.forEach(function(l){if(l.ts>now){sd[dk(l.ts)]=1;ls.push(l)}});
  (NW.wl||[]).forEach(function(l){if(l.ts>now&&!sd[dk(l.ts)]){var k=dk(l.ts)+l.n.slice(0,20);if(!seen[k]){seen[k]=1;ls.push({n:l.n,ts:l.ts,u:l.u})}}});
  NW.items.forEach(function(it){(it.lc||[]).forEach(function(l){var k=dk(l.ts)+l.n.slice(0,20);if(!seen[k]&&!sd[dk(l.ts)]&&l.ts>now){seen[k]=1;ls.push({n:l.n,ts:l.ts,u:it.u})}})});
  (NW.man||[]).forEach(function(m,i){ls.push({n:m.n,ts:m.ts,man:i})});ls.sort(function(a,b){return a.ts-b.ts});
  if(!ls.length)LC.innerHTML="<small>Nenhum lançamento com data nas notícias ainda.</small>";
  ls.forEach(function(l){var r=mk("div");r.style.cssText="display:flex;gap:8px;align-items:center;padding:5px 0;border-top:1px solid var(--bd);font-size:.88rem";var d=new Date(l.ts);var c=mk("b",nwCd(l.ts));c.style.cssText="flex:none;min-width:76px;color:#d89a00";var t=mk("div");t.style.flex="1";t.textContent=l.n+" · "+("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2);r.appendChild(c);r.appendChild(t);
    if(l.man!=null){var x=mk("button","✕");x.style.cssText="border:0;background:none;color:var(--tx);cursor:pointer";x.onclick=function(){NW.man.splice(l.man,1);nws();nwRender()};r.appendChild(x)}else if(l.u){t.innerHTML="";var a=mk("a");a.href=arkUrl(l.u);a.target="_blank";a.rel="noopener";a.textContent=l.n+" · "+("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2);t.appendChild(a)}
    LC.appendChild(r)});
  if(!NW.items.length){L.innerHTML="<small>Nenhuma notícia carregada ainda. Toque em Atualizar agora.</small>"}
  NW.items.filter(function(it){return NWF==="cc"?/community crunch/i.test(it.t):NWF==="pn"?(it.c==="cli"||it.c==="srv"||/patch|version|hotfix/i.test(it.t)):nwNew(it)}).slice(0,12).forEach(function(it){
    var r=mk("div");r.style.cssText="padding:8px 0;border-top:1px solid var(--bd);font-size:.9rem";
    var d=new Date(it.d*1000),ds=("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+d.getFullYear();
    var h='<small>'+ds+'</small><br><a href="'+arkEsc(arkUrl(it.u))+'" target="_blank" rel="noopener"><b></b></a>';
    r.innerHTML=h;r.querySelector("b").textContent=it.t;
    if(it.c){var bd=mk("div");bd.style.cssText="margin-top:3px;font-size:.82rem;padding:2px 8px;display:inline-block;border-radius:999px;border:1px solid "+it.cc+";color:"+it.cc;bd.textContent=it.cl;r.appendChild(bd)}
    if(it.ev&&it.ev.length){var e=mk("div");e.style.cssText="margin-top:3px;font-size:.85rem";var f=function(t){var x=new Date(t);return("0"+x.getDate()).slice(-2)+"/"+("0"+(x.getMonth()+1)).slice(-2)};e.textContent="Datas no texto: "+f(it.ev[0])+(it.ev[1]?" até "+f(it.ev[1]):"")+" · "+nwEvState(it.ev,now);r.appendChild(e)}
    L.appendChild(r)});
  g("nwst").textContent=NWE?"Erro: "+NWE:(NW.t?"Última verificação: "+ssFmt(NW.t):"")
}
function nwTxt(u){
  /* direto primeiro; depois proxies publicos (os gratuitos caem sem aviso,
     por isso varios, com tempo limite e sem cache velho). corsproxy.io
     saiu: passou a exigir chave. */
  var bust=u+(u.indexOf("?")>=0?"&_=":"?_=")+Date.now(),E=encodeURIComponent(bust);
  function ok(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.text()}
  function md(t){return "<html><body>"+t.replace(/\[([^\]]{3,200})\]\((https?:[^)\s]+)[^)]*\)/g,'<a href="$2">$1</a>')+"</body></html>"}
  function go(url,ms){var c=("AbortController" in window)?new AbortController():null;
    var tm=c?setTimeout(function(){c.abort()},ms||12000):0;
    return fetch(url,c?{signal:c.signal}:undefined).then(ok).then(function(t){clearTimeout(tm);return t},function(e){clearTimeout(tm);throw e})}
  return go(bust,8000)
    .catch(function(){return go("https://api.allorigins.win/raw?url="+E)})
    .catch(function(){return go("https://proxy.corsfix.com/?"+bust)})
    .catch(function(){return go("https://r.jina.ai/"+bust).then(md)})
}
function nwDoc(h){return new DOMParser().parseFromString(h,"text/html")}
function nwList(h){
  var d=nwDoc(h),o={},out=[];
  [].slice.call(d.querySelectorAll('a[href*="articles.html/"],a[href*="/topic/"]')).forEach(function(a){
    var t=nwClean(a.textContent),u;try{var x=new URL(a.getAttribute("href")||"","https://survivetheark.com/");if(x.protocol!=="https:"||!/(^|\.)survivetheark\.com$/.test(x.hostname))return;u=x.href}catch(e){return}if(t.length<12||o[u])return;
    if(!/articles\.html\//.test(u)&&!/version|patch|hotfix|update|servers?|maintenance|event|downtime|wipe/i.test(t))return;
    var el=a,tm=null;for(var i=0;i<6&&el&&!tm;i++){el=el.parentElement;if(el)tm=el.querySelector("time[datetime]")}
    o[u]=1;out.push({u:u,t:t,d:tm?Math.floor(Date.parse(tm.getAttribute("datetime"))/1000):0})});
  return out
}
function nwBody(h){var d=nwDoc(h),e=d.querySelector('[data-role="commentContent"],.ipsType_richText')||d.body,tm=d.querySelector('meta[property="article:published_time"]'),t=d.querySelector("time[datetime]");
  return{tx:nwClean(e?e.textContent:"").slice(0,6000),d:tm?Math.floor(Date.parse(tm.content)/1000):(t?Math.floor(Date.parse(t.getAttribute("datetime"))/1000):0)}}
function nwCheck(manual){
  if(NWB||(!NW.on&&!manual))return;NWB=true;NWE="";
  nwWiki().then(function(l){NW.wl=l;nws();nwRender()}).catch(function(){});
  Promise.all([nwTxt("https://survivetheark.com/"),nwTxt("https://survivetheark.com/index.php?/forums/forum/5-changelog-patch-notes/").catch(function(){return""})]).then(function(hs){
    var L0=nwList(hs[0]),u0={};L0.forEach(function(x){u0[x.u]=1});var L=L0.slice(0,10).concat(nwList(hs[1]).filter(function(x){return !u0[x.u]}).slice(0,4));if(!L.length)throw new Error("não consegui ler a página de notícias");
    var old={};NW.items.forEach(function(i){old[i.u]=i});
    return Promise.all(L.map(function(x){
      if(old[x.u]&&old[x.u].lc!==undefined&&old[x.u].full)return old[x.u];
      return nwTxt(x.u).then(nwBody).catch(function(){return{tx:"",d:0}}).then(function(b){
        var dd=x.d||b.d||Math.floor(Date.now()/1000),k=nwKind(x.t,b.tx,dd*1000),ev=(k&&(k.k==="cli"||k.k==="srv"))?[]:(k&&k.k==="evt")||/event|boost|weekend|trial|crunch|ascended/i.test(x.t+" "+b.tx.slice(0,300))?nwDates(x.t+" "+b.tx.slice(0,1500),dd*1000):[];
        return{g:x.u,u:x.u,t:x.t,d:dd,c:k?k.k:"",cl:k?k.l:"",cc:k?k.c:"",ev:ev,lc:nwLaunch(x.t+". "+b.tx,dd*1000),full:1}})
    }))
  }).then(function(its){
    var first=!NW.items.length&&!NW.seen.length,nw=[],now=Date.now();
    its.sort(function(a,b){return b.d-a.d});NW.items=its;
    its.forEach(function(x){if(NW.seen.indexOf(x.g)<0){NW.seen.push(x.g);if(!first&&now/1000-x.d<14*864e5)nw.push(x)}});
    NW.seen=NW.seen.slice(-200);NW.t=now;nws();nwRender();
    nw.filter(nwWant).forEach(function(it){ring("Notícia do ARK",it.t+(it.cl?" · "+it.cl:""),false,"Notícia nova do Ark",1)})
  }).catch(function(e){NWE=/Failed to fetch|NetworkError|Load failed/i.test(e.message)?"o navegador bloqueou o acesso ao fórum (abra o arquivo baixado)":e.message;nwRender()}).then(function(){NWB=false})
}
g("nwon").checked=NW.on;g("nwon").onchange=function(){NW.on=this.checked;nws();if(NW.on)nwCheck()};
setInterval(function(){if(!document.hidden)nwRender()},60000);
g("nwgo").onclick=function(){nwCheck(true)};
nwRender();setTimeout(nwCheck,3500);setInterval(function(){nwCheck()},1800000);

var SSTK=0;sxAlert();ssRender();setTimeout(ssCheck,2500);setTimeout(sxCheck,6000);setInterval(function(){if(!document.hidden)sxCheck()},36e5);setInterval(function(){if(++SSTK%2)return;ssCheck()},60000);setInterval(ssRender,60000);

var ASB_DEF={"t":"","sp":[],"lib":[]};
var ASB_COL={"1":["Red","#ff0000"],"2":["Blue","#0000ff"],"3":["Green","#00ff00"],"4":["Yellow","#ffff00"],"5":["Cyan","#00ffff"],"6":["Magenta","#ff00ff"],"7":["Light Green","#bfffba"],"8":["Light Grey","#c7cac9"],"9":["Light Brown","#786759"],"10":["Light Orange","#ffb46c"],"11":["Light Yellow","#fff98a"],"12":["Light Red","#ff756c"],"13":["Dark Grey","#7b7b7b"],"14":["Black","#3b3b3b"],"15":["Brown","#5a3a2b"],"16":["Dark Green","#234a00"],"17":["Dark Red","#812118"],"18":["White","#ffffff"],"19":["Dino Light Red","#ffa8a8"],"20":["Dino Dark Red","#5a2b2b"],"21":["Dino Light Orange","#ffb694"],"22":["Dino Dark Orange","#885330"],"23":["Dino Light Yellow","#cacaa0"],"24":["Dino Dark Yellow","#94946c"],"25":["Dino Light Green","#e0ffe0"],"26":["Dino Medium Green","#799479"],"27":["Dino Dark Green","#234123"],"28":["Dino Light Blue","#d9e0ff"],"29":["Dino Dark Blue","#394363"],"30":["Dino Light Purple","#e4d9ff"],"31":["Dino Dark Purple","#41345a"],"32":["Dino Light Brown","#ffe0ba"],"33":["Dino Medium Brown","#948575"],"34":["Dino Dark Brown","#5a4f41"],"35":["Dino Darker Grey","#5a5a5a"],"36":["Dino Albino","#ffffff"],"37":["BigFoot0","#b79683"],"38":["BigFoot4","#eadad4"],"39":["BigFoot5","#cfa794"],"40":["WolfFur","#c3b39f"],"41":["DarkWolfFur","#887666"],"42":["DragonBase0","#a0664b"],"43":["DragonBase1","#cb7956"],"44":["DragonFire","#bc5000"],"45":["DragonGreen0","#79846c"],"46":["DragonGreen1","#909c79"],"47":["DragonGreen2","#a5a38b"],"48":["DragonGreen3","#74939c"],"49":["WyvernPurple0","#787496"],"50":["WyvernPurple1","#b0a2c0"],"51":["WyvernBlue0","#6281a7"],"52":["WyvernBlue1","#495c75"],"53":["Dino Medium Blue","#60a4ea"],"54":["Dino Deep Blue","#4568d4"],"55":["NearWhite","#ededed"],"56":["NearBlack","#515151"],"57":["DarkTurquoise","#184546"],"58":["MediumTurquoise","#007060"],"59":["Turquoise","#00c5ab"],"60":["GreenSlate","#40594c"],"61":["Sage","#3e4f40"],"62":["DarkWarmGray","#3c3938"],"63":["MediumWarmGray","#595554"],"64":["LightWarmGray","#9b9290"],"65":["DarkCement","#525b57"],"66":["LightCement","#8aa196"],"67":["LightPink","#e7b0ff"],"68":["DeepPink","#ff119a"],"69":["DarkViolet","#730047"],"70":["DarkMagenta","#b70042"],"71":["BurntSienna","#7e331e"],"72":["MediumAutumn","#a93100"],"73":["Vermillion","#ef3200"],"74":["Coral","#ff5934"],"75":["Orange","#ff7f00"],"76":["Peach","#ffa73b"],"77":["LightAutumn","#ae7000"],"78":["Mustard","#949428"],"79":["ActualBlack","#171717"],"80":["MidnightBlue","#191d36"],"81":["DarkBlue","#162b3a"],"82":["BlackSands","#312532"],"83":["LemonLime","#a8ff44"],"84":["Mint","#38e885"],"85":["Jade","#008840"],"86":["PineGreen","#10552e"],"87":["SpruceGreen","#005b45"],"88":["LeafGreen","#5b9725"],"89":["DarkLavender","#5e285f"],"90":["MediumLavender","#853587"],"91":["Lavender","#bd77be"],"92":["DarkTeal","#0e404a"],"93":["MediumTeal","#115563"],"94":["Teal","#14849c"],"95":["PowderBlue","#82a7ff"],"96":["Glacial","#ace9ff"],"97":["Cammo","#505118"],"98":["DryMoss","#766f3f"],"99":["Custard","#c0bd5e"],"100":["Cream","#f4ffc0"],"128":["Burn","#360000"],"129":["Scab","#660000"],"130":["Gore","#b20000"],"131":["Red","#ff0000"],"132":["Tulip","#ff7272"],"133":["Salmon","#ffbebe"],"134":["Incense","#d88c8c"],"135":["Edocha","#a55454"],"136":["Bronze","#361f00"],"137":["Terracotta","#663600"],"138":["Windsor","#b25900"],"139":["Orange","#ff7e00"],"140":["Cantaloupe","#ffb872"],"141":["Peach","#ffdebe"],"142":["Latte","#d8b28c"],"143":["Dirt","#a57b54"],"144":["Drab","#363600"],"145":["Olive","#666600"],"146":["Citron","#b1b200"],"147":["Yellow","#ffff00"],"148":["Canary","#ffff72"],"149":["Buttermilk","#ffffbe"],"150":["Khaki","#d8d88c"],"151":["Mold","#a5a554"],"152":["Swamp","#1f3600"],"153":["Avocado","#366600"],"154":["Orc","#59b200"],"155":["Chartreuse","#7fff00"],"156":["Menthol","#b8ff72"],"157":["Nyanza","#deffbe"],"158":["Putrescence","#b2d88c"],"159":["Filth","#7ba554"],"160":["Nori","#003600"],"161":["Hunter","#006600"],"162":["Emerald","#00b200"],"163":["Green","#00ff00"],"164":["Mint","#72ff72"],"165":["Pistachio","#beffbe"],"166":["Celadon","#8cd88c"],"167":["Chateau","#54a554"],"168":["Jungle","#003620"],"169":["Forest","#006636"],"170":["Lagoon","#00b259"],"171":["Spring","#00ff7f"],"172":["Aquamarine","#72ffb8"],"173":["Seafoam","#beffde"],"174":["Turquoise","#8cd8b2"],"175":["Shamrock","#54a57b"],"176":["Mariana","#003636"],"177":["Skobeloff","#006666"],"178":["Teal","#00b2b2"],"179":["Cyan","#00ffff"],"180":["Electricity","#72ffff"],"181":["Celeste","#beffff"],"182":["Crystal","#8cd8d8"],"183":["Ocean","#54a5a5"],"184":["Cetecean","#002036"],"185":["Prussian","#003666"],"186":["Sapphire","#0059b2"],"187":["Azure","#007eff"],"188":["Babyblue","#72b8ff"],"189":["Cornflower","#bedeff"],"190":["Overcast","#8bb1d8"],"191":["Moonstone","#547ba5"],"192":["Midnight","#000036"],"193":["Navy","#000066"],"194":["Cobalt","#0000b2"],"195":["Blue","#0000ff"],"196":["Denim","#7272ff"],"197":["Ice","#bebeff"],"198":["Frost","#8b8bd8"],"199":["Deepfreeze","#5454a5"],"200":["Twilight","#1f0036"],"201":["Eminence","#360066"],"202":["Indigo","#5900b2"],"203":["Violet","#7f00ff"],"204":["Lilac","#b872ff"],"205":["Lavender","#debeff"],"206":["Mauve","#b28cd8"],"207":["Royalty","#7b54a5"],"208":["Eggplant","#360036"],"209":["Plum","#660066"],"210":["Purple","#b100b2"],"211":["Magenta","#ff00ff"],"212":["Pink","#ff72ff"],"213":["Cottoncandy","#ffbeff"],"214":["Orchid","#d88cd8"],"215":["Bruise","#a554a5"],"216":["Raisin","#36001f"],"217":["Tyrian","#660036"],"218":["Lust","#b20059"],"219":["Fuschia","#ff007e"],"220":["Flamingo","#ff72b8"],"221":["Valentine","#ffbede"],"222":["Kobi","#d88cb2"],"223":["Rouge","#a5547b"],"224":["Black","#1f1f1f"],"225":["Shadow","#363636"],"226":["Charcoal","#4e4e4e"],"227":["Gunmetal","#666666"],"228":["Slate","#7f7f7f"],"229":["Steel","#989898"],"230":["Grey","#b2b2b2"],"231":["Silver","#cbcbcb"],"232":["Wisp","#e5e5e5"],"233":["White","#ffffff"],"234":["Mud","#423827"],"235":["Bark","#594929"],"236":["Brown","#7f6431"],"237":["Leather","#98813f"],"238":["Camel","#b29b59"],"239":["Tan","#cbb166"],"240":["Sand","#e5c872"],"241":["Parchment","#ffefbe"],"242":["Cream","#f5f5db"],"243":["Brick","#98452a"],"244":["Tangerine","#ffa329"],"245":["Gold","#ffbf00"],"246":["Mustard","#f0f035"],"247":["Craggy-Dew","#b2e819"],"248":["Grass","#277233"],"249":["Stream","#2ec5b5"],"250":["Marine","#007088"],"251":["Haze","#545971"],"252":["Dusk","#8e4fa4"],"253":["Thistle","#e5c2dc"],"254":["Bubblegum","#ffbece"]};
/* dados em js/data.js */

var AS=null;try{AS=JSON.parse(localStorage.getItem("arkAsb")||"null")}catch(e){}
if(!AS||!AS.lib||!AS.sp)AS=ASB_DEF;
var XST=[[0,"Vida"],[1,"Estamina"],[3,"Oxigênio"],[4,"Comida"],[7,"Peso"],[8,"Dano"],[9,"Velocidade"]],XSEL={0:1,7:1,8:1};
try{var xs0=JSON.parse(localStorage.getItem("arkAsbSel")||"null");if(xs0)XSEL=xs0}catch(e){}
function xcol(id){var c=ASB_COL[id];return c?c:["cor #"+id,"#888"]}
function xsw(id){var c=xcol(id),e=mk("span");e.title=c[0];e.style.cssText="display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid var(--bd);vertical-align:-2px;margin-right:3px;background:"+c[1];return e}
function xsex(c){return c[2]===1?"♂":c[2]===2?"♀":"?"}
function xlab(c){return xsex(c)+" "+(c[1]||"(sem nome)")}
function xspList(){return AS.lib.filter(function(c){return c[0]===+g("xsp").value})}
function xregs(L){var r=[];for(var i=0;i<6;i++)if(L.some(function(c){return (c[4][i]||0)>0}))r.push(i);return r}
function xinit(){
  g("xinfo").textContent=AS.t+" · "+AS.lib.length+" dinos adultos com status";
  var sp=g("xsp");sp.innerHTML="";var n={};AS.lib.forEach(function(c){n[c[0]]=(n[c[0]]||0)+1});
  Object.keys(n).sort(function(a,b){return n[b]-n[a]}).forEach(function(i){var o=document.createElement("option");o.value=i;o.textContent=AS.sp[i]+" ("+n[i]+")";sp.appendChild(o)});
  var st=g("xst");st.innerHTML="";
  XST.forEach(function(x){var l=mk("label");l.style.cssText="display:inline-flex;gap:4px;align-items:center;font-size:.85rem;border:1px solid var(--bd);border-radius:999px;padding:4px 10px;background:var(--bg);cursor:pointer";
    var cb=document.createElement("input");cb.type="checkbox";cb.style.width="auto";cb.checked=!!XSEL[x[0]];
    cb.onchange=function(){if(cb.checked)XSEL[x[0]]=1;else delete XSEL[x[0]];try{localStorage.setItem("arkAsbSel",JSON.stringify(XSEL))}catch(e){}};
    l.appendChild(cb);l.appendChild(document.createTextNode(x[1]));st.appendChild(l)});
  xspecies();if(window.cmInit)cmInit();
}
function xspecies(){
  var L=xspList(),co=g("xco");co.innerHTML="";
  xregs(L).forEach(function(r){
    var d=mk("div"),lb=mk("label","Região "+r),sel=document.createElement("select");sel.id="xc"+r;sel.style.cssText="width:100%;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)";
    var o0=document.createElement("option");o0.value="0";o0.textContent="qualquer";sel.appendChild(o0);
    var seen={};L.forEach(function(c){var id=c[4][r];if(id>0&&!seen[id]){seen[id]=1}});
    Object.keys(seen).sort(function(a,b){return xcol(a)[0]<xcol(b)[0]?-1:1}).forEach(function(id){var o=document.createElement("option");o.value=id;o.textContent=xcol(id)[0];sel.appendChild(o)});
    d.appendChild(lb);d.appendChild(sel);co.appendChild(d)});
  ["xa","xb"].forEach(function(id,k){var s=g(id);s.innerHTML="";L.filter(function(c){return c[2]===(k?2:1)}).forEach(function(c){var o=document.createElement("option");o.value=AS.lib.indexOf(c);o.textContent=(c[1]||"(sem nome)");s.appendChild(o)})});
  g("xres").innerHTML="";g("xcres").innerHTML="";xbest();
}
function xsel(){return XST.filter(function(x){return XSEL[x[0]]}).map(function(x){return x[0]})}
function xnm(i){return XST.filter(function(x){return x[0]===i})[0][1]}
function xeval(m,f,sts,goals,regs){
  var P=1,S=0,lines=[],ok=true;
  sts.forEach(function(i){var a=m[3][i]||0,b=f[3][i]||0,hi=Math.max(a,b),p=a===b?1:.55;P*=p;S+=hi;
    lines.push({n:xnm(i),a:a,b:b,hi:hi,from:a===b?"igual nos dois":a>b?"♂":"♀",p:p})});
  var cl=[];
  regs.forEach(function(r){var g0=goals[r]||0,a=m[4][r]||0,b=f[4][r]||0,p=1;
    if(g0){p=((a===g0)+(b===g0))/2;if(p===0)ok=false;P*=p}
    cl.push({r:r,a:a,b:b,g:g0,p:p})});
  return {P:P,S:S,lines:lines,cl:cl,ok:ok};
}
function xcard(m,f,e){
  var box=mk("div",null,"dl"+(e.ok?"":" x")),now=Date.now();
  var h=mk("div",xlab(m)+"  ×  "+xlab(f));h.style.fontWeight="700";box.appendChild(h);
  [m,f].forEach(function(c){var row=mk("div");row.style.cssText="display:flex;align-items:center;gap:4px;margin:6px 0 2px;flex-wrap:wrap";
    var lb=mk("small",xsex(c)+" cores:");lb.style.minWidth="52px";row.appendChild(lb);
    e.cl.forEach(function(k){var id=c[4][k.r]||0,cc=xcol(id),sq=mk("span",String(k.r));sq.title="Região "+k.r+": "+(id?cc[0]:"sem cor");
      sq.style.cssText="display:inline-flex;align-items:flex-end;justify-content:center;width:34px;height:34px;border-radius:8px;border:1px solid var(--bd);font-size:.65rem;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;background:"+(id?cc[1]:"repeating-linear-gradient(45deg,#ccc,#ccc 4px,#eee 4px,#eee 8px)");
      if(k.g&&id===k.g){sq.style.outline="3px solid var(--ac)";sq.style.outlineOffset="1px"}row.appendChild(sq)});
    box.appendChild(row)});
  var cdn=[m,f].map(function(c){return c[5]>now?xsex(c)+" em cooldown até "+ldt(c[5]):null}).filter(Boolean);
  box.appendChild(mk("small",cdn.length?cdn.join(" · "):"os dois estavam prontos para cruzar na biblioteca"));
  e.lines.forEach(function(l){var d=mk("div",l.n+": ♂ "+l.a+" · ♀ "+l.b+" → melhor "+l.hi+(l.p<1?" ("+l.from+", 55% de chance)":" ("+l.from+")"));d.style.fontSize=".85rem";box.appendChild(d)});
  e.cl.forEach(function(c){var d=mk("div");d.style.fontSize=".85rem";d.appendChild(document.createTextNode("Região "+c.r+": "));
    if(c.a)d.appendChild(xsw(c.a));d.appendChild(document.createTextNode((c.a?xcol(c.a)[0]:"—")+"  /  "));
    if(c.b)d.appendChild(xsw(c.b));d.appendChild(document.createTextNode((c.b?xcol(c.b)[0]:"—")));
    if(c.g)d.appendChild(document.createTextNode(c.p===0?"  ✖ nenhum dos dois tem a cor escolhida":c.p===1?"  ✔ 100% (os dois têm)":"  ✔ 50% (só um tem)"));
    else if(c.a!==c.b)d.appendChild(document.createTextNode("  (50% cada)"));
    box.appendChild(d)});
  var t=mk("div",e.ok?"Chance do filhote ideal (melhor valor em todos os status marcados"+(e.cl.some(function(c){return c.g})?" e as cores escolhidas":"")+"): "+(e.P*100).toFixed(e.P<.1?1:0).replace(".",",")+"%":"Esse casal não consegue as cores que você escolheu");
  t.style.cssText="margin-top:4px;font-weight:700";box.appendChild(t);return box;
}
function xgoals(){var g1={};[0,1,2,3,4,5].forEach(function(r){var el=g("xc"+r);if(el)g1[r]=+el.value||0});return g1}
g("xgo").onclick=function(){
  var L=xspList(),M=L.filter(function(c){return c[2]===1}),F=L.filter(function(c){return c[2]===2}),sts=xsel(),regs=xregs(L),goals=xgoals(),el=g("xres");el.innerHTML="";
  if(!sts.length){el.appendChild(mk("small","Marque pelo menos um status."));return}
  if(!M.length||!F.length){el.appendChild(mk("small","Para cruzar preciso de pelo menos um macho e uma fêmea adultos dessa espécie na biblioteca."));return}
  var prs=[];M.forEach(function(m){F.forEach(function(f){prs.push({m:m,f:f,e:xeval(m,f,sts,goals,regs)})})});
  prs.sort(function(a,b){return (b.e.ok-a.e.ok)||(b.e.S-a.e.S)||(b.e.P-a.e.P)});
  var ok=prs.filter(function(p){return p.e.ok});
  if(!ok.length)el.appendChild(mk("small","Nenhum casal consegue todas as cores escolhidas. Mostro os melhores só por status; troque as cores para “qualquer” ou escolha outras."));
  (ok.length?ok:prs).slice(0,6).forEach(function(p,i){var b=xcard(p.m,p.f,p.e);b.insertBefore(mk("small",(i+1)+"º melhor casal"),b.firstChild);el.appendChild(b)});
};
function xbest(){
  var L=xspList(),sts=xsel(),el=g("xbest");el.innerHTML="";
  sts.forEach(function(i){var d=mk("div"),b=[1,2].map(function(sx){var l=L.filter(function(c){return c[2]===sx});if(!l.length)return null;return l.reduce(function(a,c){return (c[3][i]||0)>(a[3][i]||0)?c:a})});
    d.style.cssText="font-size:.85rem;padding:3px 0;border-bottom:1px solid var(--bd)";
    d.appendChild(mk("b",xnm(i)+": "));d.appendChild(document.createTextNode(b.map(function(c){return c?xsex(c)+" "+(c[3][i]||0)+" ("+(c[1]||"sem nome")+")":""}).filter(Boolean).join("  ·  ")));el.appendChild(d)});
  if(!sts.length)el.appendChild(mk("small","Marque pelo menos um status acima."));
}
g("xsp").onchange=xspecies;
Array.prototype.forEach.call(document.querySelectorAll("#xst input"),function(){});
g("xcmp").onclick=function(){var el=g("xcres");el.innerHTML="";var m=AS.lib[+g("xa").value],f=AS.lib[+g("xb").value];if(!m||!f){el.appendChild(mk("small","Escolha um macho e uma fêmea."));return}
  var L=xspList();el.appendChild(xcard(m,f,xeval(m,f,xsel(),xgoals(),xregs(L))))};
function asbX(c,gn){var x={},nz=function(a){return Array.isArray(a)&&a.some(function(v){return v>0})};
  if(nz(c.levelsDom))x.d=c.levelsDom;if(nz(c.levelsMutated))x.u=c.levelsMutated;if(c.owner)x.o=c.owner;if(c.tribe)x.r=c.tribe;
  var mm=(c.mutationsMaternal||0)+(c.mutationsMaternalNew||0),mp=(c.mutationsPaternal||0)+(c.mutationsPaternalNew||0);if(mm)x.mm=mm;if(mp)x.mp=mp;
  if(c.isBred){x.b=1;if(c.imprintingBonus)x.ib=Math.round(c.imprintingBonus*1e4)/1e4}else if(c.tamingEff!=null&&c.tamingEff>=0)x.te=Math.round(c.tamingEff*1e4)/1e4;
  if(c.generation)x.g=c.generation;var z="00000000-0000-0000-0000-000000000000";if(c.motherGuid&&c.motherGuid!==z&&gn[c.motherGuid])x.ma=gn[c.motherGuid];if(c.fatherGuid&&c.fatherGuid!==z&&gn[c.fatherGuid])x.pa=gn[c.fatherGuid];
  if(c.ArkId)x.id=String(c.ArkId);return x}
function asbLoad(text,name,merge){var d=JSON.parse(String(text).replace(/^﻿/,"").replace(/"ArkId"\s*:\s*(\d+)/g,'"ArkId":"$1"')),sp=[],ix={},lib=[],bp=[],gn={};
  (d.creatures||[]).forEach(function(c){if(c.guid)gn[c.guid]=c.name||"(sem nome)"});
  /* entram todos os dinos com status, inclusive os criados no Smart Breeding (antes, quem tinha data de crescimento ficava de fora) */
  (d.creatures||[]).forEach(function(c){if(!Array.isArray(c.levelsWild)||!c.levelsWild.length)return;var key=String(c.speciesBlueprint||"").split("/").pop().split(".")[0],nm=ASB_SPN[key]||key.replace(/_Character_BP.*|_Char_BP.*|_BP.*/,"").replace(/_/g," ");
    if(!(nm in ix)){ix[nm]=sp.length;sp.push(nm);bp.push(key)}
    lib.push([ix[nm],c.name||"",c.sex,c.levelsWild,c.colors||[0,0,0,0,0,0],c.cooldownUntil?(Date.parse(c.cooldownUntil)||0):0,0,asbX(c,gn)])});
  if(!lib.length)throw new Error("não achei dinos com status nesse arquivo");
  var keep=0;if(merge&&AS&&AS.lib){AS.lib.forEach(function(e){if(!e[6])return;var nm=AS.sp[e[0]];if(lib.some(function(x){return sp[x[0]]===nm&&x[1]===e[1]&&x[2]===e[2]}))return;if(!(nm in ix)){ix[nm]=sp.length;sp.push(nm)}if(!(ix[nm]<bp.length))bp[ix[nm]]=(AS.bp&&AS.bp[e[0]])||"";lib.push([ix[nm],e[1],e[2],e[3],e[4],e[5],e[6]]);keep++})}
  AS={t:"importada de "+name+" em "+ldt(Date.now()),sp:sp,lib:lib,bp:bp};var sm=d.serverMultipliers;if(sm&&(sm.statMultipliers||sm.BabyImprintingStatScaleMultiplier)){AS.m={};if(sm.statMultipliers)AS.m.s=sm.statMultipliers;if(sm.BabyImprintingStatScaleMultiplier&&sm.BabyImprintingStatScaleMultiplier!==1)AS.m.ib=sm.BabyImprintingStatScaleMultiplier}
  try{localStorage.setItem("arkAsb",JSON.stringify(AS))}catch(e){}
  return{n:lib.length,keep:keep}}
g("xfile").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();
  r.onload=function(){try{var o=asbLoad(r.result,f.name,false);g("xmsg").textContent="Pronto: "+o.n+" dinos carregados.";xinit();try{window.bibRefresh()}catch(e){}}catch(e){g("xmsg").textContent="Não consegui ler esse arquivo: "+e.message}};
  r.readAsText(f)};
xinit();

(function(){
  var cs=[].slice.call(document.querySelectorAll("main > .card")),F=function(t){return cs.filter(function(c){var h=c.querySelector(":scope > h2, :scope > b");return h&&h.textContent.trim().indexOf(t)===0})};
  var out=g("out");
  var tp=[].slice.call(document.querySelectorAll("main > p")).filter(function(e){return /Dados de tempo/.test(e.textContent)});
  /* 5 abas: Hoje, Dinos, Lojas, Mundo, Bases. A engrenagem guarda ajustes e dados. Nada foi apagado, só mudou de lugar. */
  var TB=[["hoje","Hoje",[g("hoje")].concat(F("Saída segura"))],["dinos","Dinos",[g("bib")].concat(F("Buscar dino"),[out],F("Adicionar dino"),F("Criação em andamento"),F("Calculadora de criação"),F("Receber filhote"),F("Juntar e passar cor"),F("Planejador de doma"),tp)],["loja","Lojas",F("Lojas").concat(F("Vale comprar"),F("Meus resgates"))],["mundo","Mundo",F("Mapa").concat(F("Planejador de chefe"),F("Frases prontas"),F("Notícias do ARK"),F("Status dos servidores"))],["est","Estoque",F("Estoque de recursos")],["srv","Bases",F("Cofres").concat(F("Minhas bases"),F("Volta dos três cofres"),F("Vigia de bases"),F("Vencimentos"))],["fab","Fabricar",F("Itens e receitas").concat(F("Calculadora de base"),F("Calculadora de receitas"))],["cfg","Config",F("Taxas do servidor").concat(F("Configurações"),F("Meus dados"),F("Aviso no Discord"),F("Usuários"))],["tudo","Tudo",null]];
  var ALIAS={dino:"dinos",bib:"dinos",cores:"dinos",vig:"srv",res:"loja",news:"mundo",mapa:"mundo"};
  var tab="hoje";try{tab=localStorage.getItem("arkTab")||"hoje"}catch(e){}tab=ALIAS[tab]||tab;
  if(!TB.some(function(t){return t[0]===tab})||tab==="cfg")tab="hoje";var prev=tab;
  var nav=g("tabs"),btn={};
  var TABSEC={hoje:["hoje","saida"],dinos:["bib","buscar","adicionar","criacao","calcCriacao","receber","cor","doma"],loja:["lojas","comprar","resgates"],mundo:["mapa","chefe","frases","noticias","status"],est:["estoque"],srv:["cofres","bases","volta","vigia","vencimentos"],fab:["itens","calcBase","calcReceitas"]};
  function apply(){TB.forEach(function(t){var on=tab==="tudo"||tab===t[0];(t[2]||[]).forEach(function(e){if(e)e.classList.toggle("th",!on)});btn[t[0]].classList.toggle("on",tab===t[0]);if(TABSEC[t[0]])btn[t[0]].style.display=TABSEC[t[0]].some(function(k){return window.arkSecOn(k)})?"":"none";if(tab===t[0])btn[t[0]].setAttribute("aria-current","page");else btn[t[0]].removeAttribute("aria-current")});}
  function go(k,noScroll){k=ALIAS[k]||k;if(k!=="cfg"&&k!=="tudo")prev=k;else if(k==="tudo")prev="tudo";tab=k;cg.classList.toggle("on",k==="cfg");try{localStorage.setItem("arkTab",k)}catch(e){}apply();if(!noScroll)window.scrollTo(0,0);try{if(k!=="cfg")btn[k].scrollIntoView({inline:"center",block:"nearest"})}catch(e){}}
  TB.forEach(function(t){var b=mk("button",t[1],"tbn");b.onclick=function(){go(t[0])};btn[t[0]]=b;if(t[0]!=="cfg"&&t[0]!=="tudo")nav.appendChild(b)});
  var cg=g("cfg");cg.onclick=function(){if(tab==="cfg")go(prev);else go("cfg")};
  window.goTab=go;apply();document.addEventListener("arkMostrar",function(){apply();if(TABSEC[tab]&&!TABSEC[tab].some(function(k){return window.arkSecOn(k)}))go(window.arkSecOn("hoje")?"hoje":"cfg",true)});
  // dot de atenção
  function dots(){var now=Date.now();
    var due=R.some(function(r){return r.run&&r.rem<=0&&r.accM<r.T1*60000});
    var dk=BS.some(function(b){return b.e&&b.e-now<864e5});
    function sl(b,t){var l=b.querySelector(".tl");if(l)l.textContent=t;else b.textContent=t}sl(btn.hoje,due||dk?"Hoje ●":"Hoje");sl(btn.dinos,due?"Dinos ●":"Dinos");sl(btn.srv,dk?"Bases ●":"Bases")}
  setInterval(dots,2000);dots();
  // botão "Começar a criar" na tela do dino
  function addBtn(){var c=out.querySelector(".card");if(!c||c.querySelector(".sr")||!sel)return;
    var b=mk("button","Começar a criar este dino","pri sr");b.onclick=function(){var l=sel;
      R.push({v:2,id:Date.now(),n:l.n,l:"",T1:l.t,accM:0,rem:eff(Date.now()).iv*60000,last:Date.now(),run:true,done:0,ip:0,ivc:null});sr();rb();rt();ring("Criação",l.n+" foi para Criação em andamento",true);go("dinos",true);try{F("Criação em andamento")[0].scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}};
    c.appendChild(b)}
  new MutationObserver(addBtn).observe(out,{childList:true});addBtn();
})();
var BK=["arkTab","arkCalc","arkRecent","arkSom","arkAsb","arkAsbSel","arkLoja","arkSrvSt","arkSrvH","arkNews","arkCollapse2","arkCollapse","arkView","arkMostrar","arkBases2","arkBases","arkDecay","arkVigia","arkSave","arkRates","arkCustom","arkRaise","arkSaveAlert","arkSched","arkBase","arkBibSb","arkOnde","arkFav","arkRec","arkObra","arkCofres","arkProntos","arkEstoqueRec","arkEstoqueBases","arkSessao","arkFerramentas","arkMapa","arkRecSalvas","arkOcultos","arkUi","arkImpHist","arkRes","arkCmF","arkCmReg","arkBibAuto","arkBibUni","arkLcs"];
document.getElementById("bkg").onclick=function(){var o={};BK.forEach(function(k){try{var v=localStorage.getItem(k);if(v!==null)o[k]=v}catch(e){}});var t=document.getElementById("bk");t.value=JSON.stringify(o);t.select()};
document.getElementById("bkr").onclick=function(){try{var o=JSON.parse(document.getElementById("bk").value);BK.forEach(function(k){if(typeof o[k]==="string")localStorage.setItem(k,o[k])});ring("Backup","restaurado. Recarregue a página (F5) para ver tudo.",true)}catch(e){ring("Backup","texto inválido, cole o backup completo.",true)}};
try{var bs=JSON.parse(localStorage.getItem("arkBase")||"null");if(bs){g("mat").value=bs.m;g("hat").value=bs.h;g("cud").value=bs.c}}catch(e){}
function sbase(){try{localStorage.setItem("arkBase",JSON.stringify({m:g("mat").value,h:g("hat").value,c:g("cud").value}))}catch(e){}}
rdBase();
["mat","hat","cud"].forEach(function(i){g(i).addEventListener("input",function(){if(g(i).disabled)return;rdBase();sbase();show();stt()})});
revl();stt();show();
rb();rd();rs();rt();vgTick();FIRST=false;
ljCheck();setInterval(function(){ljCheck()},180000);
setInterval(function(){rd();rs();rt();stt()},1000);
setInterval(function(){show();revl()},60000);


/* Onde está: base e faixa da cryo de cada dino. Fica guardado à parte (arkOnde), então atualizar do Smart Breeding não apaga. */
var ONDE={};try{ONDE=JSON.parse(localStorage.getItem("arkOnde")||"{}")||{}}catch(e){ONDE={}}
var ONDE_F=["Criação","Farm","Chefes","Coleção"];
function ondeKey(c){var x=c[7]||{},id=c[6]||x.id;return id?"id:"+id:(AS.sp[c[0]]||"")+"|"+(c[1]||"")+"|"+c[2]}
function ondeGet(c){return ONDE[ondeKey(c)]||null}
function ondeTxt(c){var o=ondeGet(c);return o?[o.f,o.b].filter(Boolean).join(" · "):""}
function ondeSet(c,b,f){var k=ondeKey(c);b=String(b||"").trim().slice(0,60);if(!b&&!f)delete ONDE[k];else ONDE[k]={b:b,f:f||""};try{localStorage.setItem("arkOnde",JSON.stringify(ONDE))}catch(e){}try{window.bibDraw&&window.bibDraw()}catch(e){}}
/* Tidepup registra onde o dino esta: ?tidepup_onde=1&nome=45.F&base=6040 Astraeos&faixa=Criacao */
(function(){try{var q=new URLSearchParams(location.search);if(q.get("tidepup_onde")!=="1")return;
  var nome=(q.get("nome")||"").trim().toLowerCase(),base=q.get("base")||"",faixa=q.get("faixa")||"";if(nome.length<2)return;
  setTimeout(function(){try{var cs=(window.AS&&AS.lib||[]).filter(function(c){return (c[1]||"").toLowerCase().indexOf(nome)>=0});
    if(cs.length){cs.forEach(function(c){ondeSet(c,base,faixa)});ring("Onde está","Tidepup registrou "+cs.length+" dino(s) em "+base,true)}
    else ring("Onde está","Não achei esse dino na biblioteca para registrar o local",true)}catch(e){}},2500);
  history.replaceState(null,"",location.pathname+location.hash)}catch(e){}})();
/* Estoque inteiro num servidor: ?tidepup_estoque=5877 marca toda a biblioteca nesse cofre */
(function(){try{var q=new URLSearchParams(location.search);var srv=q.get("tidepup_estoque");if(!srv)return;
  setTimeout(function(){try{var lib=(window.AS&&AS.lib)||[];var n=0;
    lib.forEach(function(c){ondeSet(c,srv+" Extinction","");var nome=c[1]||"",sp=(typeof c[0]==="string"?c[0]:((AS.sp&&AS.sp[c[0]])||""));if(nome&&typeof COF!=="undefined"){var ex=COF.filter(function(y){return y.n===nome&&y.v===srv})[0];if(ex){if(sp)ex.sp=sp}else{COF.push({t:"dino",v:srv,n:nome,l:srv,sp:sp});n++}}});
    var bebes=0;try{(typeof R!=="undefined"?R:[]).forEach(function(r){var nome=(r.l||r.n||"").trim();if(!nome||typeof COF==="undefined")return;var ex=COF.filter(function(y){return y.n===nome&&y.v===srv})[0];if(ex){ex.t="filhote";ex.l=srv+" criação"}else{COF.push({t:"filhote",v:srv,n:nome,l:srv+" criação"})}bebes++})}catch(e){}
    if(typeof cofSave==="function")cofSave();if(typeof cofRender==="function")cofRender();
    ring("Cofres","Estoque da biblioteca marcado no "+srv+": "+lib.length+" dinos",true)}catch(e){}},3500);
  history.replaceState(null,"",location.pathname+location.hash)}catch(e){}})();
window.addEventListener("storage",function(e){if(e.key==="arkOnde"){try{ONDE=JSON.parse(e.newValue||"{}")||{}}catch(x){}}});
/* Meus dinos e cores */
var CMSP=null,CMF={a:1,b:1,c:1,o:0};try{var cf0=JSON.parse(localStorage.getItem("arkCmF")||"null");if(cf0)CMF=cf0}catch(e){}
function cmPat(c,regs){
  var v=regs.map(function(r){return c[4][r]||0}),n=v.length,cnt={};v.forEach(function(x){cnt[x]=(cnt[x]||0)+1});
  var ks=Object.keys(cnt),m=ks.map(function(k){return cnt[k]}).sort(function(a,b){return b-a});
  if(ks.length===1)return"a";
  if(ks.length===2&&m[0]===n-1)return"b";
  if(ks.length===2&&m[0]===m[1])return"c";
  return ks.length>3?"x":"o"
}
var CMM=[["a","Uma cor só",["#ffe600","#ffe600","#ffe600","#ffe600","#ffe600","#ffe600"]],["b","Uma região diferente",["#9be84a","#9be84a","#7a1fff","#9be84a","#9be84a","#9be84a"]],["c","Duas cores (metade/metade)",["#ff00e6","#ff00e6","#ff00e6","#00e5ff","#00e5ff","#00e5ff"]],["o","Outros (até 3 cores)",["#888","#bbb","#888","#bbb","#888","#bbb"]]];
function cmInit(){
  var sp=g("cmsp");if(!sp)return;
  g("cminfo").textContent=AS.t+" · "+AS.lib.length+" dinos";
  var n={};AS.lib.forEach(function(c){n[c[0]]=(n[c[0]]||0)+1});
  var prev=CMSP!=null?CMSP:sp.value;sp.innerHTML="";
  Object.keys(n).sort(function(a,b){return AS.sp[a]<AS.sp[b]?-1:1}).forEach(function(i){var o=document.createElement("option");o.value=i;o.textContent=AS.sp[i]+" ("+n[i]+")";sp.appendChild(o)});
  if(prev!=null&&n[prev])sp.value=prev;
  cmRender();if(window.ljColors)ljColors()
}
function cmChip(id,txt){var c=mk("span");c.style.cssText="display:inline-flex;align-items:center;gap:4px;border:1px solid var(--bd);border-radius:99px;padding:2px 8px 2px 4px;margin:2px 4px 2px 0;font-size:.78rem;background:var(--bg)";c.appendChild(xsw(id));c.appendChild(document.createTextNode(txt));return c}
function cmRender(){
  var sp=g("cmsp");if(!sp||!sp.value||typeof CMM==="undefined")return;CMSP=sp.value;
  var L=AS.lib.filter(function(c){return String(c[0])===sp.value}),rg=g("cmreg"),ls=g("cmlist");rg.innerHTML="";ls.innerHTML="";
  xregs(L).forEach(function(r){
    var cnt={};L.forEach(function(c){var id=c[4][r];if(id>0)cnt[id]=(cnt[id]||0)+1});
    var own=Object.keys(cnt).sort(function(a,b){return xcol(a)[0]<xcol(b)[0]?-1:1}),box=mk("div");box.style.cssText="margin-top:10px;padding:8px 10px;border:1px solid var(--bd);border-radius:10px";
    box.appendChild(mk("b","Região "+r+" · você tem "+own.length+" cor"+(own.length===1?"":"es")));
    var w=mk("div");w.style.marginTop="4px";own.forEach(function(id){w.appendChild(cmChip(id,xcol(id)[0]+(cnt[id]>1?" ×"+cnt[id]:"")))});box.appendChild(w);
    var miss=Object.keys(ASB_COL).filter(function(id){return !cnt[id]}),de=document.createElement("details");de.style.marginTop="4px";
    var sm=document.createElement("summary");sm.textContent="Ainda não tenho ("+miss.length+")";sm.style.cssText="cursor:pointer;font-size:.85rem;color:var(--mut)";de.appendChild(sm);
    var mw=mk("div");miss.forEach(function(id){mw.appendChild(cmChip(id,xcol(id)[0]))});de.appendChild(mw);box.appendChild(de);rg.appendChild(box)});
  var regs=xregs(L),fl=g("cmflt");
  var rp=regs.filter(function(r){var u={};L.forEach(function(c){if(c[4][r]>0)u[c[4][r]]=1});return Object.keys(u).length>=2});if(!rp.length)rp=regs;fl.innerHTML="";var tot={a:0,b:0,c:0,o:0,x:0};L.forEach(function(c){tot[cmPat(c,rp)]++});
  CMM.forEach(function(m){var lb=mk("label");lb.style.cssText="display:inline-flex;align-items:center;gap:5px;font-size:.8rem;border:1px solid var(--bd);border-radius:10px;padding:4px 8px;background:var(--bg);cursor:pointer";
    var cb=document.createElement("input");cb.type="checkbox";cb.style.width="auto";cb.checked=!!CMF[m[0]];cb.onchange=function(){CMF[m[0]]=cb.checked?1:0;try{localStorage.setItem("arkCmF",JSON.stringify(CMF))}catch(e){}cmRender()};
    var mi=mk("span");mi.style.cssText="display:inline-flex;gap:1px";m[2].forEach(function(col){var q=mk("span");q.style.cssText="width:7px;height:7px;border-radius:2px;background:"+col;mi.appendChild(q)});
    lb.appendChild(cb);lb.appendChild(mi);lb.appendChild(document.createTextNode(m[1]+" ("+tot[m[0]]+")"));fl.appendChild(lb)});
  var shown=L.filter(function(c){return CMF[cmPat(c,rp)]});g("cmcnt").textContent="Mostrando "+shown.length+" de "+L.length+" dinos"+(tot.x?" ("+tot.x+" com mais de 3 cores diferentes ficam escondidos).":".");
  shown.sort(function(a,b){var o={a:0,b:1,c:2,o:3},pa=o[cmPat(a,rp)],pb=o[cmPat(b,rp)];if(pa!==pb)return pa-pb;
    function k(c){var id=0;rp.forEach(function(r){if(!id&&c[4][r]>0)id=c[4][r]});return id?xcol(id)[0]:"~"}
    var ka=k(a),kb=k(b);if(ka!==kb)return ka<kb?-1:1;return (a[1]||"")<(b[1]||"")?-1:1}).forEach(function(c){
    var row=mk("div");row.style.cssText="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--bd);font-size:.85rem;flex-wrap:wrap";
    var nm=mk("span",xlab(c));nm.style.cssText="flex:1 1 140px;min-width:0;overflow-wrap:anywhere";row.appendChild(nm);
    var sw=mk("span");sw.style.cssText="display:inline-flex;gap:3px";regs.forEach(function(r){var id=c[4][r];var b=xsw(id||0);if(!id){b.style.background="transparent";b.title="sem cor"}b.style.marginRight="0";b.style.width="18px";b.style.height="18px";b.title="Região "+r+": "+(id?xcol(id)[0]:"sem cor");sw.appendChild(b)});row.appendChild(sw);ls.appendChild(row)})
}
g("cmsp").onchange=cmRender;
(function(){var on=1;try{on=localStorage.getItem("arkCmReg")==="0"?0:1}catch(e){}var cb=g("cmrt");cb.checked=!!on;g("cmreg").style.display=on?"":"none";
  cb.onchange=function(){g("cmreg").style.display=cb.checked?"":"none";try{localStorage.setItem("arkCmReg",cb.checked?"1":"0")}catch(e){}}})();
function lwFill(){var dl=g("lwcl");Object.keys(ASB_COL).sort(function(a,b){return ASB_COL[a][0]<ASB_COL[b][0]?-1:1}).forEach(function(id){var o=document.createElement("option");o.value=id+" "+ASB_COL[id][0];dl.appendChild(o)})}
lwFill();cmInit();ljRender();


/* Meus resgates */
var RS=[];try{RS=JSON.parse(localStorage.getItem("arkRes")||"[]")}catch(e){}
function srs(){try{localStorage.setItem("arkRes",JSON.stringify(RS))}catch(e){}}
function rsDate(l){
  var m,t=l.trim();
  if((m=/(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(t)))return new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime();
  if((m=/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp][Mm])?)?/.exec(t))){var h=m[4]?+m[4]:0;if(m[6]){var pm=/p/i.test(m[6]);if(pm&&h<12)h+=12;if(!pm&&h===12)h=0}
    var a=+m[1],b=+m[2],dd=a>12?a:(b>12?b:a),mm=a>12?b:(b>12?a:b);return new Date(+m[3],mm-1,dd,h,m[5]?+m[5]:0).getTime()}
  if(/[A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4}/.test(t)){var x=Date.parse(t.replace(/\bat\b/i," "));if(x)return x}
  return 0
}
var RSX=/^(redemptions?|resgates?|item|date|data|status|user|usu[aá]rio|actions?|a[cç][oõ]es|completed|pending|rejected|accepted|conclu[ií]do|pendente|limit|show|rows?|page|\d+)$/i;
function rsParse(txt){
  var ls=String(txt).split(/\r?\n|\t/).map(function(x){return x.trim()}).filter(Boolean),out=[],last="";
  ls.forEach(function(l){
    var d=rsDate(l);
    if(d){var nm=l.replace(/(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}[^\s]*)|(\d{1,2}\/\d{1,2}\/\d{4}([,\s]+\d{1,2}:\d{2}(:\d{2})?\s*([AaPp][Mm])?)?)|([A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4}(,?\s+(at\s+)?\d{1,2}:\d{2}(:\d{2})?\s*([AaPp][Mm])?)?)/,"").replace(/^[\s·,\-–|]+|[\s·,\-–|]+$/g,"");
      if(nm.length>2&&!RSX.test(nm))last=nm;
      if(last)out.push({n:last,d:d});last="";return}
    if(/[A-Za-zÀ-ú]/.test(l)&&!RSX.test(l)&&l.length>2&&l.length<140)last=l
  });
  return out
}
function rsRender(){
  var el=g("rsl");if(!el)return;el.innerHTML="";
  var arr=RS.slice().sort(function(a,b){return b.d-a.d}).slice(0,10).sort(function(a,b){return (!!a.r)-(!!b.r)}),pend=arr.filter(function(r){return !r.r}).length;
  g("rsh").textContent=RS.length?pend+" a receber · "+(arr.length-pend)+" recebidos":"";
  arr.forEach(function(r){
    var row=mk("div",null,"dl");row.style.cssText+=";display:flex;justify-content:space-between;gap:8px;align-items:center"+(r.r?";opacity:.6":"");
    var t=mk("div");var b=mk("b",(r.r?"✓ ":"")+r.n);b.style.display="block";if(r.r)b.style.textDecoration="line-through";t.appendChild(b);
    t.appendChild(mk("small",(r.d?new Date(r.d).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"sem data")+(r.r?" · recebido em "+new Date(r.r).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):""))).style.display="block";row.appendChild(t);
    var bx=mk("div");bx.style.cssText="display:flex;gap:6px;align-items:center;flex:none";
    var rc=mk("button",r.r?"Desfazer":"Recebi");rc.style.cssText=r.r?"border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:8px;padding:4px 9px;font-size:.8rem;cursor:pointer;min-height:0":"border:none;background:var(--ac);color:var(--acx,#fff);border-radius:8px;padding:5px 11px;font-weight:700;font-size:.8rem;cursor:pointer;min-height:0";
    rc.onclick=function(){if(r.r)delete r.r;else r.r=Date.now();srs();rsRender()};bx.appendChild(rc);
    var x=mk("button","×");x.title="Remover";x.style.cssText="border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:8px;padding:2px 9px;cursor:pointer;min-height:0";x.onclick=function(){RS=RS.filter(function(y){return !(y.n===r.n&&y.d===r.d)});srs();rsRender()};bx.appendChild(x);
    row.appendChild(bx);el.appendChild(row)});
  if(!RS.length)el.appendChild(mk("small","Nenhum resgate guardado ainda."))
}
g("rsa").onclick=function(){
  var p=rsParse(g("rst").value);
  if(!p.length){g("rsm").textContent="Não achei resgates com data nesse texto. Confira se copiou a página inteira.";return}
  var n=0;p.forEach(function(x){if(!RS.some(function(y){return y.n===x.n&&y.d===x.d})){RS.push(x);n++}});
  RS.sort(function(a,b){return b.d-a.d});RS=RS.slice(0,15);srs();g("rst").value="";
  g("rsm").textContent=n+" novo"+(n===1?"":"s")+" adicionado"+(n===1?"":"s")+" ("+p.length+" lidos).";rsRender()
};
var rsT=null;g("rsc2").onclick=function(){var b=g("rsc2");if(!RS.length)return;if(rsT){clearTimeout(rsT);rsT=null;b.textContent="Limpar tudo";RS=[];srs();rsRender();return}b.textContent="Toque de novo para apagar";rsT=setTimeout(function(){rsT=null;b.textContent="Limpar tudo"},4000)};
rsRender();


/* tema visual + ícones das abas */
(function(){
  var ic={"Fabricar":"🔨","Hoje":"📅","Dinos":"🦖","Lojas":"🛒","Mundo":"🗺️","Breed":"🥚","Bases":"🏠","Estoque":"📦","Loja":"🛒","Dino novo":"➕","Tudo":"☰","Notícias":"📰","Meus dinos":"🦖","Resgates":"🎁","Mapa":"🗺️"};
  [].forEach.call(document.querySelectorAll("#tabs .tbn"),function(b){var t=b.textContent;if(ic[t]){b.textContent="";var i=document.createElement("span");i.className="ti";i.textContent=ic[t];var l=document.createElement("span");l.className="tl";l.textContent=t;b.appendChild(i);b.appendChild(l)}});
  var cb=g("uidx");cb.checked=document.documentElement.getAttribute("data-ui")==="dx";
  cb.onchange=function(){var v=cb.checked?"dx":"std";document.documentElement.setAttribute("data-ui",v);try{localStorage.setItem("arkUi",v)}catch(e){}};
})();

/* assistente Claude dentro do app (só aparece onde o claude.ai oferece) */
(function(){
  if(!window.claude||!claude.use)return;
  var turns=[],busy=false,ctl=null,SM=null;
  function css(el,t){el.style.cssText=t;return el}
  var fab=css(document.createElement("button"),"position:fixed;right:14px;bottom:14px;z-index:60;border:none;border-radius:99px;background:var(--ac);color:var(--acx,#fff);font-weight:700;padding:10px 16px;box-shadow:0 2px 10px #0004;cursor:pointer;display:none;font-size:.9rem");fab.textContent="💬 Claude";
  var pn=css(document.createElement("div"),"position:fixed;right:10px;bottom:10px;z-index:61;width:min(380px,calc(100vw - 20px));height:min(520px,calc(100vh - 20px));background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:14px;box-shadow:0 6px 28px #0006;display:none;flex-direction:column;overflow:hidden");
  var hd=css(document.createElement("div"),"display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-bottom:1px solid var(--bd);font-weight:700");hd.innerHTML="<span>💬 Pergunte ao Claude</span>";
  var cl=css(document.createElement("button"),"border:none;background:none;color:var(--tx);font-size:1.2rem;cursor:pointer;padding:0 4px");cl.textContent="×";hd.appendChild(cl);
  var lg=css(document.createElement("div"),"flex:1;overflow:auto;padding:10px 12px;font-size:.9rem;line-height:1.45");
  var fm=css(document.createElement("div"),"display:flex;gap:6px;padding:8px;border-top:1px solid var(--bd)");
  var ta=css(document.createElement("textarea"),"flex:1;resize:none;height:42px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);color:var(--tx);padding:6px 8px;font:inherit;font-size:.9rem");ta.placeholder="Ex.: quando é o próximo imprint do Rex?";
  var sb=css(document.createElement("button"),"border:none;border-radius:8px;background:var(--ac);color:var(--acx,#fff);font-weight:700;padding:0 14px;cursor:pointer");sb.textContent="Enviar";
  fm.appendChild(ta);fm.appendChild(sb);pn.appendChild(hd);pn.appendChild(lg);pn.appendChild(fm);
  function msg(t,me){var d=css(document.createElement("div"),"margin:0 0 8px;padding:7px 10px;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:92%;"+(me?"background:var(--ac);color:var(--acx,#fff);margin-left:auto":"background:var(--bg);border:1px solid var(--bd)"));d.textContent=t;lg.appendChild(d);lg.scrollTop=lg.scrollHeight;return d}
  function hm(ms){ms=Math.max(0,Math.round(ms/1000));return Math.floor(ms/3600)+"h "+Math.floor(ms%3600/60)+"min "+ms%60+"s"}
  function snap(){
    var now=Date.now(),e=eff(now),o=[];
    o.push("Agora: "+new Date(now).toLocaleString("pt-BR")+". Taxas atuais: maturação "+e.mat+"x, chocar "+e.hat+"x, intervalo de imprint "+Math.round(e.iv)+" min"+(e.name?" ("+e.name+")":"")+".");
    var rs=R.map(function(r){try{sync(r)}catch(x){}return "- "+r.n+": "+(r.accM>=r.T1*60000?"adulto":r.noImp?"crescendo sem imprint (dino matriz)":"próximo imprint em "+hms(r.rem))+(r.run?"":" (pausado)")+", imprints feitos: "+(r.ip||0)});
    o.push("Criações em andamento:\n"+(rs.join("\n")||"nenhuma"));
    var bs=BS.map(function(b){return "- "+bsT(b)+" ["+(b.mt==="t"?"Tek":b.mt==="c"?"personalizado":"Metal")+"]: "+(b.e?(b.e>now?"decay em "+hm(b.e-now):"decay JÁ VENCEU"):"sem timer")});
    o.push("Bases:\n"+(bs.join("\n")||"nenhuma"));
    return o.join("\n\n")
  }
  var RULES="Você é o assistente embutido de um app pessoal de ARK: Survival Ascended (criação/imprint, bases e decay, taxas, cruzamentos). Responda em português do Brasil, curto e direto. Use os dados do app abaixo e a ferramenta buscar_dino para tempos de maturação/choque. Você NÃO consegue alterar o app nem seus dados; se pedirem uma mudança no app, explique que isso se pede ao Claude numa conversa de desenvolvimento. Não invente números que não estejam nos dados.";
  var tools=[{name:"buscar_dino",description:"Procura um dino na lista do app e devolve tempo de maturação e de chocar (taxa 1x e com as taxas atuais), em horas e minutos.",inputSchema:{type:"object",properties:{nome:{type:"string",description:"nome do dino"}},required:["nome"]},
    execute:function(i){var q=String(i.nome||"").toLowerCase().trim(),e=eff(Date.now());var m=L.filter(function(x){return !x.u&&x.n.toLowerCase().indexOf(q)>=0}).slice(0,5);if(!m.length)throw new Error("dino não encontrado");return m.map(function(x){return{nome:x.n,maturacao_1x_min:Math.round(x.t),chocar_1x_min:Math.round(x.i),maturacao_agora_min:Math.round(x.t/e.mat),chocar_agora_min:Math.round(x.i/e.hat)}})}}];
  function send(){
    var q=ta.value.trim();if(!q||busy||!SM)return;
    ta.value="";msg(q,true);turns.push({role:"user",content:q});
    var out=msg("Pensando…",false);busy=true;sb.textContent="Parar";ctl=new AbortController();
    var inp=[{role:"user",content:RULES+"\n\nDADOS DO APP AGORA:\n"+snap()}].concat(turns.slice(-12));
    SM(inp,{cache:false,signal:ctl.signal,modelTier:"default",tools:tools,onText:function(u){out.textContent=u.text}}).then(function(r){out.textContent=r.text;turns.push({role:"assistant",content:r.text})}).catch(function(er){
      if(er&&er.text)out.textContent=er.text;else if(er&&er.code==="cancelled")out.textContent="(parado)";
      else out.textContent=er&&er.code==="not_granted"?"Você não liberou o uso do Claude neste app.":er&&er.code==="rate_limited"?"Muitas perguntas seguidas. Tente de novo daqui a pouco.":"Não consegui responder agora. Tente de novo.";
      if(!(er&&er.text)&&turns.length&&turns[turns.length-1].role==="user")turns.pop()
    }).then(function(){busy=false;ctl=null;sb.textContent="Enviar"})
  }
  sb.onclick=function(){if(busy&&ctl)ctl.abort();else send()};
  ta.onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}};
  fab.onclick=function(){fab.style.display="none";pn.style.display="flex";if(!lg.firstChild)msg("Oi! Pergunte sobre suas criações, bases, taxas ou tempos de dinos. Eu só respondo; não altero o app.",false);ta.focus()};
  cl.onclick=function(){pn.style.display="none";fab.style.display="block"};
  document.body.appendChild(fab);document.body.appendChild(pn);
  claude.use("sample").then(function(f){if(f){SM=f;fab.style.display="block"}}).catch(function(){})
})();

/* Biblioteca + Última exportação (leitura automática no pacote do PC) */
(function(){
  var card=g("bib");if(!card)return;
  var SN=["Vida","Vigor","Entorp.","Oxig.","Comida","Água","Temp.","Peso","Dano","Veloc.","Fort.","Cria"],SH=[0,1,3,4,7,8],sel=-1,sk="n",sd=1,fresh=null,last=null,seen=0,base=false,srv=false;
  try{seen=+localStorage.getItem("arkBibSeen")||0}catch(e){}
  var q=g("bbq"),sx=g("bbsx"),cdf=g("bbcd"),spS=g("bbsp"),grp=g("bbgr"),tb=g("bbtb"),th=g("bbth"),cnt=g("bbcnt"),nv=g("bbnv"),wl=g("bbwl"),wp=g("bbwp");
  function tc(h){var r=parseInt(h.slice(1,3),16),gg=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);return (r*299+gg*587+b*114)/1000>140?"#000":"#fff"}
  function cn(id){return ASB_COL[id]?ASB_COL[id][0]:"cor "+id}
  function spIdx(n){n=String(n||"").toLowerCase();var b=-1,bl=0;AS.sp.forEach(function(x,i){if(n.indexOf(x.toLowerCase())>=0&&x.length>bl){bl=x.length;b=i}});return b}
  function cd(c){return c[5]&&c[5]>Date.now()}
  /* cor única: todas as regiões usadas (cor diferente de 0) na mesma cor, ex.: tudo 203 */
  function uni(c){var u=(c[4]||[]).map(Number).filter(function(x){return x>0});return u.length>=2&&u.every(function(x){return x===u[0]})?u[0]:0}
  var UNI=false;try{UNI=localStorage.getItem("arkBibUni")==="1"}catch(e){}
  function maxes(){var m={};AS.lib.forEach(function(c){var k=c[0];m[k]=m[k]||[];SH.forEach(function(i,j){m[k][j]=Math.max(m[k][j]||0,c[3][i])})});return m}
  var HD=[["Nome","n","l"],["Sexo","sx"]].concat(SH.map(function(i){return[SN[i],i]})).concat([["Entorp.",2],["Pode cruzar","cd"],["Cor 1"],["Cor 2"],["Cor 3"],["Cor 4"],["Cor 5"],["Cor 6"],["Espécie","sp","l"],["Onde está","on","l"]]);
  function val(c,k){if(k==="n")return(c[1]||"").toLowerCase();if(k==="sx")return c[2];if(k==="cd")return c[5]||0;if(k==="sp")return AS.sp[c[0]];if(k==="on")return ondeTxt(c).toLowerCase();return c[3][k]||0}
  function filt(){var s=q.value.toLowerCase(),cs=[];s=s.replace(/\bcor(?:es)?\s*:?\s*((?:\d{1,3}[\s,e]*)+)/g,function(m,n){n.split(/[^\d]+/).forEach(function(x){if(x)cs.push(+x)});return " "}).replace(/\s+/g," ").trim();var bn=null;if(/^\d{1,3}(?:[\s,]+\d{1,3})*$/.test(s)){s.split(/[\s,]+/).forEach(function(x){cs.push(+x)});s=""}/* número solto = cor (não procura no nome, para 2 não pegar 23) */return AS.lib.filter(function(c){if(UNI&&!uni(c))return false;if(cs.length&&!cs.every(function(n){return (c[4]||[]).some(function(x){return +x===n})}))return false;if(sel>=0&&c[0]!==sel)return false;if(sx.value&&String(c[2])!==sx.value)return false;if(cdf.value==="a"&&cd(c))return false;if(cdf.value==="c"&&!cd(c))return false;if(s&&(c[1]||"").toLowerCase().indexOf(s)<0&&AS.sp[c[0]].toLowerCase().indexOf(s)<0&&ondeTxt(c).toLowerCase().indexOf(s)<0&&!(bn&&bn.every(function(n){return (c[4]||[]).some(function(x){return +x===n})})))return false;return true})}
  function row(c,M){var tr=mk("tr",null,"bbd"+(fresh===c?" bbfr":""));var n=mk("td",null,"bbnm");var nb=mk("button",c[1]||"(sem nome)","bbnb");nb.title="Abrir ficha de "+(c[1]||"dino");nb.setAttribute("aria-label","Abrir ficha de "+(c[1]||"dino sem nome"));nb.onclick=function(ev){ev.stopPropagation();if(window.dinoFicha)window.dinoFicha(c)};n.appendChild(nb);tr.appendChild(n);tr.style.cursor="pointer";tr.onclick=function(){if(window.dinoFicha)window.dinoFicha(c)};var sxc=mk("td",c[2]===1?"♂":"♀");sxc.title=c[2]===1?"macho":"fêmea";sxc.setAttribute("aria-label",c[2]===1?"macho":"fêmea");tr.appendChild(sxc);
    SH.forEach(function(i,j){var v=c[3][i],m=M[c[0]][j],t=mk("td",v?v:"");if(v)t.style.background=v===m?"#00d800":"hsl(120,70%,"+(92-40*v/m)+"%)";tr.appendChild(t)});
    tr.appendChild(mk("td",c[3][2]));tr.appendChild(mk("td",cd(c)?"espera até "+new Date(c[5]).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"}):"pode cruzar"));
    for(var r=0;r<6;r++){var id=c[4][r],t=mk("td",id>0?id:"","bbc");if(id>0){var x=ASB_COL[id]||["#"+id,"#888"];t.style.background=x[1];t.style.color=tc(x[1]);t.title=x[0]}tr.appendChild(t)}
    tr.appendChild(mk("td",AS.sp[c[0]],"bbl"));tr.appendChild(mk("td",ondeTxt(c)||"–","bbl"));var u1=uni(c);if(u1){tr.style.boxShadow="inset 4px 0 0 "+((ASB_COL[u1]||[])[1]||"#e59d00");tr.title="Cor única: tudo "+u1+" "+cn(u1)}return tr}
  function head(){th.innerHTML="";var tr=mk("tr");HD.forEach(function(h){var t=mk("th",null,h[2]||"");t.scope="col";if(h[1]!=null){t.setAttribute("aria-sort",sk===h[1]?(sd>0?"ascending":"descending"):"none");var hb=mk("button",h[0]+(sk===h[1]?(sd>0?" ▲":" ▼"):""),"bbhb");hb.setAttribute("aria-label","Ordenar por "+h[0]);hb.onclick=function(){if(sk===h[1])sd=-sd;else{sk=h[1];sd=1}draw()};t.appendChild(hb)}else t.textContent=h[0];tr.appendChild(t)});th.appendChild(tr)}
  function draw(){head();var L=filt(),M=maxes();tb.innerHTML="";var cmp=function(a,b){var x=val(a,sk),y=val(b,sk);return(x<y?-1:x>y?1:0)*sd};
    if(grp.checked){var by={};L.forEach(function(c){(by[c[0]]=by[c[0]]||[]).push(c)});Object.keys(by).sort(function(a,b){return AS.sp[a]<AS.sp[b]?-1:1}).forEach(function(k){var tr=mk("tr",null,"bbg"),td=mk("td",AS.sp[k]+" ("+by[k].length+")");td.colSpan=HD.length;td.scope="colgroup";tr.appendChild(td);tb.appendChild(tr);by[k].sort(cmp).forEach(function(c){tb.appendChild(row(c,M))})})}
    else L.sort(cmp).forEach(function(c){tb.appendChild(row(c,M))});
    cnt.textContent=L.length+" de "+AS.lib.length+" criaturas · verde = melhor nível da espécie · níveis zerados ficam em branco · toque num dino para abrir a ficha"}
  function spl(){var n={};AS.lib.forEach(function(c){n[c[0]]=(n[c[0]]||0)+1});spS.innerHTML="";var o=mk("option","Todas as espécies ("+AS.lib.length+")");o.value=-1;spS.appendChild(o);
    Object.keys(n).sort(function(a,b){return AS.sp[a]<AS.sp[b]?-1:1}).forEach(function(k){var x=mk("option",AS.sp[k]+" ("+n[k]+")");x.value=k;spS.appendChild(x)});spS.value=sel}
  [q,sx,cdf,grp].forEach(function(e){e.oninput=e.onchange=draw});
  (function(){var ub=g("bbuni");if(!ub)return;function ut(){ub.textContent=UNI?"🎨 Cor única ✓":"🎨 Cor única";ub.className=UNI?"pri":"";ub.setAttribute("aria-pressed",UNI?"true":"false")}ut();ub.onclick=function(){UNI=!UNI;try{localStorage.setItem("arkBibUni",UNI?"1":"0")}catch(e){}ut();draw()}})();spS.onchange=function(){sel=+spS.value;draw()};
  // leitura do arquivo exportado (JSON; formato exato ainda por confirmar)
  function norm(o){if(Array.isArray(o))o=o[o.length-1];if(o&&o.creatures&&Array.isArray(o.creatures))o=o.creatures[o.creatures.length-1];if(o&&o.creature)o=o.creature;if(!o||typeof o!=="object")return null;
    var spn=o.species||o.speciesName||o.speciesBlueprint||o.blueprintPath||o.blueprint||o.DinoClass||"";var lv=o.levelsWild||o.wildLevels||o.statLevels||o.levelsWildStats;var co=o.colors||o.colorIds||o.colorIDs||o.colorsIds;
    if(!spn||!Array.isArray(lv)||!Array.isArray(co))return{err:"chaves: "+Object.keys(o).slice(0,14).join(", ")};
    lv=lv.slice(0,12).map(Number);while(lv.length<12)lv.push(0);co=co.slice(0,6).map(Number);while(co.length<6)co.push(0);
    var s=o.sex;var f=(typeof s==="number")?s===2:/^f|fem/i.test(String(s||""));
    return{spn:String(spn),name:o.name||o.dinoName||o.tamedName||"(sem nome)",sex:f?2:1,lv:lv,co:co}}
  // arquivo .ini exportado pelo ASA (DinoExport_*.ini)
  function hex2(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
  function s2l(v){return v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055}
  function colId(r,gg,b){var best=0,bd=1e9;[[r,gg,b],[s2l(r),s2l(gg),s2l(b)]].forEach(function(t){var x=t.map(function(v){return Math.max(0,Math.min(1,v))*255});Object.keys(ASB_COL).forEach(function(id){var h=hex2(ASB_COL[id][1]),d=Math.pow(h[0]-x[0],2)+Math.pow(h[1]-x[1],2)+Math.pow(h[2]-x[2],2);if(d<bd){bd=d;best=+id}})});return best}
  function parseIni(t){var sec="",o={};t.split(/\r?\n/).forEach(function(l){l=l.trim();if(!l||l[0]===";")return;var m=/^\[(.+)\]$/.exec(l);if(m){sec=m[1];o[sec]=o[sec]||{};return}var i=l.indexOf("=");if(i>0&&sec)o[sec][l.slice(0,i).trim()]=l.slice(i+1).trim()});
    var d=o["Dino Data"];if(!d)return null;var nm=d.TamedName||d.DinoNameTag||"(sem nome)",cl=+d.CharacterLevel||0;
    var co=[0,0,0,0,0,0],cs=o["Colorization"]||{};for(var k=0;k<6;k++){var m2=/R=([\-\d.]+),G=([\-\d.]+),B=([\-\d.]+)/.exec(cs["ColorSet["+k+"]"]||"");if(m2)co[k]=colId(+m2[1],+m2[2],+m2[3])}
    var lv=[0,0,Math.max(0,cl-1),0,0,0,0,0,0,0,0,0],map={H:0,S:1,W:7,D:8},got=0,re=/\b([HSWD])\s?(\d+)\b/g,mm;while((mm=re.exec(nm))){lv[map[mm[1]]]=+mm[2];got++}
    var info=[];if(d.TamerString)info.push("Domador: "+d.TamerString);if(d.ImprinterName)info.push("Imprint: "+d.ImprinterName+" "+Math.round((+d.DinoImprintingQuality||0)*100)+"%");if(cl)info.push("Nível "+cl);
    return{id:d.DinoID1&&d.DinoID2?d.DinoID1+"-"+d.DinoID2:"",spn:d.DinoNameTag||d.DinoClass||"",cls:d.DinoClass||"",name:nm,sex:/true/i.test(d.bIsFemale||"")?2:1,lv:lv,co:co,info:info.join(" · "),warn:got?"":"Níveis de HP/Stamina/Peso/Dano não vêm no arquivo exportado; o app só os lê quando o nome do dino traz o padrão H91 S0 W0 D270."}}
  var SBO=true;try{SBO=localStorage.getItem("arkBibSb")!=="0"}catch(e){}
  g("bbsbo").checked=SBO;g("bbsbo").onchange=function(){SBO=g("bbsbo").checked;try{localStorage.setItem("arkBibSb",SBO?"1":"0")}catch(e){}};
  var AUTO=true,batch=[];try{AUTO=localStorage.getItem("arkBibAuto")!=="0"}catch(e){}
  g("bbauto").checked=AUTO;g("bbauto").onchange=function(){AUTO=g("bbauto").checked;try{localStorage.setItem("arkBibAuto",AUTO?"1":"0")}catch(e){}};
  function isDup(c){var sp=spIdx(c.spn);if(sp<0&&c.cls)sp=spIdx(c.cls);var lv=JSON.stringify(c.lv),co=JSON.stringify(c.co);
    return AS.lib.some(function(d){if(c.id&&d[6]===c.id)return true;return d[0]===sp&&d[1]===c.name&&d[2]===c.sex&&JSON.stringify(d[3])===lv&&JSON.stringify(d[4])===co})}
  function flush(){if(!batch.length)return;var add=[],rep=[];batch.forEach(function(c){if(isDup(c))rep.push(c);else{addOne(c,true);add.push(fresh)}});var names=add.map(function(e){return e}),bc=batch.slice();batch=[];
    spl();draw();nv.hidden=false;nv.innerHTML="";var h=mk("b",(add.length?"✔ "+add.length+" dino"+(add.length>1?"s":"")+" adicionado"+(add.length>1?"s":"")+" à biblioteca":"Nenhum dino novo")+(rep.length?" · "+rep.length+" repetido"+(rep.length>1?"s":"")+" ignorado"+(rep.length>1?"s":""):""));h.style.display="block";nv.appendChild(h);
    var ls=mk("div",null);ls.style.cssText="font-size:.82rem;margin-top:4px";bc.forEach(function(c){var d=rep.indexOf(c)>=0,r=mk("div",(d?"↷ repetido: ":"+ ")+c.name+" · "+(AS.sp[spIdx(c.spn)]||c.spn)+" · "+(c.sex===1?"♂":"♀"));if(d)r.style.opacity=".6";ls.appendChild(r)});nv.appendChild(ls);
    if(add.length){var un=mk("button","Desfazer");un.style.cssText="width:auto;min-height:0;padding:6px 12px;margin-top:8px";un.onclick=function(){AS.lib=AS.lib.filter(function(e){return add.indexOf(e)<0});try{localStorage.setItem("arkAsb",JSON.stringify(AS))}catch(x){}try{xinit()}catch(x){}try{cmInit()}catch(x){}fresh=null;spl();draw();nv.hidden=true};nv.appendChild(un)}
    wl.textContent="Última leitura: "+new Date().toLocaleTimeString("pt-BR");try{window.goTab("bib",true)}catch(x){}try{tb.querySelector(".bbfr").scrollIntoView({block:"center"})}catch(x){}}
  var QN=0;
  function addOne(c,noDraw){var sp=spIdx(c.spn);if(sp<0&&c.cls)sp=spIdx(c.cls);var s2=sp<0?AS.sp.push(c.spn.replace(/_Character.*$/i,"").replace(/_/g," "))-1:sp,e=[s2,c.name,c.sex,c.lv,c.co,0];if(c.id)e[6]=c.id;AS.lib.push(e);try{localStorage.setItem("arkAsb",JSON.stringify(AS))}catch(x){}try{xinit()}catch(x){}try{cmInit()}catch(x){}fresh=e;sel=s2;if(!noDraw){spl();draw();try{tb.querySelector(".bbfr").scrollIntoView({block:"center"})}catch(x){}}}
  function qhead(){var old=nv.querySelector(".bbqh");if(old)old.remove();var cs=nv.querySelectorAll(".bbcard");if(!cs.length){nv.hidden=true;return}
    if(cs.length>1){var h=mk("div",null,"bbqh");h.style.cssText="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px";h.appendChild(mk("b",cs.length+" dinos exportados"));var all=mk("button","Adicionar todos ("+cs.length+")","pri"),clr=mk("button","Ignorar todos");all.style.cssText=clr.style.cssText="width:auto;min-height:0;padding:6px 12px";
      all.onclick=function(){[].slice.call(nv.querySelectorAll(".bbcard")).forEach(function(k){addOne(k._c,true);k.remove()});spl();draw();qhead();try{tb.querySelector(".bbfr").scrollIntoView({block:"center"})}catch(x){}};clr.onclick=function(){nv.innerHTML="";nv.hidden=true};h.appendChild(all);h.appendChild(clr);nv.insertBefore(h,nv.firstChild)}}
  function arrive(c,auto,nome,keep){var sp=spIdx(c.spn);if(sp<0&&c.cls)sp=spIdx(c.cls);var lib=sp<0?[]:AS.lib.filter(function(d){return d[0]===sp});
    var own={};lib.forEach(function(d){d[4].forEach(function(x){if(x>0)own[x]=1})});var nw=c.co.filter(function(x,k){return x>0&&!own[x]&&c.co.indexOf(x)===k});
    if(!keep)nv.innerHTML="";nv.hidden=false;var cd2=mk("div",null,"bbcard");cd2._c=c;cd2.style.cssText="border-top:1px solid var(--bd);padding-top:8px;margin-top:8px";nv.appendChild(cd2);
    cd2.appendChild(mk("small",(auto?"Nova exportação detectada · ":"Última exportação · ")+new Date().toLocaleTimeString("pt-BR")+(nome?" · "+nome:"")));
    var b=mk("b",c.name+" · "+(sp<0?c.spn:AS.sp[sp])+" · "+(c.sex===1?"macho":"fêmea"));b.style.display="block";cd2.appendChild(b);if(c.info)cd2.appendChild(mk("small",c.info));if(c.warn){var w=mk("div",c.warn);w.style.cssText="font-size:.8rem;margin:4px 0;color:#d98a00";cd2.appendChild(w)}
    var gd=mk("div",null,"bbcmp");SH.forEach(function(i){var best=0;lib.forEach(function(d){best=Math.max(best,d[3][i])});var v=c.lv[i]||0,d=mk("div");d.appendChild(mk("small",SN[i]));d.appendChild(document.createTextNode(" "+v+(sp>=0?" (sua melhor: "+best+")":"")));if(v>best&&sp>=0)d.style.background="#00d80044";gd.appendChild(d)});cd2.appendChild(gd);
    var cw=mk("div");cw.style.cssText="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0";c.co.forEach(function(id,k){if(id>0){var x=ASB_COL[id]||["#"+id,"#888"],e=mk("span",id,"bbchip");e.style.background=x[1];e.style.color=tc(x[1]);e.title="região "+k+" · "+cn(id);cw.appendChild(e)}});cd2.appendChild(cw);
    if(isDup(c))cd2.appendChild(mk("div","Este dino já está na biblioteca","bbbd rp"));cd2.appendChild(mk("div",sp<0?"Espécie nova na biblioteca":nw.length?"Cor nova: "+nw.map(function(x){return x+" "+cn(x)}).join(", "):"Você já tem todas essas cores nessa espécie","bbbd "+(sp<0||nw.length?"nv":"rp")));
    var rw=mk("div");rw.style.cssText="display:flex;gap:8px;margin-top:8px";var ad=mk("button","Adicionar à biblioteca","pri"),ig=mk("button","Ignorar");ad.style.cssText=ig.style.cssText="width:auto;min-height:0;padding:7px 12px";
    ad.onclick=function(){addOne(c);cd2.remove();qhead()};ig.onclick=function(){cd2.remove();qhead()};rw.appendChild(ad);rw.appendChild(ig);cd2.appendChild(rw);qhead();
    wl.textContent="Última leitura: "+new Date().toLocaleTimeString("pt-BR");try{window.goTab("bib",true)}catch(x){}}
  function handle(txt,mt,nome,auto,keep){var o=null,c=null;if(/\[Dino Data\]/.test(txt))c=parseIni(txt);else{try{o=JSON.parse(txt)}catch(e){}c=o&&norm(o)}if(!c||c.err){nv.hidden=false;nv.innerHTML="";nv.appendChild(mk("b","Não reconheci o formato do arquivo "+(nome||"")));nv.appendChild(mk("div",c&&c.err?c.err:"Não é um arquivo de exportação de dino (.ini) nem um JSON de criatura."));return}if(auto&&AUTO){batch.push(c);return}arrive(c,auto,nome,keep)}
  g("bbfile").onchange=function(e){var fs=[].slice.call(e.target.files);if(!fs.length)return;var f=fs.sort(function(a,b){return b.lastModified-a.lastModified})[0],r=new FileReader();r.onload=function(){handle(r.result,f.lastModified,f.name,false)};r.readAsText(f);e.target.value=""};
  var lastTxt=null,got={};
  g("bbult").onclick=function(){if(lastTxt)handle(lastTxt.t,lastTxt.m,lastTxt.n,false,false);else if(srv)wl.textContent="Nenhum arquivo de exportação encontrado na pasta.";else g("bbfile").click()};
  // pacote do PC: servidor.py vigia a pasta e entrega TODOS os arquivos novos (vários dinos de uma vez)

  // Smart Breeding: abrir o programa e sincronizar a biblioteca (.asb) sempre que ele for salvo
  var sy=g("bbsy"),sl=g("bbsl"),asbSeen=0,asbPend=0,asbBusy=false;try{asbSeen=+localStorage.getItem("arkAsbSeen")||0}catch(e){}
  function slog(t){var d=mk("div",new Date().toLocaleTimeString("pt-BR")+" · "+t);sl.insertBefore(d,sl.firstChild);while(sl.children.length>4)sl.removeChild(sl.lastChild)}
  window.bibRefresh=function(){sel=-1;spl();draw()};window.bibDraw=draw;
  g("bbab").onclick=function(){if(!srv){slog("Abrir o Smart Breeding só funciona no pacote do PC (Abrir-ARK.bat).");return}slog("Pedindo ao PC para abrir o Smart Breeding…");fetch("/sb-abrir",{method:"POST"}).then(function(r){return r.json()}).then(function(d){slog(d.ok?"Smart Breeding aberto com a sua biblioteca.":"Não consegui abrir: "+(d.erro||"erro"))}).catch(function(){slog("Não consegui falar com o servidor do PC.")})};
  g("bbsc2").onclick=function(){fetch("/sb-config",{method:"POST",body:JSON.stringify({sb_exe:g("bbex").value.trim().replace(/^"|"$/g,""),asb:g("bbas").value.trim().replace(/^"|"$/g,"")})}).then(function(){asbSeen=0;asbPend=0;slog("Caminhos salvos.")})};
  function asbPoll(a){if(!a)return;g("bbsc").style.display="flex";if(!g("bbex").value&&a.exe)g("bbex").value=a.exe;if(!g("bbas").value&&a.caminho)g("bbas").value=a.caminho;
    if(!a.caminho){sy.textContent="Sincronização: informe o caminho do .asb abaixo";return}if(!a.ok){sy.textContent="Arquivo .asb não encontrado: "+a.caminho;return}
    sy.textContent="Sincronização com "+a.caminho.split(/[\\/]/).pop()+": ativa · "+AS.lib.length+" criaturas";
    if(a.mtime===asbSeen||asbBusy)return;
    if(asbPend!==a.mtime){asbPend=a.mtime;return} // espera o arquivo parar de mudar (Smart Breeding ainda gravando)
    asbBusy=true;var antes=AS.lib.length;fetch("/asb",{cache:"no-store"}).then(function(r){return r.json()}).then(function(d){if(!d.texto)throw new Error("vazio");var o=asbLoad(d.texto,a.caminho.split(/[\\/]/).pop(),true);asbSeen=a.mtime;try{localStorage.setItem("arkAsbSeen",String(asbSeen))}catch(e){}try{xinit()}catch(e){}try{cmInit()}catch(e){}window.bibRefresh();
        slog("Smart Breeding salvou o .asb: biblioteca recarregada ("+o.n+" criaturas"+(o.n!==antes?", "+(o.n>antes?"+":"")+(o.n-antes):"")+(o.keep?", "+o.keep+" do app mantidas":"")+")");try{ring("Biblioteca",".asb atualizado ("+o.n+" criaturas)",true)}catch(e){}})
      .catch(function(e){slog("Não consegui ler o .asb: "+e.message)}).then(function(){asbBusy=false})}
  function poll(){fetch("/exportacao?desde="+Math.max(0,seen-3000),{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){srv=true;g("bbcfg").style.display="flex";asbPoll(d.asb);
      if(SBO){wp.textContent="Biblioteca atualizada só pelo Smart Breeding (.asb).";return}
      if(!d.pasta){wp.textContent="Pasta de exportação não definida. Digite o caminho abaixo.";return}
      wp.textContent=d.ok?"Vigiando: "+d.pasta:"Pasta não encontrada: "+d.pasta;
      if(d.ultimo)lastTxt={t:d.ultimo.texto,m:d.ultimo.mtime,n:d.ultimo.nome};
      if(!base){base=true;if(!seen){seen=Date.now();try{localStorage.setItem("arkBibSeen",String(seen))}catch(e){}return}}
      var n=0;(d.novos||[]).forEach(function(f){var k=f.nome+"|"+f.mtime;if(got[k]||f.mtime<=seen-3000)return;got[k]=1;n++;if(f.mtime>seen)seen=f.mtime;handle(f.texto,f.mtime,f.nome,true,true)});flush();
      if(n){try{localStorage.setItem("arkBibSeen",String(seen))}catch(e){}try{ring("Exportação",n+" dino"+(n>1?"s":"")+" exportado"+(n>1?"s":""),true)}catch(x){}}})
    .catch(function(){if(!srv)wp.textContent="Leitura automática só no pacote do PC (Abrir-ARK.bat). Aqui use \"Escolher arquivo exportado\"."})}
  g("bbsv").onclick=function(){fetch("/exportacao-pasta",{method:"POST",body:g("bbpa").value.trim()}).then(function(){base=false;seen=Date.now();got={};poll()})};
  if(/^https?:$/.test(location.protocol)){if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)){poll();setInterval(poll,1500)}else{/* fora do PC: testa uma vez; só fica lendo se o pacote do PC responder (evita gastar bateria e dados no celular) */fetch("/exportacao?desde=0",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(){poll();setInterval(poll,1500)}).catch(function(){wp.textContent="Leitura automática só no pacote do PC (Abrir-ARK.bat). Aqui use \"Escolher arquivo exportado\"."})}}else wp.textContent="Leitura automática só no pacote do PC (Abrir-ARK.bat). Aqui use \"Escolher arquivo exportado\".";
  spl();draw()
})();

/* Hoje: central do dia — o que precisa de atenção agora, com ação na própria aba.
   Usa só dados que o site já guarda: criação (R), bases/decay (BS), vigia (VG),
   lojas (LJ), resgates (RS), estoque (EST) e taxas/eventos (eff/nxtB). */
(function(){
  var H=[];try{H=JSON.parse(localStorage.getItem("arkImpHist")||"[]")}catch(e){}
  function sh(){try{localStorage.setItem("arkImpHist",JSON.stringify(H.slice(-300)))}catch(e){}}
  /* registra o imprint ANTES de zerar o cronômetro: é o que alimenta o histórico */
  window.impLog=function(r){try{sync(r);H.push({n:(r.l?r.l+" ":"")+r.n,t:Date.now(),late:Math.max(0,-(r.rem||0)),pc:pcOf(r)});sh()}catch(e){}};
  window.hjImpDone=function(r){sync(r);window.impLog(r);r.ip=Math.min(100,(r.ip||0)+pcOf(r));r.done++;r.rem=ivOf(r)*60000;sr();rb();rt();window.hjHist();plan()};
  window.hjRenew=function(b){b.pr=b.r;b.pe=b.e;b.pd=b.d;b.d=MD[b.mt]||b.d;b.r=Date.now();b.e=b.r+b.d;sbs();BSD=true;rd();plan()};
  function hh(t){var d=new Date(t);return (d.getHours()<10?"0":"")+d.getHours()+":"+(d.getMinutes()<10?"0":"")+d.getMinutes()}
  function lt(ms){var m=Math.round(Math.abs(ms)/60000);if(m<1)return"agora";if(m<60)return m+"min";var h=Math.floor(m/60);if(h<48)return h+"h"+(m%60?" "+(m%60)+"min":"");return Math.floor(h/24)+"d "+(h%24)+"h"}
  function when(t){var now=new Date(),d=new Date(t),a=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime(),b=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),dd=Math.round((b-a)/864e5);
    return (dd===0?"hoje":dd===1?"amanhã":dd===-1?"ontem":DN[d.getDay()]+" "+("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2))+" às "+hh(t)}
  function pct(r){return r.T1>0?Math.min(100,r.accM/(r.T1*60000)*100):0}
  function phase(p){return p<10?"bebê (come na mão)":p<50?"juvenil (come no cocho)":"adolescente"}
  function diet(r){var l=null;try{l=L.filter(function(x){return x.n===r.n})[0]}catch(e){}
    if(!l)return"";return l.d==="C"?"carnívoro":l.d==="H"?"herbívoro":l.d==="O"?"onívoro":"comida: conferir no jogo"}
  function toPct(r,p){var need=p/100*r.T1*60000-r.accM;if(need<=0)return 0;if(!r.run)return Infinity;
    try{var t=Date.now(),tot=0,n=0;while(need>0&&n++<200){var m=eff(t),nb=nxtB(t),dt=need/m.mat;if(t+dt<=nb)return tot+dt;need-=(nb-t)*m.mat;tot+=nb-t;t=nb}return tot+need/eff(t).mat}catch(e){return need}}
  function go(tab){try{window.goTab(tab)}catch(e){}}
  function sec(el,tit){var tt=mk("b",tit);tt.className="hj-tit";el.appendChild(tt)}
  var confirmKey="",confirmAt=0;
  function actBtn(txt,fn,cls){var b=mk("button",txt,"hj-act"+(cls?" "+cls:""));b.onclick=fn;return b}

  function collect(now){
    var ev=[];
    R.forEach(function(r){try{sync(r)}catch(e){}if(r.T1<=0||r.accM>=r.T1*60000)return;
      var nome=(r.l?r.l+" · ":"")+r.n,p=pct(r);
      if(!r.noImp&&r.run&&r.rem<1728e5)ev.push({t:now+r.rem,k:"i",r:r,sev:r.rem<=0?0:r.rem<36e5?1:2,
        tit:"🥚 Imprint · "+nome,
        sub:(r.rem<=0?"pronto há "+lt(r.rem):"em "+lt(r.rem)+" ("+when(now+r.rem)+")")+" · "+Math.round(p)+"% de maturação · imprint em "+Math.round(r.ip||0)+"%"});
      if(!r.noImp&&r.run){var iv2=ivOf(r)*60000,t2=r.rem+iv2;
        if(t2>0&&t2<1728e5&&r.accM+t2*eff(now).mat<r.T1*60000)ev.push({t:now+t2,k:"i2",r:r,sev:3,
          tit:"🥚 Imprint seguinte · "+nome,sub:"em "+lt(t2)+" ("+when(now+t2)+") — já deixa o alarme pensado"})}
      if(!r.noImp&&!r.run&&r.rem<=0)ev.push({t:now,k:"p",r:r,sev:2,tit:"🧊 Guardado com imprint pronto · "+nome,
        sub:"está na cryopod/pausado com o imprint esperando — ao soltar, faça o care"});
      var tj=toPct(r,10);if(r.run&&tj>0&&tj<432e5)ev.push({t:now+tj,k:"j",r:r,sev:3,tit:"🍼 Vira juvenil · "+nome,sub:"em "+lt(tj)+" ("+when(now+tj)+") — passa a comer sozinho no cocho"});
      var ta=toPct(r,100);if(r.run&&ta>0&&ta<864e5)ev.push({t:now+ta,k:"a",r:r,sev:3,tit:"🎉 Fica adulto · "+nome,sub:"em "+lt(ta)+" ("+when(now+ta)+")"});
    });
    BS.forEach(function(b){if(!b.e)return;var m=b.e-now;if(m>1728e5)return;
      ev.push({t:b.e,k:"d",b:b,sev:m<=0?0:m<36e5?1:2,tit:"🏠 Decay · "+bsLabel(b),
        sub:m<=0?"venceu há "+lt(m)+" — confira no jogo se ainda está de pé":"cai em "+lt(m)+" ("+when(b.e)+"). Visite a base para renovar."})});
    try{VG.forEach(function(v){if(!v.e)return;var m=v.e-now;if(m>1728e5||m<-216e5)return;
      ev.push({t:v.e,k:"v",sev:m<=0?0:m<36e5?1:2,tit:"🔭 Base vigiada · "+vgLbl(v),
        sub:m<=0?"já pode ter caído — vale ir olhar":"cai em "+lt(m)+" ("+when(v.e)+")"})})}catch(e){}
    ev.sort(function(a,b){return a.sev-b.sev||a.t-b.t});
    return ev;
  }

  /* agrupa avisos iguais: mesma espécie + mesmo tipo viram uma linha só,
     com a quantidade e o próximo horário (o item mais cedo manda na ação) */
  function groupEv(ev){
    var map={},out=[];
    ev.forEach(function(e){
      var sp=e.r?e.r.n:(e.k==="d"?"bases":e.k==="v"?"vigiadas":"");
      var key=e.k+"|"+sp,o=map[key];
      if(!o){o=map[key]={k:e.k,sp:sp,sev:e.sev,t:e.t,items:[e],tit:e.tit,sub:e.sub,r:e.r,b:e.b};out.push(o)}
      else{o.items.push(e);o.sev=Math.min(o.sev,e.sev);
        if(e.t<o.t){o.t=e.t;o.tit=e.tit;o.sub=e.sub;o.r=e.r;o.b=e.b}}
    });
    out.forEach(function(o){
      var n=o.items.length;if(n<2)return;
      var pre=o.tit.split(" · ")[0];
      o.tit=pre+" · "+(o.r?o.sp:o.k==="d"?"bases":"bases vigiadas")+" ×"+n;
      var last=Math.max.apply(null,o.items.map(function(e){return e.t}));
      o.sub=n+(o.r?" bebês":" bases")+" · próximo: "+o.sub+
        (last-o.t>36e5?" · último "+when(last):"");
    });
    out.sort(function(a,b){return a.sev-b.sev||a.t-b.t});
    return out;
  }

  function top(now,ev){
    var el=g("hjtop");if(!el)return;el.innerHTML="";
    ev=groupEv(ev);
    var urg=ev.filter(function(e){return e.sev<=1}).length;
    var babies=R.filter(function(r){return r.T1>0&&r.accM<r.T1*60000});
    var mao=babies.filter(function(r){return r.run&&pct(r)<10}).length;
    var bases=BS.filter(function(b){return b.e&&b.e-now<1728e5}).length;
    var prox=ev.filter(function(e){return e.t>now}).sort(function(a,b){return a.t-b.t})[0];
    var chips=[[urg?urg:"✓",urg?"precisa de atenção agora":"nada urgente agora"],
      [prox?hh(prox.t):"—",prox?"próximo: "+prox.tit.replace(/^[^ ]+ /,""):"sem compromisso em 48h"],
      [babies.length,"bebê"+(babies.length===1?"":"s")+" crescendo"+(mao?" · "+mao+" comendo na mão":"")],
      [bases,"base"+(bases===1?"":"s")+" com decay em 48h"]];
    var grid=mk("div",null,"hj-chips");
    chips.forEach(function(c,i){var d=mk("div",null,"hj-chip"+(i===0&&urg?" hj-chip-urg":""));
      d.appendChild(mk("div",String(c[0]),"hj-chip-n"));d.appendChild(mk("div",c[1],"hj-chip-l"));grid.appendChild(d)});
    el.appendChild(grid);
    try{var e=eff(now),nb=nxtB(now),tx=mk("div",null,"hj-taxa");
      tx.textContent="⚡ "+(e.name||"Taxas normais")+" · maturação "+e.mat+"× · chocar "+e.hat+"× · imprint a cada "+fmt(e.iv)+
        (nb<Infinity&&!(e.name&&/^Taxas oficiais/.test(e.name))?" · muda "+when(nb):"");
      el.appendChild(tx)}catch(x){}
  }

  function plan(){
    var el=g("hjp");if(!el)return;var now=Date.now(),ev=collect(now);
    top(now,ev);babies(now);
    el.innerHTML="";sec(el,"Precisa de atenção (próximas 48h)");
    if(!ev.length){
      el.appendChild(mk("div","Tudo tranquilo por aqui: nenhum imprint, decay ou base vigiada vencendo nas próximas 48h.","hj-ok"));
      var at=mk("div",null,"hj-atalhos");
      [["🥚 Começar uma criação","dinos"],["🧮 Calculadora de comida","dinos"],["🏠 Conferir bases e decay","srv"],["🛒 Ver lojas","loja"]].forEach(function(a){
        at.appendChild(actBtn(a[0],function(){go(a[1])}))});
      el.appendChild(at);sum(now);return;
    }
    var gev=groupEv(ev);
    gev.slice(0,10).forEach(function(e){
      var row=mk("div",null,"hj-item hj-sev"+e.sev),tx=mk("div",null,"hj-item-tx");
      tx.appendChild(mk("b",e.tit));tx.appendChild(mk("small",e.sub));row.appendChild(tx);
      if(e.k==="i"&&e.r.rem<=9e5)row.appendChild(actBtn(e.items.length>1?"Imprint feito (próximo)":"Imprint feito",function(){window.hjImpDone(e.r)},"hj-act-ok"));
      else if(e.k==="d"){var key="d"+e.b.e;
        row.appendChild(actBtn(confirmKey===key&&now-confirmAt<6000?"Confirmar: visitei a base":"Visitei · renovar",function(){
          if(confirmKey===key&&Date.now()-confirmAt<6000){confirmKey="";window.hjRenew(e.b)}
          else{confirmKey=key;confirmAt=Date.now();plan()}}))}
      else if(e.k==="v")row.appendChild(actBtn("Ver bases",function(){go("srv")}));
      else row.appendChild(actBtn("Ver",function(){go("dinos")}));
      el.appendChild(row);
    });
    if(gev.length>10)el.appendChild(mk("small","…e mais "+(gev.length-10)+" aviso(s) nas próximas 48h. Veja em Dinos e Bases."));
    var h=new Date().getHours();
    if(h>=21&&ev.some(function(e){return e.k==="i"&&new Date(e.t).getHours()<7}))
      el.appendChild(mk("div","🌙 Tem imprint para a madrugada: confira se o aparelho vai estar com som ligado.","hj-item hj-sev2"));
    sum(now);
  }

  function babies(now){
    var el=g("hjbb");if(!el)return;el.innerHTML="";
    var list=R.filter(function(r){try{sync(r)}catch(e){}return r.T1>0&&r.accM<r.T1*60000});
    if(!list.length)return;
    sec(el,"Bebês crescendo ("+list.length+")");
    var groups={};
    list.forEach(function(r){var p=pct(r),k=r.n+"|"+(r.run?phase(p):"guardado");
      var o=groups[k]=groups[k]||{n:r.n,c:0,pmin:101,pmax:-1,run:0,mao:0,nextI:Infinity,nextA:Infinity,diet:diet(r)};
      o.c++;o.pmin=Math.min(o.pmin,p);o.pmax=Math.max(o.pmax,p);
      if(r.run){o.run++;if(p<10)o.mao++;if(!r.noImp)o.nextI=Math.min(o.nextI,r.rem);o.nextA=Math.min(o.nextA,toPct(r,100))}});
    Object.keys(groups).sort(function(a,b){return groups[a].nextI-groups[b].nextI}).slice(0,8).forEach(function(k){
      var o=groups[k],row=mk("div",null,"hj-item"+(o.mao?" hj-sev1":"")),tx=mk("div",null,"hj-item-tx");
      tx.appendChild(mk("b","🥚 "+o.n+(o.c>1?" ×"+o.c:"")+" · "+Math.round(o.pmin)+(o.c>1&&Math.round(o.pmax)!==Math.round(o.pmin)?"–"+Math.round(o.pmax):"")+"%"));
      var sub=[];
      if(o.mao)sub.push(o.mao+" comendo na mão"+(o.diet?" ("+o.diet+")":""));
      else if(o.run)sub.push(phase(o.pmin)+(o.diet?" · "+o.diet:""));
      if(o.c>o.run)sub.push((o.c-o.run)+" guardado(s) na cryopod");
      if(o.nextI<Infinity)sub.push("próximo imprint "+(o.nextI<=0?"agora":"em "+lt(o.nextI)));
      if(o.nextA<Infinity)sub.push("adulto em "+lt(o.nextA));
      tx.appendChild(mk("small",sub.join(" · ")));row.appendChild(tx);
      row.appendChild(actBtn("Ver",function(){go("dinos")}));el.appendChild(row);
    });
  }

  /* resumo: uma linha por assunto, um toque leva para a aba certa */
  function sum(now){
    var el=g("hjs");if(!el)return;now=now||Date.now();var L=[];
    var bs=BS.filter(function(b){return b.e}),nb=bs.map(function(b){return b.e}).filter(function(t){return t>now}).sort(function(a,b){return a-b})[0],
        venc=bs.filter(function(b){return b.e<=now}).length;
    if(BS.length)L.push(["srv","🏠 Bases: "+BS.length+" ("+bs.length+" com timer)"+(venc?", "+venc+" com decay vencido":nb?", a próxima cai em "+lt(nb-now)+" ("+when(nb)+")":"")]);
    try{var vg=VG.filter(function(v){return v.e&&v.e>now-216e5});if(vg.length){var nv=Math.min.apply(null,vg.map(function(v){return v.e}));
      L.push(["srv","🔭 Bases vigiadas: "+vg.length+", a próxima cai "+(nv<=now?"agora":"em "+lt(nv-now))])}}catch(e){}
    var wv=Object.keys(LJ.cs||{}).filter(function(id){var x=LJ.cs[id];return x.en&&x.c>0&&isW(x.n,x.d)}).length,
        nw=(LJ.hist||[]).filter(function(h){return now-h.t<864e5}).length;
    if(wv||nw)L.push(["loja","🛒 Lojas: "+(wv?wv+" dino"+(wv>1?"s":"")+" vigiado"+(wv>1?"s":"")+" à venda":"nenhum vigiado à venda")+(nw?" · "+nw+" novidade"+(nw>1?"s":"")+" hoje":"")]);
    var pr=RS.filter(function(r){return !r.r}).length;if(pr)L.push(["loja","🎁 Resgates a receber: "+pr]);
    try{var farm=window.arkEstoqueBasesResumo?window.arkEstoqueBasesResumo():"";if(farm)L.push(["est",farm])}catch(e){}
    try{var baixo=Object.keys(EST).filter(function(k){return EST[k]&&EST[k].q<5000}).sort(function(a,b){return EST[a].q-EST[b].q});
      if(baixo.length){var tmin=Math.min.apply(null,baixo.map(function(k){return EST[k].t||now}));L.push(["est","📦 Estoque baixo: "+baixo.slice(0,3).map(function(k){return k+" ("+EST[k].q.toLocaleString("pt-BR")+")"}).join(", ")+(baixo.length>3?" e mais "+(baixo.length-3):"")+(now-tmin>864e5?" · leitura de "+lt(now-tmin)+" atrás":"")])}}catch(e){}
    try{var tot=0;Object.keys(PRON||{}).forEach(function(k){tot+=(+PRON[k].may||0)+(+PRON[k].maya||0)});
      var grupos={};(COF||[]).forEach(function(x){if(["venda","filhote","cor"].indexOf(x.t)>=0)return;
        var k=cofKey(x);grupos[k]=grupos[k]||{};grupos[k][x.v]=1});
      var falta=Object.keys(grupos).filter(function(k){return Object.keys(grupos[k]).length<3}).length;
      if((COF||[]).length||tot)L.push(["srv","🧰 Cofres: "+(COF||[]).length+" registrados"+(falta?" · "+falta+" falta"+(falta>1?"m":"")+" espelhar":" · tudo espelhado")+(tot?" · "+tot+" prontos (May+Maya)":"")])}catch(e){}
    var key=L.map(function(x){return x[1]}).join("|");if(el.dataset.k===key)return;el.dataset.k=key;el.innerHTML="";
    if(!L.length)return;
    sec(el,"Resumo do dia");
    L.forEach(function(x){var b=mk("button",x[1]+"  ›","hjsb");b.onclick=function(){go(x[0])};el.appendChild(b)});
  }
  function hist(){var el=g("hjhl");if(!el)return;el.innerHTML="";
    if(!H.length){el.appendChild(mk("small","Ainda sem registros. Cada vez que você tocar em “Imprint feito” o app anota aqui."));return}
    var by={};H.forEach(function(x){var o=by[x.n]=by[x.n]||{n:0,late:0,lt:0,pc:0};o.n++;o.pc+=x.pc;if(x.late>0){o.lt++;o.late+=x.late}});
    Object.keys(by).sort(function(a,b){return by[b].n-by[a].n}).forEach(function(k){var o=by[k],r=R.filter(function(y){return (y.l?y.l+" ":"")+y.n===k})[0];
      var row=mk("div",null,"hr");row.appendChild(mk("span",k+" · "+o.n+" feito"+(o.n>1?"s":"")+(o.lt?" · "+o.lt+" atrasado"+(o.lt>1?"s":"")+" (média "+lt(o.late/o.lt)+")":" · sem atrasos")));row.appendChild(mk("span",r?Math.round(r.ip||0)+"%":"≈"+Math.round(o.pc)+"%","ht"));el.appendChild(row)});
    var hrs={};H.forEach(function(x){if(x.late>300000){var h=new Date(x.t-x.late).getHours();hrs[h]=(hrs[h]||0)+1}});var top=Object.keys(hrs).sort(function(a,b){return hrs[b]-hrs[a]}).slice(0,3);
    if(top.length){var n=mk("div","Horários em que mais atrasa: "+top.map(function(h){return h+"h ("+hrs[h]+")"}).join(", ")+".");n.style.cssText="font-size:.85rem;margin-top:6px";el.appendChild(n)}
    var cl=mk("button","Limpar histórico");cl.style.cssText="width:auto;min-height:0;padding:6px 12px;margin-top:8px";var cf=false;cl.onclick=function(){if(!cf){cf=true;cl.textContent="Toque de novo para apagar";setTimeout(function(){cf=false;cl.textContent="Limpar histórico"},4000);return}H=[];sh();hist()};el.appendChild(cl)}
  function lnews(){var el=g("hjn");if(!el)return;el.innerHTML="";var now=Date.now(),H=(LJ.hist||[]).filter(function(h){return h&&h.t&&now-h.t<6048e5}).slice(0,5);if(!H.length)return;
    sec(el,"Novidades nas lojas");
    H.forEach(function(h){var m=Math.round((now-h.t)/60000),a=m<1?"agora":m<60?"há "+m+" min":m<1440?"há "+Math.floor(m/60)+"h":"há "+Math.floor(m/1440)+"d";
      var d=mk("div",(h.w?"⭐ ":"")+h.n+" · "+h.k.replace(/ · desde a última visita/,"")+" · "+h.l.replace("Loja ","")+" · "+a,"pl"+(h.w?" pw":""));el.appendChild(d)})}
  window.hjNews=lnews;lnews();window.hjPlan=plan;window.hjHist=hist;plan();hist();setInterval(function(){if(!document.hidden){plan();lnews()}},15000)
})();

/* Cópias automáticas dos dados (ficam só neste aparelho, no IndexedDB): antes de cada sincronização que muda algo e a cada versão nova do site */
(function(){
  var APPV="2.19.2",MAX=2,DBP=null; /* Flavio 29/12/2026: so a ultima copia automatica e a anterior */
  var KL={arkAsb:"biblioteca",arkAsbSel:"seleção de espécies",arkLoja:"lojas",arkBases2:"bases",arkBases:"bases",arkSched:"agenda",arkSave:"saves",arkRaise:"criação",arkCustom:"personalizações",arkRates:"taxas",arkDecay:"decay",arkVigia:"vigia de bases",arkSrvSt:"servidores",arkSrvH:"histórico dos servidores",arkRes:"recursos",arkOnde:"onde estão os dinos",arkCofres:"cofres-espelho",arkProntos:"prontos por espécie",arkImpHist:"histórico de importação"};window.arkKL=function(ks){var o=[];ks.forEach(function(k){var l=KL[k]||"outros dados";if(o.indexOf(l)<0)o.push(l)});return o.join(", ")};
  function db(){return DBP||(DBP=new Promise(function(ok,no){var r=indexedDB.open("arkBackups",1);r.onupgradeneeded=function(){r.result.createObjectStore("b",{keyPath:"t"})};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}))}
  function keys(){var a=(typeof BK!=="undefined"?BK:[]).concat(["arkRes","arkImpHist"]);return a.filter(function(k,i){return a.indexOf(k)===i})}
  function snap(){var v={};keys().forEach(function(k){var x=localStorage.getItem(k);if(x!=null)v[k]=x});return v}
  function put(rec){return db().then(function(d){return new Promise(function(ok){var tx=d.transaction("b","readwrite"),st=tx.objectStore("b");st.put(rec);
    var q=st.getAllKeys();q.onsuccess=function(){var ks=q.result.sort(function(a,b){return a-b});while(ks.length>MAX)st.delete(ks.shift())};tx.oncomplete=function(){ok()};tx.onerror=function(){ok()}})}).catch(function(){})}
  function list(){return db().then(function(d){return new Promise(function(ok){var q=d.transaction("b").objectStore("b").getAll();q.onsuccess=function(){ok((q.result||[]).sort(function(a,b){return b.t-a.t}))};q.onerror=function(){ok([])}})}).catch(function(){return[]})}
  window.arkBkSave=function(why,v){var t=Date.now();return put({t:t,why:why,v:v||snap()})};
  function restore(rec){var t=Date.now(),T={};try{T=JSON.parse(localStorage.getItem("arkSyncT")||"{}")}catch(e){}
    return window.arkBkSave("antes de restaurar a cópia de "+ldt(rec.t)).then(function(){window.__syncFrozen=false;Object.keys(rec.v).forEach(function(k){window.__rawSet(k,rec.v[k]);T[k]=t});window.__rawSet("arkSyncT",JSON.stringify(T));location.reload()})}
  function size(v){var n=0;Object.keys(v).forEach(function(k){n+=String(v[k]).length});return n}
  function libN(v){try{return JSON.parse(v.arkAsb).lib.length}catch(e){return null}}
  function render(){var el=g("bka");if(!el)return;list().then(function(L){el.innerHTML="";if(!L.length){el.appendChild(mk("small","Nenhuma cópia ainda. A primeira é feita na próxima atualização do site ou sincronização."));return}
    L.forEach(function(rec){var row=mk("div");row.style.cssText="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--bd)";var n=libN(rec.v);
      var tx=mk("div");tx.appendChild(mk("b",ldt(rec.t)));tx.appendChild(mk("small"," · "+rec.why+" · "+Object.keys(rec.v).length+" itens"+(n!=null?" · biblioteca com "+n+" dinos":"")+" · "+Math.round(size(rec.v)/1024)+" KB"));
      var b=mk("button","Restaurar");b.style.cssText="width:auto;min-height:0;padding:6px 12px;flex:none";b.onclick=function(){if(b.dataset.s!=="1"){b.dataset.s="1";b.textContent="Tocar de novo para confirmar";return}b.disabled=true;restore(rec)};
      row.appendChild(tx);row.appendChild(b);el.appendChild(row)})})}
  window.arkBkRender=render;
  /* recupera a cópia que a sincronização antiga guardava (só a última troca) */
  try{var u=JSON.parse(localStorage.getItem("arkSyncUndo")||"null");if(u&&u.v&&Object.keys(u.v).length&&!localStorage.getItem("arkBkUndoDone")){var cur=snap(),v={};Object.keys(cur).forEach(function(k){v[k]=cur[k]});Object.keys(u.v).forEach(function(k){if(u.v[k]!=null)v[k]=u.v[k]});
    put({t:u.t||Date.now()-1,why:"dados deste aparelho antes da última sincronização (trocou: "+window.arkKL(Object.keys(u.v))+")",v:v}).then(function(){window.__rawSet("arkBkUndoDone","1");render()})}}catch(e){}
  /* versão nova do site: guarda uma cópia antes de qualquer coisa */
  try{var pv=localStorage.getItem("arkAppV");if(pv!==APPV){window.arkBkSave(pv?"versão do site mudou de "+pv+" para "+APPV:"primeira abertura com cópias automáticas").then(render);window.__rawSet("arkAppV",APPV)}}catch(e){}
  /* apaga ja as excedentes antigas (ficam so as 2 mais recentes);
     copia manual do campo de backup acima nao e tocada */
  db().then(function(d){return new Promise(function(ok){var tx=d.transaction("b","readwrite"),st=tx.objectStore("b"),q=st.getAllKeys();
    q.onsuccess=function(){var ks=q.result.sort(function(a,b){return a-b});while(ks.length>MAX)st.delete(ks.shift())};
    tx.oncomplete=function(){ok()};tx.onerror=function(){ok()}})}).then(render).catch(function(){});
  render();
})();

/* Sincronização entre aparelhos (Base do Claude + Supabase) */
(function(){
  var CK="arkSync",cfg={db:false,sp:true,u:"https://lfuvelqwygqtrubxuoet.supabase.co",k:"sb_publishable_lxEvRR63e4B1OertiuHHMA_VeYiSg_k",c:""};
  try{cfg=Object.assign(cfg,JSON.parse(localStorage.getItem(CK)||"{}"))}catch(e){}
  var MARK="secure:v1";if(cfg.c===MARK&&cfg.l&&!cfg.lp)cfg.lp=cfg.l;/* a senha fica só na memória; no aparelho ficam só valores derivados dela */
  function sc(){try{var o=Object.assign({},cfg);delete o.p;if(o.c!==MARK){delete o.c;delete o.d}localStorage.setItem(CK,JSON.stringify(o));if(o.c===MARK&&!window.__lgOut)keepPut(JSON.stringify(o))}catch(e){}}
  /* cópia do login (só valores derivados, sem a senha) também no IndexedDB, para o app continuar entrando se o navegador apagar o localStorage */
  function idb(){return new Promise(function(res,rej){if(!window.indexedDB)return rej(new Error("sem idb"));var r=indexedDB.open("arkKeep",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
  function keepPut(v){idb().then(function(db){db.transaction("kv","readwrite").objectStore("kv").put(v,"arkSync")}).catch(function(){})}
  function keepGet(){return idb().then(function(db){return new Promise(function(res){var q=db.transaction("kv").objectStore("kv").get("arkSync");q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)}})}).catch(function(){return null})}
  function keepPersist(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}catch(e){}}
  function hx(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
  function derive(sec){var E=new TextEncoder();return Promise.all([crypto.subtle.digest("SHA-256",E.encode("id:"+sec)).then(hx),crypto.subtle.digest("SHA-256",E.encode("alarm:"+sec)).then(hx),crypto.subtle.importKey("raw",E.encode(sec),"PBKDF2",false,["deriveKey"]).then(function(m){return crypto.subtle.deriveKey({name:"PBKDF2",salt:E.encode("ark-sync-v1"),iterations:100000,hash:"SHA-256"},m,{name:"AES-GCM",length:256},true,["encrypt","decrypt"])}).then(function(k){return crypto.subtle.exportKey("raw",k)}).then(function(b){return b64(new Uint8Array(b))})]).then(function(a){return{h:a[0],a:a[1],kr:a[2]}})}
  function lock(sec){cfg.c=sec;cfg.d=null;if(!Object.keys(gB()).length)cfg.nf=1;sc();return derive(sec).then(function(d){if(cfg.c!==sec)return;cfg.d=d;cfg.c=MARK;cfg.lp=cfg.l;delete cfg.p;sc();var e=g("spp");if(e){e.value="";e.placeholder="Senha salva com segurança (digite só para trocar)"}run()})}
  var SKIP={arkTab:1,arkSom:1,arkCollapse:1,arkCollapse2:1,arkView:1,arkMostrar:1,arkRecent:1};
  function SK(){var a=(typeof BK!=="undefined"?BK:[]).concat(["arkRes","arkImpHist"]);return a.filter(function(k,i){return !SKIP[k]&&a.indexOf(k)===i})}
  function gT(){try{return JSON.parse(localStorage.getItem("arkSyncT")||"{}")}catch(e){return{}}}
  function sT(t){window.__rawSet("arkSyncT",JSON.stringify(t))}
  var changed=false,busy=false,timer=0,first=true;
  /* junta as mudanças dos dois aparelhos: compara cada um com a última versão sincronizada (base) neste aparelho */
  function gB(){try{return JSON.parse(localStorage.getItem("arkSyncB")||"{}")}catch(e){return{}}}
  function sB(b){try{window.__rawSet("arkSyncB",JSON.stringify(b))}catch(e){}}
  function stab(x){if(Array.isArray(x))return"["+x.map(stab).join(",")+"]";if(x&&typeof x==="object")return"{"+Object.keys(x).sort().map(function(k){return JSON.stringify(k)+":"+stab(x[k])}).join(",")+"}";return JSON.stringify(x)}
  function deq(a,b){return stab(a)===stab(b)}
  function isO(x){return x&&typeof x==="object"&&!Array.isArray(x)}
  function m3(b,l,r,pl){if(deq(l,r))return l;if(b!==undefined&&deq(l,b))return r;if(b!==undefined&&deq(r,b))return l;
    if(isO(l)&&isO(r)){var o={},bb=isO(b)?b:{},ks={};Object.keys(l).concat(Object.keys(r)).forEach(function(k){ks[k]=1});
      Object.keys(ks).forEach(function(k){var iL=k in l,iR=k in r,hb=isO(b)&&(k in bb);
        if(iL&&iR)o[k]=m3(hb?bb[k]:undefined,l[k],r[k],pl);
        else if(iL){if(!(hb&&deq(l[k],bb[k])))o[k]=l[k]}
        else{if(!(hb&&deq(r[k],bb[k])))o[k]=r[k]}});return o}
    if(Array.isArray(l)&&Array.isArray(r)){
      var num=function(a){return a.every(function(v){return typeof v!=="object"||v===null})&&a.some(function(v){return typeof v==="number"||typeof v==="boolean"})};
      if((num(l)||num(r))&&l.length===r.length){var ba=Array.isArray(b)&&b.length===l.length?b:[];return l.map(function(v,i){return m3(ba.length?ba[i]:undefined,v,r[i],pl)})}
      var bs={},ls={},rs={};(Array.isArray(b)?b:[]).forEach(function(x){bs[stab(x)]=1});l.forEach(function(x){ls[stab(x)]=1});r.forEach(function(x){rs[stab(x)]=1});
      var out=[],seen={};l.forEach(function(x){var k=stab(x);if(seen[k])return;if(!rs[k]&&bs[k])return;seen[k]=1;out.push(x)});
      r.forEach(function(x){var k=stab(x);if(seen[k])return;if(!ls[k]&&bs[k])return;seen[k]=1;out.push(x)});return out}
    return pl?l:r}
  var ATOM={arkAsb:1};
  function mergeVal(k,b,l,r,pl){if(l==null)return r;if(r==null)return l;if(l===r)return l;if(b!=null&&l===b)return r;if(b!=null&&r===b)return l;
    if(ATOM[k])return pl?l:r;var P=function(x){try{return{v:JSON.parse(x)}}catch(e){return null}};var pb=b==null?null:P(b),pL=P(l),pR=P(r);
    if(!pL||!pR)return pl?l:r;var m=m3(pb?pb.v:undefined,pL.v,pR.v,pl);return deq(m,pL.v)?l:deq(m,pR.v)?r:JSON.stringify(m)}
  window.__syncMerge=mergeVal;
  function merge(rem){var T=gT(),B=gB(),push={},ap=[],u={},now=Date.now(),fresh=!!(cfg&&cfg.nf);if(fresh){delete cfg.nf;sc()}
    SK().forEach(function(k){var lv=localStorage.getItem(k),lt=T[k]||0,r=rem[k],rv=r?r.v:null,bv=k in B?B[k]:null;
      if(lv==null&&rv==null)return;
      var pl=rv==null||(!fresh&&lt>=(r?r.t:0));/* conflito no mesmo campo: vale a mudança mais nova; aparelho que acabou de entrar na conta pega o que já está na nuvem */
      var mv=mergeVal(k,bv,lv,rv,pl);
      if(mv!==lv&&mv!=null)ap.push([k,mv]);
      if(mv!==rv&&mv!=null){var t=mv===lv?Math.max(lt,1):now;push[k]={v:mv,t:t};T[k]=t}else if(r)T[k]=Math.max(lt,r.t);
      if(mv!=null)B[k]=mv});
    if(ap.length){try{window.arkBkSave&&window.arkBkSave("antes de receber da sincronização: "+(window.arkKL?window.arkKL(ap.map(function(a){return a[0]})):""))}catch(e){}window.__syncFrozen=true;ap.forEach(function(a){u[a[0]]=localStorage.getItem(a[0]);window.__rawSet(a[0],a[1])});
      try{window.__rawSet("arkSyncUndo",JSON.stringify({t:now,v:u}))}catch(e){}}
    sT(T);sB(B);return{push:push,applied:ap.length}}
  function b64(u){var s="";for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
  function ub(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
  function key(){if(cfg.c===MARK&&cfg.d)return crypto.subtle.importKey("raw",ub(cfg.d.kr),"AES-GCM",false,["encrypt","decrypt"]);return crypto.subtle.importKey("raw",new TextEncoder().encode(cfg.c),"PBKDF2",false,["deriveKey"]).then(function(m){return crypto.subtle.deriveKey({name:"PBKDF2",salt:new TextEncoder().encode("ark-sync-v1"),iterations:100000,hash:"SHA-256"},m,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])})}
  function rid(){if(cfg.c===MARK&&cfg.d)return Promise.resolve(cfg.d.h);return crypto.subtle.digest("SHA-256",new TextEncoder().encode("id:"+cfg.c)).then(function(h){return Array.prototype.map.call(new Uint8Array(h),function(x){return("0"+x.toString(16)).slice(-2)}).join("")})}
  function rpc(fn,body){return fetch(cfg.u.replace(/\/+$/,"")+"/rest/v1/rpc/"+fn,{method:"POST",headers:Object.assign({"Content-Type":"application/json",apikey:cfg.k},/^eyJ/.test(cfg.k)?{Authorization:"Bearer "+cfg.k}:{}),body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error("Supabase respondeu "+r.status+(r.status===404?" (rode o SQL de preparação)":""));return r.text().then(function(t){return t?JSON.parse(t):null})})}
  var SP={name:"sp",on:function(){return cfg.sp&&cfg.u&&cfg.k&&cfg.c&&cfg.c.length>=8&&window.crypto&&crypto.subtle},
    list:function(){return Promise.all([rid(),key()]).then(function(a){return rpc("ark_get",{p_id:a[0]}).then(function(d){if(!d)return{};var raw=ub(d);return crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},a[1],raw.slice(12)).then(function(b){return JSON.parse(new TextDecoder().decode(b))},function(){throw new Error("login ou senha não conferem com a conta que já existe")})})})},
    put:function(rem,push){var all=Object.assign({},rem,push);return Promise.all([rid(),key()]).then(function(a){var iv=crypto.getRandomValues(new Uint8Array(12));return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},a[1],new TextEncoder().encode(JSON.stringify(all))).then(function(ct){var o=new Uint8Array(12+ct.byteLength);o.set(iv);o.set(new Uint8Array(ct),12);return rpc("ark_put",{p_id:a[0],p_data:b64(o)})})})}};
  var DBH=null;
  var DB={name:"db",on:function(){return cfg.db&&window.claude&&claude.use},
    h:function(){return DBH||(DBH=claude.use("db"))},
    list:function(){return this.h().then(function(db){if(!db)throw new Error("indisponível aqui (abra pelo Claude)");return db.collection("sync").get()}).then(function(s){var o={};s.docs.forEach(function(d){var x=d.data();if(x&&x.k)o[x.k]={v:x.v,t:x.t}});return o})},
    put:function(rem,push){return this.h().then(function(db){return Promise.all(Object.keys(push).map(function(k){return db.collection("sync").doc(k).set({k:k,v:push[k].v,t:push[k].t})}))})}};
  function st(el,t){var e=g(el);if(e)e.textContent=t}
  function banner(){if(g("synb"))return;var d=mk("div",null,"al");d.id="synb";var w=mk("div");w.appendChild(mk("b","Dados novos de outro aparelho"));w.appendChild(mk("span","Toque para recarregar e ver as mudanças."));d.appendChild(w);d.onclick=function(){location.reload()};var al=g("al");(al||document.body).appendChild(d)}
  function run(){touch();if(busy)return;var L=[DB,SP].filter(function(b){try{return b.on()}catch(e){return false}});if(!L.length)return;busy=true;
    var chain=Promise.resolve();
    L.forEach(function(b){var el=b.name==="db"?"sbst":"spst";chain=chain.then(function(){st(el,"Sincronizando…");return b.list().then(function(rem){var m=merge(rem);if(m.applied)changed=true;var n=Object.keys(m.push).length;return(n?b.put(rem,m.push):Promise.resolve()).then(function(){st(el,"Sincronizado às "+new Date().toLocaleTimeString("pt-BR").slice(0,5)+(m.applied?" · "+m.applied+" item(ns) recebido(s)":"")+(n?" · "+n+" enviado(s)":""))})})},function(e){st(el,"Erro: "+(e&&e.message||e))}).catch(function(e){st(el,"Erro: "+(e&&e.message||e))})});
    chain.then(function(){busy=false;window.__syncFrozen=false;if(changed){changed=false;var ae=document.activeElement,typing=ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);if(!typing){location.reload();return}banner()}first=false})}
  window.__syncHook=function(){clearTimeout(timer);timer=setTimeout(run,4000)};
  window.syncNow=run;
  function bind(id,prop,chk){var e=g(id);if(!e)return;if(chk)e.checked=!!cfg[prop];else e.value=cfg[prop]||"";e.onchange=function(){if(prop==="l"&&cfg.lp&&this.value.trim()&&this.value.trim().toLowerCase()!==String(cfg.lp).toLowerCase()&&Object.keys(gB()).length){this.value=cfg.l||cfg.lp;st("spst","Este aparelho está com os dados da conta "+cfg.lp+". Para entrar com outro login, toque em Sair da conta primeiro; assim os dados de cada um ficam separados.");return}cfg[prop]=chk?this.checked:(prop==="p"?this.value:this.value.trim());if(prop==="l"||prop==="p"){var sec=(cfg.l&&cfg.p&&cfg.p.length>=8)?cfg.l.toLowerCase()+"|"+cfg.p:"";if(sec){lock(sec);return}cfg.c="";cfg.d=null;st("spst",cfg.p&&cfg.p.length<8?"A senha precisa ter 8 ou mais caracteres.":"Informe login e senha.")}sc();if(chk||prop==="l"||prop==="p")run()}}
  function seedLj(){try{if(localStorage.getItem("arkSeedLj"))return;if(LJ.custom&&LJ.custom.length){localStorage.setItem("arkSeedLj","1");return}
    LJ.custom=[{k:"Doon",ch:"doongrachtome"},{k:"Torres",ch:"torrez993"}];slj();localStorage.setItem("arkSeedLj","1");try{ljCus();ljSel();ljCheck(true)}catch(e){}}catch(e){}}
  function banner2(){var b=g("lgb");if(!b){b=mk("div",null,"al");b.id="lgb";b.style.cssText="display:none;cursor:pointer;margin:8px 12px;padding:10px 12px;border:1px solid var(--bd);border-radius:10px;background:var(--card)";b.appendChild(mk("b","🔐 Criar conta ou entrar"));b.appendChild(mk("span"," — toque aqui e escolha um login e uma senha. Seus dados ficam só seus e aparecem em qualquer aparelho."));b.setAttribute("role","button");b.tabIndex=0;b.setAttribute("aria-label","Criar conta ou entrar");b.onclick=function(){gate(true)};b.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();gate(true)}};var n=g("tabs");n.parentNode.insertBefore(b,n.nextSibling)}b.style.display=(cfg.c===MARK&&cfg.l)?"none":"block"}
  function setRole(r){try{localStorage.setItem("arkRole",r)}catch(e){}document.body.classList.toggle("is-admin",r==="admin");if(r==="admin"){seedLj();setTimeout(function(){window.__usLoad&&window.__usLoad()},500)}banner2()}
  try{setRole(cfg.c?(localStorage.getItem("arkRole")||"user"):"user")}catch(e){}
  function touch(){if(!SP.on()||!cfg.l){setRole("user");return}rid().then(function(h){return rpc("ark_user_touch",{p_h:h,p_login:cfg.l}).then(function(r){setRole(r);window.__arkH=h})}).catch(function(){})}
  function usLoad(){var L=g("usl");if(!L)return;L.textContent="Carregando…";rid().then(function(h){return rpc("ark_user_list",{p_h:h})}).then(function(a){L.textContent="";if(!a||!a.length){L.textContent="Nenhuma conta ainda.";return}
    L.appendChild(mk("small",a.length+" conta(s). Cada uma tem os próprios dados, criptografados com a senha dela.")).style.display="block";
    a.slice().sort(function(x,y){return Date.parse(y.last||0)-Date.parse(x.last||0)}).forEach(function(u){var d=mk("div");d.style.cssText="padding:6px 0;border-bottom:1px solid var(--bd)";d.appendChild(mk("b",u.login+(u.role==="admin"?" (admin)":"")));d.appendChild(mk("small"," · criou "+(u.created?new Date(u.created).toLocaleDateString("pt-BR"):"?")+" · último acesso "+(u.last?new Date(u.last).toLocaleString("pt-BR").slice(0,16):"?")));L.appendChild(d)})})
    .catch(function(e){L.textContent="Não consegui carregar a lista: "+(e&&e.message||e)+(/40[13]/.test(String(e&&e.message))?" (esta conta não é admin no servidor)":"")})}
  var usb=g("usb");if(usb)usb.onclick=usLoad;var usOnce=0;window.__usLoad=function(){if(!usOnce&&document.body.classList.contains("is-admin")){usOnce=1;usLoad()}};
  bind("sbon","db",1);bind("spon","sp",1);bind("spu","u");bind("spk","k");bind("spl","l");bind("spp","p");g("spv").onclick=function(){var e=g("spp");e.type=e.type==="password"?"text":"password";this.textContent=e.type==="password"?"Ver":"Ocultar"};
  g("spn").onclick=function(){first=false;run()};

  /* Tela de entrada: no site publicado só usa quem logou */
  var HOSTED=/^https?:$/.test(location.protocol)&&!/claude/i.test(location.host);
  var lgx=g("lgx");if(lgx){lgx.onclick=function(){if(lgx.dataset.s!=="1"){lgx.dataset.s="1";lgx.textContent="Tocar de novo para confirmar (apaga os dados deste aparelho; ficam salvos na conta)";return}
    try{(typeof BK!=="undefined"?BK:[]).concat(["arkSync","arkSyncT","arkSyncB","arkSyncUndo","arkRole","arkSeedLj","arkAsbSeen","arkAsbFs","arkDc","arkWa"]).forEach(function(k){localStorage.removeItem(k)})}catch(e){}window.__lgOut=1;var done=false;function rl(){if(done)return;done=true;location.reload()}try{var dq=indexedDB.deleteDatabase("arkKeep");dq.onsuccess=dq.onerror=dq.onblocked=rl}catch(e){rl()}setTimeout(rl,1500)}}
  function gate(force,cred){
    if(!force)return; /* sem tela de login obrigatória: abre quando a pessoa toca em "Criar conta ou entrar" */
    if(g("lgo"))return;var o=mk("div");o.id="lgo";o.style.cssText="position:fixed;inset:0;z-index:99999;background:#0b1b3d;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto";document.body.classList.add("lg-lock");
    var b=mk("div");b.style.cssText="width:100%;max-width:360px;background:#142a5e;color:#fff;border:1px solid #2a4a8a;border-radius:14px;padding:20px";
    b.appendChild(mk("h2","ARK – Guia de Criação"));var sm=mk("small","Entre para usar. Seus dados ficam na sua conta e aparecem em qualquer aparelho.");sm.style.display="block";sm.style.margin="6px 0 12px";b.appendChild(sm);
    var fm=document.createElement("form");fm.method="post";fm.action="#";b.appendChild(fm);
    function inp(id,ph,type,ac){var e=mk("input");e.id=id;e.name=id==="lgl"?"username":id==="lgp"?"password":"password2";e.placeholder=ph;e.type=type||"text";e.autocomplete=ac||"off";e.autocapitalize="none";e.style.cssText="width:100%;margin-top:8px";fm.appendChild(e);return e}
    var l=inp("lgl","Login (e-mail ou nome de usuário)","text","username"),p=inp("lgp","Senha (mínimo 8 caracteres)","password","current-password"),p2=inp("lgp2","Repita a senha para criar a conta","password","new-password");p2.style.display="none";
    var msg=mk("div");msg.style.cssText="margin:10px 0;font-size:.9rem;min-height:1.2em";fm.appendChild(msg);
    var go=mk("button","Entrar");go.type="submit";go.className="pri";go.style.cssText="width:100%";fm.appendChild(go);
    var cr=mk("button","Criar conta");cr.style.cssText="width:100%;margin-top:8px;display:none;border:1px solid var(--bd);background:transparent;color:inherit;border-radius:8px;padding:10px;cursor:pointer";b.appendChild(cr);
    var nt=mk("small","Não há recuperação de senha: anote a sua. Os dados são criptografados com ela.");nt.style.cssText="display:block;margin-top:12px;opacity:.8";b.appendChild(nt);
    var cx=mk("button","Agora não");cx.style.cssText="width:100%;margin-top:8px;border:0;background:transparent;color:inherit;opacity:.8;padding:8px;cursor:pointer";cx.onclick=function(){o.remove();document.body.classList.remove("lg-lock");document.body.style.overflow=""};b.appendChild(cx);
    o.appendChild(b);document.body.appendChild(o);document.body.style.overflow="hidden";
    var busy2=false;
    function send(create){if(busy2)return;var lv=l.value.trim(),pv=p.value;
      if(!lv||pv.length<8){msg.textContent="Informe o login e uma senha de 8 ou mais caracteres.";return}
      if(create&&p2.value!==pv){msg.textContent="As senhas não são iguais.";return}
      if(cfg.lp&&lv.toLowerCase()!==String(cfg.lp).toLowerCase()&&Object.keys(gB()).length){msg.textContent="Este aparelho está com os dados da conta "+cfg.lp+". Para usar outro login aqui, toque em Sair da conta em Config primeiro.";return}
      busy2=true;msg.textContent="Entrando…";var old={l:cfg.l,p:cfg.p,c:cfg.c};cfg.l=lv;cfg.p=pv;cfg.c=lv.toLowerCase()+"|"+pv;
      rid().then(function(h){return rpc("ark_login",{p_h:h,p_login:lv,p_create:!!create})}).then(function(r){
        if(r==="ok"||r==="created"){try{if(window.PasswordCredential&&navigator.credentials)navigator.credentials.store(new PasswordCredential({id:lv,password:pv,name:lv})).catch(function(){})}catch(e){}keepPersist();cfg.sp=true;var sec=cfg.c;var a=g("spl");if(a)a.value=cfg.l;o.remove();document.body.classList.remove("lg-lock");document.body.style.overflow="";first=true;st("spst",r==="created"?"Conta criada. Sincronizando…":"Entrou. Sincronizando…");lock(sec);setTimeout(banner2,1500);return}
        cfg.l=old.l;cfg.p=old.p;cfg.c=old.c||"";
        if(r==="wrong")msg.textContent="Senha incorreta para esse login.";
        else{msg.textContent="Conta não encontrada. Repita a senha e toque em Criar conta.";p2.style.display="block";cr.style.display="block"}
      }).catch(function(e){cfg.l=old.l;cfg.p=old.p;cfg.c=old.c||"";msg.textContent="Não consegui conectar: "+(e&&e.message||e)}).then(function(){busy2=false})}
    fm.onsubmit=function(ev){ev.preventDefault();send(p2.style.display!=="none"&&p2.value?true:false)};cr.type="button";cr.onclick=function(){send(true)};
    if(cred&&cred.id&&cred.password){l.value=cred.id;p.value=cred.password;send(false);return}
    setTimeout(function(){l.focus()},100)}
  try{if(cfg.c&&cfg.c!==MARK){lock(cfg.c)}else if(cfg.p){delete cfg.p;sc()}if(cfg.c===MARK){var pe=g("spp");if(pe)pe.placeholder="Senha salva com segurança (digite só para trocar)"}}catch(e){}
  banner2();gate();
  if(cfg.c===MARK){keepPersist();try{keepPut(localStorage.getItem(CK))}catch(e){}}
  else{keepGet().then(function(v){var o=null;try{o=JSON.parse(v||"null")}catch(e){}
    if(o&&o.c===MARK&&o.d&&!sessionStorage.getItem("arkKeepTry")){sessionStorage.setItem("arkKeepTry","1");if(!Object.keys(gB()).length)o.nf=1;localStorage.setItem(CK,JSON.stringify(o));location.reload();return}
    if(window.PasswordCredential&&navigator.credentials)navigator.credentials.get({password:true,mediation:"silent"}).then(function(c){if(c&&c.password&&!(cfg.c===MARK))gate(true,c)}).catch(function(){})})}
  if(!(window.claude&&claude.use)){var l=g("sbon");if(l){l.disabled=true;st("sbst","Só aparece aqui quando o app é aberto pelo Claude.")}}
  setTimeout(run,2500);setInterval(function(){if(!document.hidden)run()},300000);document.addEventListener("visibilitychange",function(){if(!document.hidden)run()});
})();

/* Resumo do que venceu fora, busca única e aviso no Discord */
(function(){
  var K="arkSeen",DK="arkDc",seen=0,dc={u:"",on:false};
  try{seen=+localStorage.getItem(K)||0}catch(e){}
  try{dc=JSON.parse(localStorage.getItem(DK)||"null")||dc}catch(e){}
  var DCC=[["vig","Base da Vigia perto de cair"],["dec","Decay das minhas bases"],["srv","Servidor caiu ou voltou"],["sun","Servidor na lista de desligamento"],["loja","Novidades e dinos vigiados nas lojas"],["cri","Imprint e filhote adulto"],["news","Notícias do ARK"],["out","Taxas e eventos"],["save","Save dos servidores (a cada 15 min)"]];
  dc.cat=dc.cat||{};DCC.forEach(function(c){if(dc.cat[c[0]]===undefined)dc.cat[c[0]]=c[0]!=="save"});
  if(!dc.m2&&okU(dc.u)){dc.on=true;dc.m2=1;try{localStorage.setItem(DK,JSON.stringify(dc))}catch(e){}} /* pedido dele: todos os avisos importantes vão para o Discord */
  function dcCat(t){t=String(t||"");return /^Vigia de bases/.test(t)?"vig":/desligamento/i.test(t)?"sun":/^Decay/.test(t)?"dec":/^Servidor (caiu|voltou)/.test(t)?"srv":/Loja|Dino vigiado/.test(t)?"loja":/^(Imprint|Adulto|Criação)/.test(t)?"cri":/^Notícia/.test(t)?"news":/Save/.test(t)?"save":/^(Evento|Taxa)/.test(t)?"out":""}
  if(dc.cloud===undefined&&okU(dc.u)){dc.cloud=true;try{localStorage.setItem(DK,JSON.stringify(dc))}catch(e){}} /* com webhook salvo, avisa pela nuvem mesmo com o app fechado (dá para desligar) */
  function stamp(){try{localStorage.setItem(K,String(Date.now()))}catch(e){}}
  function hh(t){var d=new Date(t),x=function(n){return(n<10?"0":"")+n};return (Date.now()-t>432e5?x(d.getDate())+"/"+x(d.getMonth()+1)+" ":"")+x(d.getHours())+":"+x(d.getMinutes())}
  (function away(){var now=Date.now();if(!seen||now-seen<600000){stamp();return}
    var ev=[];R.forEach(function(r){try{sync(r)}catch(e){}if(r.noImp||!r.run||r.accM>=r.T1*60000)return;var t=now+r.rem;if(t>seen&&t<=now)ev.push({t:t,l:"Imprint "+(r.l?r.l+" ":"")+r.n+" ficou pronto"})});
    BS.forEach(function(b){if(b.e&&b.e>seen&&b.e<=now)ev.push({t:b.e,l:"Decay da base "+bsT(b)+" venceu"})});
    ((LJ.hist)||[]).forEach(function(h){if(h.t>seen)ev.push({t:h.t,l:(h.w?"⭐ ":"")+h.l+": "+h.n+" · "+h.k.replace(/ · desde a última visita/,"")})});
    stamp();if(!ev.length)return;ev.sort(function(a,b){return a.t-b.t});
    var el=g("hja"),box=mk("div",null,"pl pw"),tt=mk("b","Enquanto você esteve fora");tt.style.display="block";box.appendChild(tt);
    ev.slice(0,8).forEach(function(e){box.appendChild(mk("div",hh(e.t)+" · "+e.l))});if(ev.length>8)box.appendChild(mk("div","… e mais "+(ev.length-8)));
    var x=mk("button","Entendi");x.style.cssText="width:auto;min-height:0;padding:5px 12px;margin-top:6px";x.onclick=function(){box.remove()};box.appendChild(x);el.appendChild(box)})();
  setInterval(stamp,20000);document.addEventListener("visibilitychange",function(){if(document.hidden)stamp()});window.addEventListener("pagehide",stamp);
  function nz(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
  g("hjq").oninput=function(){var q=nz(this.value.trim()),el=g("hjqr");el.innerHTML="";if(q.length<2)return;var o=[];
    function add(k,l,tab){if(o.length<14)o.push({k:k,l:l,tab:tab})}
    R.forEach(function(r){var n=(r.l?r.l+" ":"")+r.n;if(nz(n).indexOf(q)>=0)add("Criação",n,"dino")});
    BS.forEach(function(b){var n=bsT(b);if(nz(n).indexOf(q)>=0)add("Base",n,"srv")});
    Object.keys(LJ.cs||{}).forEach(function(id){var c=LJ.cs[id];if(c.en&&c.c>0&&nz(c.n).indexOf(q)>=0)add("Loja "+(c.s||"Doon"),c.n+" ("+c.c+"/"+c.t+")","loja")});
    try{if(AS&&AS.lib)AS.lib.forEach(function(d){var n=d[1]||"",sp=AS.sp[d[0]]||"";if(nz(n).indexOf(q)>=0||nz(sp).indexOf(q)>=0)add("Biblioteca",(n?n+" · ":"")+sp+" "+(d[2]===1?"♂":d[2]===2?"♀":""),"bib")})}catch(e){}
    L.forEach(function(d){if(nz(d.n).indexOf(q)>=0)add("Tabela",d.n+(d.u?" · tempo ainda não publicado":" · maturação "+fmt(d.t)),"dino")});
    if(!o.length){el.appendChild(mk("small","Nada encontrado."));return}
    o.forEach(function(x){var row=mk("div",null,"hr");row.appendChild(mk("span",x.l));row.appendChild(mk("span",x.k,"ht"));row.onclick=function(){try{window.goTab(x.tab)}catch(e){}};el.appendChild(row)})};
  function sd(){try{localStorage.setItem(DK,JSON.stringify(dc))}catch(e){}}
  function okU(u){return /^https:\/\/(discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(u)}
  function post(txt){return fetch(dc.u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({content:txt.slice(0,1900),username:"ARK Guia",allowed_mentions:{parse:[]}})}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status)})}
  var last="",lt=0;
  var DSEEN={};window.dcSend=function(t,b){if(!dc.on||!okU(dc.u))return;var k=dcCat(t);if(!k||!dc.cat[k])return;var m="**"+t+"**\n"+b,now=Date.now();if(DSEEN[m]&&now-DSEEN[m]<6e5)return;DSEEN[m]=now;Object.keys(DSEEN).forEach(function(x){if(now-DSEEN[x]>6e5)delete DSEEN[x]});post(m).catch(function(){})};
  var WK="arkWa",wa={p:"",k:"",on:false};try{wa=JSON.parse(localStorage.getItem(WK)||"null")||wa}catch(e){}
  function swa(){try{localStorage.setItem(WK,JSON.stringify(wa))}catch(e){}}
  function waOk(){return /^\+?\d{10,15}$/.test(String(wa.p).replace(/[\s()-]/g,""))&&/^\w{4,40}$/.test(wa.k||"")}
  window.waSend=function(t,b){if(!wa.on||!waOk())return;var i=new Image();i.src="https://api.callmebot.com/whatsapp.php?phone="+encodeURIComponent(String(wa.p).replace(/[\s()-]/g,""))+"&apikey="+encodeURIComponent(wa.k)+"&text="+encodeURIComponent("*"+t+"*\n"+b)};
  if(g("wap")){g("wap").value=wa.p||"";g("wak").value=wa.k||"";g("waon").checked=!!wa.on;
    g("wap").onchange=function(){wa.p=this.value.trim();swa()};g("wak").onchange=function(){wa.k=this.value.trim();swa()};
    g("waon").onchange=function(){wa.on=this.checked;swa();g("wam").textContent=wa.on&&!waOk()?"Preencha o número com DDI e a chave do CallMeBot.":""};
    g("wat").onclick=function(){if(!waOk()){g("wam").textContent="Preencha o número com DDI (ex.: +5531999999999) e a chave.";return}var o=wa.on;wa.on=true;window.waSend("Teste do ARK – Guia de Criação","Se chegou, os avisos da Vigia vão chegar aqui.");wa.on=o;g("wam").textContent="Mensagem de teste enviada. Pode levar alguns segundos."}}
  (function(){var el=g("dccat");if(!el)return;DCC.forEach(function(c){var l=mk("label"),i=mk("input");i.type="checkbox";i.style.width="auto";i.checked=!!dc.cat[c[0]];i.onchange=function(){dc.cat[c[0]]=this.checked;sd();window.__stSent=null;window.__svSent=null;try{pushAl();pushSt();pushSv()}catch(e){}};l.style.cssText="display:block;font-size:.88rem;margin-top:4px";l.appendChild(i);l.appendChild(document.createTextNode(" "+c[1]));el.appendChild(l)})})();
  g("dcu").value=dc.u||"";g("dcon").checked=!!dc.on;
  g("dcu").onchange=function(){dc.u=this.value.trim();if(dc.cloud===undefined&&okU(dc.u)){dc.cloud=true;g("dccl").checked=true}sd();g("dcm").textContent=!dc.u||okU(dc.u)?"":"Esse não parece um link de webhook do Discord."};
  g("dcon").onchange=function(){dc.on=this.checked;sd();if(dc.on&&!okU(dc.u))g("dcm").textContent="Cole antes o link do webhook."};
  // avisos com o app fechado (nuvem do Supabase) e envio dos links
  var SITE=(/^https?:$/.test(location.protocol)&&!/claude/i.test(location.host))?(/\.netlify\.app$/.test(location.host)?"https://"+location.host.replace(/^.*--/,"")+"/":location.origin+location.pathname):"",CLD="";
  function sc2(){try{return JSON.parse(localStorage.getItem("arkSync")||"{}")}catch(e){return{}}}
  function cloudOn(){var c=sc2();return !!(dc.cloud&&okU(dc.u)&&c.sp&&c.u&&c.k&&c.c&&c.c.length>=8)}
  var _ds=window.dcSend;window.dcSend=function(t,b){t=String(t);if(cloudOn()&&/^(Imprint|Decay|Adulto|Loja|⭐ Dino vigiado|Vigia de bases)/.test(t))return;if(cloudOn()&&SS.key&&/^Servidor (caiu|voltou)/.test(t))return;_ds(t,b)};
  function items2(){var now=Date.now(),o=[],H=36e5;
    (dc.cat.cri?R:[]).forEach(function(r){try{sync(r)}catch(e){}if(!r.run||r.accM>=r.T1*60000)return;var nm=(r.l?r.l+" ":"")+r.n;
      if(r.noImp){var ea=eta(r);if(ea>0&&ea<30*864e5)o.push({t:now+ea,m:"🎉 Adulto: "+nm+" ficou adulto (dino matriz, sem imprint)"});return}
      var iv=ivOf(r)*60000,left=r.T1*60000-r.accM;
      for(var i=0;i<4;i++){var d=r.rem+i*iv;if(d>left+iv)break;if(now+d>now-3e5)o.push({t:now+d,m:"🥚 Imprint: "+nm+" — hora de fazer o imprint"})}});
    (dc.cat.dec?BS:[]).forEach(function(b){if(!b.e)return;var L=bsT(b);[[864e5,"Decay em 24h"],[216e5,"Decay em 6h"],[H,"Decay em 1h"],[0,"Decay"]].forEach(function(x){var t=b.e-x[0];if(t>now)o.push({t:t,m:"🏠 "+x[1]+": "+L+(x[0]?" vai cair":" já pode ter caído")})})});
    (typeof VG!=="undefined"&&dc.cat.vig?VG:[]).forEach(function(v){if(!v.e)return;var L=vgLbl(v);[[H,"cai em 1 hora"],[6e5,"cai em 10 minutos"],[0,"já pode ter caído"]].forEach(function(x){var t=v.e-x[0];if(t>now)o.push({t:t,m:"🔭 Vigia de bases: base em "+L+" "+x[1]})})});
    return o.sort(function(a,b){return a.t-b.t}).slice(0,50)}
  function dev(){var c=sc2();if(c.c==="secure:v1"&&c.d)return Promise.resolve(c.d.a);return crypto.subtle.digest("SHA-256",new TextEncoder().encode("alarm:"+c.c)).then(function(h){return Array.prototype.map.call(new Uint8Array(h),function(x){return("0"+x.toString(16)).slice(-2)}).join("")})}
  var pb=false;
  function pushAl(){if(pb)return;var c=sc2();if(!dc.cloud||!okU(dc.u)||!(c.sp&&c.u&&c.k&&c.c&&c.c.length>=8)){g("dccs").textContent=dc.cloud?"Ligue o Supabase e cole o link do webhook para isto funcionar.":"";return}
    pb=true;var it=items2();dev().then(function(id){return fetch(c.u.replace(/\/+$/,"")+"/rest/v1/rpc/ark_alarm_set",{method:"POST",headers:{"Content-Type":"application/json",apikey:c.k},body:JSON.stringify({p_dev:id,p_hook:dc.u,p_items:it})})}).then(function(r){if(!r.ok)throw new Error("Supabase respondeu "+r.status+(r.status===404?" (rode o SQL dos alarmes)":""));g("dccs").textContent="Nuvem atualizada às "+new Date().toLocaleTimeString("pt-BR").slice(0,5)+" · "+it.length+" aviso(s) agendado(s)"}).catch(function(e){g("dccs").textContent="Erro: "+(e&&e.message||e)}).then(function(){pb=false})}
  g("dccl").checked=!!dc.cloud;g("dccl").onchange=function(){dc.cloud=this.checked;sd();pushAl();window.__stSent=null;window.__svSent=null;if(dc.cloud){pushSt();pushSv()}else stOff()};
  function stOff(){var c=sc2();if(!(c.sp&&c.u&&c.k&&c.c&&c.c.length>=8))return;window.__stSent=null;dev().then(function(id){return fetch(c.u.replace(/\/+$/,"")+"/rest/v1/rpc/ark_store_set",{method:"POST",headers:{"Content-Type":"application/json",apikey:c.k},body:JSON.stringify({p_dev:id,p_hook:"",p_stores:[]})}).then(function(){return fetch(c.u.replace(/\/+$/,"")+"/rest/v1/rpc/ark_srv_set",{method:"POST",headers:{"Content-Type":"application/json",apikey:c.k},body:JSON.stringify({p_dev:id,p_hook:"",p_key:"",p_nums:[]})})})}).catch(function(){})}
  function pushSv(){var c=sc2();if(!dc.cloud||!okU(dc.u)||!SS.key||!(c.sp&&c.u&&c.k&&c.c&&c.c.length>=8))return;var ns=dc.cat.srv?ssNums():[],j=JSON.stringify(ns)+SS.key+dc.u;if(window.__svSent===j&&Date.now()-(window.__svT||0)<36e5)return;
    dev().then(function(id){return fetch(c.u.replace(/\/+$/,"")+"/rest/v1/rpc/ark_srv_set",{method:"POST",headers:{"Content-Type":"application/json",apikey:c.k},body:JSON.stringify({p_dev:id,p_hook:dc.u,p_key:SS.key,p_nums:ns})})}).then(function(r){if(r.ok){window.__svSent=j;window.__svT=Date.now()}}).catch(function(){})}
  function pushSt(){var c=sc2();if(!dc.cloud||!okU(dc.u)||!(c.sp&&c.u&&c.k&&c.c&&c.c.length>=8))return;
    Promise.all(ljStores().map(function(st){return lsId(st).then(function(id){return{k:st.k,id:id,ch:st.ch||""}},function(){return null})})).then(function(a){a=dc.cat.loja?a.filter(Boolean):[];var j=JSON.stringify(a)+dc.u;if(window.__stSent===j&&Date.now()-(window.__stT||0)<36e5)return;
      return dev().then(function(id){return fetch(c.u.replace(/\/+$/,"")+"/rest/v1/rpc/ark_store_set",{method:"POST",headers:{"Content-Type":"application/json",apikey:c.k},body:JSON.stringify({p_dev:id,p_hook:dc.u,p_stores:a})})}).then(function(r){if(r.ok){window.__stSent=j;window.__stT=Date.now()}})}).catch(function(){})}
  setInterval(function(){pushAl();pushSt();pushSv()},60000);setTimeout(function(){pushAl();pushSt();pushSv()},4000);document.addEventListener("visibilitychange",function(){if(document.hidden)pushAl()});window.pushAlarms=pushAl;
  g("dcl").onclick=function(){dc.u=g("dcu").value.trim();sd();var m=g("dcm");if(!okU(dc.u)){m.textContent="Cole um link de webhook válido primeiro.";return}
    m.textContent="Enviando…";post("📲 **ARK – Guia de Criação**"+(SITE?"\nSite: "+SITE:"")+(CLD?"\nNo Claude: "+CLD:"")).then(function(){m.textContent="Links enviados para o Discord."},function(e){m.textContent="Não consegui enviar ("+(e&&e.message||e)+"). Isso só funciona fora do Claude (site ou PC)."})};
  g("dct").onclick=function(){dc.u=g("dcu").value.trim();sd();var m=g("dcm");if(!okU(dc.u)){m.textContent="Cole um link de webhook válido (discord.com/api/webhooks/…).";return}
    m.textContent="Enviando…";post("✅ Teste do ARK Guia de Criação: o aviso no Discord está funcionando.").then(function(){m.textContent="Mensagem enviada. Veja o canal no Discord."},function(e){m.textContent="Não consegui enviar ("+(e&&e.message||"erro")+"). Confira o link."})};
})();

/* Hoje: o que vence primeiro + lembrete no calendário; melhor casal de cada espécie */
(function(){
  var el=g("hjl");if(!el)return;
  var inClaude=!!(window.claude&&claude.use);
  function pad(n){return(n<10?"0":"")+n}
  function utc(t){return new Date(t).toISOString().replace(/[-:]|\.\d{3}/g,"")}
  function cd(ms){var s=Math.max(0,Math.round(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+"d "+h+"h":h?h+"h "+pad(m)+"min":m+"min "+pad(s%60)+"s"}
  function items(){var now=Date.now(),o=[];
    R.forEach(function(r){try{sync(r)}catch(e){}if(r.accM>=r.T1*60000||!r.run)return;
      if(r.noImp)o.push({t:now+eta(r),k:"adulto",r:r,l:"🎉 Fica adulto · "+(r.l?r.l+" ":"")+r.n+" (matriz, sem imprint)"});
      else o.push({t:now+r.rem,k:"imprint",r:r,l:"Imprint · "+(r.l?r.l+" ":"")+r.n})});
    BS.forEach(function(b){if(b.e)o.push({t:b.e,k:"decay",b:b,l:"Decay · "+bsT(b)})});
    var sv=null;SV.forEach(function(v){var I=v.i*60000,nx=v.a+(Math.floor((now-v.a)/I)+1)*I;if(!sv||nx<sv.t)sv={t:nx,k:"save",l:"Próximo save · "+v.s}});if(sv)o.push(sv);
    return o.sort(function(a,b){return a.t-b.t})}
  function alarms(k){return k==="decay"?["-P1D","-PT6H","-PT1H"]:["-PT10M","PT0S"]}
  function ev(e){var a=alarms(e.k).map(function(t){return"BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:"+e.l.replace(/[,;]/g," ")+"\r\nTRIGGER:"+t+"\r\nEND:VALARM"}).join("\r\n");
    return"BEGIN:VEVENT\r\nUID:ark-"+e.k+"-"+e.t+"@guia\r\nDTSTAMP:"+utc(Date.now())+"\r\nDTSTART:"+utc(e.t)+"\r\nDTEND:"+utc(e.t+15*60000)+"\r\nSUMMARY:"+e.l.replace(/[,;]/g," ")+"\r\n"+a+"\r\nEND:VEVENT"}
  function ics(L){return"BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//ARK Guia de Criacao//PT\r\nCALSCALE:GREGORIAN\r\n"+L.map(ev).join("\r\n")+"\r\nEND:VCALENDAR\r\n"}
  function dl(name,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/calendar"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},2000)}
  function gcal(e){return"https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(e.l)+"&dates="+utc(e.t)+"/"+utc(e.t+15*60000)+"&details="+encodeURIComponent("Lembrete do ARK Guia de Criação")}
  var sig="";
  function draw(){var L=items(),now=Date.now(),s2=L.map(function(e){return e.k+e.t}).join("|");
    if(s2!==sig){sig=s2;el.innerHTML="";L.forEach(function(e,i){var row=mk("div",null,"hr"),lf=mk("div");lf.appendChild(mk("span",e.l));row.appendChild(lf);var rt=mk("div");rt.style.cssText="display:flex;align-items:center";var t=mk("span",null,"ht");t.dataset.i=i;rt.appendChild(t);
        if(e.k!=="save"){var c=mk("span",null,"hc");if(e.k==="imprint"||e.k==="decay"){var ac=mk("button",e.k==="imprint"?"✔":"↻");ac.title=e.k==="imprint"?"Imprint feito":"Já renovei o decay";ac.onclick=function(){if(e.k==="imprint")window.hjImpDone(e.r);else window.hjRenew(e.b);sig="";draw();try{window.hjPlan()}catch(x){}};c.appendChild(ac)}if(!inClaude){var b=mk("button","📅");b.title="Baixar lembrete (.ics) para o Calendário";b.onclick=function(){dl("lembrete-"+e.k+".ics",ics([e]))};c.appendChild(b)}var a=mk("a","G");a.href=gcal(e);a.target="_blank";a.rel="noopener";a.title="Adicionar ao Google Agenda";c.appendChild(a);rt.appendChild(c)}
        row.appendChild(rt);el.appendChild(row)});
      if(!el.children.length)el.appendChild(mk("small","Nada marcado ainda. Crie um dino em andamento ou uma base com timer."));
      var x=g("hjx");x.innerHTML="";var tl=L.filter(function(e){return e.k!=="save"});if(tl.length&&!inClaude){var b2=mk("button","📅 Adicionar tudo ao calendário (.ics)");b2.style.cssText="width:auto;min-height:0;padding:7px 12px";b2.onclick=function(){dl("ark-lembretes.ics",ics(tl));g("hjm").textContent=tl.length+" lembretes no arquivo. Abra-o para adicionar ao Calendário."};x.appendChild(b2)}
      if(inClaude&&tl.length)g("hjm").textContent="Aqui no Claude o botão G abre o Google Agenda. O arquivo .ics para o Calendário do iPhone só sai no atalho ou no site."}
    [].forEach.call(el.querySelectorAll(".ht[data-i]"),function(t){var e=L[+t.dataset.i];if(!e)return;var m=e.t-now;t.textContent=m<=0?"agora":cd(m);t.className="ht"+(m<=0?" hn":m<3600000?" hd":"")})}
  draw();setInterval(draw,1000);
  // melhor casal de cada espécie
  g("xall").onclick=function(){var out=g("xallr");out.innerHTML="";var sts=xsel();if(!sts.length){out.appendChild(mk("small","Marque pelo menos um status em “Quais status importam”."));return}
    var by={},now=Date.now();AS.lib.forEach(function(c){(by[c[0]]=by[c[0]]||[]).push(c)});var rows=[];
    Object.keys(by).forEach(function(k){var L=by[k],M=L.filter(function(c){return c[2]===1}),F=L.filter(function(c){return c[2]===2});if(!M.length||!F.length)return;var rg=xregs(L),best=null;
      M.forEach(function(m){F.forEach(function(f){var e=xeval(m,f,sts,{},rg),rd=!(m[5]>now||f[5]>now),sc=[rd?1:0,e.S,e.P];if(!best||sc[0]>best.sc[0]||(sc[0]===best.sc[0]&&(sc[1]>best.sc[1]||(sc[1]===best.sc[1]&&sc[2]>best.sc[2]))))best={m:m,f:f,e:e,sc:sc,rd:rd}})});
      rows.push({k:k,b:best})});
    if(!rows.length){out.appendChild(mk("small","Nenhuma espécie tem macho e fêmea na biblioteca."));return}
    rows.sort(function(a,b){return b.b.e.S-a.b.e.S});
    out.appendChild(mk("b","Melhor casal de cada espécie ("+rows.length+")"));
    rows.forEach(function(r){var d=document.createElement("details");d.style.cssText="margin-top:6px;border:1px solid var(--bd);border-radius:10px;padding:6px 10px";var sm=document.createElement("summary");sm.textContent=AS.sp[r.k]+" · "+(r.b.m[1]||"♂")+" × "+(r.b.f[1]||"♀")+" · chance "+(r.b.e.P*100).toFixed(r.b.e.P<.1?1:0).replace(".",",")+"%"+(r.b.rd?"":" · em cooldown");d.appendChild(sm);d.appendChild(xcard(r.b.m,r.b.f,r.b.e));out.appendChild(d)})}
})();

/* Smart Breeding pelo navegador (Chrome/Edge no PC): lê o .asb escolhido e atualiza a biblioteca */
(function(){
  var bx=document.getElementById("fsb");if(!bx||!window.showOpenFilePicker||!window.indexedDB)return;
  var c=g("fsbc"),r=g("fsbr"),x=g("fsbx"),st=g("fsbs"),H=null,busy=false,seen=0;
  try{seen=+localStorage.getItem("arkAsbFs")||0}catch(e){}
  bx.style.display="block";
  function db(){return new Promise(function(ok,no){var q=indexedDB.open("arkfs",1);q.onupgradeneeded=function(){q.result.createObjectStore("h")};q.onsuccess=function(){ok(q.result)};q.onerror=no})}
  function sv(h){return db().then(function(d){return new Promise(function(ok){var t=d.transaction("h","readwrite");if(h)t.objectStore("h").put(h,"asb");else t.objectStore("h").delete("asb");t.oncomplete=ok;t.onerror=ok})})}
  function ld(){return db().then(function(d){return new Promise(function(ok){var q=d.transaction("h").objectStore("h").get("asb");q.onsuccess=function(){ok(q.result||null)};q.onerror=function(){ok(null)}})})}
  function ui(perm){c.style.display=H?"none":"";x.style.display=H?"":"none";r.style.display=(H&&perm!=="granted")?"":"none"}
  function chk(force){if(!H||busy)return;busy=true;
    H.queryPermission({mode:"read"}).then(function(p){ui(p);if(p!=="granted"){st.textContent="Arquivo "+H.name+": toque em Reautorizar para o Chrome liberar a leitura.";return}
      return H.getFile().then(function(f){var m=f.lastModified;if(!force&&m===seen){st.textContent="Conectado a "+H.name+" · "+AS.lib.length+" criaturas · sem mudanças";return}
        return f.text().then(function(t){var antes=AS.lib.length,o=asbLoad(t,H.name,false);seen=m;try{localStorage.setItem("arkAsbFs",String(m))}catch(e){}
          try{xinit()}catch(e){}try{cmInit()}catch(e){}try{window.bibRefresh()}catch(e){}
          st.textContent="Atualizado às "+new Date().toLocaleTimeString("pt-BR").slice(0,5)+": "+o.n+" criaturas"+(o.n!==antes?" ("+(o.n>antes?"+":"")+(o.n-antes)+")":"")})})})
    .catch(function(e){st.textContent="Não consegui ler o arquivo: "+(e&&e.message||e)}).then(function(){busy=false})}
  window.fsbCheck=function(){if(H){chk(true);return true}return false};
  /* botão único: lê o .asb conectado agora (pede a permissão ou o arquivo só quando precisa) */
  try{var a1=g("asbst");if(a1){new MutationObserver(function(){a1.textContent=st.textContent}).observe(st,{childList:true,characterData:true,subtree:true});a1.textContent=st.textContent}}catch(e){}
  window.fsbGo=function(){if(!H){c.onclick();return}
    H.queryPermission({mode:"read"}).then(function(p){if(p==="granted")return p;return H.requestPermission({mode:"read"})}).then(function(p){ui(p);if(p==="granted"){st.textContent="Lendo "+H.name+"…";chk(true)}else st.textContent="O navegador não liberou a leitura do arquivo. Toque de novo e permita."}).catch(function(e){st.textContent="Não consegui ler o arquivo: "+(e&&e.message||e)})};c.onclick=function(){window.showOpenFilePicker({types:[{description:"Biblioteca do Smart Breeding",accept:{"application/octet-stream":[".asb"],"application/json":[".json"]}}],multiple:false}).then(function(a){H=a[0];return sv(H)}).then(function(){ui("granted");chk(true)}).catch(function(){})};
  r.onclick=function(){H.requestPermission({mode:"read"}).then(function(p){ui(p);if(p==="granted")chk(true)})};
  x.onclick=function(){H=null;sv(null);ui();st.textContent="Desconectado."};
  ld().then(function(h){H=h;ui();if(H)chk(false)});
  setInterval(function(){chk(false)},30000);document.addEventListener("visibilitychange",function(){if(!document.hidden)chk(false)});
})();

/* botão "Atualizar do Smart Breeding": no PC usa a conexão com o .asb; onde o navegador não deixa, abre a escolha do arquivo */
(function(){var b=g("asbgo");if(!b)return;b.onclick=function(){if(window.fsbGo&&window.showOpenFilePicker){window.fsbGo();return}var f=g("xfile");if(f){var a=g("asbst");if(a)a.textContent="Escolha o arquivo .asb do Smart Breeding (pasta Documentos).";f.click()}};
  var xm=g("xmsg"),a2=g("asbst");if(xm&&a2&&!window.showOpenFilePicker){new MutationObserver(function(){if(xm.textContent)a2.textContent=xm.textContent}).observe(xm,{childList:true,characterData:true,subtree:true})}})();

/* ===== Versão 2.0: lupa no Hoje, Tudo nos ajustes, Meus dinos com foto e melhores status ===== */
(function(){
  var b=g("hjqb"),q=g("hjq");if(b&&q){
    b.onclick=function(){if(q.hidden){q.hidden=false;q.focus()}else{q.value="";q.oninput&&q.oninput.call(q);q.hidden=true}};
    q.addEventListener("blur",function(){if(!q.value.trim())setTimeout(function(){q.hidden=true},150)})}
  var va=g("vwall");if(va)va.onclick=function(){window.goTab&&window.goTab("tudo")};
})();
var WIKI_IMG="https://ark.wiki.gg/wiki/Special:FilePath/";
var ST_NM=[[0,"Vida"],[1,"Stamina"],[3,"Oxigênio"],[4,"Comida"],[7,"Peso"],[8,"Dano"]];
function cmExtra(){try{
  var sp=g("cmsp");if(!sp||!sp.value||!AS||!AS.lib)return;var nm=AS.sp[+sp.value]||"",L=AS.lib.filter(function(c){return String(c[0])===sp.value});
  var ph=g("cmph");if(!ph){ph=mk("div",null,"cmph");ph.id="cmph";sp.parentNode.insertBefore(ph,sp.nextSibling)}
  if(ph.dataset.n!==nm){ph.dataset.n=nm;ph.innerHTML="";ph.style.display="";
    var img=new Image(),base=nm.replace(/ /g,"_"),tr=[base+".png","Dossier_"+base+".png"],i=0;img.alt=nm;img.referrerPolicy="no-referrer";
    img.onerror=function(){i++;if(i<tr.length)img.src=WIKI_IMG+encodeURIComponent(tr[i]);else img.remove()};img.src=WIKI_IMG+encodeURIComponent(tr[0]);
    var tx=mk("div");tx.appendChild(mk("b",nm));tx.appendChild(mk("small",L.length+" dino"+(L.length===1?"":"s")+" na sua biblioteca"));ph.appendChild(img);ph.appendChild(tx)}
  var bx=g("cmbest");if(!bx){bx=mk("div",null,"cmbest");bx.id="cmbest";var rg=g("cmreg");rg.parentNode.insertBefore(bx,g("cmrt").parentNode)}
  bx.innerHTML="";bx.appendChild(mk("b","Melhores status que você tem (pontos selvagens)"));
  var gr=mk("div",null,"cmbg");
  ST_NM.forEach(function(s){var best=-1,who="";L.forEach(function(c){var v=(c[3]||[])[s[0]];if(v!=null&&v>best){best=v;who=c[1]||"sem nome"}});
    var cel=mk("div");cel.appendChild(mk("small",s[1]));cel.appendChild(mk("b",best<0?"–":String(best)));if(best>=0)cel.appendChild(mk("small",who));gr.appendChild(cel)});
  bx.appendChild(gr);bx.appendChild(mk("small","Na loja, um dino só vale a pena se tiver algum status acima destes ou uma cor que aparece como “cor nova”."));
}catch(e){}}
(function(){if(typeof cmRender!=="function")return;var o=cmRender;cmRender=function(){var r=o.apply(this,arguments);cmExtra();return r};try{cmExtra()}catch(e){}})();

/* Botão "Atualizar tudo": lojas, notícias, taxas, servidores, sincronização e Smart Breeding */
(function(){var b=g("upall");if(!b)return;
  var LAST=Date.now();function all(quiet){if(b.classList.contains("spin"))return;LAST=Date.now();b.classList.add("spin");var f=[];
    function run(nm,fn){try{if(fn()!==false)f.push(nm)}catch(e){}}
    run("sincronização",function(){if(!window.syncNow)return false;window.syncNow()});
    run("arquivo do Smart Breeding",function(){return window.fsbCheck?window.fsbCheck():false});
    run("lojas",function(){ljCheck(true)});
    run("notícias",function(){nwCheck(true)});
    run("taxas",function(){if(typeof ofCheck!=="function")return false;ofCheck(true)});
    run("servidores",function(){if(typeof SS==="undefined"||!ssNums().length)return false;ssCheck(true)});
    if(!quiet)ring("🔄 Atualizando","Buscando: "+f.join(", ")+".",true,null,null,{key:"upall",auto:6000});
    setTimeout(function(){b.classList.remove("spin");try{window.bibRefresh&&window.bibRefresh()}catch(e){}try{cmInit()}catch(e){}},6000)}
  b.onclick=function(){all(false)};
  /* sozinho: ao voltar para o app (depois de 2 min fora) e a cada 10 min com ele aberto */
  document.addEventListener("visibilitychange",function(){if(!document.hidden&&Date.now()-LAST>12e4)all(true)});
  setInterval(function(){if(!document.hidden)all(true)},6e5)})();

/* Card "Taxas do servidor" some quando a taxa oficial está sendo lida sem erro (volta sozinho se falhar) */
(function(){
  var card=[].slice.call(document.querySelectorAll("main > .card")).filter(function(c){var h=c.querySelector(":scope > h2");return h&&h.textContent.trim().indexOf("Taxas do servidor")===0})[0];
  if(!card||typeof ofRender!=="function")return;
  /* a pedido: o card some de vez; a taxa vem sempre da configuração oficial (que já muda em eventos e fins de semana oficiais) */
  card.classList.add("gone");if(!OF.on){OF.on=true;try{sof()}catch(e){}try{ofCheck(true)}catch(e){}}
  var rb=g("rtb");if(rb){rb.style.cursor="pointer";rb.onclick=function(){ofCheck(true);
    ring("Taxa oficial",OF.err?"Não consegui ler agora: "+OF.err+". Vou tentar de novo em 10 min.":(OF.v?"Maturação "+OF.v.mat+"x · chocar "+OF.v.hat+"x · intervalo de imprint "+OF.v.cud+"x"+(OF.v.imp&&OF.v.imp!==1?" · imprint "+OF.v.imp+"x":"")+"\nLida às "+new Date(OF.t).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}):"Buscando a taxa oficial…"),true,null,null,{key:"rate",auto:8000})}}
})();
