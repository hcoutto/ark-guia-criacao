/* Comida do filhote: quanto pôr no cocho, quanto estraga, quanto cabe no dino e até quando alimentar na mão.
   Modelo de consumo do ARK Breeding Calculator de Crumplecorn (licença MIT): o filhote come mais no início e o ritmo cai em linha reta até virar adulto. */
(function(){
  var CD=null,LD=null,PN={};
  function load(){if(CD)return Promise.resolve(CD);if(LD)return LD;
    LD=fetch("js/comida.json?v=2.1.56").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){CD=d;return d}).catch(function(){LD=null;return null});return LD}
  function n(x){return String(x||"").toLowerCase().replace(/[^a-z]/g,"")}
  var AL={compy:"Compsognathus",dilophosaur:"Dilophosaurus",pachy:"Pachycephalosaurus",quetzal:"Quetzalcoatlus",sarco:"Sarcosuchus",spino:"Spinosaurus",therizinosaur:"Therizinosaurus",gasbags:"Gasbag",plesiosaur:"Plesiosaurus",reaperking:"Reaper"};
  function sp(name){if(!CD)return null;var K={};Object.keys(CD.c).forEach(function(k){K[n(k)]=k});
    var s=String(name||"").replace(/\s*\(.*\)$/,"").replace(/^(Tek |R-|Aberrant |X-)/,""),k=n(s);
    if(K[k])return K[k];if(AL[k])return AL[k];if(/crystalwyvern$/.test(k))return"Crystal Wyvern";if(/wyvern$/.test(k))return"Wyvern";return null}
  function el(t,txt,c){var e=document.createElement(t);if(txt!=null)e.textContent=txt;if(c)e.className=c;return e}
  function nf(v){return Math.round(v).toLocaleString("pt-BR")}
  function dur(s){s=Math.max(0,Math.round(s));var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+"d "+h+"h":h?h+"h "+m+"min":m?m+"min":s+"s"}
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
    /* cocho comum (estraga 4x mais devagar), enchendo uma vez por dia; as pilhas esvaziam ao longo do dia, então conta metade delas estragando */
    var spl=0,a=m.t;while(a<m.T){var b=Math.min(m.T,a+86400),it=m.pts(a,b)/(F[0]*mu),k=Math.ceil(it/F[1]);spl+=Math.min(it,k*(b-a)/(F[2]*4)/2);a=b}
    /* última alimentação na mão: primeiro ponto em que o inventário cheio aguenta até virar juvenil (10%) */
    var hf=null;if(m.p<0.1){var q=m.p;while(q<0.1){var cq=Math.floor(wt*q/F[3]);if(cq>0&&lasts(m,q*m.T,cq,F,mu,1)>=(0.1-q)*m.T){hf=q;break}q+=0.0005}if(hf==null)hf=0.1}
    return{key:key,f:f,ls:ls,F:F,wt:wt,c:c,m:m,rest:rest,sp:spl,cap:cap,capL:capL,hf:hf}}
  function row(lb,val,sub,cls){var d=el("div",null,"cmr"+(cls?" "+cls:""));d.appendChild(el("span",lb,"cml"));var v=el("span",null,"cmv");v.appendChild(el("b",val));if(sub)v.appendChild(el("small",sub));d.appendChild(v);return d}
  function draw(o){var r=o.r,box=o.el,x;box.innerHTML="";if(!CD){box.appendChild(el("small","Carregando dados de comida…"));return}
    x=calc(r);var hd=el("div",null,"cmh");hd.appendChild(el("b","🍖 Comida do filhote"));box.appendChild(hd);
    if(!x){box.appendChild(el("small","Ainda não tenho dados de comida para "+r.n+". Em breve."));return}
    var s=el("select","","cmsel");x.ls.forEach(function(f){var op=el("option",f);op.value=f;s.appendChild(op)});s.value=x.f;s.onchange=function(){r.fd=s.value;try{sr()}catch(e){}draw(o)};hd.appendChild(s);
    if(x.m.p>=1){box.appendChild(el("small","Já é adulto: não precisa mais de comida de filhote."));return}
    var w=el("input");w.type="number";w.min="1";w.value=Math.round(x.wt);w.className="cmw";w.title="Peso do dino adulto (aparece no inventário dele)";w.onchange=function(){var v=+w.value;r.wt=v>0?v:0;try{sr()}catch(e){}draw(o)};
    var wr=row("Peso de adulto","","");wr.lastChild.innerHTML="";wr.lastChild.appendChild(w);box.appendChild(wr);
    box.appendChild(row("Comida até virar adulto",nf(Math.ceil(x.rest))+" "+x.f.toLowerCase(),"~"+nf(x.sp)+" estragam no cocho comum","big"));
    box.appendChild(row("Cabe no inventário dele agora",x.cap?nf(x.cap):"quase nada",x.cap?"dura "+(x.capL===Infinity?"até virar adulto":dur(x.capL))+"":"",""));
    var hl;if(x.m.p>=0.1)hl=row("Alimentar na mão","não precisa mais","já é juvenil, o cocho resolve","ok");
    else if(x.hf<=x.m.p)hl=row("Alimentar na mão","pode parar agora","um inventário cheio já aguenta até juvenil","ok");
    else{var tl=(x.hf-x.m.p)*x.m.T;hl=row("Alimentar na mão até",r.run?hora(Date.now()+tl*1000):"daqui a "+dur(tl),"em "+dur(tl)+"","warn")}
    box.appendChild(hl);
    var jv=(0.1-x.m.p)*x.m.T;if(jv>0)box.appendChild(row("Vira juvenil (come no cocho)",r.run?hora(Date.now()+jv*1000):"daqui a "+dur(jv),"em "+dur(jv)+"",""));
    box.appendChild(el("small","Conta aproximada, com o consumo padrão (1x). Com o filhote pausado, os horários valem a partir de quando retomar. Dados de consumo: ARK Breeding Calculator (Crumplecorn, licença MIT).","cmnote"))}
  window.cmdPanel=function(r,box){var d=el("div",null,"cmp");box.appendChild(d);var o={r:r,el:d};PN[r.id]=o;draw(o);if(!CD)load().then(function(){draw(o)})};
  setInterval(function(){Object.keys(PN).forEach(function(k){var o=PN[k];if(!document.body.contains(o.el)){delete PN[k];return}draw(o)})},30000);
  load().then(function(){try{if(typeof rb==="function"){rb();rt()}}catch(e){}});
})();
