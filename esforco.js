// Um cálculo curto antes de enviar: não pesa para uma pessoa e encarece o disparo em massa. O correio do Gomo confere.
window.gomoEsforco = async email => {
  const K = new Uint32Array(64), I = new Uint32Array(8);
  for (let n = 2, i = 0; i < 64; n++) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (!p) continue; if (i < 8) I[i] = Math.sqrt(n) % 1 * 4294967296; K[i++] = Math.cbrt(n) % 1 * 4294967296; }
  const w = new Uint32Array(64), r = (x, n) => x >>> n | x << 32 - n;
  const resumo = b => { // SHA-256
    const n = b.length, z = new Uint8Array((n + 72) >> 6 << 6), v = new DataView(z.buffer), h = Uint32Array.from(I); z.set(b); z[n] = 128; v.setUint32(z.length - 4, n * 8);
    for (let o = 0; o < z.length; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = v.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = w[i - 16] + (r(a, 7) ^ r(a, 18) ^ a >>> 3) + w[i - 7] + (r(c, 17) ^ r(c, 19) ^ c >>> 10); }
      let [a, c, d, e, f, g, k, l] = h;
      for (let i = 0; i < 64; i++) { const t = l + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + (f & g ^ ~f & k) + K[i] + w[i] | 0, u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & c ^ a & d ^ c & d) | 0; l = k; k = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
      h[0] += a; h[1] += c; h[2] += d; h[3] += e; h[4] += f; h[5] += g; h[6] += k; h[7] += l;
    }
    return h;
  };
  const t = Date.now(), txt = new TextEncoder();
  for (let n = 0; ; n++) { if (resumo(txt.encode(`gomo:${email}:${t}:${n}`))[0] >>> 16 === 0) return { t, n: String(n) }; if (n % 4000 === 3999) await new Promise(f => setTimeout(f)); }
};
