/* Comida do filhote: quanto pôr na Maeguana, quanto estraga, quanto cabe no dino e até quando alimentar na mão.
   Modelo de consumo do ARK Breeding Calculator de Crumplecorn (licença MIT): o filhote come mais no início e o ritmo cai em linha reta até virar adulto. */
(function(){
  var CD=null,LD=null,PN={};
  function load(){if(CD)return Promise.resolve(CD);if(LD)return LD;
    LD=fetch("js/comida.json?v=2.10.0").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){CD=d;return d}).catch(function(){LD=null;return null});return LD}
  function n(x){return String(x||"").toLowerCase().replace(/[^a-z]/g,"")}
  var AL={compy:"Compsognathus",dilophosaur:"Dilophosaurus",pachy:"Pachycephalosaurus",quetzal:"Quetzalcoatlus",sarco:"Sarcosuchus",spino:"Spinosaurus",therizinosaur:"Therizinosaurus",gasbags:"Gasbag",plesiosaur:"Plesiosaurus",reaperking:"Reaper"};
  function sp(name){if(!CD)return null;var K={};Object.keys(CD.c).forEach(function(k){K[n(k)]=k});
    var s=String(name||"").replace(/\s*\(.*\)$/,"").replace(/^(Tek |R-|Aberrant |X-)/,""),k=n(s);
    if(K[k])return K[k];if(AL[k])return AL[k];if(/crystalwyvern$/.test(k))return"Crystal Wyvern";if(/wyvern$/.test(k))return"Wyvern";return null}
  var EN={"Carne crua":"Raw Meat","Carne cozida":"Cooked Meat","Carne seca cozida":"Cooked Meat Jerky","Carne prime crua":"Raw Prime Meat","Carne prime cozida":"Cooked Prime Meat","Carne seca prime":"Prime Meat Jerky","Peixe cru":"Raw Fish Meat","Peixe cozido":"Cooked Fish Meat","Peixe prime cru":"Raw Prime Fish Meat","Peixe prime cozido":"Cooked Prime Fish Meat","Carne de cordeiro crua":"Raw Mutton","Carne de cordeiro cozida":"Cooked Lamb Chop","Carne estragada":"Spoiled Meat","Ração":"Kibble"};
  function flab(f){return EN[f]?f+" ("+EN[f]+")":f}
  function el(t,txt,c){var e=document.createElement(t);if(txt!=null)e.textContent=txt;if(c)e.className=c;return e}
  function nf(v){return Math.round(v).toLocaleString("pt-BR")}
  function dur(s){s=Math.max(0,Math.round(s));var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+"d "+h+"h"+(m?" "+m+"min":""):h?h+"h"+(m?" "+m+"min":""):m?m+"min"+(s%60?" "+(s%60)+"s":""):s+"s"}
  function hora(t){var d=new Date(t),hj=new Date(),am=new Date(Date.now()+864e5),hm=d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
    return d.toDateString()===hj.toDateString()?hm+" de hoje":d.toDateString()===am.toDateString()?hm+" de amanhã":d.toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
  /* conta tudo em segundos reais, do nascimento (0) até adulto (T) */
  function model(r,key){var c=CD.c[key],T,p=Math.min(1,r.accM/(r.T1*60000)),et=0;try{if(typeof sync==="function")sync(r);et=typeof eta==="function"?eta(r)/1000:0}catch(e){}
    T=p<1&&et>0?et/(1-p):r.T1*60;var mx=c[1]*c[2],mn=CD.min*c[2],dc=(mx-mn)/T;
    function pts(a,b){b=Math.min(T,b);a=Math.max(0,a);if(b<=a)return 0;var ra=mx-dc*a,rb=mx-dc*b;return (ra+rb)/2*(b-a)}
    return{c:c,T:T,p:p,t:p*T,pts:pts}}
  function fmult(c,f){return (c[4]&&c[4][f])||1}
  /* quanto tempo um inventário cheio dura, com 1 item estragando por pilha a cada "spoil" segundos */
  function lasts(m,t,items,F,mu,spm){var left=items,s=0,step=Math.max(5,m.T/4000),k;
    while(left>0&&s<m.T*1.2){var eat=m.pts(t+s,t+s+step)/(F[0]*mu);k=Math.ceil(left/F[1]);left-=eat+k*step/(F[2]*spm);s+=step;if(t+s>=m.T)return Infinity}
    return s}
  function calc(r){var key=sp(r.n);if(!key)return null;var m=model(r,key),c=m.c,ls=CD.l[c[0]]||["Carne crua"],f=ls.indexOf(r.fd)>=0?r.fd:ls[0],F=CD.f[f],mu=fmult(c,f),wt=+r.wt||c[3];
    var rest=m.pts(m.t,m.T)/(F[0]*mu),cap=Math.floor(wt*m.p/F[3]),capL=cap?lasts(m,m.t,cap,F,mu,1):0;
    /* última alimentação na mão: primeiro ponto em que o inventário cheio aguenta até virar juvenil (10%) */
    var hf=null;if(m.p<0.1){var q=m.p;while(q<0.1){var cq=Math.floor(wt*q/F[3]);if(cq>0&&lasts(m,q*m.T,cq,F,mu,1)>=(0.1-q)*m.T){hf=q;break}q+=0.0005}if(hf==null)hf=0.1}
    return{key:key,f:f,ls:ls,F:F,wt:wt,c:c,m:m,rest:rest,cap:cap,capL:capL,hf:hf}}

  /* A Maeguana é a principal do Flávio e a única conta mostrada: alimenta desde bebê,
     guarda 300 pilhas e o estrago nela é o de inventário de dino (4x, wiki oficial Spoilage). */
  function needCalc(pts,T,t0,per,F,qty){var slots=300,mult=4,cap=slots*F[1],t=t0,total=0,spoiled=0,loads=0,maxSt=0;
    function sim(load,ts,tend){var I=load,tt=ts,sp=0,step=Math.max(15,Math.min(300,(tend-ts)/3000));
      while(tt<tend&&I>0.001){var dt=Math.min(step,tend-tt),eat=Math.min(I,pts(tt,tt+dt)/per*qty),
        spoil=Math.min(I-eat,Math.ceil(I/F[1])*dt/(F[2]*mult));I-=eat+spoil;sp+=spoil;tt+=dt}
      return{end:tt,sp:sp,fin:tt>=tend-1}}
    while(t<T-1&&loads<2000){var pend=Math.min(T,t+86400);
      while(t<pend-1&&loads<2000){var rem=pts(t,pend)/per*qty;if(rem<=0){t=pend;break}
        var load=Math.min(cap,rem),o=null;
        for(var i=0;i<6;i++){o=sim(load,t,pend);if(o.fin||load>=cap)break;
          var nl=Math.min(cap,rem+o.sp+1);if(nl<=load)break;load=nl}
        loads++;total+=load;spoiled+=o.sp;maxSt=Math.max(maxSt,Math.ceil(load/F[1]));t=o.end;
        if(!o.fin&&load<cap)break}}
    return{total:Math.ceil(total),spoiled:Math.round(spoiled),loads:loads,maxSt:maxSt}}
  /* Só o que importa, dentro do painel: total na Maeguana contando o estrago e quanto a comida dura nela. */
  function maeguanaRows(m,tNow,per,F,food,qty){qty=Math.max(1,Math.min(50,Math.round(+qty||1)));
    var r=needCalc(m.pts,m.T,tNow,per,F,qty),out=[];
    out.push(row("Na Maeguana até adulto"+(qty>1?" ("+qty+" dinos)":""),nf(r.total)+" "+food.toLowerCase(),
      "contando o estrago · estragam ~"+nf(r.spoiled)+" · "+r.loads+(r.loads===1?" enchida":" enchidas")+", maior de "+nf(r.maxSt)+" pilhas","big"));
    out.push(row("Dura na Maeguana",F[2]>2592000?"não estraga na prática":dur(F[2]*4)+" por item",
      F[2]>2592000?"":("pilha cheia de "+F[1]+": "+dur(F[2]*4*F[1])),""));
    return out}
  /* Jeito do Flávio: comida principal na Maeguana + reserva de Cooked Meat Jerky.
     Os dinos comem as outras carnes primeiro; a carne seca cozida dura muito mais e só entra
     se a principal acabar antes de ele voltar para repor. A reserva é dimensionada no pior caso:
     a principal acaba logo que ele sai, e a jerky sozinha segura até ele voltar (ou virar adulto). */
  var RES="Carne seca cozida",RVH=[4,6,8,12,18,24];
  function rvHours(v){v=+v||12;return RVH.indexOf(v)>=0?v:12}
  function reserveCalc(m,t0,hours,c,qty){var F=CD.f[RES];if(!F)return null;qty=Math.max(1,Math.min(50,Math.round(+qty||1)));
    var per=F[0]*fmult(c,RES),tend=Math.min(m.T,t0+hours*3600);if(tend<=t0)return{total:0,stacks:0,ateAdulto:true};
    var eat=m.pts(t0,tend)/per*qty;if(eat<=0)return{total:0,stacks:0,ateAdulto:tend>=m.T};
    function survives(load){var I=load,tt=t0,step=Math.max(30,Math.min(300,(tend-t0)/600));
      while(tt<tend-0.5){var dt=Math.min(step,tend-tt),e=m.pts(tt,tt+dt)/per*qty;
        var spoil=Math.ceil(Math.max(0,I-e)/F[1])*dt/(F[2]*4);I-=e+spoil;tt+=dt;if(I<0)return false}
      return true}
    var lo=eat,hi=eat*1.2+10;while(!survives(hi)&&hi<eat*4+1000)hi=hi*1.5+10;
    for(var i=0;i<28;i++){var mid=(lo+hi)/2;if(survives(mid))hi=mid;else lo=mid}
    var total=Math.ceil(hi);return{total:total,stacks:Math.ceil(total/F[1]),ateAdulto:tend>=m.T,restante:m.T-t0}}
  function reserveRow(m,t0,c,ls,main,qty,hours,onHours){if(!ls)return null;
    if(ls.indexOf(RES)<0){ /* Desmodus/Bloodstalker e carniceiros não comem carne cozida: jerky de reserva não seguraria nada */
      return ls.indexOf("Carne crua (carniceiro)")>=0?row("Reserva de Cooked Meat Jerky","não serve aqui","este filhote não come carne cozida; a reserva na Maeguana tem que ser da comida dele mesmo","warn"):null}
    hours=rvHours(hours);
    if(main===RES)return row("Reserva na Maeguana","já é a principal","a carne seca cozida (Cooked Meat Jerky) já é a comida escolhida; não precisa de reserva separada","ok");
    if(ORD.indexOf(main)>ORD.indexOf(RES))return null; /* principal comida depois da jerky: reserva não ficaria guardada */
    var r=reserveCalc(m,t0,hours,c,qty);if(!r||!r.total)return null;
    var d=el("div",null,"cmr"+(r.stacks>300?" warn":"")),lb=el("span",null,"cml");
    lb.appendChild(document.createTextNode("Reserva na Maeguana "));
    var sel=el("select","","cmsel");sel.setAttribute("aria-label","Tempo até voltar para repor a comida");
    RVH.forEach(function(h){var op=el("option","volto em "+h+"h");op.value=h;sel.appendChild(op)});sel.value=hours;
    sel.onchange=function(){onHours(+sel.value)};lb.appendChild(sel);d.appendChild(lb);
    var v=el("span",null,"cmv");v.appendChild(el("b",nf(r.total)+" carne seca cozida"));
    v.appendChild(el("small",nf(r.stacks)+" pilhas de 50 de Cooked Meat Jerky · "+
      (r.ateAdulto?"segura até virar adulto (daqui a "+dur(r.restante)+")":"segura "+hours+"h")+
      " se a "+main.toLowerCase()+" acabar · eles comem a reserva por último"+
      (r.stacks>300?" · passa das 300 pilhas da Maeguana sozinha":"")));
    d.appendChild(v);return d}
  function maeguanaNote(comReserva){return el("small","Conta da Maeguana repondo 1 vez por dia."+(comReserva?" A reserva é calculada como se a comida principal acabasse logo que você sai; como eles comem a carne seca cozida por último, ela fica guardada até precisar.":"")+" Não conta o bônus de comida dela (depende dos pontos em comida) nem sal conservante, que dobra o tempo de estragar.","cmnote")}
  function row(lb,val,sub,cls){var d=el("div",null,"cmr"+(cls?" "+cls:""));d.appendChild(el("span",lb,"cml"));var v=el("span",null,"cmv");v.appendChild(el("b",val));if(sub)v.appendChild(el("small",sub));d.appendChild(v);return d}
  function draw(o){var r=o.r,box=o.el,x;box.innerHTML="";if(!CD){box.appendChild(el("small","Carregando dados de comida…"));return}
    x=calc(r);var hd=el("div",null,"cmh");hd.appendChild(el("b","🍖 Comida do filhote"));if(x&&window.arkItemIcone)hd.appendChild(arkItemIcone(x.f));box.appendChild(hd);
    if(!x){box.appendChild(el("small","Ainda não tenho dados de comida para "+r.n+". Em breve."));return}
    var s=el("select","","cmsel");s.setAttribute("aria-label","Comida do filhote");x.ls.forEach(function(f){var op=el("option",flab(f));op.value=f;s.appendChild(op)});s.value=x.f;s.onchange=function(){r.fd=s.value;try{sr()}catch(e){}draw(o)};hd.appendChild(s);
    if(x.m.p>=1){box.appendChild(el("small","Já é adulto: não precisa mais de comida de filhote."));return}
    var w=el("input");w.type="number";w.setAttribute("aria-label","Peso do dino adulto");w.inputMode="decimal";w.min="1";w.value=Math.round(x.wt);w.className="cmw";w.title="Peso do dino adulto (aparece no inventário dele)";w.onchange=function(){var v=+w.value;r.wt=v>0?v:0;try{sr()}catch(e){}draw(o)};
    var wr=row("Peso de adulto","","");wr.lastChild.innerHTML="";wr.lastChild.appendChild(w);box.appendChild(wr);
    box.appendChild(row("Comida até virar adulto",nf(Math.ceil(x.rest))+" "+x.f.toLowerCase(),"só o que ele come, sem contar o que estraga",""));
    maeguanaRows(x.m,x.m.t,x.F[0]*fmult(x.c,x.f),x.F,x.f,1).forEach(function(rw){box.appendChild(rw)});
    var rvr=reserveRow(x.m,x.m.t,x.c,x.ls,x.f,1,r.rv,function(h){r.rv=h;try{sr()}catch(e){}draw(o)});if(rvr)box.appendChild(rvr);
    box.appendChild(maeguanaNote(x.ls.indexOf(RES)>=0&&x.f!==RES));
    box.appendChild(row("Cabe no inventário dele agora",x.cap?nf(x.cap):"quase nada",x.cap?"dura "+(x.capL===Infinity?"até virar adulto":dur(x.capL))+"":"",""));
    var hl;if(x.m.p>=0.1)hl=row("Alimentar na mão","não precisa mais","já é juvenil, a Maeguana resolve","ok");
    else if(x.hf<=x.m.p)hl=row("Alimentar na mão","pode parar agora","um inventário cheio já aguenta até juvenil","ok");
    else{var tl=(x.hf-x.m.p)*x.m.T;hl=row("Alimentar na mão até",r.run?hora(Date.now()+tl*1000):"daqui a "+dur(tl),"em "+dur(tl)+"","warn")}
    box.appendChild(hl);
    var jv=(0.1-x.m.p)*x.m.T;if(jv>0)box.appendChild(row("Vira juvenil (come sozinho na Maeguana)",r.run?hora(Date.now()+jv*1000):"daqui a "+dur(jv),"em "+dur(jv)+"",""));
    box.appendChild(el("small","Conta aproximada, com o consumo padrão (1x). Com o filhote pausado, os horários valem a partir de quando retomar. Dados de consumo: ARK Breeding Calculator (Crumplecorn, licença MIT).","cmnote"))}
  window.cmdPanel=function(r,box){var d=el("div",null,"cmp");box.appendChild(d);var o={r:r,el:d};PN[r.id]=o;draw(o);if(!CD)load().then(function(){draw(o)})};
  setInterval(function(){Object.keys(PN).forEach(function(k){var o=PN[k];if(!document.body.contains(o.el)){delete PN[k];return}draw(o)})},30000);
  load().then(function(){try{if(typeof rb==="function"){rb();rt()}}catch(e){}});
  /* ===== Calculadora de criação: qualquer dino, com as taxas do servidor, comida por dia e simulação da Maeguana.
     Mesmas fórmulas do ARK Breeding Calculator (Crumplecorn, MIT), refeitas aqui. ===== */
  var ORD=["Peixe prime cru","Peixe cru","Peixe cru (carniceiro)","Carne prime crua","Carne de cordeiro crua","Carne crua","Carne crua (carniceiro)","Peixe prime cozido","Peixe cozido","Carne prime cozida","Carne de cordeiro cozida","Carne cozida","Carne seca prime","Carne seca cozida","Frutinhas","Mejoberry","Vegetais","Flor rara","Quitina","Carne estragada","Leite de wyvern","Mutagênico","Cristal primordial","Âmbar-gris","Veneno de Nameless","Bolsa de sangue","Enxofre","Vegetais (Archelon)","Biotoxina","Frutinhas (Archelon)","Ração"];
  var CC=null;try{CC=JSON.parse(localStorage.getItem("arkCalc")||"null")}catch(e){}
  if(!CC||typeof CC!=="object")CC={n:"Rex",p:0,q:1,rv:12,fd:"",wt:0,auto:true,mat:1,hat:1,co:1,loss:0,cl:[],st:{}};
  CC.q=Math.max(1,Math.min(50,Math.round(+CC.q||1)));CC.rv=rvHours(CC.rv);delete CC.tt;delete CC.mg; /* quantidade padrão 1; Maeguana é a principal do Flávio, sem escolha de cocho */
  function ccSv(){try{localStorage.setItem("arkCalc",JSON.stringify(CC))}catch(e){}}
  function rates(){if(CC.auto){try{var e=eff(Date.now());return{mat:e.mat||1,hat:e.hat||1,co:+CC.co||1}}catch(x){}}return{mat:+CC.mat||1,hat:+CC.hat||1,co:+CC.co||1}}
  function lib(name){var k=n(name);if(typeof L==="undefined")return null;for(var i=0;i<L.length;i++)if(!L[i].u&&n(L[i].n)===k)return L[i];return null}
  function names(){if(typeof L==="undefined"||!CD)return[];return L.filter(function(x){return !x.u&&x.t>0&&sp(x.n)}).map(function(x){return x.n})}
  function crt(name,R){var key=sp(name),lb=lib(name);if(!key||!lb||!(lb.t>0))return null;var c=CD.c[key],T=lb.t*60/R.mat,mx=c[1]*c[2]*R.co,mn=CD.min*c[2]*R.co,m={key:key,c:c,lb:lb,T:T,mx:mx,mn:mn,dc:(mx-mn)/T};
    m.pts=function(a,b){b=Math.min(T,b);a=Math.max(0,a);if(b<=a)return 0;return (2*mx-m.dc*(a+b))/2*(b-a)};return m}
  /* simulação segundo a segundo da Maeguana, como o jogo: cada filhote acumula fome e come o primeiro item que serve quando a fome passa o valor do item;
     a cada "tempo de estragar" (x multiplicador da Maeguana) some 1 item de cada pilha daquela comida. Vai até 3 dias. */
  function sim(list,stacks,mult,R){var S=[],st={},en={},tm={},fs=[],left=0,cr=[],t=0,eat=0,spo=0,last={};
    ORD.forEach(function(f){var v=+stacks[f]||0,F=CD.f[f];if(!(v>0)||!F)return;var k=Math.ceil(v),part=v-Math.floor(v);
      for(var j=0;j<k;j++)S.push({f:f,s:(j===k-1&&part>0)?Math.floor(F[1]*part):F[1],fd:F[0],sp:F[2]*mult})});
    S=S.filter(function(x){return x.s>0});S.forEach(function(x,i){if(st[x.f]===undefined){st[x.f]=i;fs.push(x.f);tm[x.f]=x.sp}en[x.f]=i+1;left++});
    list.forEach(function(e){var m=crt(e.n,R);if(!m)return;var ls=CD.l[m.c[0]]||[],p=Math.min(1,Math.max(0,(+e.p||0)/100));
      for(var q=0;q<Math.max(1,Math.min(50,+e.q||1));q++)cr.push({m:m,r:m.mx-m.dc*p*m.T,h:0,sf:fs.filter(function(f){return ls.indexOf(f)>=0}),mu:m.c[4]||{},nm:e.n})});
    if(!cr.length||!S.length)return null;
    while(left>0&&t<259200){t++;
      for(var i=0;i<cr.length;i++){var x=cr[i];if(x.r<x.m.mn)continue;x.r-=x.m.dc;x.h+=x.r;if(x.h<20)continue;var cur=S.length;
        for(var j=0;j<x.sf.length;j++){var f=x.sf[j];while(st[f]<en[f]&&S[st[f]].s<=0)st[f]++;if(st[f]<en[f]&&st[f]<cur)cur=st[f]}
        if(cur<S.length){var s=S[cur],v=s.fd*(x.mu[s.f]||1);if(v<x.h){last[x.nm]=t;s.s--;eat++;x.h-=v;if(!s.s)left--}}}
      for(var k=0;k<fs.length;k++){var g=fs[k];if(--tm[g]>0)continue;tm[g]=S[en[g]-1].sp;for(var z=st[g];z<en[g];z++)if(S[z].s>0){S[z].s--;spo++;if(!S[z].s)left--}}}
    return{t:t,eat:eat,spo:spo,last:last,cap:left>0}}
  function fld(lb,inp,c){var w=el("label",null,"rcf"+(c?" "+c:""));w.appendChild(el("small",lb));w.appendChild(inp);return w}
  function nin(v,step,min,max,on){var i=el("input");i.type="number";i.inputMode="decimal";i.step=String(step||1);if(min!=null)i.min=String(min);if(max!=null)i.max=String(max);i.value=v;i.onchange=function(){var x=+i.value;if(isNaN(x))x=0;if(min!=null)x=Math.max(min,x);if(max!=null)x=Math.min(max,x);on(x)};return i}
  function ccDraw(){var box=document.getElementById("ccw");if(!box)return;box.innerHTML="";if(!CD){box.appendChild(el("small","Carregando…"));return}
    var R=rates(),NM=names(),m=crt(CC.n,R);
    var top=el("div",null,"rctop");
    var di=el("input");di.type="search";di.setAttribute("aria-label","Dino da calculadora");di.value=CC.n;di.placeholder="Digite o nome do dino";di.autocomplete="off";
    di.onchange=function(){CC.n=di.value;CC.fd="";CC.wt=0;ccSv();ccDraw()};top.appendChild(fld("Dino",di));
    if(window.arkDinoBusca)arkDinoBusca(di,NM);
    if(m){var ls=CD.l[m.c[0]]||["Carne crua"];if(ls.indexOf(CC.fd)<0)CC.fd=ls[0];var fsel=el("select");ls.forEach(function(f){var o=el("option",flab(f));o.value=f;fsel.appendChild(o)});fsel.value=CC.fd;fsel.onchange=function(){CC.fd=fsel.value;ccSv();ccDraw()};top.appendChild(fld("Comida",fsel))}
    top.appendChild(fld("Maturação agora (%)",nin(CC.p,0.1,0,100,function(x){CC.p=x;ccSv();ccDraw()})));
    top.appendChild(fld("Quantidade de dinos",nin(CC.q,1,1,50,function(x){CC.q=Math.max(1,Math.min(50,Math.round(x||1)));ccSv();ccDraw()})));
    if(m)top.appendChild(fld("Peso de adulto",nin(Math.round(+CC.wt||m.c[3]),1,1,null,function(x){CC.wt=x;ccSv();ccDraw()})));
    box.appendChild(top);
    var tx=el("div",null,"rctop");var ac=el("input");ac.type="checkbox";ac.checked=!!CC.auto;ac.onchange=function(){CC.auto=ac.checked;if(!CC.auto){var r=rates();CC.mat=r.mat;CC.hat=r.hat}ccSv();ccDraw()};
    var al=el("label",null,"rcf rcck");al.appendChild(ac);al.appendChild(document.createTextNode("Taxas oficiais de agora"));tx.appendChild(al);
    var mi=nin(R.mat,0.1,0.1,100,function(x){CC.mat=x;ccSv();ccDraw()}),hi=nin(R.hat,0.1,0.1,100,function(x){CC.hat=x;ccSv();ccDraw()});mi.disabled=hi.disabled=!!CC.auto;
    tx.appendChild(fld("Maturação (x)",mi));tx.appendChild(fld("Chocar (x)",hi));tx.appendChild(fld("Consumo (x)",nin(R.co,0.1,0.1,100,function(x){CC.co=x;ccSv();ccDraw()})));box.appendChild(tx);
    if(!m){box.appendChild(el("small",CC.n?"Não tenho os dados de "+CC.n+". Escolha um nome da lista.":"Escolha um dino."));ccTrough(box,R);return}
    var F=CD.f[CC.fd],mu=fmult(m.c,CC.fd),per=F[0]*mu,wt=+CC.wt||m.c[3],p=Math.min(1,CC.p/100),t=p*m.T,T=m.T,bt=T/10,qty=CC.q,res=el("div",null,"cmp");
    var inc=m.lb.i*60/R.hat;res.appendChild(row(m.lb.k==="g"?"Gestação":"Incubação",inc>0?dur(inc):"não sei","com chocar "+R.hat+"x"));
    res.appendChild(row("Maturação total",dur(T),"bebê até 10%: "+dur(bt)+" · com maturação "+R.mat+"x"));
    if(p>0)res.appendChild(row("Já passou",dur(t),"falta "+dur(T-t)+" para adulto"));
    if(p<0.1)res.appendChild(row("Vira juvenil (come sozinho na Maeguana)","daqui a "+dur(bt-t),"precisa de "+nf(Math.ceil(m.pts(t,bt)/per*qty))+" "+CC.fd.toLowerCase()+" até lá"+(qty>1?" ("+qty+" dinos)":"")));
    res.appendChild(row("Comida até adulto"+(qty>1?" ("+qty+" dinos)":""),nf(Math.ceil(m.pts(t,T)/per*qty))+" "+CC.fd.toLowerCase(),(qty>1?"cada um: "+nf(Math.ceil(m.pts(t,T)/per))+" · ":"")+"do nascimento ao fim: "+nf(Math.ceil(m.pts(0,T)/per*qty))+" · fase bebê: "+nf(Math.ceil(m.pts(0,bt)/per*qty)),""));
    if(p<1){var rh=m.pts(t,t+3600)/per*qty;res.appendChild(row("Come agora"+(qty>1?" ("+qty+" dinos)":""),(rh>=10?nf(rh):(Math.round(rh*10)/10).toLocaleString("pt-BR"))+" por hora","≈ "+nf(rh*24)+" por dia no ritmo de agora"))}
    if(p<1){var cap=Math.floor(wt*p/F[3]),cl=cap?lasts(m,t,cap,F,mu,1):0;res.appendChild(row("Cabe no inventário de cada um agora",cap?nf(cap):"quase nada",cap?"dura "+(cl===Infinity?"até virar adulto":dur(cl)):""))}
    if(p<0.1){var q=p,hf=null;while(q<0.1){var cq=Math.floor(wt*q/F[3]);if(cq>0&&lasts(m,q*T,cq,F,mu,1)>=(0.1-q)*T){hf=q;break}q+=0.0005}if(hf==null)hf=0.1;
      res.appendChild(hf<=p?row("Alimentar na mão","pode parar agora","um inventário cheio já aguenta até juvenil","ok"):row("Alimentar na mão até",(Math.round(hf*1000)/10).toLocaleString("pt-BR")+"%","daqui a "+dur((hf-p)*T)+"; depois disso um inventário cheio aguenta até juvenil","warn"))}
    if(p<1){maeguanaRows(m,t,per,F,CC.fd,qty).forEach(function(rw){res.appendChild(rw)});
      var rvr=reserveRow(m,t,m.c,ls,CC.fd,qty,CC.rv,function(h){CC.rv=h;ccSv();ccDraw()});if(rvr)res.appendChild(rvr);
      res.appendChild(maeguanaNote(ls.indexOf(RES)>=0&&CC.fd!==RES))}
    box.appendChild(res);
    /* comida por dia, a partir do nascimento */
    var dw=el("div",null,"rcwrap"),tb=el("table",null,"rctb"),hr=el("tr");["Dia","Comida (itens)","Pilhas de "+F[1]].forEach(function(h){hr.appendChild(el("th",h))});tb.appendChild(hr);
    var day=1,cd=Math.floor(t/86400)+1,lf=1+(+CC.loss||0)/100,cum=0;while(day<=30){var a=(day-1)*86400,fp=m.pts(a,day*86400);if(fp<=0)break;var tr=el("tr");if(day===cd&&p<1)tr.className="rctot";
      var nc=Math.ceil((cum+fp)*lf/per*qty),it=nc-Math.ceil(cum*lf/per*qty);cum+=fp;tr.appendChild(el("td",day===cd&&p<1?day+" (agora)":String(day)));tr.appendChild(el("td",nf(it)));tr.appendChild(el("td",nf(Math.ceil(it/F[1]))));tb.appendChild(tr);day++}
    dw.appendChild(tb);var dh=el("div",null,"rctop");dh.appendChild(el("b","Comida por dia (desde o nascimento"+(qty>1?", "+qty+" dinos":"")+")"));dh.appendChild(fld("Perda extra (%)",nin(CC.loss||0,1,0,500,function(x){CC.loss=x;ccSv();ccDraw()})));box.appendChild(dh);box.appendChild(dw);
    ccTrough(box,R)}
  function ccTrough(box,R){var w=el("div",null,"cmp");w.appendChild(el("b","🦎 Maeguana: quanto tempo dura"));
    w.appendChild(el("small","Comida principal + reserva de Cooked Meat Jerky: na conta, eles comem as outras carnes primeiro e a reserva só entra quando elas acabam.","cmnote"));
    var tr=el("div",null,"rctop");
    var ab=el("button","+ Pôr "+(CC.q>1?CC.q+"× ":"")+(CC.n||"este dino")+" ("+(Math.round(CC.p*10)/10)+"%)");ab.type="button";ab.className="rcadd";ab.onclick=function(){if(!crt(CC.n,R))return;CC.cl.push({n:CC.n,p:CC.p,q:CC.q});ccSv();ccDraw()};tr.appendChild(ab);w.appendChild(tr);
    if(!CC.cl.length){w.appendChild(el("small","Ponha os filhotes que comem da Maeguana e as pilhas de comida para ver quanto tempo dura."));box.appendChild(w);return}
    var diet={};CC.cl.forEach(function(e,i){var m=crt(e.n,R),r=el("div",null,"obxr");r.appendChild(el("span",e.n+(m?"":" (sem dados)")));
      r.appendChild(fld("%",nin(e.p,0.1,0,100,function(x){e.p=x;ccSv();ccDraw()})));r.appendChild(fld("Qtd.",nin(e.q||1,1,1,50,function(x){e.q=x;ccSv();ccDraw()})));
      var x=el("button","✕");x.type="button";x.className="rcx";x.setAttribute("aria-label","Tirar "+e.n+" da conta da Maeguana");x.title="Tirar da conta";x.onclick=function(){CC.cl.splice(i,1);ccSv();ccDraw()};r.appendChild(x);w.appendChild(r);
      if(m)(CD.l[m.c[0]]||[]).forEach(function(f){diet[f]=1})});
    var fw=el("div",null,"rctop");ORD.forEach(function(f){if(!diet[f])return;var campo=fld(f+" (pilhas de "+CD.f[f][1]+")",nin(CC.st[f]||0,0.5,0,600,function(x){CC.st[f]=x;ccSv();ccDraw()}));if(window.arkItemIcone&&campo.firstChild)campo.firstChild.insertBefore(arkItemIcone(f),campo.firstChild.firstChild);fw.appendChild(campo)});w.appendChild(fw);
    var o=sim(CC.cl,CC.st,4,R); /* Maeguana: estrago 4x mais devagar */
    if(!o)w.appendChild(el("small","Ponha pelo menos uma pilha de comida que eles comem."));
    else{w.appendChild(row("A comida na Maeguana dura",o.t>=259200?"3 dias ou mais":dur(o.t),o.t>=259200?"a conta vai até 3 dias":"até acabar a última comida","big"));
      w.appendChild(row("Comido / estragado",nf(o.eat)+" / "+nf(o.spo),"itens"));
      var lt=Object.keys(o.last);if(CC.cl.length>1)lt.forEach(function(k){w.appendChild(row(k+" come até",dur(o.last[k]),""))});
      CC.cl.forEach(function(e){if(!o.last[e.n])w.appendChild(row(e.n,"não comeu","nada da Maeguana serve para ele","warn"))})}
    w.appendChild(el("small","Conta aproximada, segundo a segundo, como na calculadora do Crumplecorn (ARK Breeding Calculator, licença MIT). A Maeguana alimenta desde bebê. Não conta o bônus de comida dela nem itens que aumentam a comida.","cmnote"));box.appendChild(w)}
  window.ccDraw=ccDraw;
  load().then(function(){ccDraw()});
})();
