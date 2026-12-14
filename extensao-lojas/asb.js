/* Lê o arquivo .asb do ARK Smart Breeding (mesma lógica do app) */
function asbParse(text, fname) {
  var d = JSON.parse(String(text).replace(/^﻿/, "").replace(/"ArkId"\s*:\s*(\d+)/g, '"ArkId":"$1"')), sp = [], ix = {}, lib = [];
  (d.creatures || []).forEach(function (c) {
    if (!Array.isArray(c.levelsWild) || !c.levelsWild.length) return;
    var key = String(c.speciesBlueprint || "").split("/").pop().split(".")[0];
    var nm = ASB_SPN[key] || key.replace(/_Character_BP.*|_Char_BP.*|_BP.*/, "").replace(/_/g, " ");
    if (!(nm in ix)) { ix[nm] = sp.length; sp.push(nm); }
    lib.push([ix[nm], c.name || "", c.sex, c.levelsWild, c.colors || [0, 0, 0, 0, 0, 0], c.levelsMutated || null]);
  });
  if (!lib.length) throw new Error("não achei dinos com status nesse arquivo");
  return { src: "asb", sp: sp, lib: lib, t: "arquivo " + fname, at: Date.now(), sig: "asb:" + Date.now() };
}
