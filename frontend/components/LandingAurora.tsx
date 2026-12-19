"use client";

import { useEffect, useRef } from "react";

// Portfolio-style aurora background for the landing page.
//
// In plain words:
// - Four large blue light blobs slowly drift by themselves.
// - Moving the mouse gently pulls the layers at different
//   depths (parallax) and "stirs" them based on mouse speed.
// - A soft spotlight follows the cursor with a smooth lag.
// - Tiny blue particles drift upward and twinkle.
// - The canvas is drawn at quarter size and stretched by CSS.
//   The soft gradients hide the low resolution, so it stays
//   cheap and smooth. It never blocks clicks.
// - Reduced-motion users get one still aurora frame instead.
type Blob = {
  x: number; // home position across the screen (0 to 1)
  y: number; // home position down the screen (0 to 1)
  radius: number; // size compared with the screen
  color: string; // RGB values, alpha is added while drawing
  speed: number; // autonomous drift speed
  phase: number; // makes each blob drift differently
  depth: number; // how strongly the mouse moves this layer
};

type Particle = {
  x: number;
  y: number;
  radius: number;
  depth: number;
  phase: number;
  drift: number;
};

// The blue light layers. Bigger depth = moves more with mouse.
const BLOBS: Blob[] = [
  { x: 0.22, y: 0.30, radius: 0.42, color: "37,99,235", speed: 0.00020, phase: 0.4, depth: 0.55 },
  { x: 0.78, y: 0.22, radius: 0.36, color: "56,189,248", speed: 0.00016, phase: 2.2, depth: 0.85 },
  { x: 0.62, y: 0.78, radius: 0.44, color: "29,78,216", speed: 0.00024, phase: 4.1, depth: 1.15 },
  { x: 0.12, y: 0.88, radius: 0.32, color: "125,211,252", speed: 0.00018, phase: 5.3, depth: 1.45 },
];

// Small helper that makes the same "random-looking" particle
// layout every load, so the background does not jump around.
function seededValue(index: number, salt: number) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

// Build the tiny drifting particles once, outside the component.
const PARTICLES: Particle[] = Array.from({ length: 54 }, (_, index) => ({
  x: seededValue(index, 1),
  y: seededValue(index, 2),
  radius: 0.35 + seededValue(index, 3) * 0.65,
  depth: 0.35 + seededValue(index, 4) * 1.15,
  phase: seededValue(index, 5) * Math.PI * 2,
  drift: 0.000006 + seededValue(index, 6) * 0.000012,
}));

export default function LandingAurora() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let animationFrame = 0;
    let pageVisible = !document.hidden;

    // Mouse parallax: target is where the mouse wants the
    // layers to go; current slowly catches up (lerp = smooth lag).
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    // Spotlight position, also smoothed so it trails softly.
    let spotlightTargetX = 0.68;
    let spotlightTargetY = 0.28;
    let spotlightX = spotlightTargetX;
    let spotlightY = spotlightTargetY;

    // Mouse-speed "stir", borrowed from the portfolio hero.
    // Fast mouse movement stretches the blobs, then it relaxes.
    let stirX = 0;
    let stirY = 0;
    let lastMouseX: number | null = null;
    let lastMouseY: number | null = null;

    // Draw the complete background for one moment in time.
    function draw(time: number) {
      if (!canvas || !context) return;

      const width = canvas.width;
      const height = canvas.height;

      // Smoothly move every layer toward the mouse position.
      currentX += (targetX - currentX) * 0.045;
      currentY += (targetY - currentY) * 0.045;
      spotlightX += (spotlightTargetX - spotlightX) * 0.10;
      spotlightY += (spotlightTargetY - spotlightY) * 0.10;

      // Deep navy base, slightly lighter toward the top.
      const base = context.createLinearGradient(0, 0, 0, height);
      base.addColorStop(0, "#07142f");
      base.addColorStop(0.52, "#050b1e");
      base.addColorStop(1, "#030816");
      context.globalCompositeOperation = "source-over";
      context.fillStyle = base;
      context.fillRect(0, 0, width, height);

      // Faint premium grid. It shifts a few pixels opposite the
      // mouse, which makes the background feel deep, not flat.
      const gridSize = 18;
      const gridOffsetX = (-currentX * 4) % gridSize;
      const gridOffsetY = (-currentY * 4) % gridSize;
      context.strokeStyle = "rgba(125,180,255,0.045)";
      context.lineWidth = 1;
      context.beginPath();
      for (let x = gridOffsetX; x <= width; x += gridSize) {
        context.moveTo(x, 0);
        context.lineTo(x, height);
      }
      for (let y = gridOffsetY; y <= height; y += gridSize) {
        context.moveTo(0, y);
        context.lineTo(width, y);
      }
      context.stroke();

      // Additive blending makes overlapping blues glow.
      context.globalCompositeOperation = "lighter";

      // Large aurora blobs: autonomous drift + mouse parallax
      // + mouse-speed stir. Each depth reacts differently.
      BLOBS.forEach((blob) => {
        const driftX = Math.sin(time * blob.speed + blob.phase) * width * 0.10;
        const driftY = Math.cos(time * blob.speed * 1.3 + blob.phase) * height * 0.09;
        const centerX =
          blob.x * width +
          driftX +
          currentX * width * 0.035 * blob.depth +
          stirX * blob.depth;
        const centerY =
          blob.y * height +
          driftY +
          currentY * height * 0.035 * blob.depth +
          stirY * blob.depth;

        // Fast mouse movement gently stretches the light.
        const stretch = 1 + Math.min(0.32, Math.abs(stirX) * 0.012);
        const radius = blob.radius * Math.max(width, height);
        const gradient = context.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          radius,
        );
        gradient.addColorStop(0, `rgba(${blob.color},0.50)`);
        gradient.addColorStop(0.52, `rgba(${blob.color},0.16)`);
        gradient.addColorStop(1, `rgba(${blob.color},0)`);

        context.fillStyle = gradient;
        context.beginPath();
        context.ellipse(
          centerX,
          centerY,
          radius * 1.28 * stretch,
          radius * 0.72,
          0.28,
          0,
          Math.PI * 2,
        );
        context.fill();
      });

      // Tiny particles drift upward, twinkle, and parallax.
      PARTICLES.forEach((particle) => {
        const wrappedY = ((particle.y - time * particle.drift) % 1 + 1) % 1;
        const x =
          particle.x * width +
          Math.sin(time * 0.00035 + particle.phase) * 3 +
          currentX * 9 * particle.depth;
        const y = wrappedY * height + currentY * 7 * particle.depth;
        const alpha = 0.18 + (Math.sin(time * 0.0016 + particle.phase) + 1) * 0.13;

        context.fillStyle = `rgba(186,230,253,${alpha})`;
        context.beginPath();
        context.arc(x, y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });

      // Soft spotlight exactly where the visitor is looking.
      const spotlightRadius = Math.max(width, height) * 0.34;
      const spotlight = context.createRadialGradient(
        spotlightX * width,
        spotlightY * height,
        0,
        spotlightX * width,
        spotlightY * height,
        spotlightRadius,
      );
      spotlight.addColorStop(0, "rgba(125,211,252,0.20)");
      spotlight.addColorStop(0.42, "rgba(37,99,235,0.09)");
      spotlight.addColorStop(1, "rgba(37,99,235,0)");
      context.fillStyle = spotlight;
      context.fillRect(0, 0, width, height);

      // Dark edges keep the text area calm and premium.
      context.globalCompositeOperation = "source-over";
      const vignette = context.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.25,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.78,
      );
      vignette.addColorStop(0, "rgba(2,6,23,0)");
      vignette.addColorStop(1, "rgba(2,6,23,0.52)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, width, height);

      // The stir relaxes slowly after the mouse stops.
      stirX *= 0.94;
      stirY *= 0.94;
    }

    // Quarter-resolution drawing surface, stretched to the full
    // screen by CSS (the soft gradients hide the low resolution).
    // IMPORTANT: canvas.width/height above are only the drawing
    // pixels. The size you SEE comes from the element's style.
    // We set that style here AND inline on the <canvas> below, so
    // the background always covers the whole viewport even if the
    // stylesheet class is missing or stale — without it, the
    // canvas shrinks to its quarter-size drawing pixels and shows
    // as a small rectangle in the top-left corner.
    function resize() {
      if (!canvas) return;
      canvas.width = Math.max(2, Math.floor(window.innerWidth / 4));
      canvas.height = Math.max(2, Math.floor(window.innerHeight / 4));
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (reducedMotion) draw(1200);
    }

    // Mouse movement anywhere on screen updates the targets.
    // The animation loop does the smoothing, so this stays cheap.
    function onMouseMove(event: MouseEvent) {
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
      spotlightTargetX = event.clientX / window.innerWidth;
      spotlightTargetY = event.clientY / window.innerHeight;

      if (lastMouseX !== null && lastMouseY !== null) {
        stirX += Math.max(-14, Math.min(14, (event.clientX - lastMouseX) * 0.08));
        stirY += Math.max(-10, Math.min(10, (event.clientY - lastMouseY) * 0.08));
      }
      lastMouseX = event.clientX;
      lastMouseY = event.clientY;
    }

    function onVisibilityChange() {
      pageVisible = !document.hidden;
    }

    resize();
    window.addEventListener("resize", resize);

    if (reducedMotion) {
      // One beautiful still frame, no movement or mouse tracking.
      draw(1200);
    } else {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibilityChange);

      const loop = (time: number) => {
        if (pageVisible) draw(time);
        animationFrame = requestAnimationFrame(loop);
      };
      animationFrame = requestAnimationFrame(loop);
    }

    // Remove every listener/loop when leaving the landing page.
    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Inline style guarantees full-screen size from the first paint,
  // before/without the .landing-aurora stylesheet class. The class
  // in globals.css says the same thing as a second safety net.
  return (
    <canvas
      ref={canvasRef}
      className="landing-aurora"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        display: "block",
        width: "100vw",
        height: "100dvh",
        pointerEvents: "none",
      }}
    />
  );
}
