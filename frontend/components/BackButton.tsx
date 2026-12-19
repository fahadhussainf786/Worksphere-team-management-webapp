"use client";

// Professional back button: glass pill, arrow icon + "Back" label.
// One shared component so every page's back control looks the same.
import Link from "next/link";

export function BackButton({ href, label = "Back" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="back-button" aria-label={label}>
      {/* Small left-arrow icon, drawn as SVG (not a text arrow). */}
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M19 12H5m0 0 6-6m-6 6 6 6"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </Link>
  );
}

export default BackButton;
