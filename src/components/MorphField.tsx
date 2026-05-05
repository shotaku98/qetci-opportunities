"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Indian flag triad — saffron, white, green
const FLAG = ["#FF9933", "#FFFFFF", "#138808"] as const;

type Layout = "dunes" | "web" | "lattice";

type Particle = {
  // current position
  x: number;
  y: number;
  // tween source (where the particle was when the morph started)
  sx: number;
  sy: number;
  // per-layout target positions
  targets: Record<Layout, { x: number; y: number }>;
  hue: 0 | 1 | 2;
  baseRadius: number;
  phase: number;
  freq: number;
  // jitter so motion within a layout isn't dead-still
  jitterX: number;
  jitterY: number;
  jitterFreq: number;
};

const PARTICLE_COUNT = 360;
const MORPH_DURATION = 1400; // ms to migrate between layouts
const LINK_DIST = 120;
const MOUSE_RADIUS = 160;
const MOUSE_FORCE = 0.18; // subtle

// Cosine ease-in-out for smooth migration
function easeInOut(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.min(1, Math.max(0, t)) * Math.PI);
}

function variantFor(pathname: string): Layout {
  if (pathname.startsWith("/events")) return "web";
  if (pathname.startsWith("/resources")) return "lattice";
  return "dunes";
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

  // Trigger a morph whenever the route changes
  useEffect(() => {
    const next = variantFor(pathname);
    const s = stateRef.current;
    if (next === s.layout) return;
    s.morphFrom = s.layout;
    s.layout = next;
    s.morphStart = performance.now();
    // capture current positions as tween source
    for (const p of particlesRef.current) {
      p.sx = p.x;
      p.sy = p.y;
    }
  }, [pathname]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    function buildTargets(p: Particle, w: number, h: number, idx: number) {
      // ----- DUNES: row-banded stipple. Each particle has a fixed x and a y
      // sampled from the dune's surface profile. Three stacked dunes; the
      // particle's hue determines which dune layer it belongs to (saffron
      // top, white middle, green bottom — Indian flag).
      const hueLayer = p.hue; // 0 saffron, 1 white, 2 green
      const baseY = h * (0.4 + hueLayer * 0.18); // 0.40, 0.58, 0.76
      const dx = rand(0, w * 1.4) - w * 0.2;
      // sine surface — peaks pull dots up, troughs let them sit lower
      const surfaceY =
        baseY +
        Math.sin(dx * 0.0055 + hueLayer * 1.3) * h * 0.08 +
        Math.sin(dx * 0.013 + hueLayer * 2.1) * h * 0.025;
      // dots scatter below the surface only — never above (nice horizon line)
      const depth = Math.pow(Math.random(), 1.4) * h * 0.18;
      p.targets.dunes = { x: dx, y: surfaceY + depth };

      // ----- WEB: free-floating cloud, biased toward upper-mid for hero
      // visibility. Used for events page (entanglement web).
      p.targets.web = {
        x: rand(0, w),
        y: rand(h * 0.1, h * 0.85),
      };

      // ----- LATTICE: hex-staggered grid. Used for resources page.
      const cols = 22;
      const rows = Math.ceil(PARTICLE_COUNT / cols);
      const col = idx % cols;
      const row = Math.floor(idx / cols) % rows;
      const stagger = row % 2 === 0 ? 0 : (w / cols) * 0.5;
      p.targets.lattice = {
        x: ((col + 0.5) * w) / cols + stagger * 0.4,
        y: ((row + 0.5) * h) / (rows + 1) + h * 0.05,
      };
    }

    function seed(w: number, h: number) {
      const out: Particle[] = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        // Distribute hues so flag bands are even — first third saffron,
        // second third white, last third green. This drives both color
        // and dune-layer placement.
        const hue: 0 | 1 | 2 =
          i < PARTICLE_COUNT / 3 ? 0 : i < (PARTICLE_COUNT * 2) / 3 ? 1 : 2;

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
        buildTargets(p, w, h, i);
        // Start positioned at current layout's target so first paint is correct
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
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!stateRef.current.sized) {
        seed(w, h);
        stateRef.current.sized = true;
      } else {
        // recompute targets for new dimensions; keep particle identity
        for (let i = 0; i < particlesRef.current.length; i++) {
          buildTargets(particlesRef.current[i], w, h, i);
        }
      }
    }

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
      const morphT = Math.min(
        1,
        (now - s.morphStart) / MORPH_DURATION
      );
      const eased = Number.isFinite(morphT) ? easeInOut(morphT) : 1;
      const morphing = morphT < 1;

      const mouse = mouseRef.current;
      const ps = particlesRef.current;

      // ----- update positions -----
      for (const p of ps) {
        const target = p.targets[s.layout];

        // Tween from sx/sy → target during morph window
        const baseX = morphing
          ? p.sx + (target.x - p.sx) * eased
          : target.x;
        const baseY = morphing
          ? p.sy + (target.y - p.sy) * eased
          : target.y;

        // Idle motion within a layout — gentle sinusoidal jitter, larger on
        // web/lattice, very small on dunes (they should look settled).
        const idleScale =
          s.layout === "dunes" ? 1.4 : s.layout === "web" ? 6 : 4;
        if (!prefersReduced) {
          p.phase += p.freq;
        }
        const jx =
          Math.sin(now * p.jitterFreq + p.phase) * p.jitterX * idleScale;
        const jy =
          Math.cos(now * p.jitterFreq * 1.1 + p.phase) * p.jitterY * idleScale;

        let nx = baseX + jx;
        let ny = baseY + jy;

        // Mild mouse repulsion (only outside the morph window — during
        // morph we want the trajectory to stay clean)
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

      // ----- entanglement links — only on web/lattice and only when most
      // of the morph is done (so dunes don't get ghost-lines mid-transition)
      const linkOpacity =
        s.layout === "web" ? 1 : s.layout === "lattice" ? 0.55 : 0;
      const linkBlend = linkOpacity * eased;
      if (linkBlend > 0.05) {
        for (let i = 0; i < ps.length; i++) {
          const a = ps[i];
          for (let j = i + 1; j < ps.length; j++) {
            const b = ps[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < LINK_DIST * LINK_DIST) {
              const dist = Math.sqrt(d2);
              const t01 = 1 - dist / LINK_DIST;
              const alpha = t01 * 0.16 * linkBlend;
              ctx.strokeStyle = `rgba(220,220,235,${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.6;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // ----- draw particles — larger dots than before -----
      for (const p of ps) {
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
        const color = FLAG[p.hue];
        const breathe = 0.75 + 0.25 * Math.sin(p.phase);

        // halo
        const haloR = p.baseRadius * 6;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
        // saffron + green get full halo; white gets a softer halo so it
        // doesn't blow out the canvas
        const haloAlpha = p.hue === 1 ? "33" : "55";
        grad.addColorStop(0, `${color}${haloAlpha}`);
        grad.addColorStop(1, `${color}00`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fill();

        // core dot
        ctx.fillStyle = color;
        ctx.globalAlpha = (p.hue === 1 ? 0.7 : 0.85) * breathe;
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
