/* Imagem real dos itens (ícone do jogo) nas listas do Ajuda ARK.
   Fonte: ARK Wiki oficial da comunidade (ark.wiki.gg, CC BY-NC-SA 4.0);
   imagens do jogo © Studio Wildcard. Carrega só a miniatura de 60px da wiki
   (não fica no app, não pesa no celular) e, se não carregar, fica o símbolo.
   Sem loading="lazy": imagem criada fora da página nunca carregava com ele no Chrome. */
(function(){
  var M={
    "Gasolina":"Gasoline.png","Cooked Meat Jerky (reserva)":"Cooked_Meat_Jerky.png",
    "Carne crua":"Raw_Meat.png","Carne crua (carniceiro)":"Raw_Meat.png","Carne cozida":"Cooked_Meat.png",
    "Carne seca":"Cooked_Meat_Jerky.png","Carne seca cozida":"Cooked_Meat_Jerky.png",
    "Prime Meat Jerky":"Prime_Meat_Jerky.png","Carne seca prime":"Prime_Meat_Jerky.png","Carne nobre seca":"Prime_Meat_Jerky.png",
    "Carne prime crua":"Raw_Prime_Meat.png","Carne nobre crua":"Raw_Prime_Meat.png",
    "Carne prime cozida":"Cooked_Prime_Meat.png","Carne nobre cozida":"Cooked_Prime_Meat.png",
    "Peixe cru":"Raw_Fish_Meat.png","Peixe cru (carniceiro)":"Raw_Fish_Meat.png","Peixe cozido":"Cooked_Fish_Meat.png",
    "Peixe prime cru":"Raw_Prime_Fish_Meat.png","Peixe prime cozido":"Cooked_Prime_Fish_Meat.png",
    "Carne de cordeiro crua":"Raw_Mutton.png","Carne de cordeiro cozida":"Cooked_Lamb_Chop.png",
    "Carne estragada":"Spoiled_Meat.png","Elemento":"Element_or_Red_Element.png","Pó de elemento":"Element_Dust.png",
    "Poeira de elemento":"Element_Dust.png","Lingote de metal":"Metal_Ingot_or_Scrap_Metal_Ingot.png",
    "Metal bruto":"Metal.png","Cristal":"Crystal_or_Primal_Crystal.png","Obsidiana":"Obsidian.png",
    "Polímero":"Polymer.png","Polímero orgânico":"Organic_Polymer.png","Pasta cimentante":"Cementing_Paste.png",
    "Pasta de cimento":"Cementing_Paste.png","Quitina":"Chitin.png",
    "Pérolas de sílica":"Silica_Pearls_or_Silicate.png","Pérola negra":"Black_Pearl.png","Óleo":"Oil.png",
    "Eletrônicos":"Electronics.png","Pólvora":"Gunpowder.png","Faísca (Sparkpowder)":"Sparkpowder.png",
    "Carvão":"Charcoal.png","Pedra":"Stone.png","Madeira":"Wood.png","Palha":"Thatch.png","Fibra":"Fiber.png",
    "Couro":"Hide.png","Sílex":"Flint.png","Areia":"Sand.png","Argila":"Clay.png","Enxofre":"Sulfur.png",
    "Gema azul":"Blue_Gem_or_Blue_Crystalized_Sap.png","Gema vermelha":"Red_Gem_or_Red_Crystalized_Sap.png",
    "Gema verde":"Green_Gem.png","Ração (kibble)":"Basic_Kibble.png","Ração":"Basic_Kibble.png",
    "Cryopod vazia":"Cryopod.png","Blood Pack":"Blood_Pack.png","Bolsa de sangue":"Blood_Pack.png",
    "Frutinhas":"Tintoberry.png","Frutinhas (Archelon)":"Tintoberry.png","Mejoberry":"Mejoberry.png",
    "Amarberry":"Amarberry.png","Azulberry":"Azulberry.png","Tintoberry":"Tintoberry.png",
    "Narcoberry":"Narcoberry.png","Stimberry":"Stimberry.png","Seiva de cacto":"Cactus_Sap.png",
    "Vegetais":"Rockarrot.png","Vegetais (Archelon)":"Rockarrot.png","Vegetais (plantação)":"Rockarrot.png",
    "Flor rara":"Rare_Flower.png","Leite de wyvern":"Wyvern_Milk.png","Mutagênico":"Mutagen.png",
    "Cristal primordial":"Primal_Crystal.png","Âmbar-gris":"Ambergris.png","Veneno de Nameless":"Nameless_Venom.png",
    "Biotoxina":"Bio_Toxin.png","Mel":"Giant_Bee_Honey.png","Bolo de vegetais":"Sweet_Veggie_Cake.png",
    "Ovo":"Eggs.png","Sementes":"Mejoberry_Seed.png","Cogumelo raro":"Rare_Mushroom.png",
    "Cogumelo Aggeravic":"Aggeravic_Mushroom.png","Cogumelo aquático":"Aquatic_Mushroom.png",
    "Cogumelo Ascerbic":"Ascerbic_Mushroom.png","Cogumelo Auric":"Auric_Mushroom.png"
  };
  window.arkItemIcone=function(nome){
    var s=document.createElement("span");
    s.textContent="•";s.setAttribute("aria-hidden","true");
    s.style.cssText="display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;flex:0 0 30px;vertical-align:middle;color:var(--mut)";
    var file=M[nome];if(!file)return s;
    var i=new Image();i.alt="";i.decoding="async";i.width=28;i.height=28;
    i.style.cssText="width:28px;height:28px;object-fit:contain";
    i.onload=function(){s.textContent="";s.appendChild(i)};
    i.onerror=function(){i.remove()};
    i.src="https://ark.wiki.gg/images/thumb/"+file+"/60px-"+file;
    return s;
  };
  window.arkItemIconeMapa=M;
})();
