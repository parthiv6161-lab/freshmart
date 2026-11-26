"use client";

import { useMemo } from "react";
import * as THREE from "three";

export type ProduceKind =
  | "apple"
  | "orange"
  | "banana"
  | "mango"
  | "strawberry"
  | "grapes"
  | "tomato"
  | "carrot"
  | "broccoli"
  | "cucumber"
  | "eggplant"
  | "pepper"
  | "pear"
  | "lemon";

type Vec3 = [number, number, number];

type TextureSpec = {
  base: string;
  accents: string[];
  seed: number;
  dots: number;
  streaks?: number;
  dotSize?: [number, number];
};

const textureSpecs: Record<ProduceKind, TextureSpec> = {
  apple: { base: "#c62b24", accents: ["#f06a4d", "#8d1c1c", "#ffd08a"], seed: 11, dots: 260, streaks: 46, dotSize: [1, 3] },
  orange: { base: "#ee8c18", accents: ["#ffc25c", "#c76510", "#fff0b8"], seed: 22, dots: 620, dotSize: [1, 2.6] },
  banana: { base: "#f2c93c", accents: ["#8c5a24", "#fff0a8", "#b97b27"], seed: 33, dots: 190, streaks: 12, dotSize: [1, 3.2] },
  mango: { base: "#e79a20", accents: ["#e34d2c", "#ffd06a", "#b34a1c"], seed: 44, dots: 240, streaks: 34, dotSize: [1, 2.6] },
  strawberry: { base: "#d61f2d", accents: ["#ff6b62", "#8f1420", "#ffe08a"], seed: 55, dots: 210, dotSize: [2.2, 3.6] },
  grapes: { base: "#5d2c72", accents: ["#8d55a1", "#34133f", "#c9a3d5"], seed: 66, dots: 120, dotSize: [1, 2.4] },
  tomato: { base: "#d92820", accents: ["#ff6a4a", "#981b16", "#ffc097"], seed: 77, dots: 150, streaks: 28, dotSize: [1, 2.4] },
  carrot: { base: "#e8771d", accents: ["#ffae54", "#a94c10", "#ffd998"], seed: 88, dots: 180, streaks: 54, dotSize: [1, 2.2] },
  broccoli: { base: "#356c2a", accents: ["#5b9641", "#1d4a20", "#8ab85b"], seed: 99, dots: 430, dotSize: [1, 3] },
  cucumber: { base: "#2f7334", accents: ["#519446", "#184c26", "#d7e9ae"], seed: 101, dots: 260, dotSize: [1, 2.4] },
  eggplant: { base: "#52205f", accents: ["#7c3b8b", "#2d1036", "#b98ac4"], seed: 112, dots: 100, streaks: 18, dotSize: [1, 2.2] },
  pepper: { base: "#d93a1c", accents: ["#ff7b3d", "#961f10", "#ffc15e"], seed: 123, dots: 120, streaks: 20, dotSize: [1, 2.4] },
  pear: { base: "#b7bf43", accents: ["#d9dc74", "#7d8b2d", "#f2e8a0"], seed: 134, dots: 340, dotSize: [1, 2.6] },
  lemon: { base: "#e8cf28", accents: ["#fff28a", "#b89d17", "#fffbd2"], seed: 145, dots: 350, dotSize: [1, 2.6] },
};

const textureCache = new Map<ProduceKind, { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture }>();
const geometryCache = new Map<string, THREE.BufferGeometry>();

function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function createProduceTexture(spec: TextureSpec) {
  const size = 256;
  const random = createRandom(spec.seed);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpContext = bumpCanvas.getContext("2d");

  if (context && bumpContext) {
    context.fillStyle = spec.base;
    context.fillRect(0, 0, size, size);
    bumpContext.fillStyle = "#808080";
    bumpContext.fillRect(0, 0, size, size);

    const glow = context.createRadialGradient(size * 0.36, size * 0.28, 10, size * 0.5, size * 0.5, size * 0.72);
    glow.addColorStop(0, "rgba(255,255,255,0.22)");
    glow.addColorStop(0.55, "rgba(255,255,255,0)");
    glow.addColorStop(1, "rgba(0,0,0,0.16)");
    context.fillStyle = glow;
    context.fillRect(0, 0, size, size);

    for (let i = 0; i < (spec.streaks ?? 0); i += 1) {
      const x = random() * size;
      const y = random() * size;
      const length = 28 + random() * 90;
      context.strokeStyle = spec.accents[i % spec.accents.length];
      context.globalAlpha = 0.08 + random() * 0.12;
      context.lineWidth = 1 + random() * 3;
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(x + 5 - random() * 10, y + length * 0.5, x + 3 - random() * 6, y + length);
      context.stroke();
    }

    const [minDot, maxDot] = spec.dotSize ?? [1, 2.5];
    for (let i = 0; i < spec.dots; i += 1) {
      const x = random() * size;
      const y = random() * size;
      const radius = minDot + random() * (maxDot - minDot);
      context.globalAlpha = 0.12 + random() * 0.28;
      context.fillStyle = spec.accents[i % spec.accents.length];
      context.beginPath();
      context.ellipse(x, y, radius, radius * (0.7 + random() * 0.6), random() * Math.PI, 0, Math.PI * 2);
      context.fill();

      bumpContext.globalAlpha = 0.35 + random() * 0.35;
      bumpContext.fillStyle = random() > 0.5 ? "#b8b8b8" : "#4f4f4f";
      bumpContext.beginPath();
      bumpContext.arc(x, y, radius * 0.8, 0, Math.PI * 2);
      bumpContext.fill();
    }
    context.globalAlpha = 1;
    bumpContext.globalAlpha = 1;
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  for (const texture of [map, bumpMap]) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;
  }
  return { map, bumpMap };
}

function useProduceTexture(kind: ProduceKind) {
  return useMemo(() => {
    let textures = textureCache.get(kind);
    if (!textures) {
      textures = createProduceTexture(textureSpecs[kind]);
      textureCache.set(kind, textures);
    }
    return textures;
  }, [kind]);
}

function cachedGeometry(key: string, create: () => THREE.BufferGeometry) {
  let geometry = geometryCache.get(key);
  if (!geometry) {
    geometry = create();
    geometryCache.set(key, geometry);
  }
  return geometry;
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function deformSphere(key: string, segments: [number, number], deform: (v: THREE.Vector3) => void) {
  return cachedGeometry(key, () => {
    const geometry = new THREE.SphereGeometry(1, segments[0], segments[1]);
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    const vector = new THREE.Vector3();
    for (let index = 0; index < attribute.count; index += 1) {
      vector.fromBufferAttribute(attribute, index);
      deform(vector);
      attribute.setXYZ(index, vector.x, vector.y, vector.z);
    }
    attribute.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  });
}

function createAppleGeometry() {
  return deformSphere("apple", [48, 32], (v) => {
    const angle = Math.atan2(v.z, v.x);
    const lobes = 1 + 0.045 * Math.cos(angle * 5);
    const crown = 1 - 0.3 * smoothstep(0.5, 1, v.y);
    const base = 1 - 0.16 * smoothstep(0.55, 1, -v.y);
    const width = (0.94 + 0.1 * v.y) * lobes * crown * base;
    v.x *= width;
    v.z *= width;
    v.y = v.y * 0.93 - 0.16 * smoothstep(0.65, 1, v.y) + 0.07 * smoothstep(0.72, 1, -v.y);
  });
}

function createOrangeGeometry() {
  return deformSphere("orange", [44, 30], (v) => {
    const angle = Math.atan2(v.z, v.x);
    const pores = 1 + 0.014 * Math.sin(angle * 12) * Math.sin(v.y * 14);
    v.x *= 0.96 * pores;
    v.z *= 0.96 * pores;
    v.y = v.y * 0.92 - 0.06 * smoothstep(0.7, 1, Math.abs(v.y));
  });
}

function createBananaGeometry() {
  return cachedGeometry("banana", () => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.15, 0.36, 0),
      new THREE.Vector3(-0.62, -0.02, 0.02),
      new THREE.Vector3(0, -0.3, 0),
      new THREE.Vector3(0.62, -0.02, -0.02),
      new THREE.Vector3(1.15, 0.4, 0),
    ]);
    const geometry = new THREE.TubeGeometry(curve, 72, 0.27, 16, false);
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    const point = new THREE.Vector3();
    const center = new THREE.Vector3();
    for (let ring = 0; ring <= 72; ring += 1) {
      const t = ring / 72;
      curve.getPointAt(t, center);
      for (let side = 0; side <= 16; side += 1) {
        const index = ring * 17 + side;
        const angle = (side / 16) * Math.PI * 2;
        point.fromBufferAttribute(attribute, index).sub(center);
        const taper = 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * t), 0.48);
        const ridges = 1 + 0.035 * Math.cos(angle * 6);
        point.multiplyScalar(taper * ridges).add(center);
        attribute.setXYZ(index, point.x, point.y, point.z);
      }
    }
    attribute.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  });
}

function createMangoGeometry() {
  return deformSphere("mango", [44, 30], (v) => {
    const angle = Math.atan2(v.z, v.x);
    const beak = smoothstep(0.25, 1, -v.y);
    const lobes = 1 + 0.05 * Math.cos(angle * 3);
    const width = (1 - 0.48 * beak) * lobes;
    v.x *= 0.86 * width;
    v.z *= 0.7 * width;
    v.y = v.y * 1.08 - 0.2 * smoothstep(0.55, 1, v.y);
  });
}

function createStrawberryGeometry() {
  return deformSphere("strawberry", [42, 30], (v) => {
    const t = (v.y + 1) / 2;
    const angle = Math.atan2(v.z, v.x);
    const radius = Math.pow(1 - t, 0.68) * (1 + 0.055 * Math.cos(angle * 5));
    v.x *= radius;
    v.z *= radius * 0.92;
    v.y = -0.92 + t * 1.78;
  });
}

function createTomatoGeometry() {
  return deformSphere("tomato", [44, 30], (v) => {
    const angle = Math.atan2(v.z, v.x);
    const lobes = 1 + 0.075 * Math.cos(angle * 5);
    v.x *= 1.03 * lobes;
    v.z *= 1.03 * lobes;
    v.y = v.y * 0.72 - 0.1 * smoothstep(0.55, 1, Math.abs(v.y));
  });
}

function createCarrotGeometry() {
  return cachedGeometry("carrot", () => {
    const geometry = new THREE.CylinderGeometry(0.31, 0.025, 1.75, 24, 14);
    const attribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    const vector = new THREE.Vector3();
    for (let index = 0; index < attribute.count; index += 1) {
      vector.fromBufferAttribute(attribute, index);
      const angle = Math.atan2(vector.z, vector.x);
      const grooves = 1 + 0.035 * Math.cos(angle * 10);
      const height = (vector.y + 0.875) / 1.75;
      vector.x = vector.x * grooves + 0.11 * Math.pow(1 - height, 2);
      vector.z *= grooves;
      attribute.setXYZ(index, vector.x, vector.y, vector.z);
    }
    attribute.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  });
}

function createBumpySphereGeometry() {
  return deformSphere("bumpy-sphere", [18, 14], (v) => {
    const bump = 1 + 0.08 * Math.sin(v.x * 11) * Math.sin(v.y * 9) * Math.sin(v.z * 13);
    v.multiplyScalar(bump);
  });
}

function createCucumberGeometry() {
  return deformSphere("cucumber", [40, 26], (v) => {
    const angle = Math.atan2(v.z, v.x);
    const texture = 1 + 0.022 * Math.sin(angle * 14 + v.y * 9);
    const ends = 1 - 0.12 * smoothstep(0.88, 1, Math.abs(v.y));
    v.x *= 0.42 * texture * ends;
    v.z *= 0.42 * texture * ends;
    v.y *= 1.28;
  });
}

function createEggplantGeometry() {
  return deformSphere("eggplant", [42, 28], (v) => {
    const taper = 1 - 0.32 * smoothstep(0.2, 1, v.y);
    v.x *= 0.72 * taper;
    v.z *= 0.72 * taper;
    v.y *= 1.18;
  });
}

function createPepperGeometry() {
  return deformSphere("pepper", [42, 28], (v) => {
    const angle = Math.atan2(v.z, v.x);
    const lobes = 1 + 0.13 * Math.cos(angle * 4);
    const top = 1 - 0.3 * smoothstep(0.65, 1, v.y);
    v.x *= 0.86 * lobes * top;
    v.z *= 0.82 * lobes * top;
    v.y = v.y * 0.92 - 0.12 * smoothstep(0.55, 1, v.y);
  });
}

function createPearGeometry() {
  return cachedGeometry("pear", () => {
    const points = [
      new THREE.Vector2(0.02, -1.05),
      new THREE.Vector2(0.3, -0.98),
      new THREE.Vector2(0.54, -0.72),
      new THREE.Vector2(0.62, -0.35),
      new THREE.Vector2(0.53, 0.02),
      new THREE.Vector2(0.38, 0.42),
      new THREE.Vector2(0.22, 0.78),
      new THREE.Vector2(0.06, 1.02),
    ];
    return new THREE.LatheGeometry(points, 40);
  });
}

function createLemonGeometry() {
  return deformSphere("lemon", [40, 28], (v) => {
    const tips = 1 - 0.28 * smoothstep(0.78, 1, Math.abs(v.y));
    v.x *= 0.72 * tips;
    v.z *= 0.72 * tips;
    v.y *= 1.18;
  });
}

function createLeafGeometry() {
  return deformSphere("leaf", [16, 10], (v) => {
    const taper = 1 - 0.55 * Math.abs(v.x);
    v.x *= 1.35;
    v.y *= 0.055 * taper;
    v.z *= 0.3 * taper;
  });
}

function ProduceMaterial({ kind, bumpScale = 0.018 }: { kind: ProduceKind; bumpScale?: number }) {
  const { map, bumpMap } = useProduceTexture(kind);
  const common = { map, bumpMap, bumpScale };
  switch (kind) {
    case "apple":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.3} clearcoat={0.5} clearcoatRoughness={0.24} />;
    case "orange":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.62} clearcoat={0.12} sheen={0.2} sheenColor="#ffd69a" />;
    case "banana":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.44} clearcoat={0.2} clearcoatRoughness={0.35} />;
    case "mango":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.38} clearcoat={0.3} clearcoatRoughness={0.3} />;
    case "strawberry":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.48} clearcoat={0.16} sheen={0.35} sheenColor="#ff8f83" />;
    case "grapes":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.28} clearcoat={0.62} clearcoatRoughness={0.18} />;
    case "tomato":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.27} clearcoat={0.58} clearcoatRoughness={0.16} />;
    case "carrot":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.58} clearcoat={0.08} />;
    case "broccoli":
      return <meshStandardMaterial {...common} color="#ffffff" roughness={0.88} />;
    case "cucumber":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.42} clearcoat={0.28} clearcoatRoughness={0.3} />;
    case "eggplant":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.22} clearcoat={0.72} clearcoatRoughness={0.12} />;
    case "pepper":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.24} clearcoat={0.68} clearcoatRoughness={0.14} />;
    case "pear":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.47} clearcoat={0.18} sheen={0.28} sheenColor="#e7e3a0" />;
    case "lemon":
      return <meshPhysicalMaterial {...common} color="#ffffff" roughness={0.52} clearcoat={0.16} bumpScale={0.035} />;
  }
}

function Leaf({ position, rotation, scale = 1, color = "#3d7a2c" }: { position: Vec3; rotation?: Vec3; scale?: number; color?: string }) {
  const geometry = useMemo(() => cachedGeometry("leaf", createLeafGeometry), []);
  return (
    <mesh geometry={geometry} dispose={null} position={position} rotation={rotation} scale={scale} castShadow>
      <meshStandardMaterial color={color} roughness={0.68} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Stem({ position, rotation, length = 0.24, radius = 0.035, color = "#6b4a2d" }: { position: Vec3; rotation?: Vec3; length?: number; radius?: number; color?: string }) {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <cylinderGeometry args={[radius * 0.72, radius, length, 8]} />
      <meshStandardMaterial color={color} roughness={0.88} />
    </mesh>
  );
}

function Calyx({ y, radius = 0.34, color = "#3f7d36" }: { y: number; radius?: number; color?: string }) {
  return (
    <group position={[0, y, 0]}>
      {Array.from({ length: 5 }).map((_, index) => {
        const angle = (index / 5) * Math.PI * 2;
        return (
          <Leaf
            key={index}
            position={[Math.cos(angle) * radius * 0.5, 0, Math.sin(angle) * radius * 0.5]}
            rotation={[0.25, -angle, Math.sin(angle) * 0.45]}
            scale={0.46}
            color={color}
          />
        );
      })}
    </group>
  );
}

function Apple() {
  const geometry = useMemo(createAppleGeometry, []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="apple" />
      </mesh>
      <Stem position={[0, 0.91, 0]} rotation={[0, 0, 0.14]} length={0.3} radius={0.043} />
      <Leaf position={[0.2, 1.02, 0.02]} rotation={[0.1, 0.2, -0.5]} scale={0.5} />
    </group>
  );
}

function Orange() {
  const geometry = useMemo(createOrangeGeometry, []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="orange" bumpScale={0.026} />
      </mesh>
      <Stem position={[0, 0.9, 0]} length={0.1} radius={0.045} color="#6b5a2a" />
      <Leaf position={[0.17, 0.94, 0]} rotation={[0.2, 0.4, -0.55]} scale={0.42} color="#3c7a2d" />
    </group>
  );
}

function Banana() {
  const geometry = useMemo(createBananaGeometry, []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow scale={0.92}>
        <ProduceMaterial kind="banana" bumpScale={0.012} />
      </mesh>
      <mesh position={[-1.08, 0.35, 0]} castShadow>
        <sphereGeometry args={[0.085, 10, 8]} />
        <meshStandardMaterial color="#6b4424" roughness={0.85} />
      </mesh>
      <mesh position={[1.08, 0.39, 0]} castShadow>
        <sphereGeometry args={[0.075, 10, 8]} />
        <meshStandardMaterial color="#5f3a1e" roughness={0.85} />
      </mesh>
    </group>
  );
}

function Mango() {
  const geometry = useMemo(createMangoGeometry, []);
  return (
    <group rotation={[0, 0, -0.25]}>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="mango" />
      </mesh>
      <Stem position={[0.08, 1.05, 0]} rotation={[0, 0, -0.2]} length={0.18} radius={0.04} />
      <Leaf position={[-0.18, 1.06, 0]} rotation={[0.2, -0.4, 0.55]} scale={0.45} />
    </group>
  );
}

function Strawberry() {
  const geometry = useMemo(createStrawberryGeometry, []);
  const seeds = useMemo(() => {
    const random = createRandom(17);
    return Array.from({ length: 34 }).map((_, index) => {
      const row = Math.floor(index / 7);
      const t = 0.18 + row * 0.13 + random() * 0.04;
      const angle = index * 2.399 + random() * 0.3;
      const radius = Math.pow(1 - t, 0.68);
      return {
        position: [Math.cos(angle) * radius * 1.02, -0.92 + t * 1.78, Math.sin(angle) * radius * 0.94] as Vec3,
        rotation: [0, angle, 0] as Vec3,
      };
    });
  }, []);
  const seedGeometry = useMemo(() => cachedGeometry("seed", () => new THREE.SphereGeometry(0.035, 8, 6)), []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="strawberry" />
      </mesh>
      {seeds.map((seed, index) => (
        <mesh key={index} geometry={seedGeometry} dispose={null} position={seed.position} rotation={seed.rotation} scale={[1, 0.35, 0.6]}>
          <meshStandardMaterial color="#ffe39a" roughness={0.7} />
        </mesh>
      ))}
      <Calyx y={0.82} radius={0.32} color="#357d2b" />
      <Stem position={[0, 0.98, 0]} length={0.18} radius={0.035} color="#427c2e" />
    </group>
  );
}

function Grapes() {
  const geometry = useMemo(() => cachedGeometry("grape-berry", () => new THREE.SphereGeometry(0.22, 18, 14)), []);
  const berries = useMemo<Vec3[]>(
    () => [
      [0, 0.62, 0],
      [-0.22, 0.39, 0.05], [0.23, 0.39, -0.04],
      [-0.38, 0.13, -0.02], [0, 0.14, 0.1], [0.39, 0.13, 0],
      [-0.25, -0.13, -0.05], [0.2, -0.13, 0.06],
      [-0.45, -0.34, 0.03], [-0.02, -0.36, -0.06], [0.41, -0.34, 0.02],
      [-0.22, -0.58, 0.04], [0.22, -0.58, -0.02], [0, -0.79, 0],
    ],
    [],
  );
  return (
    <group>
      {berries.map((position, index) => (
        <mesh key={index} geometry={geometry} dispose={null} position={position} scale={0.95 + (index % 3) * 0.04} castShadow receiveShadow>
          <ProduceMaterial kind="grapes" />
        </mesh>
      ))}
      <Stem position={[0, 0.88, 0]} length={0.28} radius={0.045} color="#5f4a2b" />
      <Leaf position={[-0.24, 0.98, 0]} rotation={[0.35, 0.2, 0.65]} scale={0.5} color="#4b842f" />
    </group>
  );
}

function Tomato() {
  const geometry = useMemo(createTomatoGeometry, []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="tomato" />
      </mesh>
      <Calyx y={0.68} radius={0.3} color="#3f8b34" />
      <Stem position={[0, 0.82, 0]} length={0.2} radius={0.04} color="#3e7530" />
    </group>
  );
}

function Carrot() {
  const geometry = useMemo(createCarrotGeometry, []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="carrot" bumpScale={0.026} />
      </mesh>
      {[-0.34, -0.12, 0.1, 0.32].map((angle, index) => (
        <Leaf
          key={angle}
          position={[Math.sin(angle) * 0.12, 0.94, Math.cos(angle) * 0.08]}
          rotation={[0.18, angle, Math.sin(angle) * 0.55]}
          scale={0.55 + index * 0.03}
          color={index % 2 ? "#4c9434" : "#3d7e2b"}
        />
      ))}
    </group>
  );
}

function Broccoli() {
  const stalkGeometry = useMemo(() => cachedGeometry("broccoli-stalk", () => new THREE.CylinderGeometry(0.22, 0.32, 0.95, 16)), []);
  const floretGeometry = useMemo(createBumpySphereGeometry, []);
  const florets = useMemo(() => {
    const random = createRandom(73);
    return Array.from({ length: 24 }).map(() => {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * 0.55;
      return {
        position: [Math.cos(angle) * distance, 0.28 + random() * 0.42 + (0.6 - distance) * 0.32, Math.sin(angle) * distance] as Vec3,
        scale: 0.24 + random() * 0.15,
      };
    });
  }, []);
  return (
    <group>
      <mesh geometry={stalkGeometry} dispose={null} position={[0, -0.34, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#9dbb6d" roughness={0.86} />
      </mesh>
      {florets.map((floret, index) => (
        <mesh key={index} geometry={floretGeometry} dispose={null} position={floret.position} scale={floret.scale} castShadow receiveShadow>
          <meshStandardMaterial color={index % 3 === 0 ? "#4b8435" : index % 3 === 1 ? "#356b2b" : "#2d5f27"} roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}

function Cucumber() {
  const geometry = useMemo(createCucumberGeometry, []);
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="cucumber" bumpScale={0.028} />
      </mesh>
      <Stem position={[0, 1.25, 0]} length={0.12} radius={0.04} color="#3d6b2a" />
    </group>
  );
}

function Eggplant() {
  const geometry = useMemo(createEggplantGeometry, []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="eggplant" />
      </mesh>
      <Calyx y={0.95} radius={0.36} color="#397532" />
      <Stem position={[0, 1.12, 0]} length={0.24} radius={0.055} color="#3d6f2c" />
    </group>
  );
}

function Pepper() {
  const geometry = useMemo(createPepperGeometry, []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="pepper" />
      </mesh>
      <Stem position={[0, 0.84, 0]} length={0.34} radius={0.06} color="#3f7a2c" />
      <Leaf position={[0.19, 0.82, 0]} rotation={[0.2, 0.3, -0.6]} scale={0.4} color="#39742a" />
    </group>
  );
}

function Pear() {
  const geometry = useMemo(createPearGeometry, []);
  return (
    <group>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="pear" bumpScale={0.024} />
      </mesh>
      <Stem position={[0, 1.04, 0]} rotation={[0, 0, 0.12]} length={0.27} radius={0.045} />
      <Leaf position={[0.18, 1.12, 0]} rotation={[0.2, 0.2, -0.55]} scale={0.42} color="#4d832d" />
    </group>
  );
}

function Lemon() {
  const geometry = useMemo(createLemonGeometry, []);
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh geometry={geometry} dispose={null} castShadow receiveShadow>
        <ProduceMaterial kind="lemon" />
      </mesh>
      <mesh position={[-1.19, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color="#c3a719" roughness={0.7} />
      </mesh>
    </group>
  );
}

export function ProduceModel({ kind }: { kind: ProduceKind }) {
  switch (kind) {
    case "apple": return <Apple />;
    case "orange": return <Orange />;
    case "banana": return <Banana />;
    case "mango": return <Mango />;
    case "strawberry": return <Strawberry />;
    case "grapes": return <Grapes />;
    case "tomato": return <Tomato />;
    case "carrot": return <Carrot />;
    case "broccoli": return <Broccoli />;
    case "cucumber": return <Cucumber />;
    case "eggplant": return <Eggplant />;
    case "pepper": return <Pepper />;
    case "pear": return <Pear />;
    case "lemon": return <Lemon />;
  }
}
