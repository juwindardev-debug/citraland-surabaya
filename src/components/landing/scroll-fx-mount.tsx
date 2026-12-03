"use client";

import dynamic from "next/dynamic";

// Mount ScrollFX only on the client, as its own chunk, so GSAP/Lenis are never
// referenced in the landing's initial HTML — they are fetched after this mounts.
const ScrollFXImpl = dynamic(() => import("./scroll-fx").then((m) => m.ScrollFX), { ssr: false });

export function ScrollFXMount() {
  return <ScrollFXImpl />;
}
