'use client';
/*
  ScrollFilm — le film plein écran de la page d'accueil Autoslash AI.
  Le film avance quand on scrolle ; les titres sont portés par le scroll et allumés par une lumière colorée.

  Utilisation :   import ScrollFilm from '@/components/ScrollFilm/ScrollFilm';
                  <ScrollFilm />
  Les images doivent être dans  public/film/  (voir LISEZMOI.md).
  Aucune bibliothèque externe : React seulement.
*/
import { useEffect, useRef } from 'react';
import './scrollFilm.css';

/* ======================================================================================
   1. RÉGLAGES — c'est ICI qu'on change les textes, le bouton et le dossier des images
   ====================================================================================== */

export interface FilmChapter {
  id: string;                       // préfixe des fichiers d'images (ch1_01.webp ...)
  name: string;                     // nom affiché en haut à droite
  start: number;                    // seconde du film où le chapitre commence
  frames: { d: number; m: number }; // nombre d'images : d = ordinateur, m = mobile
}
export interface FilmText {
  t: number;                        // seconde du film où le titre est au centre de l'écran
  align: 'l' | 'c' | 'r';           // gauche, centre, droite
  pal: number;                      // numéro de la palette de couleurs (voir palettes)
  tag?: string;                     // petite étiquette au-dessus du titre
  desktop: string[];                // lignes du titre sur ordinateur
  mobile: string[];                 // lignes du titre sur mobile
  cta?: boolean;                    // true = le bouton apparaît sous ce titre
}
export interface FilmSheetSet { dir: string; cellW: number; cellH: number; cols: number; rows: number; fps: number }
export interface FilmConfig {
  assetsBase: string;               // dossier des images et polices (public/film)
  total: number;                    // durée du film en secondes
  scrollVhPerSecond: number;        // longueur du scroll : hauteurs d'écran par seconde de film
  desktop: FilmSheetSet;
  mobile: FilmSheetSet;
  chapters: FilmChapter[];
  texts: FilmText[];
  palettes: [string, string, string][]; // [centre de la lumière, milieu, bord]
  steps: { labels: string[]; times: number[]; show0: number; show1: number };
  cta: { label: string; href: string; caption: string };
}

export const DEFAULT_CONFIG: FilmConfig = {
  assetsBase: '/film',
  total: 76.125,
  scrollVhPerSecond: 25,
  desktop: { dir: 'd', cellW: 1280, cellH: 720, cols: 3, rows: 3, fps: 12 },
  mobile: { dir: 'm', cellW: 640, cellH: 360, cols: 4, rows: 4, fps: 8 },
  chapters: [
    { id: 'ch1', name: 'ACCUEIL',   start: 0,      frames: { d: 183, m: 122 } },
    { id: 'ch2', name: 'CUISINE',   start: 15.208, frames: { d: 220, m: 146 } },
    { id: 'ch3', name: 'BUFFETS',   start: 33.475, frames: { d: 251, m: 167 } },
    { id: 'ch4', name: 'LE JOUR J', start: 54.342, frames: { d: 261, m: 174 } },
  ],
  texts: [
    { t: 2.2, align: 'l', pal: 0, tag: 'Accueil',
      desktop: [], mobile: [] },
    { t: 4.2, align: 'r', pal: 0,
      desktop: [], mobile: [] },
    { t: 6.2, align: 'l', pal: 0,
      desktop: [], mobile: [] },
    { t: 11.5, align: 'c', pal: 0,
      desktop: [], mobile: [] },
    { t: 20, align: 'l', pal: 1, tag: 'Cuisine',
      desktop: [], mobile: [] },
    { t: 41, align: 'c', pal: 2, tag: 'Buffets',
      desktop: [], mobile: [] },
    { t: 64.5, align: 'c', pal: 3, tag: 'Le jour J',
      desktop: [], mobile: [] },
    { t: 69, align: 'l', pal: 3,
      desktop: [], mobile: [] },
    { t: 76.125, align: 'c', pal: 0, cta: true,
      desktop: [], mobile: [] },
  ],
  palettes: [
    ['#FFF4E4', '#F08A55', '#B5451B'], // terracotta
    ['#FFF4E4', '#D9A03F', '#B5451B'], // moutarde
    ['#EAFBF7', '#6CC1BA', '#2C8A84'], // bleu-vert
    ['#FFF4E4', '#F08A55', '#C4521F'],
  ],
  steps: {
    labels: ['Commande reçue', 'En préparation', 'Prête', 'Livrée'],
    times: [16.5, 20.5, 25.5, 31],   // secondes où chaque étape s'allume
    show0: 15.6, show1: 32.6,        // la ligne est visible entre ces deux secondes
  },
  cta: {
    label: 'Demander un devis',
    href: '#contact',                 // À REMPLACER : lien WhatsApp (https://wa.me/221...) ou page contact
    caption: 'Exemple réalisé par Autoslash AI', // mettre '' pour ne rien afficher
  },
};

/* ======================================================================================
   2. COMPOSANT REACT
   ====================================================================================== */

export default function ScrollFilm({ config, className }: { config?: Partial<FilmConfig>; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(config ?? {});
  useEffect(() => {
    if (!ref.current) return;
    const merged: FilmConfig = { ...DEFAULT_CONFIG, ...(config ?? {}) };
    return mountScrollFilm(ref.current, merged);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <div ref={ref} className={`sf-root${className ? ' ' + className : ''}`} />;
}

/* ======================================================================================
   3. MOTEUR (ne pas modifier sans raison)
   ====================================================================================== */

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const smooth = (x: number) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const pad2 = (k: number) => String(k).padStart(2, '0');

function make<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (parent) parent.appendChild(e);
  return e;
}

function injectFonts(base: string) {
  if (document.getElementById('sf-fonts')) return;
  const st = document.createElement('style');
  st.id = 'sf-fonts';
  st.textContent =
    `@font-face{font-family:'Film Display';font-weight:400;font-style:normal;font-display:block;src:url(${base}/fonts/bebas-neue-400.woff2) format('woff2')}` +
    `@font-face{font-family:'Film Mono';font-weight:400;font-style:normal;font-display:block;src:url(${base}/fonts/dm-mono-400.woff2) format('woff2')}`;
  document.head.appendChild(st);
}

interface Sheet { src: string; blob: Blob | null; ok: boolean; bmp: ImageBitmap | null; pending: boolean }
interface Frame { sheet: number; sx: number; sy: number }
interface Item { cfg: FilmText; el: HTMLDivElement; h2: HTMLHeadingElement; cta: HTMLElement | null; h: number; h2Top: number; shown: boolean }

export function mountScrollFilm(root: HTMLElement, cfg: FilmConfig): () => void {
  let disposed = false;
  const win = window;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  const IS_TOUCH = nav.maxTouchPoints > 0;
  const LERP = IS_TOUCH ? 0.2 : 0.08;                       // moins de retard quand on scrolle au doigt
  const lite = win.matchMedia('(max-width: 768px)').matches || !!nav.connection?.saveData;
  const set = lite ? cfg.mobile : cfg.desktop;               // images légères sur mobile
  const kindKey: 'd' | 'm' = lite ? 'm' : 'd';
  const PER = set.cols * set.rows;
  const TOTAL = cfg.total;
  const AHEAD = lite ? 3 : 2;                                // planches décodées à l'avance dans le sens du scroll
  const BEHIND = lite ? 2 : 1;                               // et derrière (retour en arrière)

  injectFonts(cfg.assetsBase);

  /* ---------- structure ---------- */
  const rootHeightVh = cfg.scrollVhPerSecond * TOTAL + 100;
  root.style.height = `${rootHeightVh}vh`;
  root.style.height = `${rootHeightVh}svh`;               // ignoré par les vieux navigateurs : la ligne au-dessus reste valable
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Film de présentation');

  const stage = make('div', 'sf-stage', root);
  const canvas = make('canvas', 'sf-canvas', stage);
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: false });
  const veil = make('div', 'sf-veil', stage);
  const textsRoot = make('div', 'sf-texts', stage);

  const sr = make('p', 'sf-sr', stage);                      // version texte pour les lecteurs d'écran
  sr.textContent = cfg.texts.map((t) => t.desktop.join(' ')).join(' ');

  const stepsEl = make('div', 'sf-steps', stage);
  stepsEl.setAttribute('aria-hidden', 'true');
  const stepsLine = make('div', 'sf-steps-line', stepsEl);
  const stepsFill = make('i', '', stepsLine);
  const stepsList = make('ol', '', stepsEl);
  const stepLis = cfg.steps.labels.map((label) => {
    const li = document.createElement('li');
    li.appendChild(document.createElement('b'));
    const s = document.createElement('span'); s.textContent = label; li.appendChild(s);
    stepsList.appendChild(li);
    return li;
  });

  const hint = make('div', 'sf-hint', stage);
  hint.textContent = 'Faites défiler';
  make('i', '', hint);

  const hud = make('div', 'sf-hud', stage);
  hud.setAttribute('aria-hidden', 'true');
  const hudLabel = make('span', 'sf-hud-label', hud);
  const bar = make('div', 'sf-bar', hud);
  const barFill = make('i', '', bar);

  const nA = make('nav', 'sf-dots', stage);
  nA.setAttribute('aria-label', 'Chapitres');
  const dots = cfg.chapters.map((ch) => {
    const b = make('button', '', nA);
    b.type = 'button'; b.title = ch.name; b.setAttribute('aria-label', ch.name);
    return b;
  });

  const loader = make('div', 'sf-loader', stage);
  loader.setAttribute('role', 'status');
  const loaderInner = make('div', 'sf-loader-inner', loader);
  const loaderPct = make('span', '', loaderInner);
  loaderPct.textContent = '0 %';
  const loaderBar = make('span', 'sf-loader-bar', loaderInner);
  const loaderFill = make('i', '', loaderBar);

  /* ---------- planches et images ---------- */
  const sheets: Sheet[] = [];
  const frames: Frame[] = [];
  const chapterFirstSheet: number[] = [];
  const chapterSheetCount: number[] = [];
  const chapterFirstFrame: number[] = [];
  cfg.chapters.forEach((ch) => {
    const n = ch.frames[kindKey];
    const count = Math.ceil(n / PER);
    chapterFirstSheet.push(sheets.length);
    chapterSheetCount.push(count);
    chapterFirstFrame.push(frames.length);
    for (let k = 1; k <= count; k++) {
      sheets.push({ src: `${cfg.assetsBase}/${set.dir}/${ch.id}_${pad2(k)}.webp`, blob: null, ok: false, bmp: null, pending: false });
    }
    for (let i = 0; i < n; i++) {
      const cell = i % PER;
      frames.push({ sheet: chapterFirstSheet[chapterFirstSheet.length - 1] + Math.floor(i / PER), sx: (cell % set.cols) * set.cellW, sy: Math.floor(cell / set.cols) * set.cellH });
    }
  });

  const chapterAt = (t: number) => {
    let c = cfg.chapters.length - 1;
    while (c > 0 && t < cfg.chapters[c].start) c--;
    return c;
  };
  const frameIndexAt = (t: number) => {
    const c = chapterAt(t);
    const n = cfg.chapters[c].frames[kindKey];
    return chapterFirstFrame[c] + clamp(Math.round((t - cfg.chapters[c].start) * set.fps), 0, n - 1);
  };

  /* Les planches sont téléchargées en fichiers (blob) ; le décodage se fait ensuite en arrière-plan (createImageBitmap),
     jamais pendant l'affichage, pour que le scroll reste fluide même avec de grandes images. */
  const loadSheet = async (sh: Sheet) => {
    try {
      const r = await fetch(sh.src);
      if (!r.ok) return;
      const blob = await r.blob();
      if (!disposed) { sh.blob = blob; sh.ok = true; }
    } catch { /* planche indisponible : on affichera l'image la plus proche */ }
  };
  const loadRange = async (a: number, b: number, onTick?: (p: number) => void, workers = 4) => {
    let next = a, done = 0;
    const run = async () => {
      while (next < b && !disposed) { await loadSheet(sheets[next++]); done++; onTick?.(done / (b - a)); if (!disposed) manageBitmaps(); }
    };
    await Promise.all(Array.from({ length: workers }, run));
  };

  /* images décodées à l'avance (ImageBitmap) pour les planches voisines, dans le sens du scroll */
  let curSheet = 0, dir = 1, needRedraw = false;
  let wake: () => void = () => {};                            // relance la boucle d'affichage (définie plus bas)
  const inWindow = (i: number) => i >= curSheet - (dir < 0 ? AHEAD : BEHIND) && i <= curSheet + (dir < 0 ? BEHIND : AHEAD);
  const ensureBitmap = (i: number): Promise<void> => {
    const s = sheets[i];
    if (!s || !s.blob || s.bmp || s.pending) return Promise.resolve();
    s.pending = true;
    return createImageBitmap(s.blob).then((b) => {
      s.pending = false;
      if (disposed || !inWindow(i)) { b.close(); return; }
      s.bmp = b; needRedraw = true; wake();
    }).catch(() => { s.pending = false; });
  };
  const manageBitmaps = () => {
    for (let i = Math.max(0, curSheet - AHEAD); i <= Math.min(sheets.length - 1, curSheet + AHEAD); i++) if (inWindow(i)) void ensureBitmap(i);
    sheets.forEach((s, i) => { if (s.bmp && !inWindow(i)) { s.bmp.close(); s.bmp = null; } });
  };
  /* image la plus proche dont la planche est déjà décodée (évite tout décodage pendant l'affichage) */
  const readyFrame = (idx: number) => {
    if (sheets[frames[idx].sheet].bmp) return idx;
    for (let d = 1; d < frames.length; d++) {
      const a = idx - d, b = idx + d;
      if (a >= 0 && sheets[frames[a].sheet].bmp) return a;
      if (b < frames.length && sheets[frames[b].sheet].bmp) return b;
    }
    return -1;
  };

  let lastDrawn = -1;
  const resizeCanvas = () => {
    const dpr = Math.min(win.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    lastDrawn = -1;
  };
  const draw = (idx: number) => {
    if (!ctx) return;
    const want = frames[idx].sheet;
    if (want !== curSheet) { dir = want > curSheet ? 1 : -1; curSheet = want; manageBitmaps(); }
    else if (!sheets[want].bmp) manageBitmaps();
    const j = readyFrame(idx);                                  // si la planche voulue n'est pas encore décodée, on garde l'image la plus proche
    if (j < 0) return;
    if (j === lastDrawn && !needRedraw) return;
    needRedraw = false;
    const f = frames[j];
    const src = sheets[f.sheet].bmp;
    if (!src) return;
    const cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / set.cellW, ch / set.cellH);
    const w = set.cellW * s, h = set.cellH * s;
    ctx.drawImage(src, f.sx, f.sy, set.cellW, set.cellH, (cw - w) / 2, (ch - h) / 2, w, h);
    lastDrawn = j;
  };

  /* ---------- titres ---------- */
  const items: Item[] = cfg.texts.map((tx) => {
    const el = make('div', `sf-item sf-${tx.align}`, textsRoot);
    if (tx.tag) { const p = make('p', 'sf-tag', el); p.textContent = tx.tag; }
    const h2 = make('h2', 'sf-title', el);
    const pal = cfg.palettes[tx.pal] ?? cfg.palettes[0];
    h2.style.setProperty('--c0', pal[0]); h2.style.setProperty('--c1', pal[1]); h2.style.setProperty('--c2', pal[2]);
    let cta: HTMLElement | null = null;
    if (tx.cta) {
      const wrap = make('div', 'sf-cta-wrap', el);
      const a = make('a', 'sf-cta', wrap);
      a.textContent = cfg.cta.label; a.href = cfg.cta.href;
      if (/^https?:\/\//.test(cfg.cta.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      if (cfg.cta.caption) { const c = make('p', 'sf-caption', wrap); c.textContent = cfg.cta.caption; }
      cta = wrap;
    }
    return { cfg: tx, el, h2, cta, h: 0, h2Top: 0, shown: false };
  });

  let vw = 0, vh = 0, range = 1;                              // range = longueur de scroll de la section, en pixels
  const layout = () => {
    vw = win.innerWidth; vh = win.innerHeight;
    const narrow = vw <= 768;
    const targetW = vw * (narrow ? 0.84 : 0.64);
    const cap = vw * (narrow ? 0.2 : 0.105);
    for (const it of items) {
      const lines = narrow ? it.cfg.mobile : it.cfg.desktop;
      it.h2.textContent = '';
      lines.forEach((l) => { const s = make('span', 'sf-line', it.h2); s.textContent = l; });
      it.h2.style.fontSize = '100px';
      const w100 = it.h2.offsetWidth || 1;
      const fs = Math.min(cap, (100 * targetW) / w100, (0.6 * vh) / (0.9 * lines.length + 0.34));
      it.h2.style.fontSize = `${fs.toFixed(1)}px`;
      it.h2.style.setProperty('--rx', `${Math.max(vw * 0.55, 320)}px`);
      it.h2.style.setProperty('--ry', `${(vh * 0.34).toFixed(0)}px`);
      it.h = it.el.offsetHeight;
      it.h2Top = it.h2.offsetTop;
    }
    range = Math.max(1, root.getBoundingClientRect().height - vh);
  };

  const updateTexts = (scrollPx: number) => {
    const pxPerS = range / TOTAL;
    let nearest = 1e9, nearestY = vh / 2;
    for (const it of items) {
      const off = it.cfg.t * pxPerS - scrollPx;                    // > 0 : le titre est sous le centre de l'écran
      if (Math.abs(off) > vh / 2 + it.h / 2 + 40) {
        if (it.shown) { it.el.style.visibility = 'hidden'; it.shown = false; }
        continue;
      }
      if (!it.shown) { it.el.style.visibility = 'visible'; it.shown = true; }
      it.el.style.transform = `translate3d(0,${(off - it.h / 2).toFixed(1)}px,0)`;
      it.h2.style.setProperty('--gy', `${(it.h / 2 - off - it.h2Top).toFixed(1)}px`); // lumière fixe au centre de l'écran
      const hasContent = (win.innerWidth <= 768 ? it.cfg.mobile : it.cfg.desktop).length > 0 || Boolean(it.cfg.cta);
      if (hasContent && Math.abs(off) < nearest) { nearest = Math.abs(off); nearestY = vh / 2 + off; }
      if (it.cta) {
        const o = smooth(1 - Math.abs(off) / (vh * 0.45));
        it.cta.style.opacity = o.toFixed(3);
        it.cta.classList.toggle('sf-on', o > 0.6);
      }
    }
    veil.style.setProperty('--vy', `${nearestY.toFixed(0)}px`);
    veil.style.opacity = (0.9 * (1 - clamp(nearest / (vh * 0.55), 0, 1))).toFixed(3);
  };

  const updateSteps = (t: number) => {
    const S = cfg.steps, T = S.times;
    const a = smooth((t - S.show0) / 0.6) * (1 - smooth((t - (S.show1 - 0.8)) / 0.8));
    stepsEl.style.opacity = a.toFixed(3);
    let q = 0;
    const last = T.length - 1;
    if (t >= T[last]) q = last;
    else if (t > T[0]) { let k = 0; while (k < last - 1 && t >= T[k + 1]) k++; q = k + (t - T[k]) / (T[k + 1] - T[k]); }
    stepsFill.style.width = `${((q / last) * 100).toFixed(2)}%`;
    stepLis.forEach((li, i) => li.classList.toggle('sf-on', t >= T[i]));
  };

  let lastChapter = -1;
  const updateHud = (t: number, p: number) => {
    barFill.style.width = `${(p * 100).toFixed(2)}%`;
    const c = chapterAt(t);
    if (c !== lastChapter) {
      lastChapter = c;
      hudLabel.textContent = cfg.chapters[c].name;
      dots.forEach((d, i) => d.classList.toggle('sf-on', i === c));
    }
  };

  dots.forEach((d, i) => d.addEventListener('click', () => {
    const r = root.getBoundingClientRect();
    win.scrollTo({ top: win.scrollY + r.top + (cfg.chapters[i].start / TOTAL) * range, behavior: 'smooth' });
  }));

  /* ---------- boucle : film, titres et repères suivent le même scroll lissé ---------- */
  let cur = 0, target = 0, raf = 0, visible = true, lastCur = -1;
  const readScroll = () => {
    const r = root.getBoundingClientRect();
    target = clamp(-r.top / Math.max(1, r.height - win.innerHeight), 0, 1);
  };
  const tick = () => {
    raf = 0;
    if (disposed || !visible) return;
    cur += (target - cur) * LERP;
    if (Math.abs(target - cur) < 0.00002) cur = target;
    if (cur !== lastCur || needRedraw) {                      // au repos (rien ne bouge), on ne refait aucun calcul
      lastCur = cur;
      const t = cur * TOTAL;
      draw(frameIndexAt(t));
      updateTexts(cur * range);
      updateSteps(t);
      updateHud(t, cur);
      hint.style.opacity = (1 - smooth(t / 0.9)).toFixed(3);
    }
    if (cur !== target || needRedraw) raf = win.requestAnimationFrame(tick);   // sinon la boucle s'arrête jusqu'au prochain scroll
  };
  const start = () => { if (!raf && !disposed) raf = win.requestAnimationFrame(tick); };
  wake = start;

  const onScroll = () => { readScroll(); start(); };
  const onResize = () => { resizeCanvas(); layout(); readScroll(); lastCur = -1; start(); };
  win.addEventListener('scroll', onScroll, { passive: true });
  win.addEventListener('resize', onResize);

  const io = new IntersectionObserver((entries) => {      // on ne dessine rien quand la section n'est pas à l'écran
    visible = entries.some((e) => e.isIntersecting);
    if (visible) { readScroll(); start(); }
  });
  io.observe(root);

  /* ---------- démarrage ---------- */
  resizeCanvas();
  (async () => {
    try { await Promise.all([document.fonts.load('100px "Film Display"'), document.fonts.load('12px "Film Mono"')]); } catch { /* polices indisponibles : on continue avec les polices de secours */ }
    if (disposed) return;
    layout(); readScroll();
    cur = target;                                             // on démarre à la bonne place si la page est déjà scrollée
    const first = frameIndexAt(cur * TOTAL);
    const s0 = frames[first].sheet;
    const initialIndices = [s0, s0 + 1, s0 + 2, s0 + 3].filter((i) => i >= 0 && i < sheets.length);
    let initDone = 0;
    await Promise.all(initialIndices.map(async (i) => {
      await loadSheet(sheets[i]);
      if (disposed) return;
      initDone++;
      const p = initDone / initialIndices.length;
      loaderPct.textContent = `${Math.round(p * 100)} %`;
      loaderFill.style.width = `${p * 100}%`;
    }));
    if (disposed) return;
    curSheet = s0;
    await ensureBitmap(curSheet);                             // la première image est prête avant de retirer l'écran de chargement
    if (disposed) return;
    draw(first);
    loader.classList.add('sf-done');
    start();
    const inFlight = new Set<number>();
    const failed = new Set<number>();
    initialIndices.forEach((i) => { if (!sheets[i].ok) failed.add(i); });
    const pickNext = (): number => {
      for (let i = curSheet; i < sheets.length; i++) {
        if (!sheets[i].ok && !inFlight.has(i) && !failed.has(i)) return i;
      }
      for (let i = curSheet - 1; i >= 0; i--) {
        if (!sheets[i].ok && !inFlight.has(i) && !failed.has(i)) return i;
      }
      return -1;
    };
    const worker = async () => {
      while (!disposed) {
        const i = pickNext();
        if (i < 0) return;
        inFlight.add(i);
        await loadSheet(sheets[i]);
        inFlight.delete(i);
        if (disposed) return;
        if (!sheets[i].ok) failed.add(i);
        manageBitmaps();
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    if (!disposed) root.setAttribute('data-film-loaded', 'true');
  })();

  /* ---------- nettoyage ---------- */
  return () => {
    disposed = true;
    if (raf) win.cancelAnimationFrame(raf);
    win.removeEventListener('scroll', onScroll);
    win.removeEventListener('resize', onResize);
    io.disconnect();
    sheets.forEach((s) => { s.bmp?.close(); s.bmp = null; s.blob = null; });
    root.textContent = '';
    root.style.height = '';
  };
}
