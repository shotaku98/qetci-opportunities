"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Indian flag triad — saffron, white, green
const FLAG = ["#FF9933", "#FFFFFF", "#138808"] as const;

type Layout = "dunes" | "web" | "lattice";

type Particle = {
  x: number;
  y: number;
  sx: number;
  sy: number;
  targets: Record<Layout, { x: number; y: number }>;
  hue: 0 | 1 | 2;
  baseRadius: number;
  phase: number;
  freq: number;
  jitterX: number;
  jitterY: number;
  jitterFreq: number;
};

const MORPH_DURATION = 1400;
const LINK_DIST = 130;
const LINK_DIST2 = LINK_DIST * LINK_DIST;
const MOUSE_RADIUS = 180;
const MOUSE_FORCE = 0.22;
const MAX_DPR = 1.5;
// Density: one particle per N px² of canvas area, then clamped.
const AREA_PER_PARTICLE = 5500;
const MIN_PARTICLES = 120;
const MAX_PARTICLES = 480;

function easeInOut(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.min(1, Math.max(0, t)) * Math.PI);
}

function variantFor(pathname: string): Layout {
  if (pathname.startsWith("/events")) return "web";
  if (pathname.startsWith("/resources")) return "lattice";
  return "dunes";
}

function densityFor(w: number, h: number): number {
  const raw = Math.round((w * h) / AREA_PER_PARTICLE);
  return Math.max(MIN_PARTICLES, Math.min(MAX_PARTICLES, raw));
}

export function MorphField() {
  const pathname = usePathname();
  const ref = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    layout: Layout;
    morphStart: number;
    morphFrom: Layout;
    sized: boolean;
  }>({
    layout: "dunes",
    morphStart: -Infinity,
    morphFrom: "dunes",
    sized: false,
  });
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const particlesRef = useRef<Particle[]>([]);

  useEffect(() => {
    const next = variantFor(pathname);
    const s = stateRef.current;
    if (next === s.layout) return;
    s.morphFrom = s.layout;
    s.layout = next;
    s.morphStart = performance.now();
    for (const p of particlesRef.current) {
      p.sx = p.x;
      p.sy = p.y;
    }
  }, [pathname]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    function buildTargets(p: Particle, w: number, h: number, idx: number, total: number) {
      const hueLayer = p.hue;
      const baseY = h * (0.36 + hueLayer * 0.2);
      const dx = rand(0, w * 1.4) - w * 0.2;
      const surfaceY =
        baseY +
        Math.sin(dx * 0.0055 + hueLayer * 1.3) * h * 0.1 +
        Math.sin(dx * 0.013 + hueLayer * 2.1) * h * 0.035;
      const depth = Math.pow(Math.random(), 1.25) * h * 0.26;
      p.targets.dunes = { x: dx, y: surfaceY + depth };

      p.targets.web = {
        x: rand(0, w),
        y: rand(h * 0.1, h * 0.85),
      };

      // Sparse lattice — only 40% snap to grid, rest drift ambient
      if (Math.random() < 0.4) {
        // grid sized to viewport so cells stay roughly proportional
        const cols = Math.max(8, Math.round(w / 110));
        const rows = Math.max(5, Math.round(h / 110));
        const col = idx % cols;
        const row = Math.floor(idx / cols) % rows;
        const stagger = row % 2 === 0 ? 0 : (w / cols) * 0.5;
        p.targets.lattice = {
          x: ((col + 0.5) * w) / cols + stagger * 0.4,
          y: ((row + 0.5) * h) / (rows + 1) + h * 0.05,
        };
      } else {
        p.targets.lattice = { x: rand(0, w), y: rand(0, h) };
      }
    }

    function seed(w: number, h: number) {
      const total = densityFor(w, h);
      const out: Particle[] = [];
      for (let i = 0; i < total; i++) {
        const hue: 0 | 1 | 2 =
          i < total / 3 ? 0 : i < (total * 2) / 3 ? 1 : 2;

        const p: Particle = {
          x: rand(0, w),
          y: rand(0, h),
          sx: 0,
          sy: 0,
          targets: {
            dunes: { x: 0, y: 0 },
            web: { x: 0, y: 0 },
            lattice: { x: 0, y: 0 },
          },
          hue,
          baseRadius: rand(1.8, 3.2),
          phase: rand(0, Math.PI * 2),
          freq: rand(0.006, 0.018),
          jitterX: rand(-1, 1),
          jitterY: rand(-1, 1),
          jitterFreq: rand(0.0008, 0.0022),
        };
        buildTargets(p, w, h, i, total);
        const initial = p.targets[stateRef.current.layout];
        p.x = initial.x;
        p.y = initial.y;
        p.sx = p.x;
        p.sy = p.y;
        out.push(p);
      }
      particlesRef.current = out;
    }

    function resize() {
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w < 2 || h < 2) return;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Always re-seed on resize so density tracks the new viewport.
      seed(w, h);
      stateRef.current.sized = true;
    }

    // ---- Spatial hash for link queries ----
    // Cell size = LINK_DIST so any pair within range lives in the same
    // cell or one of the 8 neighbors.
    const cell = LINK_DIST;
    const grid = new Map<number, Particle[]>();
    const cellKey = (cx: number, cy: number) => cx * 100000 + cy;

    function step(now: number) {
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w < 2 || h < 2) {
        raf = requestAnimationFrame(step);
        return;
      }
      if (!stateRef.current.sized) {
        seed(w, h);
        stateRef.current.sized = true;
      }

      ctx.clearRect(0, 0, w, h);

      const s = stateRef.current;
      const morphT = Math.min(1, (now - s.morphStart) / MORPH_DURATION);
      const eased = Number.isFinite(morphT) ? easeInOut(morphT) : 1;
      const morphing = morphT < 1;
      const mouse = mouseRef.current;
      const ps = particlesRef.current;

      // ----- update positions -----
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        const target = p.targets[s.layout];

        const baseX = morphing
          ? p.sx + (target.x - p.sx) * eased
          : target.x;
        const baseY = morphing
          ? p.sy + (target.y - p.sy) * eased
          : target.y;

        const idleScale =
          s.layout === "dunes" ? 1.4 : s.layout === "web" ? 6 : 4;
        if (!prefersReduced) p.phase += p.freq;
        const jx = Math.sin(now * p.jitterFreq + p.phase) * p.jitterX * idleScale;
        const jy = Math.cos(now * p.jitterFreq * 1.1 + p.phase) * p.jitterY * idleScale;

        let nx = baseX + jx;
        let ny = baseY + jy;

        if (!morphing && mouse.active) {
          const dx = nx - mouse.x;
          const dy = ny - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < MOUSE_RADIUS * MOUSE_RADIUS && d2 > 1) {
            const d = Math.sqrt(d2);
            const f = ((MOUSE_RADIUS - d) / MOUSE_RADIUS) * MOUSE_FORCE * 30;
            nx += (dx / d) * f;
            ny += (dy / d) * f;
          }
        }

        p.x = nx;
        p.y = ny;
      }

      // ----- entanglement links via spatial hash, only when settled -----
      const linkOpacity =
        s.layout === "web" ? 0.85 : s.layout === "lattice" ? 0.32 : 0;
      const drawLinks = !morphing && linkOpacity > 0.05;
      if (drawLinks) {
        // bucket
        grid.clear();
        for (let i = 0; i < ps.length; i++) {
          const p = ps[i];
          const cx = Math.floor(p.x / cell);
          const cy = Math.floor(p.y / cell);
          const k = cellKey(cx, cy);
          const bucket = grid.get(k);
          if (bucket) bucket.push(p);
          else grid.set(k, [p]);
        }

        ctx.lineWidth = 0.5;
        // for each particle, only check the 9 cells (self + 8 neighbors)
        for (let i = 0; i < ps.length; i++) {
          const a = ps[i];
          const cx = Math.floor(a.x / cell);
          const cy = Math.floor(a.y / cell);
          for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
              const bucket = grid.get(cellKey(cx + dx, cy + dy));
              if (!bucket) continue;
              for (let j = 0; j < bucket.length; j++) {
                const b = bucket[j];
                // avoid double-counting: only link to particles after this one
                // (we can't compare indexes since bucket is a different order;
                // use object identity ordering via x/y as a tiebreaker)
                if (b === a) continue;
                if (b.x < a.x || (b.x === a.x && b.y < a.y)) continue;
                const ddx = a.x - b.x;
                const ddy = a.y - b.y;
                const d2 = ddx * ddx + ddy * ddy;
                if (d2 < LINK_DIST2) {
                  const dist = Math.sqrt(d2);
                  const t01 = 1 - dist / LINK_DIST;
                  const alpha = t01 * 0.12 * linkOpacity * eased;
                  ctx.strokeStyle = `rgba(200,205,225,${alpha.toFixed(3)})`;
                  ctx.beginPath();
                  ctx.moveTo(a.x, a.y);
                  ctx.lineTo(b.x, b.y);
                  ctx.stroke();
                }
              }
            }
          }
        }
      }

      // ----- draw particles -----
      // During morph, skip the radial-gradient halo (expensive) and use a
      // flat-fill outer ring instead. Once settled we get the full halo.
      const fullHalo = !morphing;

      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
        const color = FLAG[p.hue];
        const breathe = 0.75 + 0.25 * Math.sin(p.phase);

        if (fullHalo) {
          const haloR = p.baseRadius * 5;
          const grad = ctx.createRadialGradient(
            p.x,
            p.y,
            0,
            p.x,
            p.y,
            haloR
          );
          const haloAlpha = p.hue === 1 ? "1A" : "33";
          grad.addColorStop(0, `${color}${haloAlpha}`);
          grad.addColorStop(1, `${color}00`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // cheap flat halo during morph
          ctx.fillStyle = color;
          ctx.globalAlpha = p.hue === 1 ? 0.06 : 0.12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.baseRadius * 3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = color;
        ctx.globalAlpha = (p.hue === 1 ? 0.4 : 0.55) * breathe;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.baseRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(step);
    }

    resize();
    raf = requestAnimationFrame(step);

    const onResize = () => resize();
    const onMove = (e: MouseEvent) => {
      const rect = canvas!.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
      mouseRef.current.active = true;
    };
    const onLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseout", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseout", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
