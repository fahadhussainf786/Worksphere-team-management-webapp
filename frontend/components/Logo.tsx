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

// Blue-family gradients for project/workspace tiles. Each project
// picks one by name, so cards feel designed, not stamped alike.
const TILE_GRADIENTS = [
  "linear-gradient(145deg, #2563eb, #0b2a6b)", // royal
  "linear-gradient(145deg, #0284c7, #082f5e)", // ocean
  "linear-gradient(145deg, #4f46e5, #1e1b6e)", // indigo
  "linear-gradient(145deg, #0891b2, #083344)", // cyan
  "linear-gradient(145deg, #1d4ed8, #172554)", // deep blue
];

// Small stable hash so a project always keeps its own gradient.
function tileGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return TILE_GRADIENTS[hash % TILE_GRADIENTS.length];
}

// Premium card tile: gradient surface with orbit-ring detail
// echoing the logo. No alphabet/initial — the name is only used
// to pick this project/workspace's own gradient colour.
export function ProjectTile({ name }: { name: string }) {
  return (
    <span
      className="project-tile"
      // Fixed small size inline too, so the tile can never blow
      // up to fill the card even if the stylesheet is stale.
      style={{ background: tileGradient(name), width: 40, height: 40, flex: "none" }}
      aria-hidden="true"
    >
      {/* Orbit ring + sphere + node, same idea as the logo. */}
      <svg className="project-tile-ring" viewBox="0 0 42 42" width="100%" height="100%" fill="none">
        <ellipse cx="21" cy="21" rx="17" ry="7" stroke="#7dd3fc" strokeWidth="1.4" opacity="0.55" transform="rotate(-24 21 21)" />
        <circle cx="21" cy="21" r="5" fill="#e0f2fe" opacity="0.9" />
        <circle cx="35.5" cy="13.5" r="2" fill="#bae6fd" />
      </svg>
    </span>
  );
}

export default Logo;
