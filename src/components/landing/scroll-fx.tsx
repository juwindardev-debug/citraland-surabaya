"use client";

import { useEffect } from "react";
import { readMotionEnv, animationsAllowed } from "@/lib/motion-policy";

/**
 * Landing-only scroll choreography. gsap + ScrollTrigger + Lenis are imported INSIDE
 * the effect (dynamic), so they never enter the shared/app bundle and are fetched only
 * when motion is allowed. Elements opt in with `data-reveal` or `data-parallax="0.2"`.
 */
export function ScrollFX() {
  useEffect(() => {
    const env = readMotionEnv();
    if (!animationsAllowed(env)) return;

    let cleanup: Array<() => void> = [];
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      const ticker = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
      cleanup.push(() => {
        gsap.ticker.remove(ticker);
        lenis.destroy();
      });

      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, { opacity: 0, y: 30, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
        });
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const speed = Number(el.dataset.parallax ?? "0.2") || 0.2;
          gsap.to(el, { yPercent: -speed * 100, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
      cleanup.push(() => ctx.revert());
      cleanup.push(() => ScrollTrigger.getAll().forEach((t) => t.kill()));
    })();

    return () => {
      cancelled = true;
      cleanup.forEach((fn) => {
        try {
          fn();
        } catch {
          /* noop */
        }
      });
      cleanup = [];
    };
  }, []);

  return null;
}
