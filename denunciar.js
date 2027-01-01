(() => {
  const $ = id => document.getElementById(id), MAIL = "montes.dev001@gmail.com", correio = window.GOMO_CORREIO || "";
  const erro = (t, c) => { $("erro").textContent = t; if (c) $(c).focus(); };
  // o motivo pode vir no endereço, por exemplo denunciar.html#intima
  const h = location.hash.slice(1); if ([...$("motivo").options].some(o => o.value && o.value === h)) $("motivo").value = h;
  $("denuncia").addEventListener("submit", async e => {
    e.preventDefault(); erro("");
    const v = id => $(id).value.trim(), email = v("email").toLowerCase();
    if (!v("motivo")) return erro("Escolha o que tem de errado.", "motivo");
    if (v("onde").length < 5) return erro("Conte onde o conteúdo está.", "onde");
    if (v("conta").length < 5) return erro("Conte o que aconteceu.", "conta");
    if (!v("papel")) return erro("Diga quem é você em relação ao conteúdo.", "papel");
    if (v("nome").length < 2) return erro("Falta o seu nome.", "nome");
    if (!/^[a-z0-9._%+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/.test(email)) return erro("Confira o e-mail. Ele precisa ser parecido com nome@exemplo.com.", "email");
    if (!$("verdade").checked) return erro("Falta confirmar que o relato é verdade.", "verdade");
    const b = $("enviar"); b.disabled = true; b.textContent = "Enviando…";
    try {
      const r = await fetch(correio, { method: "POST", body: JSON.stringify({ a: "denunciar", m: v("motivo"), onde: v("onde"), conta: v("conta"), papel: v("papel"), nome: v("nome"), e: email, site: $("site").value, verdade: true, ...await gomoEsforco(email) }), signal: AbortSignal.timeout(30000) });
      const j = await r.json(); if (!j.ok) throw j;
      $("denuncia").hidden = true; $("pronto").hidden = false; $("pronto-texto").textContent = "Protocolo " + j.protocolo + ". Respondemos até " + j.prazo + "."; $("pronto").focus();
    } catch (x) {
      erro(x && x.erro === "limite" ? "Você já enviou várias denúncias hoje. Continue pelo e-mail " + MAIL + "." : "Não saiu agora. Escreva para " + MAIL + " com URGENTE no assunto se for foto íntima ou criança.");
      b.disabled = false; b.textContent = "Tentar de novo";
    }
  });
})();
