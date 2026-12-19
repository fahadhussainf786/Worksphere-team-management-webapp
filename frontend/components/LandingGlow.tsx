"use client";

import { useEffect, useRef } from "react";

// Landing page background: one soft blue glow, nothing else.
// Premium through restraint, like the portfolio hero — deep
// navy-black base, huge type in front, lots of empty space.
// No particles, no blobs, no grid: those read as AI-generated.
//
// How it works, in plain words:
// 1. A single large, very faint radial glow sits behind the
//    hero (styled by .landing-glow in globals.css).
// 2. When the mouse moves, the glow drifts a few dozen pixels
//    toward the cursor with heavy lag (lerp 0.04), so the
//    motion is felt, not seen.
// 3. Only the transform changes, so it stays smooth and cheap.
// Users with reduced-motion settings get a still glow.
export default function LandingGlow() {
  // Reference to the glow element we move.
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const orb = orbRef.current;
    if (!orb) return;
    const el = orb; // non-null copy for use inside tick()
    // Respect reduced-motion: leave the glow perfectly still.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Where the glow is now, and where it is drifting toward.
    // Both are small pixel offsets from its resting position.
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let frame = 0;

    // Mouse position becomes a small drift target:
    // at most 48px sideways and 32px up/down from rest.
    function onMouseMove(event: MouseEvent) {
      const nx = (event.clientX / window.innerWidth) * 2 - 1; // -1..1
      const ny = (event.clientY / window.innerHeight) * 2 - 1; // -1..1
      targetX = nx * 48;
      targetY = ny * 32;
    }

    // Each frame, move 4% of the remaining distance. That heavy
    // lag is what makes the drift feel slow and premium.
    function tick() {
      currentX += (targetX - currentX) * 0.04;
      currentY += (targetY - currentY) * 0.04;
      el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      frame = requestAnimationFrame(tick);
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    frame = requestAnimationFrame(tick);
    // Clean up when the component leaves the page.
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  // Fixed layer behind the landing content; never blocks clicks.
  // The vignette and film grain live in globals.css pseudo-elements.
  return (
    <div className="landing-glow" aria-hidden="true">
      <div ref={orbRef} className="landing-glow-orb" />
    </div>
  );
}
