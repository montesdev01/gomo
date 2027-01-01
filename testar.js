(() => {
  const $ = id => document.getElementById(id), MAIL = "montes.dev001@gmail.com";
  const v = window.GOMO_VERSAO || {}, correio = window.GOMO_CORREIO || "";
  if ($("ficha")) instalar();
  if ($("entrar")) inscrever();
  function instalar() {
  // aparelho
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua), droid = /Android/.test(ua);
  $("iphone").hidden = !ios; $("computador").hidden = ios || droid;
  // arquivo da versão atual
  const temApk = /^https:\/\/github\.com\/montesdev01\/gomo\/releases\/download\/[\w.-]+\/[\w.-]+\.apk$/.test(v.apk || "");
  if (temApk) { $("baixar").href = v.apk; $("ficha").textContent = `Versão ${v.nome}, ${v.mb} MB. Prefira o Wi-Fi.`; }
  else { $("baixar").removeAttribute("href"); $("baixar").setAttribute("aria-disabled", "true"); $("baixar").textContent = "Download em breve"; $("ficha").textContent = "Volte daqui a pouco. O arquivo está subindo."; }
  $("sha").textContent = v.sha || "sai junto com o download";
  // conferência local
  $("arquivo").addEventListener("change", async e => {
    const f = e.target.files[0], r = $("confere"); if (!f) return; r.className = ""; r.textContent = "Conferindo…";
    try {
      const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", await f.arrayBuffer()))].map(x => x.toString(16).padStart(2, "0")).join("");
      const ok = v.sha && h === v.sha; r.className = ok ? "bom" : "ruim";
      r.textContent = ok ? "É o arquivo original, sem nenhuma alteração." : "Não é o arquivo desta versão. Apague e baixe de novo por esta página.";
    } catch { r.className = "ruim"; r.textContent = "Não consegui ler o arquivo neste navegador."; }
    e.target.value = "";
  });
  }
  function inscrever() {
  // inscrição
  const erro = t => { $("erro").textContent = t; };
  const pronto = t => { $("entrar").hidden = true; $("pronto").hidden = false; $("pronto-texto").textContent = t; $("pronto").focus(); };
  const porEmail = email => { location.href = `mailto:${MAIL}?subject=${encodeURIComponent("Quero testar o Gomo")}&body=${encodeURIComponent(`Quero testar o Gomo.\nMeu nome: ${$("nome").value.trim()}\nMeu e-mail: ${email}\nMeu celular: ${$("celular").value.trim()}\nTenho 18 anos ou mais e aceito receber e-mails sobre o teste.`)}`; };
  $("entrar").addEventListener("submit", async e => {
    e.preventDefault(); erro("");
    const email = $("email").value.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/.test(email)) { erro("Confira o e-mail. Ele precisa ser parecido com nome@exemplo.com."); $("email").focus(); return; }
    if (!$("ok").checked) { erro("Falta marcar que você tem 18 anos ou mais."); $("ok").focus(); return; }
    if (!correio) { porEmail(email); $("pronto").querySelector("h2").textContent = "Falta só enviar"; pronto("Seu app de e-mail abriu com a mensagem pronta. É só enviar. Se não abriu, escreva para " + MAIL + "."); return; }
    const b = $("enviar"); b.disabled = true; b.textContent = "Enviando…";
        try {
      const r = await fetch(correio, { method: "POST", body: JSON.stringify({ a: "testar", e: email, nome: $("nome").value.trim(), celular: $("celular").value.trim(), sobre: $("sobre").value.trim(), site: $("site").value, maior: true, aceito: true, ...await gomoEsforco(email) }), signal: AbortSignal.timeout(25000) });
      const j = await r.json(); if (!j.ok) throw j;
      pronto("Uma pessoa lê cada pedido. Se for aprovado, o convite chega em " + email + ".");
    } catch (x) {
      if (x && x.erro === "email") erro("Confira o e-mail. Ele precisa ser parecido com nome@exemplo.com.");
      else if (x && x.erro === "lotado") erro("As 100 vagas foram preenchidas. Escreva para " + MAIL + " se quiser entrar na próxima turma.");
      else if (x && x.erro === "fim") erro("O teste terminou. Obrigado por querer participar!");
      else if (x && x.erro === "cheio") erro("Chegaram muitos pedidos hoje. Tente de novo amanhã.");
      else erro("O pedido não saiu agora. Tente de novo ou escreva para " + MAIL + ".");
      b.disabled = false; b.textContent = "Tentar de novo";
    }
  });
  }
  $("copiar").addEventListener("click", async e => { try { await navigator.clipboard.writeText(MAIL); e.target.textContent = "Copiado"; } catch { e.target.textContent = MAIL; } });
})();
