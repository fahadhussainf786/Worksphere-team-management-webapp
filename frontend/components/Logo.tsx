"use client";

// WorkSphere logo: a sphere with an orbit ring and two team nodes
// travelling on it — one shared space, work moving around it.
// Pure SVG, premium blue gradient, readable from 20px to 64px.
import { useId } from "react";

// The logo mark on its own (no tile behind it).
export function Logo({ size = 34 }: { size?: number }) {
  // Unique gradient ids so several logos on one page never clash.
  const uid = useId().replace(/:/g, "");
  const sphereId = `ws-sphere-${uid}`;
  const orbitId = `ws-orbit-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label="WorkSphere logo"
      className="logo-mark"
    >
      <defs>
        {/* Sphere: royal blue melting into sky blue. */}
        <linearGradient id={sphereId} x1="14" y1="12" x2="36" y2="38">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e40af" />
        </linearGradient>
        {/* Orbit ring: sky fading into royal. */}
        <linearGradient id={orbitId} x1="4" y1="38" x2="44" y2="10">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
      </defs>

      {/* Orbit ring, tilted like a planet ring, open at the back. */}
      <path
        d="M6.5 31.5C3.8 26.8 8.6 19.4 17.5 15.2c10.4-4.9 21.6-4.4 24.8 1.2"
        stroke={`url(#${orbitId})`}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* The sphere: the shared workspace at the center. */}
      <circle cx="24" cy="24" r="11.5" fill={`url(#${sphereId})`} />
      {/* Soft light on the sphere's upper-left shoulder. */}
      <ellipse cx="19.5" cy="18.5" rx="5" ry="3.4" fill="#ffffff" opacity="0.35" transform="rotate(-24 19.5 18.5)" />
      {/* A fine latitude line gives the sphere its roundness. */}
      <path d="M13.2 27.5c3.4 2.2 7.1 3.3 10.8 3.3s7.4-1.1 10.8-3.3" stroke="#bfdbfe" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" fill="none" />

      {/* Orbit ring passing in front of the sphere. */}
      <path
        d="M41.5 16.5c2.7 4.7-2.1 12.1-11 16.3-10.4 4.9-21.6 4.4-24.8-1.2"
        stroke={`url(#${orbitId})`}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Two team nodes riding the orbit. */}
      <circle cx="41.5" cy="16.5" r="4" fill="#0a1730" />
      <circle cx="41.5" cy="16.5" r="3" fill="#7dd3fc" />
      <circle cx="41.5" cy="16.5" r="1.2" fill="#ffffff" />
      <circle cx="6.5" cy="31.5" r="3" fill="#0a1730" />
      <circle cx="6.5" cy="31.5" r="2.1" fill="#38bdf8" />
    </svg>
  );
}

export default Logo;
