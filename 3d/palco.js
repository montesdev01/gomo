// Personagem 3D da página. Se o navegador não conseguir, a foto do pôster continua no lugar.
const caixa = document.getElementById("mexe"), cv = document.getElementById("tela3d"), aviso = document.getElementById("aviso3d");
const M = {
  agachamento_livre: ["quadríceps e glúteos", "posterior da coxa, lombar e adutores"],
  supino_reto_barra: ["peito", "tríceps e ombros"],
  puxada_frente: ["costas", "bíceps e trapézio"],
  rosca_direta: ["bíceps", "antebraço"],
  leg_press: ["quadríceps e glúteos", "posterior da coxa e adutores"],
  terra: ["posterior da coxa, glúteos e lombar", "quadríceps, trapézio e antebraço"]
};
const base = { veste: 0, couro: 1, polpa: 0, anat: 1, pele: 0xd9a273, cabelo: 0x3a3c3e, quente: [1, .105, .012], morno: [1, .36, .18], tat: [] };
const VISUAL = {
  m: { ...base, pecas: [{ n: "corpo_m", base: "m", faixas: [0, 1] }, { n: "cab_ele", base: "m" }, { n: "rente_m", base: "m" }, { n: "boxer_m", base: "m", a: 0x3b3d40 }] },
  f: { ...base, veste: 16, pecas: [{ n: "corpo_f", base: "f", faixas: [0, 1] }, { n: "cab_ela", base: "f" }, { n: "rabo_f", base: "f", b: 0xff6026 }, { n: "boxer_f", base: "f", a: 0x3b3d40 }, { n: "top_f", base: "f", a: 0x3b3d40, b: 0x3b3d40 }] }
};
const ZOOM = { puxada_frente: .92, leg_press: 1, supino_reto_barra: 1.05 };
const parado = matchMedia("(prefers-reduced-motion:reduce)").matches;
let G, ex, id = "agachamento_livre", corpo = "m", vis, giro = 0, alto = 0, tocando = !parado, fase = parado ? .45 : 0, antes = 0, visivel = false, pedido = 0, quadro = 0;

const claro = () => { const t = document.documentElement.dataset.theme; return t ? t !== "dark" : !matchMedia("(prefers-color-scheme:dark)").matches; };
function pinta(agora) {
  quadro = 0;
  if (!ex || !vis) return;
  const dt = Math.min(.05, (agora - antes) / 1000 || 0); antes = agora;
  if (tocando) fase = (fase + dt / 3.4) % 1;
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
  if (w && h) {
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    G.desenha(ex, vis, ex.ciclo ? fase : .5 - .5 * Math.cos(fase * 2 * Math.PI), { az: ex.az + giro, el: Math.max(-4, Math.min(60, ex.el + alto)), zoom: ZOOM[id] || 1.12, claro: claro() });
  }
  if (tocando && visivel) agenda();
}
const agenda = () => { if (!quadro) quadro = requestAnimationFrame(pinta); };

async function troca() {
  const meu = ++pedido;
  aviso.textContent = "Carregando o personagem…";
  try {
    if (!G) G = await (await import("./gomo3d.js")).motor(cv);
    const [e, v] = await Promise.all([G.ex(id), G.prepara(VISUAL[corpo], corpo)]);
    if (meu !== pedido) return;
    ex = e; vis = v; caixa.classList.add("pronto"); aviso.textContent = "Arraste para girar"; antes = performance.now(); agenda();
  } catch (z) {
    console.warn("3D indisponível:", z);
    if (meu === pedido) aviso.textContent = ex ? "Não deu para carregar esse exercício. Tente de novo." : "No app, você gira com o dedo";
  }
}

document.querySelectorAll("[data-ex]").forEach(b => b.addEventListener("click", () => {
  id = b.dataset.ex; giro = alto = 0; if (tocando) fase = 0;
  document.querySelectorAll("[data-ex]").forEach(o => o.setAttribute("aria-pressed", o === b));
  document.getElementById("pri").textContent = M[id][0]; document.getElementById("sec").textContent = M[id][1];
  cv.setAttribute("aria-label", "Demonstração em 3D: " + b.textContent + ". Use as setas para girar.");
  troca();
}));
document.getElementById("corpo3d").addEventListener("click", () => { corpo = corpo === "m" ? "f" : "m"; troca(); });
const bPausa = document.getElementById("pausa3d"), rotulo = () => { bPausa.textContent = tocando ? "Pausar" : "Mover"; }; rotulo();
bPausa.addEventListener("click", () => { tocando = !tocando; rotulo(); antes = performance.now(); agenda(); });
let toque = null;
cv.addEventListener("pointerdown", e => { toque = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (!toque) return; giro -= (e.clientX - toque[0]) * .5; alto += (e.clientY - toque[1]) * .25; alto = Math.max(-40, Math.min(50, alto)); toque = [e.clientX, e.clientY]; agenda(); });
for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { toque = null; });
cv.addEventListener("keydown", e => { const g = { ArrowLeft: -12, ArrowRight: 12 }[e.key]; if (g) { giro += g; e.preventDefault(); agenda(); } });
new ResizeObserver(agenda).observe(cv);
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) { antes = performance.now(); agenda(); } }).observe(caixa);
const perto = new IntersectionObserver(([e]) => { if (e.isIntersecting) { perto.disconnect(); troca(); } }, { rootMargin: "500px" }); perto.observe(caixa);
