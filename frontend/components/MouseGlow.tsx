"use client";

import { useEffect } from "react";

// Soft blue glow that follows the mouse in the background.
// How it works, in plain words:
// 1. We listen for mouse movement on the whole window.
// 2. We save the mouse position into two CSS variables
//    (--mouse-x and --mouse-y) on the page.
// 3. The .mouse-glow layer in globals.css paints a radial
//    blue gradient at that position. Only the gradient moves,
//    so it stays smooth and cheap.
// requestAnimationFrame limits updates to once per screen
// refresh, and users who turned off animations in their
// device settings (prefers-reduced-motion) get no glow motion.
export default function MouseGlow() {
  useEffect(() => {
    // Respect the reduced-motion device setting: do nothing.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frame = 0; // id of the pending animation frame

    // Runs on every mouse move; schedules one smooth update.
    function onMouseMove(event: MouseEvent) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--mouse-x", `${event.clientX}px`);
        document.documentElement.style.setProperty("--mouse-y", `${event.clientY}px`);
      });
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    // Clean up when the component leaves the page.
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  // The glow layer itself; styling lives in globals.css.
  return <div className="mouse-glow" aria-hidden="true" />;
}
