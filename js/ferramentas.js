/* Ferramentas solo nº 3 a 10 (28/12/2026) — pedido do Flávio: fazer todas.
   Oficial PvE, sem breeding/mutação: filhote comprado já bridado, cor sem
   perder stats, farm de manutenção das bases. Só lê dados que o site já
   guarda e escreve só na chave arkFerramentas (backup + sincronização),
   menos o nº 3, que manda o lote para a Criação em andamento (arkRaise)
   quando ele toca em registrar. Nunca controla o personagem. */
(function(){
"use strict";
var KEY="arkFerramentas";
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||"null");if(o&&typeof o==="object")return o}catch(e){}return{}}
var S=load();
S.lotes=Array.isArray(S.lotes)?S.lotes:[];
S.cor=S.cor||{reg:1,stats:2,esp:""};
S.compra=S.compra||{};
S.chefe=S.chefe||{itens:{}};
S.volta=S.volta||{};
S.doma=S.doma||{itens:{}};
S.saida=S.saida||{itens:{}};
S.frases=S.frases||{quem:[]};
if(!Array.isArray(S.frases.quem))S.frases.quem=[];
function save(){S.atualizadoEm=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function el(tag,txt,cls){var e=document.createElement(tag);if(tag==="button")e.type="button";if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}
function norm(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()}
function fmtN(n){return (+n||0).toLocaleString("pt-BR")}
function pct(p){return (p*100<1?(p*100).toFixed(2):(p*100).toFixed(1)).replace(".",",")+"%"}
function dataHora(t){return t?new Date(t).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):""}
function especie(nome){
  try{if(typeof L!=="undefined"){var q=norm(nome);
    return L.filter(function(l){return norm(l.n)===q})[0]||
           L.filter(function(l){return q&&norm(l.n).indexOf(q)===0})[0]||null}}catch(e){}
  return null;
}
function datalistEspecies(id){
  var dl=document.createElement("datalist");dl.id=id;
  try{if(typeof L!=="undefined")L.forEach(function(l){var o=document.createElement("option");o.value=l.n;dl.appendChild(o)})}catch(e){}
  return dl;
}
function campo(rotulo,input){
  var w=el("div",null,"ft-campo");var lb=el("label",rotulo);lb.appendChild(input);w.appendChild(lb);return w;
}
function inp(tipo,valor,ph){
  var i=document.createElement("input");i.type=tipo||"text";
  if(valor!=null&&valor!=="")i.value=valor;
  if(ph)i.placeholder=ph;
  if(tipo==="number")i.inputMode="decimal";
  return i;
}
function sel(opcoes,valor){
  var s=document.createElement("select");
  opcoes.forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];s.appendChild(op)});
  if(valor!=null)s.value=valor;
  return s;
}
function checklist(root,itens,estado,aoMudar){
  itens.forEach(function(it){
    var lb=el("label",null,"ft-check");
    var cx=document.createElement("input");cx.type="checkbox";cx.checked=!!estado[it[0]];
    cx.onchange=function(){estado[it[0]]=cx.checked;save();if(aoMudar)aoMudar()};
    lb.appendChild(cx);lb.appendChild(el("span",it[1]));
    root.appendChild(lb);
  });
}
function progresso(estado,itens){
  var feitos=itens.filter(function(it){return estado[it[0]]}).length;
  return{feitos:feitos,total:itens.length,faltam:itens.filter(function(it){return !estado[it[0]]}).map(function(it){return it[1]})};
}
function copiar(txt,btn){
  function ok(){if(btn){var a=btn.textContent;btn.textContent="Copiado ✓";setTimeout(function(){btn.textContent=a},1600)}}
  try{navigator.clipboard.writeText(txt).then(ok,function(){})}catch(e){}
}
/* biblioteca do Smart Breeding: AS.lib = [espécie, nome, sexo, níveis, cores...] */
function biblioteca(nome){
  var out={total:0,melhor:{},cores:{}};
  try{
    if(typeof AS==="undefined"||!AS||!AS.lib||!AS.sp)return out;
    var q=norm(nome),idx=-1;
    AS.sp.forEach(function(n,i){if(norm(n)===q)idx=i});
    if(idx<0)return out;
    AS.lib.forEach(function(d){
      if(d[0]!==idx)return;out.total++;
      var lv=d[3]||[];
      [["vida",0],["peso",7],["dano",8]].forEach(function(s){
        if(lv[s[1]]!=null)out.melhor[s[0]]=Math.max(out.melhor[s[0]]||0,lv[s[1]])});
      (d[4]||[]).forEach(function(c){if(c)out.cores[c]=(out.cores[c]||0)+1});
    });
  }catch(e){}
  return out;
}

/* ---------- nº 3: Receber e criar filhote comprado já bridado ---------- */
(function(){
  var root=document.getElementById("ftreceber");if(!root)return;
  root.appendChild(el("small","É o centro do seu jogo: confira o lote na chegada, marque a lista e registre — os filhotes entram direto na Criação em andamento, agrupados, com destino anotado. Matriz entra sem aviso de imprint, só avisa adulto.","ft-nota"));
  var esp=inp("search","","Espécie (ex.: Rex)");esp.setAttribute("list","ftesp1");
  root.appendChild(datalistEspecies("ftesp1"));
  var qtd=inp("number",1);qtd.min=1;qtd.max=50;qtd.step=1;
  var vend=inp("text","","Vendedor ou loja");
  var preco=inp("number","","Preço de cada um (opcional)");
  var sexo=sel([["","Sexo: tanto faz / misto"],["macho","Macho"],["femea","Fêmea"]]);
  var imp=inp("number",0);imp.min=0;imp.max=100;
  var destino=sel([["uso","Destino: usar"],["cofre","Destino: cofre"],["venda","Destino: vender"],["cor","Destino: cor / matriz"]]);
  var matrizLb=el("label",null,"ft-check");
  var matriz=document.createElement("input");matriz.type="checkbox";
  matrizLb.appendChild(matriz);matrizLb.appendChild(el("span","São matrizes — não vou dar imprint (avisa só quando ficar adulto)"));
  var grade=el("div",null,"ft-grade");
  grade.appendChild(campo("Espécie",esp));
  grade.appendChild(campo("Quantidade (padrão 1)",qtd));
  grade.appendChild(campo("Vendedor / loja",vend));
  grade.appendChild(campo("Preço de cada um",preco));
  grade.appendChild(campo("Sexo",sexo));
  grade.appendChild(campo("Imprint já feito (%)",imp));
  grade.appendChild(campo("Destino ao virar adulto",destino));
  root.appendChild(grade);root.appendChild(matrizLb);
  root.appendChild(el("b","Conferir na chegada","ft-tit"));
  var estado={};
  var itens=[["esp","Espécie e sexo são os combinados"],
    ["stats","Stats base conferidos (vida, peso e dano) — contador de mutação bonito não paga stat caído"],
    ["cor","Cor por região é a combinada"],
    ["cryo","Cryopod veio cheia / filhote solto em lugar seguro"],
    ["comida","Maeguana com comida do filhote + reserva de Cooked Meat Jerky intacta"],
    ["registro","Nome/registro do lote anotado (vendedor, preço e destino)"]];
  checklist(root,itens,estado);
  var msg=el("div",null,"ft-msg");root.appendChild(msg);
  var btn=el("button","Registrar recebimento e mandar para a Criação","pri");
  btn.onclick=function(){
    var l=especie(esp.value);
    if(!l){msg.textContent="Não achei essa espécie na lista. Confira a escrita (ex.: Rex, Argentavis).";return}
    if(!l.t){msg.textContent=l.n+" ainda não tem tempo de maturação cadastrado, então não dá para mandar para a Criação. Cadastre os tempos em “Adicionar dino novo”.";return}
    var p=progresso(estado,itens);
    var n=Math.max(1,Math.min(50,parseInt(qtd.value,10)||1));
    var lote={id:Date.now(),esp:l.n,qtd:n,vendedor:vend.value.trim(),
      preco:parseFloat(String(preco.value).replace(",","."))||0,sexo:sexo.value,
      imp:Math.max(0,Math.min(100,parseFloat(imp.value)||0)),destino:destino.value,
      matriz:!!matriz.checked,conferido:p.feitos+"/"+p.total,em:Date.now()};
    S.lotes.unshift(lote);save();
    var mandou=0;
    try{
      if(typeof R!=="undefined"&&Array.isArray(R)){
        var iv=480;try{if(typeof eff==="function")iv=eff(Date.now()).iv}catch(e){}
        for(var i=0;i<n;i++){
          R.push({v:2,id:Date.now()+i,n:l.n,
            l:(lote.matriz?"matriz":lote.destino)+(n>1?" "+(i+1)+"/"+n:""),
            T1:l.t,accM:0,rem:iv*60000,last:Date.now(),run:true,done:0,
            ip:lote.imp,ivc:null,noImp:!!lote.matriz});
          mandou++;
        }
        if(typeof sr==="function")sr();
        if(typeof rb==="function")rb();
        if(typeof rt==="function")rt();
      }
    }catch(e){}
    msg.textContent="Lote registrado: "+n+"× "+l.n+" ("+lote.destino+")"+
      (mandou?" — já está na Criação em andamento.":" — não consegui mandar para a Criação, cadastre lá na mão.")+
      (p.faltam.length?" Atenção, ficou sem conferir: "+p.faltam.join("; ")+".":" Conferência completa ✓");
    renderLotes();
  };
  root.appendChild(btn);
  var lista=el("div");root.appendChild(lista);
  function renderLotes(){
    lista.innerHTML="";
    if(!S.lotes.length)return;
    lista.appendChild(el("b","Lotes recebidos","ft-tit"));
    S.lotes.slice(0,10).forEach(function(lt){
      var row=el("div",null,"hj-item");
      var tx=el("div",null,"hj-item-tx");
      tx.appendChild(el("b",lt.qtd+"× "+lt.esp+" · "+lt.destino+(lt.matriz?" · matriz sem imprint":"")));
      tx.appendChild(el("small",dataHora(lt.em)+
        (lt.vendedor?" · "+lt.vendedor:"")+
        (lt.preco?" · "+fmtN(lt.preco)+" cada":"")+
        (lt.sexo?" · "+lt.sexo:"")+
        (lt.imp?" · imprint já "+lt.imp+"%":"")+
        " · conferido "+lt.conferido));
      row.appendChild(tx);
      var rm=el("button","Apagar","hj-act");
      rm.onclick=function(){S.lotes=S.lotes.filter(function(x){return x.id!==lt.id});save();renderLotes()};
      row.appendChild(rm);lista.appendChild(row);
    });
    lista.appendChild(el("small","Apagar aqui só tira o registro do lote; o filhote continua na Criação em andamento.","ft-nota"));
  }
  renderLotes();
})();

/* ---------- nº 4: Juntar e passar cor sem perder stats ---------- */
(function(){
  var root=document.getElementById("ftcor");if(!root)return;
  root.appendChild(el("small","Cada região de cor é sorteio de ~50/50 e cada stat tem ~55% de manter o maior. Aqui sai a chance real por filhote de pegar a cor mantendo os stats — sem contador de mutação como meta.","ft-nota"));
  var esp=inp("search",S.cor.esp||"","Espécie (ex.: Rex)");esp.setAttribute("list","ftesp2");
  root.appendChild(datalistEspecies("ftesp2"));
  var reg=inp("number",S.cor.reg||1);reg.min=1;reg.max=6;reg.step=1;
  var stats=inp("number",S.cor.stats==null?2:S.cor.stats);stats.min=0;stats.max=6;stats.step=1;
  var grade=el("div",null,"ft-grade");
  grade.appendChild(campo("Espécie",esp));
  grade.appendChild(campo("Regiões de cor que quer juntar (1 a 6)",reg));
  grade.appendChild(campo("Stats que não pode perder (0 a 6)",stats));
  root.appendChild(grade);
  var out=el("div",null,"ft-out");root.appendChild(out);
  function calc(){
    var r=Math.max(1,Math.min(6,parseInt(reg.value,10)||1));
    var st=Math.max(0,Math.min(6,parseInt(stats.value,10)||0));
    S.cor={reg:r,stats:st,esp:esp.value.trim()};save();
    var p=Math.pow(0.5,r)*Math.pow(0.55,st);
    function para(q){return Math.max(1,Math.ceil(Math.log(1-q)/Math.log(1-p)))}
    var bib=esp.value.trim()?biblioteca(esp.value):{total:0};
    out.innerHTML="";
    out.appendChild(el("div","Chance por filhote: "+pct(p)+" — em média 1 a cada "+fmtN(Math.round(1/p))+" filhotes.","ft-destaque"));
    out.appendChild(el("div","Para ter 50% de chance de sair pelo menos um: "+para(0.5)+" filhotes · 80%: "+para(0.8)+" · 95%: "+para(0.95)+"."));
    out.appendChild(el("div","Como decidir: guarde só filhote com a cor certa E os stats mantidos. Cor certa com stat caído vira só doador de cor. Se a cor veio mas o stat caiu, volte cruzando com o dino de stats bons (uma cor por vez sai muito mais rápido que juntar tudo de uma vez)."));
    if(bib.total)out.appendChild(el("div","Na sua biblioteca: "+bib.total+" "+esp.value.trim()+" com stats registrados. Melhores níveis base — vida "+(bib.melhor.vida||"–")+", peso "+(bib.melhor.peso||"–")+", dano "+(bib.melhor.dano||"–")+". Use o melhor como referência de stats bons."));
    else if(esp.value.trim())out.appendChild(el("div","Não achei "+esp.value.trim()+" na biblioteca do Smart Breeding — a conta da chance vale igual, só não comparo com os seus."));
  }
  [esp,reg,stats].forEach(function(i){i.addEventListener("input",calc)});
  calc();
})();

/* ---------- nº 5: Vale comprar? ---------- */
(function(){
  var root=document.getElementById("ftcomprar");if(!root)return;
  root.appendChild(el("small","Confira o anúncio contra o que você já tem: stat que melhora, cor que falta, imprint de quem e preço pelo seu histórico de lotes. Contador de mutação bonito não infla o preço sem stat/cor de verdade.","ft-nota"));
  var c=S.compra;
  var esp=inp("search",c.esp||"","Espécie (ex.: Rex)");esp.setAttribute("list","ftesp3");
  root.appendChild(datalistEspecies("ftesp3"));
  var preco=inp("number",c.preco||"","Preço pedido");
  var vida=inp("number",c.vida||"","Nível base de vida");
  var peso=inp("number",c.peso||"","Nível base de peso");
  var dano=inp("number",c.dano||"","Nível base de dano");
  var cor=inp("number",c.cor||"","Número da cor (se for pela cor)");
  var imp=sel([["filhote","É filhote — imprint eu faço"],["meu","Imprint já feito por mim"],["outro","Imprint já feito por outra pessoa"],["sem","Adulto sem imprint"]],c.imp||"filhote");
  var grade=el("div",null,"ft-grade");
  grade.appendChild(campo("Espécie",esp));
  grade.appendChild(campo("Preço pedido",preco));
  grade.appendChild(campo("Vida (nível base)",vida));
  grade.appendChild(campo("Peso (nível base)",peso));
  grade.appendChild(campo("Dano (nível base)",dano));
  grade.appendChild(campo("Cor (número, opcional)",cor));
  grade.appendChild(campo("Imprint",imp));
  root.appendChild(grade);
  var btn=el("button","Vale comprar?","pri");root.appendChild(btn);
  var out=el("div",null,"ft-out");root.appendChild(out);
  btn.onclick=function(){
    S.compra={esp:esp.value.trim(),preco:preco.value,vida:vida.value,peso:peso.value,
      dano:dano.value,cor:cor.value,imp:imp.value};save();
    out.innerHTML="";
    if(!esp.value.trim()){out.appendChild(el("div","Digite a espécie primeiro."));return}
    var bib=biblioteca(esp.value),pontos=0,razoes=[];
    [["vida",vida,"Vida"],["peso",peso,"Peso"],["dano",dano,"Dano"]].forEach(function(s){
      var v=parseFloat(s[1].value);
      if(!v)return;
      if(bib.melhor[s[0]]==null)razoes.push(s[2]+" "+v+": sem comparação na sua biblioteca.");
      else if(v>bib.melhor[s[0]]){pontos+=2;razoes.push("✅ "+s[2]+" "+v+" melhora seu melhor ("+bib.melhor[s[0]]+").")}
      else if(v===bib.melhor[s[0]]){pontos+=1;razoes.push(s[2]+" "+v+" empata com seu melhor — serve para espelhar/cofre.")}
      else razoes.push("⚠️ "+s[2]+" "+v+" fica abaixo do seu melhor ("+bib.melhor[s[0]]+").");
    });
    var corN=parseInt(cor.value,10);
    if(corN){
      if(bib.cores[corN])razoes.push("Cor "+corN+": você já tem essa cor nessa espécie ("+bib.cores[corN]+" dino(s) na biblioteca).");
      else{pontos+=2;razoes.push("✅ Cor "+corN+": você ainda não tem essa cor nessa espécie.")}
    }
    if(imp.value==="outro"){pontos-=2;razoes.push("⚠️ Imprint feito por outra pessoa: o bônus de imprint só vale para quem fez. Para você, ele conta como sem imprint — não pague a mais por isso.")}
    if(imp.value==="filhote")razoes.push("Filhote: o imprint você faz e o bônus fica seu. Confira comida na Maeguana + reserva de jerky antes de fechar.");
    var pr=parseFloat(String(preco.value).replace(",","."));
    var hist=S.lotes.filter(function(lt){return norm(lt.esp)===norm(esp.value)&&lt.preco>0})
      .map(function(lt){return lt.preco}).sort(function(a,b){return a-b});
    if(pr&&hist.length){
      var med=hist[Math.floor(hist.length/2)];
      if(pr<=med){pontos+=1;razoes.push("✅ Preço "+fmtN(pr)+" está na faixa do que você já pagou (mediana "+fmtN(med)+" em "+hist.length+" lote(s)).")}
      else{pontos-=1;razoes.push("⚠️ Preço "+fmtN(pr)+" acima da sua mediana ("+fmtN(med)+"). Peça desconto ou espere.")}
    }else if(pr)razoes.push("Preço "+fmtN(pr)+": sem histórico seu dessa espécie para comparar — registre os lotes no “Receber filhote” e a comparação aparece.");
    var veredito=pontos>=3?"✅ Vale comprar":pontos>=1?"🟡 Só se baixar o preço / se for para espelhar":"🔴 Não vale — não melhora o que você já tem";
    out.appendChild(el("div",veredito,"ft-destaque"));
    razoes.forEach(function(r){out.appendChild(el("div",r))});
    if(!bib.total)out.appendChild(el("div","Sem essa espécie na biblioteca do Smart Breeding, a comparação de stats/cor fica limitada ao que você digitou."));
  };
})();

/* ---------- nº 6: Planejador de chefe / cave / artefato ---------- */
(function(){
  var root=document.getElementById("ftchefe");if(!root)return;
  root.appendChild(el("small","Chefe solo em oficial PvE não perdoa esquecimento. Monte o plano, marque a lista e só entre com tudo conferido. Tributo exato confira no obelisco/terminal e na wiki antes — aqui não invento tabela.","ft-nota"));
  var objetivo=sel([["Broodmother","Chefe: Broodmother"],["Megapithecus","Chefe: Megapithecus"],
    ["Dragon","Chefe: Dragon"],["Manticore","Chefe: Manticore"],["Rockwell","Chefe: Rockwell"],
    ["Cave / artefato","Cave / artefato"],["Outro","Outro objetivo"]],S.chefe.objetivo||"Broodmother");
  var dif=sel([["Gamma","Gamma"],["Beta","Beta"],["Alpha","Alpha"]],S.chefe.dif||"Gamma");
  var quando=inp("text",S.chefe.quando||"","Quando (ex.: sábado à noite)");
  var grade=el("div",null,"ft-grade");
  grade.appendChild(campo("Objetivo",objetivo));
  grade.appendChild(campo("Dificuldade",dif));
  grade.appendChild(campo("Quando",quando));
  root.appendChild(grade);
  [objetivo,dif,quando].forEach(function(i){i.addEventListener("change",function(){
    S.chefe.objetivo=objetivo.value;S.chefe.dif=dif.value;S.chefe.quando=quando.value;save()})});
  var prontos=0;
  try{var pr=JSON.parse(localStorage.getItem("arkProntos")||"{}");
    Object.keys(pr).forEach(function(k){prontos+=(+pr[k].may||0)+(+pr[k].maya||0)})}catch(e){}
  if(prontos)root.appendChild(el("div","Dinos prontos contados no site (May+Maya): "+prontos+". Confira se a leva do chefe está entre eles, com sela boa.","ft-msg"));
  var itens=[["tributo","Tributos/artefatos conferidos no obelisco/terminal (quantidade exata da dificuldade)"],
    ["leva","Leva de dinos pronta e com imprint (conferir limite da arena)"],
    ["selas","Selas boas em todos os dinos da leva"],
    ["montaria","Dino de montaria + Yuty/buff se for usar"],
    ["consumo","Consumíveis: caldos, sopa, estimulante, comida e água"],
    ["kit","Armadura e arma reserva (não levar item único/insubstituível)"],
    ["cryo","Cryopods vazias para recolher a leva"],
    ["cama","Cama de respawn e kit reserva perto da entrada"],
    ["tempo","Tempo de sobra e servidor estável (sem entrar em cima de restart)"]];
  var prog=el("div",null,"ft-msg");
  function mostraProg(){var p=progresso(S.chefe.itens,itens);
    prog.textContent="Pronto: "+p.feitos+" de "+p.total+(p.faltam.length?" · falta: "+p.faltam.join("; "):" · pode entrar ✓")}
  checklist(root,itens,S.chefe.itens,mostraProg);
  root.appendChild(prog);mostraProg();
  var copiarBtn=el("button","Copiar o que falta","hj-act");
  copiarBtn.onclick=function(){var p=progresso(S.chefe.itens,itens);
    copiar(objetivo.value+" "+dif.value+(quando.value?" · "+quando.value:"")+"\n"+
      (p.faltam.length?"Falta:\n- "+p.faltam.join("\n- "):"Tudo conferido ✓"),copiarBtn)};
  root.appendChild(copiarBtn);
  var limpar=el("button","Limpar lista para o próximo","hj-act");
  limpar.onclick=function(){S.chefe.itens={};save();location.reload()};
  root.appendChild(limpar);
})();

/* ---------- nº 7: Volta dos três cofres ---------- */
(function(){
  var root=document.getElementById("ftvolta");if(!root)return;
  root.appendChild(el("small","Roteiro da visita completa em cada servidor oficial: decay, gerador, comida, cryo e o que espelhar. Em PvE o vilão é o relógio, não raid.","ft-nota"));
  var servidores=[["5877","5877 · Extinction"],["6040","6040 · Astraeos"],["5674","5674 · The Center"]];
  var itens=[["decay","Renovei o decay das bases"],
    ["gerador","Gerador com gasolina até a próxima visita"],
    ["comida","Maeguana/cocho com comida + reserva de Cooked Meat Jerky intacta"],
    ["cryo","Cryofridge com energia e cryos conferidas"],
    ["estoque","Estoque acima do mínimo (contador por base)"],
    ["espelhar","Peguei/deixei o que falta espelhar na próxima transferência"]];
  servidores.forEach(function(sv){
    S.volta[sv[0]]=S.volta[sv[0]]||{itens:{},ultima:0};
    var est=S.volta[sv[0]];
    var box=el("div",null,"ft-box");
    var tit=el("b",sv[1],"ft-tit");box.appendChild(tit);
    var info=el("div",null,"ft-msg");
    function mostra(){
      var p=progresso(est.itens,itens);
      var dias=est.ultima?Math.floor((Date.now()-est.ultima)/864e5):null;
      info.textContent=(est.ultima?"Última volta completa: "+dataHora(est.ultima)+
        (dias>0?" (há "+dias+" dia(s))":" (hoje)"):"Nenhuma volta completa registrada ainda")+
        " · lista "+p.feitos+"/"+p.total;
    }
    checklist(box,itens,est.itens,mostra);
    box.appendChild(info);mostra();
    var btn=el("button","Terminei a volta deste servidor","hj-act");
    btn.onclick=function(){
      var p=progresso(est.itens,itens);
      if(p.faltam.length&&!window.confirm("Ainda falta: "+p.faltam.join("; ")+". Marcar como terminada mesmo assim?"))return;
      est.ultima=Date.now();est.itens={};save();
      box.querySelectorAll("input[type=checkbox]").forEach(function(cx){cx.checked=false});
      mostra();
    };
    box.appendChild(btn);
    root.appendChild(box);
  });
})();

/* ---------- nº 8: Planejador de doma solo ---------- */
(function(){
  var root=document.getElementById("ftdoma");if(!root)return;
  root.appendChild(el("small","Doma é exceção no seu jogo: só quando aparece cor/stat que falta e não compensa comprar. Leve tudo de uma vez — solo não tem quem busque o que faltou.","ft-nota"));
  var d=S.doma;
  var esp=inp("search",d.esp||"","Espécie (ex.: Argentavis)");esp.setAttribute("list","ftesp4");
  root.appendChild(datalistEspecies("ftesp4"));
  var nivel=inp("number",d.nivel||"","Nível do dino selvagem");
  var cor=inp("number",d.cor||"","Número da cor (se for pela cor)");
  var comida=inp("text",d.comida||"","Comida/kibble e quantidade (confira na wiki/Dododex)");
  var narco=inp("text",d.narco||"","Narcótico e quantidade");
  var grade=el("div",null,"ft-grade");
  grade.appendChild(campo("Espécie",esp));
  grade.appendChild(campo("Nível selvagem",nivel));
  grade.appendChild(campo("Cor (número, opcional)",cor));
  grade.appendChild(campo("Comida / kibble",comida));
  grade.appendChild(campo("Narcótico",narco));
  root.appendChild(grade);
  var aviso=el("div",null,"ft-msg");root.appendChild(aviso);
  function confere(){
    S.doma.esp=esp.value.trim();S.doma.nivel=nivel.value;S.doma.cor=cor.value;
    S.doma.comida=comida.value;S.doma.narco=narco.value;save();
    var corN=parseInt(cor.value,10);
    if(esp.value.trim()&&corN){
      var bib=biblioteca(esp.value);
      aviso.textContent=bib.cores[corN]?
        "Cor "+corN+": você já tem essa cor nessa espécie — só dome se for pelo stat.":
        "✅ Cor "+corN+": você ainda não tem essa cor nessa espécie. Vale a doma se o nível ajudar.";
    }else aviso.textContent="";
  }
  [esp,nivel,cor,comida,narco].forEach(function(i){i.addEventListener("input",confere)});
  confere();
  root.appendChild(el("b","Kit da doma solo","ft-tit"));
  var itens=[["armadilha","Armadilha pronta no local (portões/pilares)"],
    ["comida","Comida/kibble na quantidade + reserva"],
    ["narco","Narcótico suficiente para o torpor inteiro"],
    ["dardos","Setas/dardos de tranquilizante de sobra"],
    ["cama","Cama de respawn perto + kit reserva"],
    ["cryo","Cryopod para trazer o dino domado"],
    ["seguro","Local seguro para esperar (sem predador por perto)"]];
  var prog=el("div",null,"ft-msg");
  function mostraProg(){var p=progresso(S.doma.itens,itens);
    prog.textContent="Kit: "+p.feitos+" de "+p.total+(p.faltam.length?" · falta: "+p.faltam.join("; "):" · pode sair ✓")}
  checklist(root,itens,S.doma.itens,mostraProg);
  root.appendChild(prog);mostraProg();
})();

/* ---------- nº 9: Saída segura e recuperação ---------- */
(function(){
  var root=document.getElementById("ftsaida");if(!root)return;
  root.appendChild(el("small","Antes: kit reserva e o que NÃO levar. Depois: onde morreu e quanto falta do loot (a bolsa some em ~30 min). Nunca controla seu personagem — é só registro e relógio.","ft-nota"));
  root.appendChild(el("b","Antes de sair","ft-tit"));
  var itens=[["cama","Cama de respawn colocada e nomeada"],
    ["kit","Kit reserva guardado (armadura, arma, comida, cryopod)"],
    ["unico","Nada único/insubstituível no inventário"],
    ["local","Local de destino anotado (servidor + lat/lon)"]];
  checklist(root,itens,S.saida.itens);
  root.appendChild(el("b","Se morrer","ft-tit"));
  var srv=inp("text",S.saida.srv||"","Servidor (ex.: 5877)");
  var local=inp("text",S.saida.local||"","Onde morreu (lat/lon ou ponto de referência)");
  var grade=el("div",null,"ft-grade");
  grade.appendChild(campo("Servidor",srv));
  grade.appendChild(campo("Onde morreu",local));
  root.appendChild(grade);
  [srv,local].forEach(function(i){i.addEventListener("input",function(){
    S.saida.srv=srv.value;S.saida.local=local.value;save()})});
  var relogio=el("div",null,"ft-destaque");root.appendChild(relogio);
  function mostraRelogio(){
    if(!S.saida.morreuEm){relogio.textContent="";return}
    var resta=S.saida.morreuEm+30*60000-Date.now();
    if(resta<=0){relogio.textContent="⏰ Passaram 30 min da morte ("+dataHora(S.saida.morreuEm)+") — a bolsa provavelmente sumiu.";return}
    var m=Math.floor(resta/60000),s=Math.floor(resta%60000/1000);
    relogio.textContent="⏰ Loot some em "+m+"min "+(s<10?"0":"")+s+"s"+
      (S.saida.srv?" · servidor "+S.saida.srv:"")+(S.saida.local?" · "+S.saida.local:"")+
      " — volte pelo kit reserva, sem levar nada único.";
  }
  var morreu=el("button","Morri agora — começar o relógio do loot","pri");
  morreu.onclick=function(){S.saida.morreuEm=Date.now();save();mostraRelogio()};
  root.appendChild(morreu);
  var recuperei=el("button","Recuperei o loot / desistir","hj-act");
  recuperei.onclick=function(){S.saida.morreuEm=0;save();mostraRelogio()};
  root.appendChild(recuperei);
  mostraRelogio();
  setInterval(function(){if(!document.hidden)mostraRelogio()},1000);
})();

/* ---------- nº 10: Frases prontas de chat + quem é quem ---------- */
(function(){
  var root=document.getElementById("ftfrases");if(!root)return;
  root.appendChild(el("small","Frase pronta para copiar em 1 toque e colar no chat do jogo. Nada é enviado sozinho — quem cola e manda é você.","ft-nota"));
  var frases=[
    ["Ainda está disponível?","Hi, is it still available?"],
    ["Qual o preço?","How much is it?"],
    ["Aceita desconto se eu levar o lote?","Can you do a discount if I take the whole batch?"],
    ["Aceita troca?","Do you accept trades?"],
    ["Quais são os stats base (vida, peso, dano)?","What are the base stats (health, weight, melee)?"],
    ["Qual a cor de cada região?","What colors does it have in each region?"],
    ["O imprint foi feito por você?","Did you imprint it yourself?"],
    ["É filhote ou adulto?","Is it a baby or an adult?"],
    ["Onde a gente se encontra?","Where should we meet?"],
    ["Estou a caminho, me espera uns minutos.","I'm on my way, give me a few minutes please."],
    ["Não mexe na minha base, por favor, ela está caindo e eu vou renovar.","Please don't touch my base, it's decaying and I'm coming to refresh it."],
    ["Obrigado! Bom jogo.","Thank you! Good game."],
    ["Desculpa, não falo inglês bem. Pode escrever devagar?","Sorry, I don't speak English well. Can you write slowly please?"]];
  frases.forEach(function(f){
    var row=el("div",null,"hj-item");
    var tx=el("div",null,"hj-item-tx");
    tx.appendChild(el("b",f[0]));tx.appendChild(el("small",f[1]));
    row.appendChild(tx);
    var cp=el("button","Copiar","hj-act");
    cp.onclick=function(){copiar(f[1],cp)};
    row.appendChild(cp);root.appendChild(row);
  });
  root.appendChild(el("b","Quem é quem no servidor","ft-tit"));
  var nome=inp("text","","Nome do jogador");
  var tribo=inp("text","","Tribo / servidor");
  var obs=inp("text","","Observação (ex.: vende Rex bom, preço justo)");
  var grade=el("div",null,"ft-grade");
  grade.appendChild(campo("Jogador",nome));
  grade.appendChild(campo("Tribo / servidor",tribo));
  grade.appendChild(campo("Observação",obs));
  root.appendChild(grade);
  var add=el("button","Guardar jogador","pri");
  var lista=el("div");
  function renderQuem(){
    lista.innerHTML="";
    S.frases.quem.forEach(function(q){
      var row=el("div",null,"hj-item");
      var tx=el("div",null,"hj-item-tx");
      tx.appendChild(el("b",q.nome+(q.tribo?" · "+q.tribo:"")));
      if(q.obs)tx.appendChild(el("small",q.obs));
      row.appendChild(tx);
      var rm=el("button","Apagar","hj-act");
      rm.onclick=function(){S.frases.quem=S.frases.quem.filter(function(x){return x.id!==q.id});save();renderQuem()};
      row.appendChild(rm);lista.appendChild(row);
    });
  }
  add.onclick=function(){
    if(!nome.value.trim())return;
    S.frases.quem.unshift({id:Date.now(),nome:nome.value.trim(),tribo:tribo.value.trim(),obs:obs.value.trim()});
    save();nome.value="";tribo.value="";obs.value="";renderQuem();
  };
  root.appendChild(add);root.appendChild(lista);renderQuem();
})();
})();
