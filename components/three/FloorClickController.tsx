"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export function FloorClickController() {
  const { camera, scene } = useThree();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as {
        __freshmartScene?: { scene: THREE.Scene; camera: THREE.Camera; THREE: typeof THREE };
      }).__freshmartScene = { scene, camera, THREE };
    }
  }, [camera, scene]);

  return null;
}
