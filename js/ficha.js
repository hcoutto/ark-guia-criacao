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
  SPL=fetch("js/spdata.json?v=2.6.0").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){SPD=d;return d}).catch(function(){SPL=null;return null});return SPL}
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
var KIND=[["a",/megalodon|mosa|plesio|basilosaur|ichthyo|manta|tuso|dunkle|electrophorus|coelacanth|piranha|salmon|lamprey|angler|eel|shark|liopleuro|xiphactinus|ammonite|squid|fish/i],
  ["d",/wyvern|drake|dragon|managarmr|phoenix|griff|reaper|fjordhawk|wyrm|eclipsar|lumen|tek drake/i],
  ["f",/argent|ptera|quetz|tapejara|pelagornis|desmodus|owl|rhynio|tropeo|dimorph|lymantria|onyc|archaeop|vulture|microraptor|ichthyornis|hesperornis|maewing|sinomacrops|bird|crow|parrot|\bbat\b/i],
  ["i",/spider|araneo|scorpion|pulmono|beetle|\bant\b|titanomyrma|mantis|\bbee\b|karkinos|trilobite|achatina|arthropluera|crab|leech|meganeura|roach|isopod|pyria/i],
  ["s",/titanoboa|basilisk|snake|serpent|worm/i],
  ["m",/otter|wolf|saber|thylaco|mammoth|rhino|daeodon|phiomia|ovis|sheep|equus|horse|unicorn|bear|megatherium|chalico|deinotherium|paracer|castoroides|beaver|jerboa|bulbdog|shinehorn|ferox|megaloceros|elk|deer|hyaenodon|andrews|gigantopith|mesopith|monkey|yeti|gacha|mane|roll rat|purlovia|bison|rabbit|bunny|\bcat\b|lion|tiger|\bdog\b|fox|glowtail|arctoth|macrauchenia|ravager|sloth|direbear/i],
  ["b",/rex|raptor|carno|allo|giga|spino|yuty|theri|megalosaur|acro|utah|deinon|dilo|troodon|pego|ovirap|compy|gallimim|dodo|terror|kairuku|moa|ceratosaur|baryonyx|velonasaur|bigfoot|carcha|tyranno|ceratos|xenomorph|noglin|ferox/i]];
var BIG=/mammoth|rhino|paracer|deinotherium|megatherium|chalico|daeodon|arctoth|bear|bison|gigantopith|yeti|andrews|sloth/i,TRUNK=/mammoth|deinotherium/i,SMALL=/otter|jerboa|bulbdog|rabbit|bunny|roll rat|purlovia|glowtail|castoroides|beaver|mesopith/i;
var PR={body:[/body ?main|main ?body|^main$|^body$|fur main|main|skin|^body|base|coat|hide|shell|fur/i],
  belly:[/underbelly|belly|underside|under|chest|throat/i],
  marks:[/stripe|pattern|spot|freckle|marking|band|highlight|accent/i],
  back:[/spine|spike|plate|sail|ridge|dorsal|back|crest|mane|fin/i],
  legs:[/feet|foot|leg|claw|hand|toe|talon|limb|paw/i],
  head:[/head|face|beak|crest|frill|horn|mane/i],
  wing:[/wing|membrane/i],
  tusk:[/tusk|horn|spike tip|bone tip/i]};
var BADBODY=/belly|under|stripe|pattern|highlight|accent|feet|leg|claw|wing|tip|horn|spike|crest|frill|beak/i;
function partMap(co,names){var used=[],any=false;for(var r=0;r<6;r++){var nm=names&&names[r]&&!/unknown/i.test(names[r])?names[r]:null;used[r]=co[r]>0&&(!names||!!nm);if(nm)any=true}
  if(!any)names=null;var m={};
  Object.keys(PR).forEach(function(p){var best=-1,bs=99;for(var r=0;r<6;r++){if(!used[r]||!names||!names[r])continue;if(p==="body"&&BADBODY.test(names[r])&&!/main/i.test(names[r]))continue;
    PR[p].forEach(function(re,j){var mm=re.exec(names[r]);if(mm){var sc=j*10+mm.index/10;if(sc<bs){bs=sc;best=r}}})}if(best>=0)m[p]=best});
  var b0=used[0]?0:co.findIndex(function(x){return x>0});if(m.body==null)m.body=b0<0?0:b0;
  var F={marks:1,back:2,legs:3,belly:4,head:5};Object.keys(F).forEach(function(p){if(m[p]==null&&!names&&used[F[p]])m[p]=F[p]});
  return m}
function col(co,r){var h=r>=0?hexOf(co[r]):null;return h||"#9aa39c"}
function dinoSVG(c,sp){var co=c[4]||[0,0,0,0,0,0],names=sp&&sp.c?sp.c:null,pm=partMap(co,names),C={};
  ["body","belly","marks","back","legs","head","wing","tusk"].forEach(function(p){C[p]=pm[p]!=null?col(co,pm[p]):null});
  var B=C.body;C.bellyF=C.belly||lite(B);C.legsF=C.legs||shade(B);C.headF=C.head||B;C.backF=C.back||shade(B);C.wingF=C.wing||C.back||shade(B);C.tuskF=C.tusk||"#efe6cf";
  var nm=String(AS.sp[c[0]]||""),kind="q";for(var i=0;i<KIND.length;i++){if(KIND[i][1].test(nm)){kind=KIND[i][0];break}}
  var O=' stroke="#1b1b1b" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"',s=[],cid="fc"+Math.random().toString(36).slice(2,7);
  function P(d,f,x){s.push('<path d="'+d+'" fill="'+(f||"none")+'"'+O+(x||"")+'/>')}
  function E(cx,cy,rx,ry,f){s.push('<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+O+'/>')}
  function L(d,f,w){s.push('<path d="'+d+'" fill="none" stroke="'+f+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>')}
  function eye(x,y,r){s.push('<circle cx="'+x+'" cy="'+y+'" r="'+(r||3)+'" fill="#fff" stroke="#111"/><circle cx="'+(x+1)+'" cy="'+y+'" r="'+((r||3)*.48)+'" fill="#111"/>')}
  function body(cx,cy,rx,ry,stripes,bellyY){E(cx,cy,rx,ry,B);s.push('<clipPath id="'+cid+'"><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/></clipPath><g clip-path="url(#'+cid+')"><ellipse cx="'+(cx+4)+'" cy="'+(bellyY||cy+ry*.85)+'" rx="'+(rx*.85)+'" ry="'+(ry*.5)+'" fill="'+C.bellyF+'"/>'+(C.marks&&stripes?'<path d="'+stripes+'" stroke="'+C.marks+'" stroke-width="6" fill="none" stroke-linecap="round"/>':"")+'</g>');E(cx,cy,rx,ry,"none")}
  function spikes(x0,x1,yb,h,f){var d=[];for(var x=x0;x<=x1;x+=11){var k=1-Math.abs((x-(x0+x1)/2)/((x1-x0)/2+6));d.push("M"+x+" "+yb+" L"+(x+5.5)+" "+(yb-h*(.5+.5*k))+" L"+(x+11)+" "+yb)}P(d.join(" "),f)}
  function stripesAt(x0,x1,y0,h){var d=[];for(var x=x0;x<=x1;x+=16)d.push("M"+x+" "+y0+" q-5 "+(h/2)+" 2 "+h);return d.join(" ")}
  s.push('<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Desenho do dino com as cores de cada região"><ellipse cx="110" cy="129" rx="82" ry="6" fill="#0002"/>');
  if(kind==="m"){var big=BIG.test(nm),sm=SMALL.test(nm),ry=big?28:sm?15:21,ly=big?84:sm?76:80,lw=big?17:sm?11:13,cy=big?62:sm?84:68,yb=122;
    if(sm)P("M58 "+(cy-6)+" Q20 "+(cy-6)+" 6 "+(cy+14)+" Q30 "+(cy+10)+" 60 "+(cy+10)+" Z",B);else P("M54 "+(cy-8)+" Q34 "+(cy-4)+" 30 "+(cy+18)+" Q42 "+(cy+6)+" 56 "+(cy+4)+" Z",B);
    [[64,1],[84,0],[128,1],[148,0]].forEach(function(l){var x=sm?l[0]+(l[0]<100?6:-8):l[0];P("M"+x+" "+(cy+4)+" L"+(x+lw)+" "+(cy+4)+" L"+(x+lw-1)+" "+(yb-4)+" L"+(x+1)+" "+(yb-4)+" Z",l[1]?shade(B):B);E(x+lw/2+1,yb-3,lw/2+3,4,C.legsF)});
    if(C.back)L("M"+(sm?64:58)+" "+(cy-ry+3)+" Q100 "+(cy-ry-6)+" "+(sm?140:144)+" "+(cy-ry+3),C.back,6);
    body(104,cy,sm?52:50,ry,stripesAt(72,134,cy-ry,ry*1.4));
    var hx=sm?168:168,hy=cy-(big?16:sm?6:14),hr=big?18:sm?13:15;P("M140 "+(cy-6)+" Q152 "+(hy-6)+" "+(hx-6)+" "+(hy-4)+" L"+(hx+2)+" "+(hy+12)+" Q154 "+(cy+10)+" 146 "+(cy+12)+" Z",B);
    if(TRUNK.test(nm)){P("M"+(hx-12)+" "+(hy-6)+" Q"+(hx-22)+" "+(hy+10)+" "+(hx-10)+" "+(hy+12)+" Z",shade(C.headF))}
    if(!TRUNK.test(nm)){P("M"+(hx-10)+" "+(hy-hr+4)+" L"+(hx-6)+" "+(hy-hr-(big?2:8))+" L"+(hx+2)+" "+(hy-hr+2)+" Z",C.headF);P("M"+(hx+2)+" "+(hy-hr+2)+" L"+(hx+8)+" "+(hy-hr-(big?2:7))+" L"+(hx+12)+" "+(hy-hr+5)+" Z",C.headF)}
    E(hx,hy,hr,hr*.85,C.headF);
    if(TRUNK.test(nm)){L("M"+(hx+10)+" "+(hy+4)+" Q"+(hx+20)+" "+(hy+30)+" "+(hx+10)+" "+(yb-6),"#1b1b1b",10);L("M"+(hx+10)+" "+(hy+4)+" Q"+(hx+20)+" "+(hy+30)+" "+(hx+10)+" "+(yb-6),C.headF,7);L("M"+(hx+2)+" "+(hy+10)+" Q"+(hx+30)+" "+(hy+40)+" "+(hx+42)+" "+(hy+14),"#1b1b1b",6);L("M"+(hx+2)+" "+(hy+10)+" Q"+(hx+30)+" "+(hy+40)+" "+(hx+42)+" "+(hy+14),C.tuskF,4)}
    else{E(hx+hr*.85,hy+hr*.3,hr*.7,hr*.48,C.belly?C.bellyF:lite(C.headF));s.push('<circle cx="'+(hx+hr*1.45)+'" cy="'+(hy+hr*.15)+'" r="2.6" fill="#1b1b1b"/>');if(sm)L("M"+(hx+hr*1.2)+" "+(hy+hr*.5)+" l12 -2 M"+(hx+hr*1.2)+" "+(hy+hr*.6)+" l12 3","#1b1b1b",1)}
    if(/rhino|chalico|shinehorn|unicorn/i.test(nm))P("M"+(hx+hr*1.1)+" "+(hy-2)+" L"+(hx+hr*1.6)+" "+(hy-hr-6)+" L"+(hx+hr*1.4)+" "+(hy+2)+" Z",C.tuskF);
    if(/saber/i.test(nm))P("M"+(hx+hr*.9)+" "+(hy+hr*.6)+" l2 10 l3 -10 Z","#fff");
    eye(hx+hr*.35,hy-hr*.2,big?3:2.6)}
  else if(kind==="b"){P("M62 62 Q24 70 4 100 Q34 86 66 80 Z",B);P("M86 80 L100 80 L96 112 L102 120 L84 122 L86 110 Z",shade(B));P("M80 118 L104 118 L106 124 L78 124 Z",C.legsF);
    if(C.back)spikes(62,124,50,16,C.back);body(96,66,40,24,stripesAt(76,116,44,40));
    P("M106 80 L122 80 L120 112 L126 120 L106 122 L110 110 Z",B);P("M102 118 L128 118 L130 124 L100 124 Z",C.legsF);L("M124 70 L136 82 L130 86 M136 82 L140 88",C.legsF,4);
    P("M124 52 Q138 34 150 32 L158 46 Q144 58 132 72 Z",B);P("M146 20 Q184 16 206 30 Q210 42 194 46 L160 50 Q144 40 146 20 Z",C.headF);P("M160 48 L202 44 Q198 56 176 58 Z",C.belly?C.bellyF:shade(C.headF));L("M168 46 l3 5 l3 -5 l3 5 l3 -5 l3 5 l3 -5","#fff",1.2);eye(178,28)}
  else if(kind==="f"){P("M104 64 Q60 10 8 24 Q40 44 50 70 Q78 64 104 72 Z",C.wingF);L("M30 30 L70 62 M52 22 L84 64",shade(C.wingF),2);P("M84 74 Q60 80 44 96 Q66 92 88 84 Z",B);
    body(110,72,30,16,stripesAt(98,118,56,28));L("M100 86 L104 110 M120 86 L122 110",C.legsF,4);L("M96 110 l8 0 l3 4 M116 110 l8 0 l3 4",C.legsF,3);
    P("M116 66 Q160 8 214 20 Q180 40 168 70 Q142 64 116 74 Z",C.wingF);L("M196 24 L150 64 M176 20 L140 64",shade(C.wingF),2);
    P("M136 66 Q150 52 162 54 Q178 56 196 64 Q180 70 162 70 Q148 74 138 76 Z",C.headF);if(C.back)P("M150 54 L138 40 L156 52",C.back);eye(158,60,2.6)}
  else if(kind==="d"){P("M70 70 Q30 76 6 108 Q36 94 74 86 Z",B);P("M96 58 Q70 4 14 10 Q44 30 50 58 Q72 52 96 64 Z",C.wingF);L("M24 14 L64 54 M44 10 L78 56",shade(C.wingF),2);
    P("M92 84 L106 84 L104 112 L110 120 L90 122 L92 110 Z",shade(B));P("M86 118 L110 118 L112 124 L84 124 Z",C.legsF);if(C.back)spikes(70,120,52,10,C.back);
    body(98,70,34,20,stripesAt(80,116,52,34));P("M112 84 L126 84 L124 112 L130 120 L110 122 L114 110 Z",B);P("M108 118 L132 118 L134 124 L106 124 Z",C.legsF);
    P("M118 58 Q140 8 208 4 Q178 24 172 56 Q148 50 124 70 Z",C.wingF);L("M196 8 L150 54 M174 10 L138 56",shade(C.wingF),2);
    P("M122 56 Q136 28 150 22 L160 32 Q144 44 134 66 Z",B);P("M148 14 Q170 8 192 20 Q194 30 180 32 L156 34 Q144 26 148 14 Z",C.headF);P("M152 14 L142 2 L160 12 M162 11 L158 0 L170 12",C.tusk||C.back||shade(C.headF));eye(170,19,2.6)}
  else if(kind==="a"){P("M44 70 L8 44 L18 70 L8 98 Z",C.back||shade(B));if(C.back||true)P("M96 52 Q110 22 132 50 Z",C.back||shade(B));
    body(110,70,68,22,stripesAt(70,150,48,30),86);P("M118 84 Q128 104 144 108 Q138 92 132 82 Z",C.legsF);P("M152 66 Q170 70 178 72",null);L("M150 78 Q166 80 176 76","#1b1b1b",1.4);eye(158,64,3)}
  else if(kind==="i"){var sc=/scorp|pulmono/i.test(nm),spd=/spider|araneo/i.test(nm);
    for(var k=0;k<(spd?4:3);k++){var x=88+k*16;L("M"+x+" 74 L"+(x-10)+" 96 L"+(x-14)+" 120",C.legsF,4);L("M"+(x+4)+" 74 L"+(x+16)+" 94 L"+(x+22)+" 118",shade(C.legsF),4)}
    if(sc){L("M58 66 Q30 50 40 24 Q52 10 66 22","#1b1b1b",11);L("M58 66 Q30 50 40 24 Q52 10 66 22",B,8);P("M64 20 L74 26 L66 30 Z",C.back||C.marks||shade(B))}
    else E(62,70,30,22,B);if(!sc&&C.marks)L("M44 60 Q62 52 80 60 M42 72 Q62 64 82 72",C.marks,4);
    body(sc?96:104,72,sc?40:22,sc?14:16,sc?stripesAt(66,126,58,26):null,80);E(136,70,13,11,C.headF);
    if(sc){P("M146 66 Q170 50 186 58 L176 64 L188 70 Q166 80 146 74 Z",C.legsF)}else L("M144 62 Q160 42 176 40 M144 66 Q166 54 184 58",C.legsF,2);eye(141,66,2.4)}
  else if(kind==="s"){L("M14 104 Q40 80 64 100 Q88 120 112 98 Q136 76 160 92","#1b1b1b",20);L("M14 104 Q40 80 64 100 Q88 120 112 98 Q136 76 160 92",B,16);
    if(C.marks)L("M30 92 l4 6 M60 98 l4 6 M90 108 l4 -6 M122 90 l4 6",C.marks,4);if(C.belly)L("M20 108 Q40 88 64 106 Q88 124 112 104",C.bellyF,4);
    if(/basilisk/i.test(nm)&&C.back)P("M154 76 L150 58 L162 72 L168 54 L170 74",C.back);E(170,88,18,12,C.headF);L("M182 92 l10 2 l-6 3","#c0223a",2);eye(174,84,2.6)}
  else{var dorsal=!!C.back;P("M54 64 Q20 66 6 92 Q30 80 56 80 Z",B);
    [[64,1],[84,0],[118,1],[138,0]].forEach(function(l){var x=l[0];P("M"+x+" 78 L"+(x+14)+" 78 L"+(x+13)+" 118 L"+(x+1)+" 118 Z",l[1]?shade(B):B);P("M"+(x-2)+" 116 L"+(x+17)+" 116 L"+(x+18)+" 123 L"+(x-3)+" 123 Z",C.legsF)});
    if(dorsal){if(/stego|kentro/i.test(nm)){var d2=[];for(var x2=60;x2<=134;x2+=15){var h2=14+12*(1-Math.abs((x2-96)/44));d2.push("M"+x2+" 52 Q"+(x2+7)+" "+(52-h2*1.6)+" "+(x2+15)+" 52 Z")}P(d2.join(" "),C.back)}else spikes(58,142,50,16,C.back)}
    body(100,70,52,26,stripesAt(70,130,46,40));P("M140 58 Q156 44 168 46 L174 62 Q158 70 146 80 Z",B);
    if(/trike|tricera|pachyrhino|styraco|sino/i.test(nm))P("M156 28 Q170 14 186 26 L180 54 Q164 54 156 28 Z",C.back||shade(C.headF));
    P("M164 36 Q190 32 204 46 Q206 56 192 60 L170 62 Q160 52 164 36 Z",C.headF);P("M172 58 L200 56 Q198 64 184 66 Z",shade(C.headF));
    if(/trike|tricera|pachyrhino|styraco|rhino/i.test(nm))P("M182 36 L196 16 L190 38 Z M198 46 L212 36 L204 50 Z",C.tuskF);eye(186,44)}
  s.push("</svg>");return{svg:s.join(""),pm:pm,kind:kind}}
function lite(h){if(!/^#[0-9a-f]{6}$/i.test(h))return h;return"#"+[1,3,5].map(function(i){var v=parseInt(h.slice(i,i+2),16);v=Math.round(v+(255-v)*.35);return("0"+v.toString(16)).slice(-2)}).join("")}
function shade(h){if(!/^#[0-9a-f]{6}$/i.test(h))return h;var r=Math.round(parseInt(h.slice(1,3),16)*.78),g=Math.round(parseInt(h.slice(3,5),16)*.78),b=Math.round(parseInt(h.slice(5,7),16)*.78);return"#"+[r,g,b].map(function(x){return("0"+x.toString(16)).slice(-2)}).join("")}
/* ---------- imagem do Smart Breeding (arkutils/species-images, licença MIT) recolorida como no ASB ---------- */
var IMG="https://raw.githubusercontent.com/arkutils/species-images/main/images/",MAN=null,MANP=null;
function loadMan(){if(MAN)return Promise.resolve(MAN);if(MANP)return MANP;
  try{var c=JSON.parse(localStorage.getItem("fcImgMan")||"null");if(c&&c.t>Date.now()-7*864e5&&c.f){MAN={};c.f.forEach(function(n){MAN[n]=1});return Promise.resolve(MAN)}}catch(e){}
  MANP=fetch(IMG+"_manifest.json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){var f=Object.keys(d.files||{}).filter(function(n){return/\.png$/.test(n)});MAN={};f.forEach(function(n){MAN[n]=1});
    try{localStorage.setItem("fcImgMan",JSON.stringify({t:Date.now(),f:f}))}catch(e){}return MAN}).catch(function(){MANP=null;return null});return MANP}
var PFX=/^(Aberrant|Tek|R-|X-|Lost|Corrupted|Brute|Alpha|Enraged|Polar|Volcanic|Toxic|Bog|Snow|Lunar|Ocean|Desert|Primal|Elemental|Malfunctioned)\s+/i;
function pickImg(name,sex){if(!MAN||!name)return null;var sx=sex===2?"_sf":sex===1?"_sm":"",ns=[name],n=name;while(PFX.test(n)){n=n.replace(PFX,"");ns.push(n)}
  for(var i=0;i<ns.length;i++){var c=[ns[i]+"_ASA"+sx,ns[i]+"_ASA",ns[i]+sx,ns[i]];for(var j=0;j<c.length;j++){if(MAN[c[j]+".png"]&&MAN[c[j]+"_m.png"])return c[j]}}return null}
function hex3(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
/* mesma conta do ASB: região pela cor da máscara e mistura "grain merge" com a cor do dino */
function recolor(px,mk,rgb){for(var i=0;i<px.length;i+=4){if(px[i+3]===0)continue;var r=mk[i],g=mk[i+1],b=mk[i+2],R=px[i],G=px[i+1],B=px[i+2];
    for(var m=0;m<6;m++){var c=rgb[m];if(!c)continue;var o=m===0?Math.max(0,r-g-b):m===1?Math.max(0,g-r-b):m===2?Math.max(0,b-r-g):m===3?Math.min(g,b):m===4?Math.min(r,g):Math.min(r,b);if(!o)continue;o/=255;
      var rm=Math.max(0,Math.min(255,R+c[0]-128)),gm=Math.max(0,Math.min(255,G+c[1]-128)),bm=Math.max(0,Math.min(255,B+c[2]-128));R=Math.floor(o*rm+(1-o)*R);G=Math.floor(o*gm+(1-o)*G);B=Math.floor(o*bm+(1-o)*B)}
    px[i]=R;px[i+1]=G;px[i+2]=B}return px}
window.__fcRecolor=recolor;
function ldImg(u){return new Promise(function(ok,no){var im=new Image();im.crossOrigin="anonymous";im.onload=function(){ok(im)};im.onerror=no;im.src=u})}
function speciesImage(c,sp){var name=sp&&sp.n?sp.n:String(AS.sp[c[0]]||"");return loadMan().then(function(){var f=pickImg(name,c[2]);if(!f)return null;
  return Promise.all([ldImg(IMG+encodeURIComponent(f)+".png"),ldImg(IMG+encodeURIComponent(f)+"_m.png")]).then(function(a){var w=a[0].naturalWidth,h=a[0].naturalHeight,cv=document.createElement("canvas");cv.width=w;cv.height=h;
    var x=cv.getContext("2d");x.drawImage(a[1],0,0,w,h);var mk=x.getImageData(0,0,w,h).data;x.clearRect(0,0,w,h);x.drawImage(a[0],0,0,w,h);var id=x.getImageData(0,0,w,h);
    var rgb=[];for(var r=0;r<6;r++){var cid=(c[4]||[])[r]||0,on=!sp||!sp.c||!!sp.c[r],hx=cid>0?hexOf(cid):null;rgb[r]=on&&hx?hex3(hx):null}
    recolor(id.data,mk,rgb);x.putImageData(id,0,0);cv.className="fcimg";cv.setAttribute("role","img");cv.setAttribute("aria-label",name+" com as cores do dino");return cv})}).catch(function(){return null})}
/* ---------- gráfico de status ---------- */
function radar(stats,lv,max){var n=stats.length;if(n<3)return"";var cx=90,cy=90,R=66,pts=[],ax=[],lb=[];var top=Math.max.apply(null,stats.map(function(s){return max[s]||0}).concat([10]));
  var AB=["HP","St","To","Ox","Fo","Wa","Te","We","Dm","Sp","Fo","Cr"];
  stats.forEach(function(s,i){var a=-Math.PI/2+i*2*Math.PI/n,v=Math.min(1,(lv[s]||0)/Math.max(1,max[s]||0)),x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;pts.push((cx+Math.cos(a)*R*v).toFixed(1)+","+(cy+Math.sin(a)*R*v).toFixed(1));
    ax.push('<line x1="'+cx+'" y1="'+cy+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="currentColor" stroke-opacity=".25"/>');lb.push('<text x="'+(cx+Math.cos(a)*(R+12)).toFixed(1)+'" y="'+(cy+Math.sin(a)*(R+12)+4).toFixed(1)+'" font-size="10" text-anchor="middle" fill="currentColor">'+AB[s]+'</text>')});
  var rings=[.25,.5,.75,1].map(function(f){return'<circle cx="'+cx+'" cy="'+cy+'" r="'+(R*f)+'" fill="none" stroke="currentColor" stroke-opacity=".18"/>'}).join("");
  return'<svg viewBox="0 0 180 180" class="fcrad" role="img" aria-label="Gráfico dos níveis selvagens">'+rings+ax.join("")+'<polygon points="'+pts.join(" ")+'" fill="#2f6fd855" stroke="#2f6fd8" stroke-width="2"/>'+lb.join("")+'<text x="'+cx+'" y="176" font-size="9" text-anchor="middle" fill="currentColor" opacity=".7">borda = melhor da espécie</text></svg>'}
/* ---------- ficha ---------- */
var fcPrev=null;
function close(){var o=document.getElementById("fcov");if(o)o.remove();document.body.style.overflow="";document.removeEventListener("keydown",ESC);if(fcPrev&&document.body.contains(fcPrev))fcPrev.focus();fcPrev=null}
function open(c){if(!c)return;var fcAntes=document.activeElement;close();fcPrev=fcAntes;var ov=el("div",null,"fcov");ov.id="fcov";var bx=el("div",null,"fcbx");bx.setAttribute("role","dialog");bx.setAttribute("aria-modal","true");bx.setAttribute("aria-label","Ficha do dino");ov.appendChild(bx);document.body.appendChild(ov);
  ov.onclick=function(e){if(e.target===ov)close()};document.body.style.overflow="hidden";ESC=function(e){if(e.key==="Escape")close();else if(e.key==="Tab"){var f=bx.querySelectorAll("button,a[href],input,select,textarea,[tabindex]:not([tabindex='-1'])");if(!f.length)return;var first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};document.addEventListener("keydown",ESC);
  bx.appendChild(el("div","Carregando ficha…"));loadSpd().then(function(){render(bx,c)})}
function render(bx,c){bx.innerHTML="";var sp=spInfo(c),x=c[7]||{},lw=c[3]||[],lu=x.u||[],ld=x.d||[],sib=AS.lib.filter(function(o){return o[0]===c[0]});
  var bred=!!x.b,tamed=x.te!=null||bred,te=bred?1:(x.te||0),ib=x.ib||0;
  var hd=el("div",null,"fchd"),cl=el("button","✕","fccl");cl.type="button";cl.setAttribute("aria-label","Fechar ficha");cl.onclick=close;setTimeout(function(){cl.focus()},0);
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
  // onde está: base e faixa da cryo
  if(typeof ondeGet==="function"){var ow=el("div",null,"fcinf");ow.style.cssText="display:flex;gap:8px;flex-wrap:wrap;align-items:end";var o0=ondeGet(c)||{},sm=function(t){var x=el("small",t);x.style.display="block";return x};
    var fl=el("label");fl.appendChild(sm("Onde está: faixa"));var fs=el("select");["","Criação","Farm","Chefes","Coleção"].forEach(function(v){var op=el("option",v||"–");op.value=v;fs.appendChild(op)});fs.value=o0.f||"";fl.appendChild(fs);
    var bl=el("label");bl.style.flex="1 1 160px";bl.appendChild(sm("Base"));var bi=el("input");bi.placeholder="Ex.: Base do vulcão, cryofridge 2";bi.value=o0.b||"";bi.style.width="100%";bl.appendChild(bi);
    var ok=el("small","");function sv(){ondeSet(c,bi.value,fs.value);ok.textContent="Salvo";setTimeout(function(){ok.textContent=""},1500)}fs.onchange=sv;bi.onchange=sv;
    ow.appendChild(fl);ow.appendChild(bl);ow.appendChild(ok);bx.appendChild(ow)}
  // análise
  var own={};sib.forEach(function(o){if(o===c)return;(o[4]||[]).forEach(function(id,r){if(id>0)own[r+":"+id]=1})});var nc=[];(c[4]||[]).forEach(function(id,r){if(id>0&&!own[r+":"+id])nc.push("região "+r+": "+id+" "+nameOf(id))});
  var keep=top.length||nc.length,an=el("div",null,"fcan "+(keep?"ok":"no"));an.appendChild(el("b",keep?"✔ Vale manter":"Pode descartar (nada de melhor que a sua biblioteca)"));
  an.appendChild(el("div",top.length?"Tops existentes: "+top.join(", ")+(newTop.length?" · único melhor em: "+newTop.join(", "):""):"Nenhum status no topo da espécie."));
  if(nc.length)an.appendChild(el("div","Cor nova na espécie: "+nc.join(" · ")));an.appendChild(el("small",sib.length+" "+AS.sp[c[0]]+" na biblioteca"));bx.appendChild(an);
  // cores
  var cw=el("div",null,"fccol"),pic=el("div",null,"fcpic"),dv=dinoSVG(c,sp),cap=el("small","Desenho do app (esta espécie ainda não tem imagem)","fcnote");pic.innerHTML=dv.svg;cw.appendChild(pic);speciesImage(c,sp).then(function(cv){if(!cv)return;pic.innerHTML="";pic.appendChild(cv);cap.textContent="Imagem: arkutils/species-images (licença MIT), pintada com as cores do dino do mesmo jeito que o Smart Breeding."});
  var lt=el("table",null,"fcctb"),h2=el("tr");["Região","Parte","Cor"].forEach(function(h){h2.appendChild(el("th",h))});lt.appendChild(h2);
  for(var r=0;r<6;r++){var id=(c[4]||[])[r]||0,rn=sp&&sp.c?sp.c[r]:null;if(!id&&!rn)continue;if(sp&&sp.c&&!rn&&!id)continue;var row=el("tr");row.appendChild(el("td",String(r)));row.appendChild(el("td",rn?rn:(sp&&sp.c?"(não usada)":"–"),"l"));
    var cc=el("td");if(id>0){var hx=hexOf(id)||"#888",sw=el("span",String(id),"fcsw");sw.style.background=hx;sw.style.color=txc(hx);cc.appendChild(sw);cc.appendChild(document.createTextNode(" "+nameOf(id)))}else cc.textContent="sem cor";row.appendChild(cc);lt.appendChild(row)}
  cw.appendChild(lt);bx.appendChild(cw);
  bx.appendChild(cap);bx.appendChild(el("small","Os nomes das regiões vêm do Smart Breeding.","fcnote"))}
window.dinoFicha=open;
})();
