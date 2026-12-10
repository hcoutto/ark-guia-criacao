/* Ficha do dino: atributos, valores, mutações, pais, análise da biblioteca e desenho pintado com as cores do jogo.
   Dados das espécies (status base e nomes das regiões de cor): ARK Smart Breeding, licença MIT (github.com/cadon/ARKStatsExtractor).
   O desenho do dino é próprio do app (ilustração genérica), não é o modelo 3D do jogo. */
(function(){
"use strict";
var SPD=null,SPL=null,ESC=null;
var SNM=["Vida","Estamina","Entorpecimento","Oxigênio","Comida","Água","Temperatura","Peso","Dano","Velocidade","Fortitude","Artesanato"];
var PCT={8:1,9:1,11:1};
var DEF_MULT=[[0.14,0.44,0.2,1],null,null,null,null,null,null,null,[0.14,0.44,0.17,1],null,null,null]; // oficial (padrão do Smart Breeding)
var DIM=[0.2,0,0.2,0,0.2,0.2,0,0.2,0.2,0,0,0];
function el(t,txt,c){var e=document.createElement(t);if(txt!=null)e.textContent=txt;if(c)e.className=c;return e}
function nf(v,d){return Number(v).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})}
function hexOf(id){var c=typeof ASB_COL!=="undefined"&&ASB_COL[id];return c?c[1]:null}
function nameOf(id){var c=typeof ASB_COL!=="undefined"&&ASB_COL[id];return c?c[0]:"cor "+id}
function txc(h){var r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);return(r*299+g*587+b*114)/1000>140?"#000":"#fff"}
function loadSpd(){if(SPD)return Promise.resolve(SPD);if(SPL)return SPL;
  SPL=fetch("js/spdata.json?v=1").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){SPD=d;return d}).catch(function(){SPL=null;return null});return SPL}
function spInfo(c){if(!SPD)return null;var k=AS.bp&&AS.bp[c[0]];if(k&&SPD[k])return SPD[k];var n=String(AS.sp[c[0]]||"").toLowerCase(),best=null;
  Object.keys(SPD).forEach(function(x){var s=SPD[x];if(String(s.n).toLowerCase()===n&&(!best||x.length<best.k.length))best={k:x,s:s}});return best?best.s:null}
function mult(s){var m=(AS.m&&AS.m.s)||DEF_MULT,r=m[s];return r&&r.length===4?r:[1,1,1,1]}
/* valor no jogo (mesma conta do Smart Breeding) */
function statVal(sp,s,lw,ld,te,ib,bred,tamed){var raw=sp.s[s];if(!raw)return null;var B=raw[0],Iw=raw[1],Id=raw[2],Ta=raw[3],Tm=raw[4],M=mult(s);
  if(!B)return null;var v=B*(1+lw*Iw*M[3]);if(s===0&&sp.t)v*=sp.t;
  if(bred&&ib){var im=(sp.i||DIM)[s]||0;v*=1+ib*im*((AS.m&&AS.m.ib)||1)}
  if(tamed){v+=Ta*(Ta>0?M[0]:1);v*=1+(Tm>0?te*Tm*M[1]:Tm)}
  v*=1+ld*Id*M[2];return PCT[s]?v*100:v}
/* ---------- desenho ---------- */
var FLY=/argent|ptera|quetz|tapejara|wyvern|griffin|pelagornis|desmodus|snow ?owl|owl|rhynio|tropeo|dimorph|lymantria|onyc|dragon|phoenix|crystal wyvern|archaeop|vulture|microraptor|ichthyornis|hesperornis|maewing|pteranodon|lumen/i;
var BIP=/rex|raptor|carno|allo|giga|spino|yuty|theri|megalosaur|acro|utah|deinon|dilo|troodon|pego|ovirap|compy|gallimim|dodo|terror|kairuku|moa|ceratosaur|baryonyx|velonasaur|bigfoot|gigantopith/i;
var PARTS={body:/body|main|base|skin|coat|hide|torso|scale/i,belly:/belly|under|chest|throat|highlight|neck/i,back:/back|spine|spike|crest|sail|fin|bone|plate|ridge|horn|frill|mane|hair|quill|shell|fur/i,
  legs:/leg|claw|feet|foot|talon|arm|hand|nail|hoof/i,head:/head|face|beak|jaw|mouth|eye|tusk|antler|nose|snout|skull/i,marks:/mark|stripe|pattern|spot|accent|detail|band|pigment|patch/i,wing:/wing|membrane|feather/i};
var FALL={body:0,marks:1,back:2,legs:3,belly:4,head:5,wing:2};
function partMap(co,names){var used=[];for(var r=0;r<6;r++)used[r]=co[r]>0&&(!names||names[r]);var m={},taken={};
  Object.keys(PARTS).forEach(function(p){for(var r=0;r<6;r++){if(used[r]&&names&&PARTS[p].test(names[r])&&!(p==="body"&&taken[r])){m[p]=r;taken[r]=1;return}}});
  var b0=used[0]?0:co.findIndex(function(x){return x>0});if(m.body==null)m.body=b0<0?0:b0;
  Object.keys(FALL).forEach(function(p){if(m[p]!=null)return;var f=FALL[p];if(!names&&used[f])m[p]=f;else if(p==="marks")m[p]=-1;else if(p==="wing"&&m.back!=null)m[p]=m.back;else m[p]=m.body});return m}
function col(co,r){var h=r>=0?hexOf(co[r]):null;return h||"#9aa39c"}
function stripes(C,d){return C.marks?'<path d="'+d+'" stroke="'+C.marks+'" stroke-width="6" fill="none" stroke-linecap="round"/>':''}
function dinoSVG(c,sp){var co=c[4]||[0,0,0,0,0,0],names=sp&&sp.c?sp.c:null,pm=partMap(co,names),C={};Object.keys(FALL).forEach(function(p){C[p]=col(co,pm[p])});if(pm.marks<0)C.marks=null;
  var nm=String(AS.sp[c[0]]||""),kind=FLY.test(nm)?"f":BIP.test(nm)?"b":"q",ol='stroke="#1b1b1b" stroke-width="1.6" stroke-linejoin="round"',s=[];
  s.push('<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Desenho do dino com as cores de cada região"><defs><clipPath id="fbc"><ellipse cx="'+(kind==="q"?100:kind==="b"?96:110)+'" cy="'+(kind==="q"?70:kind==="b"?66:72)+'" rx="'+(kind==="q"?52:kind==="b"?40:30)+'" ry="'+(kind==="q"?26:kind==="b"?24:16)+'"/></clipPath></defs>');
  s.push('<ellipse cx="110" cy="128" rx="80" ry="6" fill="#0002"/>');
  if(kind==="q"){
    s.push('<path d="M54 64 Q20 66 6 92 Q30 80 56 80 Z" fill="'+C.body+'" '+ol+'/>');
    [[64,"0"],[84,"0"],[118,"0"],[138,"0"]].forEach(function(l,i){var x=l[0],bk=i===0||i===2;s.push('<path d="M'+x+' 78 L'+(x+14)+' 78 L'+(x+13)+' 118 L'+(x+1)+' 118 Z" fill="'+(bk?shade(C.body):C.body)+'" '+ol+'/><path d="M'+(x-2)+' 116 L'+(x+17)+' 116 L'+(x+18)+' 123 L'+(x-3)+' 123 Z" fill="'+C.legs+'" '+ol+'/>')});
    var sp1=[];for(var x=58;x<=142;x+=12)sp1.push('M'+x+' '+(48+Math.abs(100-x)/6)+' L'+(x+6)+' '+(30+Math.abs(100-x)/5)+' L'+(x+12)+' '+(48+Math.abs(106-x)/6));
    s.push('<path d="'+sp1.join(" ")+'" fill="'+C.back+'" '+ol+'/>');
    s.push('<ellipse cx="100" cy="70" rx="52" ry="26" fill="'+C.body+'" '+ol+'/>');
    s.push('<g clip-path="url(#fbc)"><ellipse cx="104" cy="94" rx="46" ry="14" fill="'+C.belly+'"/>'+stripes(C,"M70 46 q-6 20 2 40 M88 44 q-6 22 2 44 M106 44 q-6 22 2 44 M124 46 q-6 20 2 40")+'</g>');
    s.push('<ellipse cx="100" cy="70" rx="52" ry="26" fill="none" '+ol+'/>');
    s.push('<path d="M140 58 Q156 44 168 46 L174 62 Q158 70 146 80 Z" fill="'+C.body+'" '+ol+'/>');
    s.push('<path d="M164 36 Q190 32 204 46 Q206 56 192 60 L170 62 Q160 52 164 36 Z" fill="'+C.head+'" '+ol+'/><path d="M172 58 L200 56 Q198 64 184 66 Z" fill="'+shade(C.head)+'" '+ol+'/><path d="M170 36 L164 22 L178 33 M180 33 L178 18 L188 34" fill="'+C.back+'" '+ol+'/>');
    s.push('<circle cx="186" cy="44" r="3" fill="#fff" stroke="#111"/><circle cx="187" cy="44" r="1.4" fill="#111"/>');
  }else if(kind==="b"){
    s.push('<path d="M62 62 Q24 70 4 100 Q34 86 66 80 Z" fill="'+C.body+'" '+ol+'/>');
    s.push('<path d="M86 80 L100 80 L96 112 L102 120 L84 122 L86 110 Z" fill="'+shade(C.body)+'" '+ol+'/><path d="M80 118 L104 118 L106 124 L78 124 Z" fill="'+C.legs+'" '+ol+'/>');
    var sp2=[];for(var x2=64;x2<=124;x2+=12)sp2.push('M'+x2+' '+(46+Math.abs(96-x2)/5)+' L'+(x2+6)+' '+(32+Math.abs(96-x2)/4)+' L'+(x2+12)+' '+(46+Math.abs(102-x2)/5));
    s.push('<path d="'+sp2.join(" ")+'" fill="'+C.back+'" '+ol+'/>');
    s.push('<ellipse cx="96" cy="66" rx="40" ry="24" fill="'+C.body+'" '+ol+'/>');
    s.push('<g clip-path="url(#fbc)"><ellipse cx="102" cy="88" rx="36" ry="13" fill="'+C.belly+'"/>'+stripes(C,"M76 44 q-6 18 2 40 M94 42 q-6 20 2 44 M112 44 q-6 18 2 40")+'</g><ellipse cx="96" cy="66" rx="40" ry="24" fill="none" '+ol+'/>');
    s.push('<path d="M106 80 L122 80 L120 112 L126 120 L106 122 L110 110 Z" fill="'+C.body+'" '+ol+'/><path d="M102 118 L128 118 L130 124 L100 124 Z" fill="'+C.legs+'" '+ol+'/>');
    s.push('<path d="M124 70 L136 82 L130 86 M136 82 L140 88" stroke="'+C.legs+'" stroke-width="4" fill="none" stroke-linecap="round"/>');
    s.push('<path d="M124 52 Q138 34 150 32 L158 46 Q144 58 132 72 Z" fill="'+C.body+'" '+ol+'/>');
    s.push('<path d="M146 20 Q184 16 206 30 Q210 42 194 46 L160 50 Q144 40 146 20 Z" fill="'+C.head+'" '+ol+'/><path d="M160 48 L202 44 Q198 56 176 58 Z" fill="'+shade(C.head)+'" '+ol+'/><path d="M168 46 l3 5 l3 -5 l3 5 l3 -5 l3 5 l3 -5" stroke="#fff" stroke-width="1.2" fill="none"/>');
    s.push('<circle cx="178" cy="28" r="3" fill="#fff" stroke="#111"/><circle cx="179" cy="28" r="1.4" fill="#111"/>');
  }else{
    s.push('<path d="M104 64 Q60 10 8 24 Q40 44 50 70 Q78 64 104 72 Z" fill="'+C.wing+'" '+ol+'/><path d="M30 30 L70 62 M52 22 L84 64" stroke="'+shade(C.wing)+'" stroke-width="2"/>');
    s.push('<path d="M84 74 Q60 80 44 96 Q66 92 88 84 Z" fill="'+C.body+'" '+ol+'/>');
    s.push('<ellipse cx="110" cy="72" rx="30" ry="16" fill="'+C.body+'" '+ol+'/><g clip-path="url(#fbc)"><ellipse cx="114" cy="86" rx="26" ry="9" fill="'+C.belly+'"/>'+stripes(C,"M98 58 q-4 12 2 26 M114 56 q-4 14 2 28")+'</g><ellipse cx="110" cy="72" rx="30" ry="16" fill="none" '+ol+'/>');
    s.push('<path d="M100 86 L104 110 M120 86 L122 110" stroke="'+C.legs+'" stroke-width="4" stroke-linecap="round"/><path d="M96 110 l8 0 l3 4 M116 110 l8 0 l3 4" stroke="'+C.legs+'" stroke-width="3" fill="none" stroke-linecap="round"/>');
    s.push('<path d="M116 66 Q160 8 214 20 Q180 40 168 70 Q142 64 116 74 Z" fill="'+C.wing+'" '+ol+'/><path d="M196 24 L150 64 M176 20 L140 64" stroke="'+shade(C.wing)+'" stroke-width="2"/>');
    s.push('<path d="M136 66 Q150 52 162 54 Q178 56 196 64 Q180 70 162 70 Q148 74 138 76 Z" fill="'+C.head+'" '+ol+'/><path d="M150 54 L138 40 L156 52" fill="'+C.back+'" '+ol+'/>');
    s.push('<circle cx="158" cy="60" r="2.6" fill="#fff" stroke="#111"/><circle cx="159" cy="60" r="1.2" fill="#111"/>');
  }
  s.push("</svg>");return{svg:s.join(""),pm:pm}}
function shade(h){if(!/^#[0-9a-f]{6}$/i.test(h))return h;var r=Math.round(parseInt(h.slice(1,3),16)*.78),g=Math.round(parseInt(h.slice(3,5),16)*.78),b=Math.round(parseInt(h.slice(5,7),16)*.78);return"#"+[r,g,b].map(function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
/* ---------- gráfico de status ---------- */
function radar(stats,lv,max){var n=stats.length;if(n<3)return"";var cx=90,cy=90,R=66,pts=[],ax=[],lb=[];var top=Math.max.apply(null,stats.map(function(s){return max[s]||0}).concat([10]));
  var AB=["HP","St","To","Ox","Fo","Wa","Te","We","Dm","Sp","Fo","Cr"];
  stats.forEach(function(s,i){var a=-Math.PI/2+i*2*Math.PI/n,v=Math.min(1,(lv[s]||0)/Math.max(1,max[s]||0)),x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;pts.push((cx+Math.cos(a)*R*v).toFixed(1)+","+(cy+Math.sin(a)*R*v).toFixed(1));
    ax.push('<line x1="'+cx+'" y1="'+cy+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="currentColor" stroke-opacity=".25"/>');lb.push('<text x="'+(cx+Math.cos(a)*(R+12)).toFixed(1)+'" y="'+(cy+Math.sin(a)*(R+12)+4).toFixed(1)+'" font-size="10" text-anchor="middle" fill="currentColor">'+AB[s]+'</text>')});
  var rings=[.25,.5,.75,1].map(function(f){return'<circle cx="'+cx+'" cy="'+cy+'" r="'+(R*f)+'" fill="none" stroke="currentColor" stroke-opacity=".18"/>'}).join("");
  return'<svg viewBox="0 0 180 180" class="fcrad" role="img" aria-label="Gráfico dos níveis selvagens">'+rings+ax.join("")+'<polygon points="'+pts.join(" ")+'" fill="#2f6fd855" stroke="#2f6fd8" stroke-width="2"/>'+lb.join("")+'<text x="'+cx+'" y="176" font-size="9" text-anchor="middle" fill="currentColor" opacity=".7">borda = melhor da espécie</text></svg>'}
/* ---------- ficha ---------- */
function close(){var o=document.getElementById("fcov");if(o)o.remove();document.removeEventListener("keydown",ESC)}
function open(c){if(!c)return;close();var ov=el("div",null,"fcov");ov.id="fcov";var bx=el("div",null,"fcbx");ov.appendChild(bx);document.body.appendChild(ov);
  ov.onclick=function(e){if(e.target===ov)close()};ESC=function(e){if(e.key==="Escape")close()};document.addEventListener("keydown",ESC);
  bx.appendChild(el("div","Carregando ficha…"));loadSpd().then(function(){render(bx,c)})}
function render(bx,c){bx.innerHTML="";var sp=spInfo(c),x=c[7]||{},lw=c[3]||[],lu=x.u||[],ld=x.d||[],sib=AS.lib.filter(function(o){return o[0]===c[0]});
  var bred=!!x.b,tamed=x.te!=null||bred,te=bred?1:(x.te||0),ib=x.ib||0;
  var hd=el("div",null,"fchd"),cl=el("button","✕","fccl");cl.setAttribute("aria-label","Fechar");cl.onclick=close;
  var t=el("div");t.appendChild(el("b",(c[1]||"(sem nome)")+" "+(c[2]===1?"♂":c[2]===2?"♀":"")));var lvl=(lw[2]||0)+1+ld.reduce(function(a,b,i){return i===2?a:a+(b||0)},0);
  t.appendChild(el("small",AS.sp[c[0]]+" · nível "+lvl+(bred?" · criado":tamed?" · domado":"")));hd.appendChild(t);hd.appendChild(cl);bx.appendChild(hd);
  // stats a mostrar
  var shown=[];for(var s=0;s<12;s++){if(sp&&sp.d!=null){if(sp.d&(1<<s))shown.push(s)}else if([0,1,2,3,4,7,8,9].indexOf(s)>=0)shown.push(s)}
  var max={};sib.forEach(function(o){shown.forEach(function(s){max[s]=Math.max(max[s]||0,(o[3]||[])[s]||0)})});
  var top=[],newTop=[];
  var tb=el("table",null,"fctb"),tr=el("tr");["Status","Selv.","Mut.","Dom.","Valor","Criação"].forEach(function(h){tr.appendChild(el("th",h))});var th=el("thead");th.appendChild(tr);tb.appendChild(th);var bd=el("tbody");
  shown.forEach(function(s){var w=lw[s]||0,u=lu[s]||0,d=ld[s]||0,r=el("tr");r.appendChild(el("td",SNM[s],"l"));var tw=el("td",String(w));
    if(s!==2&&w>0&&w>=(max[s]||0)){tw.className="fctop";top.push(SNM[s]);var oth=sib.filter(function(o){return o!==c&&(o[3]||[])[s]>=w}).length;if(!oth)newTop.push(SNM[s])}
    r.appendChild(tw);r.appendChild(el("td",u?String(u):"0"));r.appendChild(el("td",String(d)));
    var v=sp?statVal(sp,s,w+u,d,te,ib,bred,tamed):null,bv=sp?statVal(sp,s,w+u,0,1,0,bred,tamed):null;
    r.appendChild(el("td",v==null?"–":nf(v,1)+(PCT[s]?"%":"")));r.appendChild(el("td",bv==null?"–":nf(bv,1)+(PCT[s]?"%":"")));bd.appendChild(r)});
  tb.appendChild(bd);
  var g1=el("div",null,"fcg");var tw2=el("div");tw2.appendChild(tb);
  tw2.appendChild(el("small",sp?"Valores calculados com os status da espécie (dados do Smart Breeding) e "+(AS.m?"os multiplicadores do servidor salvos no seu .asb":"os multiplicadores oficiais")+". Criação = sem níveis domésticos.":"Não achei os status base desta espécie, então só os níveis aparecem.","fcnote"));
  g1.appendChild(tw2);var rd=el("div");rd.innerHTML=radar(shown.filter(function(s){return s!==2}),lw.map(function(v,i){return v+(lu[i]||0)}),max);g1.appendChild(rd);bx.appendChild(g1);
  // informações
  var inf=el("div",null,"fcinf");function add(k,v){if(v==null||v==="")return;var d=el("div");d.appendChild(el("small",k));d.appendChild(el("span",String(v)));inf.appendChild(d)}
  add("Dono",x.o);add("Tribo",x.r);add("Mãe",x.ma||(bred?"não informada":""));add("Pai",x.pa||(bred?"não informado":""));
  add("Mutações",x.mm!=null||x.mp!=null?(x.mm||0)+" da mãe · "+(x.mp||0)+" do pai":null);add("Geração",x.g);
  if(!bred&&x.te!=null)add("Eficiência de doma",nf(x.te*100,1)+"%");if(bred)add("Imprint",nf(ib*100,1)+"%");
  add("Cooldown",c[5]&&c[5]>Date.now()?new Date(c[5]).toLocaleString("pt-BR"):"livre");if(x.id)add("ARK-Id",x.id);
  bx.appendChild(inf);
  // análise
  var own={};sib.forEach(function(o){if(o===c)return;(o[4]||[]).forEach(function(id,r){if(id>0)own[r+":"+id]=1})});var nc=[];(c[4]||[]).forEach(function(id,r){if(id>0&&!own[r+":"+id])nc.push("região "+r+": "+id+" "+nameOf(id))});
  var keep=top.length||nc.length,an=el("div",null,"fcan "+(keep?"ok":"no"));an.appendChild(el("b",keep?"✔ Vale manter":"Pode descartar (nada de melhor que a sua biblioteca)"));
  an.appendChild(el("div",top.length?"Tops existentes: "+top.join(", ")+(newTop.length?" · único melhor em: "+newTop.join(", "):""):"Nenhum status no topo da espécie."));
  if(nc.length)an.appendChild(el("div","Cor nova na espécie: "+nc.join(" · ")));an.appendChild(el("small",sib.length+" "+AS.sp[c[0]]+" na biblioteca"));bx.appendChild(an);
  // cores
  var cw=el("div",null,"fccol"),pic=el("div",null,"fcpic"),dv=dinoSVG(c,sp);pic.innerHTML=dv.svg;cw.appendChild(pic);
  var lt=el("table",null,"fcctb"),h2=el("tr");["Região","Parte","Cor"].forEach(function(h){h2.appendChild(el("th",h))});lt.appendChild(h2);
  for(var r=0;r<6;r++){var id=(c[4]||[])[r]||0,rn=sp&&sp.c?sp.c[r]:null;if(!id&&!rn)continue;if(sp&&sp.c&&!rn&&!id)continue;var row=el("tr");row.appendChild(el("td",String(r)));row.appendChild(el("td",rn?rn:(sp&&sp.c?"(não usada)":"–"),"l"));
    var cc=el("td");if(id>0){var hx=hexOf(id)||"#888",sw=el("span",String(id),"fcsw");sw.style.background=hx;sw.style.color=txc(hx);cc.appendChild(sw);cc.appendChild(document.createTextNode(" "+nameOf(id)))}else cc.textContent="sem cor";row.appendChild(cc);lt.appendChild(row)}
  cw.appendChild(lt);bx.appendChild(cw);
  bx.appendChild(el("small","O desenho é uma ilustração do próprio app pintada com as cores de cada região, não é o modelo do jogo. Os nomes das regiões vêm do Smart Breeding.","fcnote"))}
window.dinoFicha=open;
})();
