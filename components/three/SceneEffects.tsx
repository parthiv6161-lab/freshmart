"use client";

import { useEffect, useState } from "react";
import { EffectComposer, N8AO, SMAA } from "@react-three/postprocessing";

export function SceneEffects() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const lowPower =
      (typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4) ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    setEnabled(!coarsePointer && !lowPower);
  }, []);

  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0} enableNormalPass>
      <N8AO
        aoRadius={0.75}
        distanceFalloff={0.7}
        intensity={1.05}
        quality="medium"
        halfRes
        color="#1B2B21"
      />
      <SMAA />
    </EffectComposer>
  );
}
