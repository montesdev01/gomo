{
  // Link de baixar: vem de config.js
  const link = window.GOMO_DOWNLOAD || "";
  if (/^https:\/\//.test(link)) {
    document.querySelectorAll("[data-baixar]").forEach(a => { a.href = link; a.textContent = "Baixar grátis"; });
    document.querySelectorAll("[data-sem-link]").forEach(e => { e.hidden = true; });
    document.querySelectorAll("[data-com-link]").forEach(e => { e.hidden = false; });
  }
}
