"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { ProduceModel, type ProduceKind } from "@/components/three/ProduceModels";

interface ProduceItem {
  kind: ProduceKind;
  x: number;
  y: number;
  z: number;
  scale: number;
  delay: number;
  fallDuration: number;
  drift: number;
  phase: number;
  spin: [number, number, number];
  bounce?: number;
}

interface ProduceIntroSceneProps {
  mobile: boolean;
  active: boolean;
  onReady: () => void;
  onError: () => void;
}

interface FallState {
  elapsed: number;
  y: number;
  velocity: number;
  rotation: [number, number, number];
  spinFactor: number;
  bounces: number;
  settledAt: number | null;
}

const desktopItems: ProduceItem[] = [
  { kind: "apple", x: -5.4, y: -1.55, z: 0.7, scale: 1.02, delay: 0.05, fallDuration: 3.6, drift: 0.18, phase: 0.4, spin: [1.4, 0.9, 0.5], bounce: 0.32 },
  { kind: "orange", x: -3.6, y: -2.05, z: -0.4, scale: 0.98, delay: 0.22, fallDuration: 4.1, drift: 0.13, phase: 1.3, spin: [-1.1, 0.7, -0.6], bounce: 0.28 },
  { kind: "banana", x: -1.8, y: -2.35, z: 0.9, scale: 0.95, delay: 0.46, fallDuration: 4.5, drift: 0.1, phase: 2.1, spin: [0.5, 1.2, 0.3], bounce: 0.24 },
  { kind: "mango", x: 0.2, y: -2.45, z: -0.2, scale: 0.94, delay: 0.36, fallDuration: 4.2, drift: 0.14, phase: 3.2, spin: [-0.8, 1.1, 0.7], bounce: 0.3 },
  { kind: "strawberry", x: 1.9, y: -2.05, z: 0.5, scale: 1.08, delay: 0.68, fallDuration: 3.8, drift: 0.12, phase: 4.1, spin: [1.6, -0.8, 0.4], bounce: 0.26 },
  { kind: "grapes", x: 3.7, y: -1.8, z: -0.6, scale: 0.92, delay: 0.16, fallDuration: 4.7, drift: 0.16, phase: 5.0, spin: [-0.7, 0.6, -0.9], bounce: 0.22 },
  { kind: "tomato", x: 5.3, y: -2.15, z: 0.5, scale: 1.0, delay: 0.52, fallDuration: 4.0, drift: 0.11, phase: 0.9, spin: [1.1, 0.9, -0.5], bounce: 0.34 },
  { kind: "carrot", x: -6.1, y: -2.55, z: -0.9, scale: 0.86, delay: 0.74, fallDuration: 4.35, drift: 0.09, phase: 2.7, spin: [0.6, -1.3, 0.8], bounce: 0.25 },
  { kind: "broccoli", x: -4.4, y: -3.0, z: 1.1, scale: 0.85, delay: 0.62, fallDuration: 4.0, drift: 0.1, phase: 3.8, spin: [-1.2, 0.7, 0.4], bounce: 0.2 },
  { kind: "cucumber", x: -2.6, y: -3.15, z: -1.0, scale: 0.82, delay: 0.9, fallDuration: 3.9, drift: 0.08, phase: 4.7, spin: [0.9, -0.6, 1.1], bounce: 0.3 },
  { kind: "eggplant", x: -0.8, y: -3.35, z: 1.2, scale: 0.8, delay: 0.82, fallDuration: 4.25, drift: 0.12, phase: 1.8, spin: [-0.5, 1.0, -0.7], bounce: 0.27 },
  { kind: "pepper", x: 1.1, y: -3.1, z: -0.8, scale: 0.9, delay: 0.58, fallDuration: 4.15, drift: 0.1, phase: 5.6, spin: [1.0, 0.8, 0.6], bounce: 0.31 },
  { kind: "pear", x: 2.9, y: -3.25, z: 1.0, scale: 0.86, delay: 0.96, fallDuration: 3.75, drift: 0.09, phase: 2.4, spin: [-0.9, -0.7, 0.5], bounce: 0.29 },
  { kind: "lemon", x: 4.7, y: -3.0, z: -0.5, scale: 0.88, delay: 0.7, fallDuration: 4.05, drift: 0.11, phase: 4.4, spin: [0.7, 1.1, -0.4], bounce: 0.33 },
  { kind: "strawberry", x: -3.0, y: -0.85, z: -1.4, scale: 0.78, delay: 1.05, fallDuration: 3.6, drift: 0.07, phase: 3.4, spin: [1.3, -0.9, 0.6], bounce: 0.26 },
  { kind: "apple", x: 3.1, y: -0.95, z: -1.5, scale: 0.76, delay: 1.15, fallDuration: 3.7, drift: 0.07, phase: 0.2, spin: [-1.0, 0.8, -0.5], bounce: 0.31 },
];

const mobileItems: ProduceItem[] = [
  { kind: "apple", x: -1.75, y: -2.1, z: 0.4, scale: 0.82, delay: 0.05, fallDuration: 3.5, drift: 0.08, phase: 0.4, spin: [1.4, 0.9, 0.5], bounce: 0.32 },
  { kind: "orange", x: 0, y: -2.6, z: -0.3, scale: 0.8, delay: 0.24, fallDuration: 3.9, drift: 0.06, phase: 1.3, spin: [-1.1, 0.7, -0.6], bounce: 0.28 },
  { kind: "banana", x: 1.7, y: -2.25, z: 0.5, scale: 0.72, delay: 0.5, fallDuration: 4.3, drift: 0.06, phase: 2.1, spin: [0.5, 1.2, 0.3], bounce: 0.24 },
  { kind: "strawberry", x: -1.05, y: -3.25, z: 0.2, scale: 0.82, delay: 0.68, fallDuration: 3.4, drift: 0.05, phase: 4.1, spin: [1.6, -0.8, 0.4], bounce: 0.26 },
  { kind: "grapes", x: 1.1, y: -3.1, z: -0.6, scale: 0.75, delay: 0.38, fallDuration: 4.4, drift: 0.07, phase: 5.0, spin: [-0.7, 0.6, -0.9], bounce: 0.22 },
  { kind: "carrot", x: -2.1, y: -3.45, z: -0.7, scale: 0.7, delay: 0.84, fallDuration: 3.8, drift: 0.05, phase: 2.7, spin: [0.6, -1.3, 0.8], bounce: 0.25 },
  { kind: "tomato", x: 2.0, y: -3.5, z: 0.4, scale: 0.78, delay: 0.76, fallDuration: 3.7, drift: 0.05, phase: 0.9, spin: [1.1, 0.9, -0.5], bounce: 0.34 },
  { kind: "broccoli", x: 0.15, y: -4.0, z: 0.8, scale: 0.7, delay: 0.98, fallDuration: 3.6, drift: 0.05, phase: 3.8, spin: [-1.2, 0.7, 0.4], bounce: 0.2 },
];

const startY = 6.6;
const maxDelta = 0.05;

function FallingProduce({ item, active }: { item: ProduceItem; active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const initialRotation = useMemo<[number, number, number]>(
    () => [item.phase * 0.7, item.phase * 1.1, item.phase * 0.4],
    [item.phase],
  );
  const state = useRef<FallState>({
    elapsed: 0,
    y: startY,
    velocity: 0,
    rotation: initialRotation,
    spinFactor: 1,
    bounces: 0,
    settledAt: null,
  });

  useFrame((_, delta) => {
    if (!group.current) return;
    if (!active) {
      group.current.visible = false;
      return;
    }

    const step = Math.min(delta, maxDelta);
    const fall = state.current;
    fall.elapsed += step;

    if (fall.elapsed < item.delay) {
      group.current.visible = false;
      return;
    }
    group.current.visible = true;

    if (fall.settledAt === null) {
      const distance = startY - item.y;
      const gravity = (2 * distance) / (item.fallDuration * item.fallDuration);
      fall.velocity += gravity * step;
      fall.y -= fall.velocity * step;

      if (fall.y <= item.y) {
        fall.y = item.y;
        if (fall.velocity > 0.55 && fall.bounces < 3) {
          fall.velocity = -fall.velocity * (item.bounce ?? 0.28);
          fall.bounces += 1;
          fall.spinFactor = Math.max(0.34, fall.spinFactor - 0.22);
        } else {
          fall.velocity = 0;
          fall.settledAt = fall.elapsed;
        }
      }
    } else {
      fall.spinFactor = Math.max(0.03, fall.spinFactor - step * 1.15);
    }

    const settledAge = fall.settledAt === null ? 0 : fall.elapsed - fall.settledAt;
    const settleBlend = Math.min(settledAge / 0.8, 1);
    const driftScale = 1 - settleBlend * 0.55;
    const driftX = Math.sin(fall.elapsed * 0.72 + item.phase) * item.drift * driftScale;
    const driftZ = Math.cos(fall.elapsed * 0.58 + item.phase * 1.2) * 0.12 * driftScale;
    const settledBob = settleBlend * Math.sin(fall.elapsed * 1.1 + item.phase) * 0.035;

    group.current.position.set(item.x + driftX, fall.y + settledBob, item.z + driftZ);

    fall.rotation[0] += item.spin[0] * step * fall.spinFactor;
    fall.rotation[1] += item.spin[1] * step * fall.spinFactor;
    fall.rotation[2] += item.spin[2] * step * fall.spinFactor;
    const wobble = settleBlend * Math.sin(fall.elapsed * 0.9 + item.phase) * 0.035;
    group.current.rotation.set(fall.rotation[0] + wobble, fall.rotation[1], fall.rotation[2] + wobble * 0.6);
  });

  return (
    <group ref={group} position={[item.x, startY, item.z]} rotation={initialRotation} scale={item.scale} visible={false}>
      <ProduceModel kind={item.kind} />
    </group>
  );
}

function IntroCamera({ mobile, active }: { mobile: boolean; active: boolean }) {
  const { camera } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const elapsed = useRef(0);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((_, delta) => {
    const step = Math.min(delta, maxDelta);
    if (active) elapsed.current += step;
    const t = elapsed.current;
    const targetZ = (mobile ? 13.1 : 11.4) - Math.min(t / 5.6, 1) * 0.85;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.current.x * (mobile ? 0.12 : 0.34) + Math.sin(t * 0.32) * 0.12, 2.4, step);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.5 + pointer.current.y * 0.16, 2.4, step);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 1.8, step);
    camera.lookAt(0, -0.45, 0);
  });
  return null;
}

function IntroLifecycle({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const ready = useRef(false);

  useFrame(() => {
    if (ready.current) return;
    frames.current += 1;
    if (frames.current >= 2) {
      ready.current = true;
      onReady();
    }
  });

  return null;
}

function ContextLossWatcher({ onError }: { onError: () => void }) {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      onError();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => canvas.removeEventListener("webglcontextlost", onContextLost);
  }, [gl, onError]);

  return null;
}

function StudioLighting({ mobile }: { mobile: boolean }) {
  const shadowSize = mobile ? 512 : 1024;
  return (
    <>
      <ambientLight intensity={0.62} />
      <hemisphereLight args={["#fff7e8", "#61704f", 0.75]} />
      <directionalLight
        position={[5, 8, 7]}
        intensity={2.3}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-7, 3, 5]} intensity={0.85} color="#d9ecff" />
      <spotLight position={[0, 7, -5]} angle={0.85} penumbra={1} intensity={22} distance={24} color="#fff2d2" />
      <Environment resolution={mobile ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#fff8e8" position={[0, 5, -5]} scale={[11, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#e4f4ff" position={[-7, 1, 2]} rotation-y={Math.PI / 2} scale={[7, 5, 1]} />
        <Lightformer form="circle" intensity={1.3} color="#ffffff" position={[6, 2, 4]} scale={3.2} />
      </Environment>
    </>
  );
}

export default function ProduceIntroScene({ mobile, active, onReady, onError }: ProduceIntroSceneProps) {
  const items = mobile ? mobileItems : desktopItems;
  const dpr: [number, number] = mobile ? [1, 1.15] : [1, 1.5];
  const contactShadowResolution = mobile ? 128 : 256;
  const contactShadowScale = mobile ? 8 : 12;

  return (
    <Canvas
      shadows
      dpr={dpr}
      camera={{ position: [0, 0.5, mobile ? 13.1 : 11.4], fov: mobile ? 43 : 42, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <color attach="background" args={["#f1ecdf"]} />
      <fog attach="fog" args={["#f1ecdf", 16, 30]} />
      <StudioLighting mobile={mobile} />
      {items.map((item, index) => (
        <FallingProduce key={`${item.kind}-${index}`} item={item} active={active} />
      ))}
      <ContactShadows
        position={[0, mobile ? -4.5 : -4.1, 0]}
        scale={contactShadowScale}
        opacity={0.22}
        blur={2.6}
        far={5}
        resolution={contactShadowResolution}
        color="#2b3c29"
      />
      <IntroCamera mobile={mobile} active={active} />
      <IntroLifecycle onReady={onReady} />
      <ContextLossWatcher onError={onError} />
    </Canvas>
  );
}