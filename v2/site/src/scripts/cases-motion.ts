/**
 * Motions dos cards "Experiência selecionada em consultoria".
 * Cada território tem uma animação própria em canvas 2D:
 *  - strategy: iniciativas dispersas são podadas e convergem em fluxos até o alvo
 *  - ai:       rede neural com pulsos que viram barras de valor
 *  - org:      organograma que sai do emaranhado para uma hierarquia clara
 * Performance: rAF só roda com o card visível, DPR limitado a 2,
 * sem alocação por frame nos loops principais e respeito a reduced-motion.
 */

type Kind = 'strategy' | 'ai' | 'org';

interface Ctx {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  focus: number; // 0 = caos/experimento, 1 = foco/estrutura
  px: number; // ponteiro normalizado (0..1)
  py: number;
  hover: boolean;
}

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
};

// PRNG determinístico para layouts estáveis
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* ───────────────────────── Estratégia & Execução (Roadmap crescente → Alvo) ───────────────────────── */
function makeStrategy() {
  const C = '#4F46E5';
  // Marcos do roadmap crescente (coordenadas normalizadas) culminando no alvo final
  const stops = [
    { x: 0.12, y: 0.76 },
    { x: 0.32, y: 0.62 },
    { x: 0.52, y: 0.48 },
    { x: 0.70, y: 0.34 },
    { x: 0.86, y: 0.24 }, // alvo final
  ];
  let progress = 0;
  let targetHit = 0;

  return (c: Ctx) => {
    const { ctx, w, h, t, focus } = c;
    const pts = stops.map((s, i) => {
      const floatY = i === stops.length - 1 ? 0 : Math.sin(t * 1.1 + i * 1.2) * 2.2 * (1 - focus * 0.5);
      return { x: s.x * w, y: s.y * h + floatY };
    });

    // Velocidade suave do pulso percorrendo o roadmap até o alvo
    progress += 0.0055 * (0.75 + focus * 0.85);
    if (progress >= 1) {
      progress -= 1;
      targetHit = 1;
    }
    targetHit *= 0.93;

    // Nó mais próximo do cursor no hover
    let hot = -1;
    if (c.hover) {
      let best = 1e9;
      pts.forEach((p, i) => {
        const d = Math.hypot(p.x - c.px * w, p.y - c.py * h);
        if (d < best) { best = d; hot = i; }
      });
    }

    // Linha de base sutil (eixo de evolução)
    const baseY = h * 0.84;
    ctx.strokeStyle = rgba(C, 0.12);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, baseY);
    ctx.lineTo(w * 0.92, baseY);
    ctx.stroke();

    // Guias verticais minimalistas dos marcos (roadmap milestones)
    ctx.setLineDash([2, 4]);
    pts.forEach((p, i) => {
      const isHot = i === hot || i === pts.length - 1;
      ctx.strokeStyle = rgba(C, isHot ? 0.28 : 0.11);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 7);
      ctx.lineTo(p.x, baseY);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Trilha tracejada completa do roadmap (planejamento)
    ctx.strokeStyle = rgba(C, 0.22);
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    pts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Trilha preenchida progressiva (execução avançando até o alvo)
    const totalSegs = pts.length - 1;
    const segFloat = progress * totalSegs;
    const segIdx = Math.min(totalSegs - 1, Math.floor(segFloat));
    const segT = segFloat - segIdx;

    ctx.strokeStyle = rgba(C, 0.72 + focus * 0.25);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= segIdx; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    const curX = pts[segIdx].x + (pts[segIdx + 1].x - pts[segIdx].x) * segT;
    const curY = pts[segIdx].y + (pts[segIdx + 1].y - pts[segIdx].y) * segT;
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Pequenas barras de etapa (roadmap cards minimalistas) ao lado dos marcos intermediários
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i];
      const passed = segFloat >= i;
      const lit = passed || i === hot;
      const bw = 18 + i * 3;
      ctx.fillStyle = rgba(C, lit ? 0.16 : 0.06);
      ctx.fillRect(p.x - bw / 2, baseY - 4, bw, 3);

      // Nó do marco
      ctx.fillStyle = lit ? C : '#fff';
      ctx.strokeStyle = rgba(C, lit ? 1 : 0.55);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, i === hot ? 5.2 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Pulso viajante na ponta da linha de execução
    ctx.fillStyle = C;
    ctx.beginPath();
    ctx.arc(curX, curY, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(C, 0.35);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(curX, curY, 6.5, 0, Math.PI * 2);
    ctx.stroke();

    // Alvo (target) no topo final do roadmap
    const target = pts[pts.length - 1];
    const pulse = (t * 0.85) % 1;
    ctx.strokeStyle = rgba(C, (0.32 * (1 - pulse) + targetHit * 0.35));
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(target.x, target.y, 11 + pulse * 16, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.strokeStyle = rgba(C, 0.72 + targetHit * 0.28);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(target.x, target.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = rgba(C, 0.45);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(target.x, target.y, 7.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = C;
    ctx.beginPath();
    ctx.arc(target.x, target.y, 3.6 + targetHit * 1.2, 0, Math.PI * 2);
    ctx.fill();
  };
}

/* ───────────────────────── IA & Transformação ───────────────────────── */
function makeAI() {
  const R = rng(21);
  const C = '#0D9488';
  const layers = [4, 6, 3];
  const nodes: { x: number; y: number; l: number }[] = [];
  layers.forEach((n, l) => {
    for (let i = 0; i < n; i++) nodes.push({ x: 0.1 + l * 0.24, y: (i + 1) / (n + 1), l });
  });
  const edges: [number, number][] = [];
  nodes.forEach((a, i) =>
    nodes.forEach((b, j) => {
      if (b.l === a.l + 1) edges.push([i, j]);
    })
  );
  const pulses = Array.from({ length: 18 }, () => ({ e: Math.floor(R() * edges.length), s: R(), v: 0.006 + R() * 0.008 }));
  const bars = Array.from({ length: 9 }, (_, i) => 0.18 + i * 0.03);
  let gain = 0;

  return (c: Ctx) => {
    const { ctx, w, h, t, focus } = c;
    const px = c.px * w, py = c.py * h;
    const N = (i: number) => ({ x: nodes[i].x * w, y: 0.12 * h + nodes[i].y * h * 0.76 });

    // nó mais próximo do ponteiro
    let hot = -1;
    if (c.hover) {
      let best = 1e9;
      for (let i = 0; i < nodes.length; i++) {
        const p = N(i);
        const d = Math.hypot(p.x - px, p.y - py);
        if (d < best) { best = d; hot = i; }
      }
    }

    ctx.lineWidth = 1;
    for (const [a, b] of edges) {
      const A = N(a), B = N(b);
      const lit = a === hot || b === hot;
      ctx.strokeStyle = rgba(C, lit ? 0.45 : 0.08 + focus * 0.08);
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.stroke();
    }

    for (const p of pulses) {
      p.s += p.v * (0.7 + focus * 1.3);
      if (p.s >= 1) {
        // chega à próxima camada: se for saída, gera valor
        const to = edges[p.e][1];
        if (nodes[to].l === layers.length - 1) {
          gain += 0.05;
          const next = hot >= 0 && nodes[hot].l === 0 ? hot : Math.floor(Math.random() * layers[0]);
          const opts = edges.map((e, k) => (e[0] === next ? k : -1)).filter((k) => k >= 0);
          p.e = opts[Math.floor(Math.random() * opts.length)];
        } else {
          const opts = edges.map((e, k) => (e[0] === to ? k : -1)).filter((k) => k >= 0);
          p.e = opts[Math.floor(Math.random() * opts.length)];
        }
        p.s = 0;
      }
      const [a, b] = edges[p.e];
      const A = N(a), B = N(b);
      const x = A.x + (B.x - A.x) * p.s, y = A.y + (B.y - A.y) * p.s;
      ctx.fillStyle = rgba(C, 0.85);
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < nodes.length; i++) {
      const p = N(i);
      const out = nodes[i].l === layers.length - 1;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = rgba(C, i === hot ? 1 : out ? 0.8 : 0.5);
      ctx.lineWidth = i === hot ? 2 : 1.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, out ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // barras de valor capturado (lado direito)
    gain *= 0.94;
    const bx0 = w * 0.64, bw = (w * 0.3) / bars.length, base = h * 0.82;
    for (let i = 0; i < bars.length; i++) {
      const target = 0.18 + i * 0.07 * (0.5 + focus * 0.5) + Math.sin(t * 1.4 + i) * 0.02;
      bars[i] += (target + (i === bars.length - 1 ? gain : 0) - bars[i]) * 0.06;
      const bh = Math.min(0.7, bars[i]) * h * 0.8;
      ctx.fillStyle = rgba(C, 0.14 + (i / bars.length) * 0.5);
      ctx.fillRect(bx0 + i * bw + 1, base - bh, bw - 3, bh);
    }
    ctx.strokeStyle = rgba(C, 0.3);
    ctx.beginPath();
    ctx.moveTo(bx0, base + 0.5);
    ctx.lineTo(w * 0.95, base + 0.5);
    ctx.stroke();
  };
}

/* ───────────────────────── Organização & Liderança ───────────────────────── */
function makeOrg() {
  const R = rng(5);
  const C = '#6366F1';
  // 1 raiz, 3 gestores, 7 equipes
  const tree: { x: number; y: number; parent: number }[] = [{ x: 0.5, y: 0.2, parent: -1 }];
  [0.24, 0.5, 0.76].forEach((x) => tree.push({ x, y: 0.48, parent: 0 }));
  const leaves: [number, number][] = [[0.12, 1], [0.3, 1], [0.44, 2], [0.56, 2], [0.7, 3], [0.82, 3], [0.92, 3]];
  leaves.forEach(([x, p]) => tree.push({ x, y: 0.76, parent: p }));
  const chaos = tree.map(() => ({ x: 0.1 + R() * 0.8, y: 0.15 + R() * 0.68, ph: R() * 6.28 }));
  // interfaces redundantes (sobreposição de escopo) que somem com a estrutura
  const tangles: [number, number][] = [[4, 9], [5, 10], [1, 7], [2, 8], [6, 3], [8, 4], [10, 2]];

  return (c: Ctx) => {
    const { ctx, w, h, t, focus } = c;
    const e = focus * focus * (3 - 2 * focus); // smoothstep
    const P = tree.map((n, i) => {
      const ch = chaos[i];
      const cx = ch.x + Math.sin(t * 0.8 + ch.ph) * 0.02;
      const cy = ch.y + Math.cos(t * 0.7 + ch.ph) * 0.03;
      return { x: (cx + (n.x - cx) * e) * w, y: (cy + (n.y - cy) * e) * h };
    });

    let hot = -1;
    if (c.hover) {
      let best = 1e9;
      P.forEach((p, i) => {
        const d = Math.hypot(p.x - c.px * w, p.y - c.py * h);
        if (d < best) { best = d; hot = i; }
      });
    }
    const chain = new Set<number>();
    for (let k = hot; k >= 0; k = tree[k].parent) chain.add(k);

    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);
    for (const [a, b] of tangles) {
      ctx.strokeStyle = `rgba(150,150,170,${(0.35 * (1 - e)).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(P[a].x, P[a].y);
      ctx.lineTo(P[b].x, P[b].y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // linhas de reporte (ortogonais quando estruturado)
    for (let i = 1; i < tree.length; i++) {
      const a = P[tree[i].parent], b = P[i];
      const inChain = chain.has(i) && chain.has(tree[i].parent);
      ctx.strokeStyle = rgba(C, inChain ? 0.95 : 0.12 + e * 0.3);
      ctx.lineWidth = inChain ? 2 : 1.2;
      const my = a.y + (b.y - a.y) * 0.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo(a.x, my, b.x, my, b.x, b.y);
      ctx.stroke();
    }

    P.forEach((p, i) => {
      const lvl = i === 0 ? 0 : i < 4 ? 1 : 2;
      const s = lvl === 0 ? 7 : lvl === 1 ? 5.5 : 4;
      const lit = chain.has(i);
      ctx.fillStyle = lit ? C : '#fff';
      ctx.strokeStyle = rgba(C, lit ? 1 : 0.6);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(p.x - s, p.y - s, s * 2, s * 2, 2.5);
      else ctx.rect(p.x - s, p.y - s, s * 2, s * 2);
      ctx.fill();
      ctx.stroke();
    });
  };
}

const factories: Record<Kind, () => (c: Ctx) => void> = {
  strategy: makeStrategy,
  ai: makeAI,
  org: makeOrg,
};

export function initCasesMotion(root: ParentNode = document) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-case-canvas]').forEach((canvas) => {
    const kind = canvas.dataset.caseCanvas as Kind;
    const draw = factories[kind]?.();
    const ctx = canvas.getContext('2d');
    if (!draw || !ctx) return;
    const card = (canvas.closest('[data-case-card]') as HTMLElement) || canvas.parentElement!;

    const c: Ctx = { ctx, w: 1, h: 1, t: Math.random() * 10, focus: 0.3, px: 0.5, py: 0.5, hover: false };
    let visible = false;
    let raf = 0;
    let last = 0;
    let touchUntil = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.w = Math.max(1, r.width);
      c.h = Math.max(1, r.height);
      canvas.width = Math.round(c.w * dpr);
      canvas.height = Math.round(c.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    new ResizeObserver(resize).observe(canvas);

    const setPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      c.px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      c.py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    };
    card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') c.hover = true; });
    card.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') c.hover = false; });
    card.addEventListener('pointermove', setPointer, { passive: true });
    // toque: segura o estado "estruturado" por alguns segundos
    canvas.addEventListener('pointerdown', (e) => {
      setPointer(e);
      if (e.pointerType !== 'mouse') { c.hover = true; touchUntil = performance.now() + 3200; }
    });

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      c.t += dt;
      if (touchUntil && now > touchUntil) { c.hover = false; touchUntil = 0; }
      // ciclo automático caos → foco quando não há interação
      const auto = 0.5 - 0.5 * Math.cos(c.t * 0.55);
      const target = c.hover ? 1 : 0.1 + auto * 0.75;
      c.focus += (target - c.focus) * (c.hover ? 0.07 : 0.04);
      ctx.clearRect(0, 0, c.w, c.h);
      draw(c);
      if (!reduced) raf = requestAnimationFrame(frame);
    };

    new IntersectionObserver(
      ([en]) => {
        visible = en.isIntersecting;
        if (visible && !raf) { last = 0; raf = requestAnimationFrame(frame); }
      },
      { threshold: 0.05 }
    ).observe(canvas);

    if (reduced) { c.focus = 1; c.hover = false; }
  });
}

/**
 * Carrossel 3D (mobile/tablet): o card central fica ampliado e os laterais
 * giram em perspectiva. Usa scroll-snap nativo (toque fluido) e só aplica
 * transform/opacity por frame.
 */
export function initCasesCarousel(root: ParentNode = document) {
  const track = root.querySelector<HTMLElement>('[data-cases-track]');
  if (!track) return;
  const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-case-card]'));
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-cases-dot]'));
  const mq = matchMedia('(max-width: 1023px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;

  const update = () => {
    raf = 0;
    if (!mq.matches) {
      cards.forEach((c) => { c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; });
      return;
    }
    const tr = track.getBoundingClientRect();
    const mid = tr.left + tr.width / 2;
    let active = 0, best = 1e9;
    cards.forEach((card, i) => {
      const r = card.getBoundingClientRect();
      const d = (r.left + r.width / 2 - mid) / r.width;
      const ad = Math.min(1.4, Math.abs(d));
      if (Math.abs(d) < best) { best = Math.abs(d); active = i; }
      if (reduced) return;
      const rot = Math.max(-1.2, Math.min(1.2, d)) * -24;
      const scale = 1 - Math.min(ad, 1) * 0.14;
      card.style.transform = `perspective(1100px) rotateY(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = (1 - Math.min(ad, 1) * 0.38).toFixed(3);
      card.style.zIndex = String(10 - Math.round(ad * 5));
    });
    cards.forEach((c, i) => c.classList.toggle('is-active', i === active));
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === active);
      d.setAttribute('aria-current', i === active ? 'true' : 'false');
    });
  };
  const request = () => { if (!raf) raf = requestAnimationFrame(update); };

  const centerOn = (i: number, smooth = true) => {
    const card = cards[i];
    if (!card) return;
    const left = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
    track.scrollTo({ left, behavior: smooth && !reduced ? 'smooth' : 'auto' });
  };

  track.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  mq.addEventListener('change', () => { if (mq.matches) centerOn(1, false); request(); });
  dots.forEach((d, i) => d.addEventListener('click', () => centerOn(i)));

  // começa com o card do meio em destaque
  if (mq.matches) centerOn(1, false);
  request();
}
