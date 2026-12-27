/* Calculadora de base: quanto de recurso para uma base de metal ou tek.
   Custos das estruturas da ARK Wiki (ark.wiki.gg, CC BY-NC-SA 4.0): páginas Metal Structures e Tek Structures.
   A parede grande da wiki (Large Wall) tem a altura de 4 paredes normais. */
(function(){
  var box=document.getElementById("obw");if(!box)return;
  var D=null,S={m:"m",w:10,l:10,f:1,c:1,wt:"1",dr:{door:0,ddoor:0,dino:0,beh:0},x:[]};
  try{var s0=JSON.parse(localStorage.getItem("arkObra")||"null");if(s0&&s0.dr)S=Object.assign(S,s0)}catch(e){}
  function sv(){try{localStorage.setItem("arkObra",JSON.stringify(S))}catch(e){}}
  function el(t,x,c){var e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e}
  function nf(v){return Math.round(v).toLocaleString("pt-BR")}
  function ico(file,fb,c){var s=el("span",fb,c);if(!file)return s;var i=new Image();i.alt="";i.decoding="async";i.onload=function(){s.textContent="";s.appendChild(i);s.classList.add("img")};i.src="https://ark.wiki.gg/images/thumb/"+file+"/60px-"+file;return s}
  function im(p){return p.im||p.en.replace(/ /g,"_")+".png"}
  function num(lb,k,min,help){var w=el("label",null,"obf");w.appendChild(el("small",lb));var i=el("input");i.type="number";i.min=String(min||0);i.inputMode="numeric";i.value=S[k];i.onchange=function(){S[k]=Math.max(min||0,Math.floor(+i.value||0));sv();draw()};w.appendChild(i);if(help)w.appendChild(el("em",help));return w}
  function seg(lb,k,ops){var w=el("div",null,"obf");w.appendChild(el("small",lb));var g=el("div",null,"rcseg");ops.forEach(function(o){var b=el("button",o[1],S[k]===o[0]?"on":"");b.type="button";b.setAttribute("aria-pressed",S[k]===o[0]?"true":"false");b.onclick=function(){S[k]=o[0];sv();draw()};g.appendChild(b)});w.appendChild(g);return w}
  function calc(){var M=D.d[S.m],P=2*(S.w+S.l),F=S.f,pcs={};
    function add(k,n){if(n>0&&M[k])pcs[k]=(pcs[k]||0)+n}
    add("Foundation",S.w*S.l);add("Ceiling",S.w*S.l*S.c);
    /* aberturas: [largura, altura] em paredes. Medidas do portão de dino de metal (2x3) e do Behemoth (8x8) passadas pelo usuário. */
    var OP={door:[1,1],ddoor:[1,1],dino:[2,3],beh:[8,8]},cols=[],warn=[];
    Object.keys(OP).forEach(function(k){for(var n=0;n<S.dr[k];n++)for(var c=0;c<OP[k][0];c++)cols.push(OP[k][1]);if(S.dr[k]&&OP[k][1]>F)warn.push(k)});
    add("Doorframe",S.dr.door);add("Door",S.dr.door);add("Double Doorframe",S.dr.ddoor);add("Double Door",S.dr.ddoor);
    add("Dinosaur Gateway",S.dr.dino);add("Dinosaur Gate",S.dr.dino);add("Behemoth Gateway",S.dr.beh);add("Behemoth Gate",S.dr.beh);
    var over=Math.max(0,cols.length-P);cols=cols.slice(0,P);var hs=cols.map(function(h){return Math.max(0,F-h)});for(var c=cols.length;c<P;c++)hs.push(F);
    var big=0,sm=0,use4=S.wt==="4"&&M["Large Wall"];hs.forEach(function(H){if(use4){big+=Math.floor(H/4);sm+=H%4}else sm+=H});
    add("Large Wall",big);add("Wall",sm);
    S.x.forEach(function(x){add(x[0],x[1])});
    var T={},TI={};Object.keys(pcs).forEach(function(k){M[k].i.forEach(function(a){T[a[0]]=(T[a[0]]||0)+a[1]*pcs[k];TI[a[0]]=a[2]})});
    return{M:M,pcs:pcs,T:T,TI:TI,warn:warn,over:over,F:F}}
  function draw(){box.innerHTML="";if(!D){box.appendChild(el("small","Carregando custos…"));return}
    var top=el("div",null,"obtop");top.appendChild(seg("Material","m",[["m","Metal"],["t","Tek"]]));
    top.appendChild(num("Largura (fundações)","w",1));top.appendChild(num("Comprimento (fundações)","l",1));
    top.appendChild(num("Andares de parede","f",0));top.appendChild(num("Andares com teto","c",0));
    top.appendChild(seg("Parede","wt",[["1","1x1"],["4","4x1 (+1x1 no que sobrar)"]]));box.appendChild(top);
    var dr=el("div",null,"obdr");dr.appendChild(el("b","Portas e portões"));
    [["door","Porta"],["ddoor","Porta dupla"],["dino","Portão de dino"],["beh","Portão Behemoth"]].forEach(function(o){var w=el("label",null,"obf");w.appendChild(el("small",o[1]));var i=el("input");i.type="number";i.min="0";i.value=S.dr[o[0]];i.onchange=function(){S.dr[o[0]]=Math.max(0,Math.floor(+i.value||0));sv();draw()};w.appendChild(i);dr.appendChild(w)});
    dr.appendChild(el("small","Cada porta ocupa 1 parede; o portão de dino, 2 de largura por 3 de altura; o Behemoth, 8 por 8.","obhint"));box.appendChild(dr);
    var r=calc();
    var ex=el("div",null,"obx");ex.appendChild(el("b","Outras estruturas"));
    S.x.forEach(function(x,j){var p=r.M[x[0]];if(!p)return;var row=el("div",null,"obxr");row.appendChild(ico(im(p),"▫","itii"));row.appendChild(el("span",p.n));var i=el("input");i.type="number";i.min="1";i.value=x[1];i.onchange=function(){x[1]=Math.max(1,Math.floor(+i.value||1));sv();draw()};row.appendChild(i);var rm=el("button","✕","rcx");rm.type="button";rm.setAttribute("aria-label","Tirar "+p.n+" da conta");rm.title="Tirar da conta";rm.onclick=function(){S.x.splice(j,1);sv();draw()};row.appendChild(rm);ex.appendChild(row)});
    var sel=el("select");var o0=el("option","+ Adicionar estrutura");o0.value="";sel.appendChild(o0);Object.keys(r.M).sort(function(a,b){return r.M[a].n<r.M[b].n?-1:1}).forEach(function(k){var o=el("option",r.M[k].n);o.value=k;sel.appendChild(o)});
    sel.onchange=function(){if(!sel.value)return;var f=S.x.filter(function(x){return x[0]===sel.value})[0];if(f)f[1]++;else S.x.push([sel.value,1]);sv();draw()};ex.appendChild(sel);box.appendChild(ex);
    var NM={door:"a porta",ddoor:"a porta dupla",dino:"o portão de dino (3 de altura)",beh:"o portão Behemoth (8 de altura)"};
    r.warn.forEach(function(k){box.appendChild(el("div","Com "+r.F+" andar"+(r.F===1?"":"es")+" de parede, "+NM[k]+" fica mais alto que as paredes.","obwarn"))});
    if(r.over)box.appendChild(el("div","As portas e os portões passam da volta toda da base em "+r.over+" parede"+(r.over>1?"s":"")+" de largura.","obwarn"));
    var pl=el("div",null,"obres");pl.appendChild(el("b","Peças"));var g=el("div",null,"obpcs");
    Object.keys(r.pcs).forEach(function(k){var p=r.M[k],c=el("div",null,"obpc");c.appendChild(ico(im(p),"▫","itii"));c.appendChild(el("b","×"+nf(r.pcs[k])));c.appendChild(el("span",p.n));g.appendChild(c)});pl.appendChild(g);box.appendChild(pl);
    var tt=el("div",null,"obres obtot");tt.appendChild(el("b","Total de recursos"));var g2=el("div",null,"itg");
    Object.keys(r.T).sort(function(a,b){return r.T[b]-r.T[a]}).forEach(function(k){var c=el("div",null,"iti");c.appendChild(ico(r.TI[k],"•","itii"));c.appendChild(el("b","×"+nf(r.T[k])));c.appendChild(el("span",k));g2.appendChild(c)});tt.appendChild(g2);box.appendChild(tt);
    box.appendChild(el("small","Paredes só na volta da base, em cada andar; teto cobrindo a base inteira em cada andar com teto. A parede 4x1 é a parede grande do jogo, da altura de 4 paredes. Custos: ARK Wiki (Metal Structures e Tek Structures), CC BY-NC-SA 4.0.","itnote"))}
  draw();fetch("js/obra.json?v=2.6.0").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){D=d;draw()}).catch(function(){box.innerHTML="";box.appendChild(el("small","Não consegui carregar os custos agora."))});
})();
