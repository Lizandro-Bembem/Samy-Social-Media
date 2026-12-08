// Gera as artes (demonstração ou imagem real) em <canvas>, usado pelo 3D e pela versão leve.
const PINK = '#ff4d9d', PURPLE = '#8b5cf6', NUDE = '#e2c2ad', OFF = '#f6f1ea', INK = '#0b0a0d';

const fontsReady = document.fonts
  ? Promise.all(['800 100px Syne', '600 40px Inter', 'italic 400 100px "Instrument Serif"'].map(f => document.fonts.load(f))).catch(() => {})
  : Promise.resolve();

const imgCache = new Map();
function loadImg(src) {
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res, rej) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('Imagem não encontrada: ' + src));
    i.src = src;
  }));
  return imgCache.get(src);
}

const grad = (g, s) => {
  const gr = g.createLinearGradient(0, 0, s, s);
  gr.addColorStop(0, PINK);
  gr.addColorStop(1, PURPLE);
  return gr;
};

const DEMOS = {
  orb(g, s) {
    const cx = s / 2, cy = s * 0.44, r = s * 0.28;
    g.fillStyle = grad(g, s);
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.strokeStyle = NUDE; g.lineWidth = s * 0.008;
    g.beginPath(); g.ellipse(cx, cy, r * 1.5, r * 0.42, -0.35, 0, 7); g.stroke();
    g.textAlign = 'center';
    g.fillStyle = OFF; g.font = `800 ${s * 0.13}px Syne`; g.fillText('SAMY', cx, cy + s * 0.045);
    g.fillStyle = grad(g, s); g.font = `700 ${s * 0.06}px Syne`; g.fillText('SOCIAL MEDIA', cx, s * 0.86);
  },
  geo(g, s) {
    const c = s / 2;
    g.fillStyle = NUDE; g.globalAlpha = 0.45;
    g.beginPath(); g.moveTo(c, s * 0.1); g.lineTo(s * 0.88, s * 0.82); g.lineTo(s * 0.12, s * 0.82); g.closePath(); g.fill();
    g.globalAlpha = 1; g.lineWidth = s * 0.014;
    for (let i = 0; i < 7; i++) {
      g.strokeStyle = i % 2 ? PINK : PURPLE;
      g.beginPath(); g.arc(c, s * 0.55, s * 0.04 + i * s * 0.04, 0, 7); g.stroke();
    }
  },
  type(g, s) {
    g.textAlign = 'center';
    ['CRIAR', 'FILMAR', 'DESENHAR'].forEach((w, i) => {
      g.font = `800 ${s * 0.15}px Syne`;
      const y = s * (0.3 + i * 0.19);
      if (i === 1) { g.strokeStyle = grad(g, s); g.lineWidth = s * 0.006; g.strokeText(w, s / 2, y, s * 0.92); }
      else { g.fillStyle = grad(g, s); g.fillText(w, s / 2, y, s * 0.92); }
    });
    g.font = `italic ${s * 0.08}px "Instrument Serif"`; g.fillStyle = NUDE;
    g.fillText('ideias em forma', s / 2, s * 0.84);
  },
};

// Desenha a arte centralizada num canvas w×h (bg = fundo escuro, para embalagem/cartão).
export async function artCanvas(art, { w = 1024, h = 1024, bg = false } = {}) {
  await fontsReady;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (bg) {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#1d1428'); gr.addColorStop(1, INK);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  const s = Math.min(w, h) * 0.86;
  g.save();
  g.translate((w - s) / 2, (h - s) / 2);
  if (art.src) {
    const img = await loadImg(art.src);
    const r = Math.min(s / img.width, s / img.height);
    g.drawImage(img, (s - img.width * r) / 2, (s - img.height * r) / 2, img.width * r, img.height * r);
  } else {
    DEMOS[art.demo](g, s);
    g.fillStyle = 'rgba(140,130,150,.9)'; g.textAlign = 'center';
    g.font = `600 ${s * 0.032}px Inter`; g.fillText('DEMONSTRAÇÃO', s / 2, s * 0.98);
  }
  g.restore();
  return c;
}

// Verso do cartão / laterais da embalagem: marca sobre gradiente.
export async function brandCanvas(w = 1024, h = 512) {
  await fontsReady;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, PURPLE); gr.addColorStop(1, PINK);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const s = Math.min(w, h);
  g.textAlign = 'center'; g.fillStyle = OFF;
  g.font = `800 ${s * 0.2}px Syne`; g.fillText('SAMY', w / 2, h / 2, w * 0.9);
  g.font = `italic ${s * 0.1}px "Instrument Serif"`; g.fillText('social media', w / 2, h / 2 + s * 0.14, w * 0.9);
  return c;
}
