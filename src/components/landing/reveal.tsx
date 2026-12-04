"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Entrance reveal using IntersectionObserver + CSS classes (no animation library).
 *
 * Progressive enhancement: the element renders VISIBLE by default (no inline opacity).
 * On mount, if motion is allowed, we opt in to the hidden start state by adding the
 * `reveal-ready` class; the IntersectionObserver then adds `reveal-in` when it scrolls
 * into view. Content is never trapped invisible without JS or under reduced motion
 * (the `.reveal-ready` rules are gated behind `@media (scripting: enabled)` and neutralised
 * by `prefers-reduced-motion`). See globals.css.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let reduce = false;
    try {
      reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    } catch {
      reduce = false;
    }
    if (reduce) return; // stay visible; CSS also enforces this

    // Only animate elements that start BELOW the fold. Above-the-fold content stays
    // fully visible from first paint (no flicker, no a11y contrast artifacts from a
    // mid-fade capture). Below-the-fold elements get the hidden start state cheaply.
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top <= vh * 0.9) return;

    el.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          el.classList.add("reveal-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}
