"use client";

import { useEffect, useRef } from "react";

// Scroll-reveal wrapper: children start slightly hidden (the
// .reveal class in globals.css) and animate in the first time
// they scroll into view. Uses IntersectionObserver, a built-in
// browser feature — no animation library needed.
//
// Usage: <Reveal><article>...</article></Reveal>
// The optional delay (in milliseconds) staggers siblings.
export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  // Reference to the wrapper element so we can watch it.
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Watch the element; when 15% of it is visible, reveal it
    // once and stop watching.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(el);

    // Clean up when the component leaves the page.
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
