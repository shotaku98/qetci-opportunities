"use client";

import { MorphField } from "./MorphField";

/**
 * Fixed full-viewport background. A single canvas hosts a particle field
 * that morphs between three layouts on route change — same particles,
 * different formations. No fade-out / fade-in: dots migrate to their
 * next positions.
 */
export function BackgroundLayer() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-0 h-screen overflow-hidden"
    >
      <div className="hero-ambient absolute inset-0" />
      <div className="tech-grid absolute inset-0 opacity-30" />
      <MorphField />
    </div>
  );
}
