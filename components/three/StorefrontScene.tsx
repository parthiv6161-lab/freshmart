"use client";

import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";

function makeRng(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  return { canvas, ctx };
}

function finishTexture(canvas: HTMLCanvasElement, repeat: [number, number]) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createStuccoTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const rng = makeRng(0x51ace);

  ctx.fillStyle = "#ece6da";
  ctx.fillRect(0, 0, size, size);

  const wash = ctx.createLinearGradient(0, 0, 0, size);
  wash.addColorStop(0, "rgba(255,255,255,0.34)");
  wash.addColorStop(0.55, "rgba(255,255,255,0.05)");
  wash.addColorStop(1, "rgba(137,127,108,0.17)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, size, size);

  for (let index = 0; index < 12000; index += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const bright = rng() > 0.48;
    ctx.fillStyle = bright
      ? `rgba(255,255,255,${0.035 + rng() * 0.09})`
      : `rgba(122,111,91,${0.02 + rng() * 0.07})`;
    const grain = 0.7 + rng() * 1.5;
    ctx.fillRect(x, y, grain, grain);
  }

  for (let index = 0; index < 22; index += 1) {
    const x = rng() * size;
    ctx.strokeStyle = `rgba(122,111,91,${0.012 + rng() * 0.025})`;
    ctx.lineWidth = 1 + rng() * 2.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 8, size * 0.34, x - 9, size * 0.7, x + 4, size);
    ctx.stroke();
  }

  return finishTexture(canvas, [2, 2]);
}

function createPaverTexture() {
  const size = 512;
  const cells = 8;
  const cell = size / cells;
  const { canvas, ctx } = makeCanvas(size, size);
  const rng = makeRng(0x9a17);

  ctx.fillStyle = "#a39d91";
  ctx.fillRect(0, 0, size, size);

  for (let row = 0; row < cells; row += 1) {
    for (let column = 0; column < cells; column += 1) {
      const x = column * cell;
      const y = row * cell;
      const shade = 176 + Math.floor(rng() * 24);
      ctx.fillStyle = `rgb(${shade},${shade - 4},${shade - 13})`;
      ctx.fillRect(x + 2, y + 2, cell - 3, cell - 3);
      ctx.fillStyle = `rgba(255,255,255,${0.04 + rng() * 0.06})`;
      ctx.fillRect(x + 2, y + 2, cell - 4, 2);
      ctx.fillStyle = "rgba(56,51,43,0.08)";
      ctx.fillRect(x + 2, y + cell - 4, cell - 4, 2);
    }
  }

  ctx.strokeStyle = "#787267";
  ctx.lineWidth = 2;
  for (let point = 0; point <= size; point += cell) {
    ctx.beginPath();
    ctx.moveTo(point, 0);
    ctx.lineTo(point, size);
    ctx.moveTo(0, point);
    ctx.lineTo(size, point);
    ctx.stroke();
  }

  for (let index = 0; index < 9000; index += 1) {
    const x = rng() * size;
    const y = rng() * size;
    ctx.fillStyle =
      rng() > 0.5
        ? `rgba(255,255,255,${0.02 + rng() * 0.06})`
        : `rgba(68,62,52,${0.02 + rng() * 0.06})`;
    ctx.fillRect(x, y, 1 + rng(), 1 + rng());
  }

  for (let index = 0; index < 7; index += 1) {
    const startX = rng() * size;
    const startY = rng() * size;
    ctx.strokeStyle = "rgba(65,59,49,0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX + (rng() - 0.5) * 70, startY + rng() * 45);
    ctx.lineTo(startX + (rng() - 0.5) * 110, startY + rng() * 90);
    ctx.stroke();
  }

  return finishTexture(canvas, [3, 3]);
}

function createRoofTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const rng = makeRng(0x71a1);

  ctx.fillStyle = "#575b5c";
  ctx.fillRect(0, 0, size, size);

  for (let index = 0; index < 14000; index += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const shade = 45 + Math.floor(rng() * 70);
    ctx.fillStyle = `rgba(${shade},${shade + 2},${shade + 3},${0.1 + rng() * 0.28})`;
    ctx.fillRect(x, y, 1 + rng() * 1.8, 1 + rng() * 1.8);
  }

  ctx.strokeStyle = "rgba(28,31,31,0.35)";
  ctx.lineWidth = 2;
  for (let point = 0; point <= size; point += 128) {
    ctx.beginPath();
    ctx.moveTo(point, 0);
    ctx.lineTo(point, size);
    ctx.moveTo(0, point);
    ctx.lineTo(size, point);
    ctx.stroke();
  }

  for (let index = 0; index < 10; index += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const radius = 14 + rng() * 44;
    const stain = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, "rgba(32,34,33,0.22)");
    stain.addColorStop(1, "rgba(32,34,33,0)");
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  return finishTexture(canvas, [4, 4]);
}

function measureSpaced(ctx: CanvasRenderingContext2D, text: string, spacing: number) {
  let width = 0;
  for (const character of text) {
    width += ctx.measureText(character).width + spacing;
  }
  return width - spacing;
}

function drawSpaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
) {
  let cursor = x;
  for (const character of text) {
    ctx.fillText(character, cursor, y);
    cursor += ctx.measureText(character).width + spacing;
  }
}

function createSignTexture() {
  const width = 1200;
  const height = 220;
  const { canvas, ctx } = makeCanvas(width, height);

  const iconRadius = 46;
  const gap = 34;
  ctx.font = '900 112px "Arial Black", Arial, sans-serif';
  ctx.textBaseline = "middle";
  const spacing = 10;
  const textWidth = measureSpaced(ctx, "FRESHMART", spacing);
  const totalWidth = textWidth + gap + iconRadius * 2;
  const startX = (width - totalWidth) / 2;
  const iconX = startX + iconRadius;
  const iconY = 96;
  const textX = startX + iconRadius * 2 + gap;

  ctx.beginPath();
  ctx.arc(iconX, iconY, iconRadius, 0, Math.PI * 2);
  ctx.fillStyle = "#BEF04A";
  ctx.fill();

  ctx.save();
  ctx.translate(iconX, iconY);
  ctx.rotate(-0.32);
  ctx.fillStyle = "#153B22";
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.bezierCurveTo(-31, 8, -23, -31, 19, -34);
  ctx.bezierCurveTo(25, -2, 16, 22, 0, 30);
  ctx.fill();
  ctx.strokeStyle = "#BEF04A";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(5, -20);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  drawSpaced(ctx, "FRESHMART", textX, iconY - 6, spacing);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.font = '700 25px Arial, sans-serif';
  const tagline = "FRESH · LOCAL · EVERY DAY";
  const taglineSpacing = 7;
  const taglineWidth = measureSpaced(ctx, tagline, taglineSpacing);
  ctx.fillStyle = "#D8F59A";
  drawSpaced(ctx, tagline, (width - taglineWidth) / 2, 178, taglineSpacing);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createCanopyLabelTexture() {
  const width = 700;
  const height = 140;
  const { canvas, ctx } = makeCanvas(width, height);
  ctx.textBaseline = "middle";
  ctx.font = '800 64px Arial, sans-serif';
  const text = "OPEN 24 HOURS";
  const spacing = 8;
  const textWidth = measureSpaced(ctx, text, spacing);
  ctx.fillStyle = "#D8F59A";
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  drawSpaced(ctx, text, (width - textWidth) / 2, height / 2 + 2, spacing);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

interface BuildingAssets {
  stucco: THREE.Texture;
  pavers: THREE.Texture;
  roof: THREE.Texture;
  sign: THREE.Texture;
  canopyLabel: THREE.Texture;
}

function createAssets(): BuildingAssets {
  return {
    stucco: createStuccoTexture(),
    pavers: createPaverTexture(),
    roof: createRoofTexture(),
    sign: createSignTexture(),
    canopyLabel: createCanopyLabelTexture(),
  };
}

function createMaterials(assets: BuildingAssets) {
  const wall = new THREE.MeshStandardMaterial({
    map: assets.stucco,
    bumpMap: assets.stucco,
    bumpScale: 0.022,
    color: "#ffffff",
    roughness: 0.87,
    metalness: 0.02,
  });
  const accent = new THREE.MeshStandardMaterial({
    color: "#1B4A2B",
    roughness: 0.38,
    metalness: 0.42,
  });
  const accentSoft = new THREE.MeshStandardMaterial({
    color: "#245C36",
    roughness: 0.52,
    metalness: 0.18,
  });
  const lime = new THREE.MeshStandardMaterial({
    color: "#BEF04A",
    emissive: "#7FBF2F",
    emissiveIntensity: 0.45,
    roughness: 0.32,
    metalness: 0.1,
  });
  const concrete = new THREE.MeshStandardMaterial({
    color: "#C8C1B3",
    roughness: 0.93,
    metalness: 0.02,
  });
  const lightConcrete = new THREE.MeshStandardMaterial({
    color: "#DDD6C8",
    roughness: 0.9,
    metalness: 0.02,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: "#2A302C",
    roughness: 0.34,
    metalness: 0.78,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: "#A4ACAA",
    roughness: 0.3,
    metalness: 0.82,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#D7ECEF",
    transparent: true,
    opacity: 0.3,
    roughness: 0.04,
    metalness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.5,
    ior: 1.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const glassDark = new THREE.MeshPhysicalMaterial({
    color: "#89AEB2",
    transparent: true,
    opacity: 0.46,
    roughness: 0.08,
    metalness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const paving = new THREE.MeshStandardMaterial({
    map: assets.pavers,
    color: "#ffffff",
    roughness: 0.87,
    metalness: 0.02,
  });
  const walkway = new THREE.MeshStandardMaterial({
    map: assets.pavers,
    color: "#EFE9DC",
    roughness: 0.92,
    metalness: 0.01,
  });
  const roof = new THREE.MeshStandardMaterial({
    map: assets.roof,
    bumpMap: assets.roof,
    bumpScale: 0.03,
    color: "#ffffff",
    roughness: 0.95,
    metalness: 0.03,
  });
  const interiorFloor = new THREE.MeshStandardMaterial({
    color: "#E8E2D5",
    roughness: 0.7,
    metalness: 0.04,
  });
  const shelf = new THREE.MeshStandardMaterial({
    color: "#F2EFE7",
    roughness: 0.62,
    metalness: 0.08,
  });
  const interiorWall = new THREE.MeshStandardMaterial({
    color: "#F1EADF",
    roughness: 0.82,
    metalness: 0.02,
  });
  const warmLight = new THREE.MeshStandardMaterial({
    color: "#FFF4D8",
    emissive: "#FFD79A",
    emissiveIntensity: 1.5,
    roughness: 0.4,
    toneMapped: false,
  });
  const coolLight = new THREE.MeshStandardMaterial({
    color: "#F2FAFF",
    emissive: "#D8F0FF",
    emissiveIntensity: 0.9,
    roughness: 0.4,
    toneMapped: false,
  });
  const sign = new THREE.MeshStandardMaterial({
    map: assets.sign,
    transparent: true,
    emissiveMap: assets.sign,
    emissive: "#ffffff",
    emissiveIntensity: 0.4,
    roughness: 0.42,
    metalness: 0.02,
    toneMapped: false,
  });
  const canopyLabel = new THREE.MeshStandardMaterial({
    map: assets.canopyLabel,
    transparent: true,
    emissiveMap: assets.canopyLabel,
    emissive: "#ffffff",
    emissiveIntensity: 0.55,
    roughness: 0.38,
    toneMapped: false,
  });
  const soil = new THREE.MeshStandardMaterial({
    color: "#4E3D2A",
    roughness: 0.98,
    metalness: 0,
  });
  const productMaterials = [
    "#D95543",
    "#E9A23B",
    "#F0D451",
    "#67A45A",
    "#4D90C4",
    "#B16CBF",
    "#E37F57",
    "#F4F0E6",
  ].map(
    (color) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.56, metalness: 0.04 }),
  );
  const foliageMaterials = ["#2F6336", "#3F7A42", "#4F8A4B", "#5F9B52"].map(
    (color) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 }),
  );
  const fruitMaterials = ["#D44E3E", "#E9A23B", "#7AB64C", "#C94356"].map(
    (color) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.03 }),
  );
  const solar = new THREE.MeshStandardMaterial({
    color: "#223D57",
    roughness: 0.24,
    metalness: 0.72,
  });

  return {
    wall,
    accent,
    accentSoft,
    lime,
    concrete,
    lightConcrete,
    darkMetal,
    steel,
    glass,
    glassDark,
    paving,
    walkway,
    roof,
    interiorFloor,
    shelf,
    interiorWall,
    warmLight,
    coolLight,
    sign,
    canopyLabel,
    soil,
    productMaterials,
    foliageMaterials,
    fruitMaterials,
    solar,
  };
}

type BuildingMaterials = ReturnType<typeof createMaterials>;

function Plaza({ materials }: { materials: BuildingMaterials }) {
  return (
    <group>
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[5.58, 5.44, 0.24, 80]} />
        <meshStandardMaterial color="#888378" roughness={0.96} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[5.58, 80]} />
        <primitive object={materials.paving} attach="material" />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[5.62, 0.11, 10, 80]} />
        <primitive object={materials.concrete} attach="material" />
      </mesh>
      <mesh position={[0, 0.205, 3.95]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 0.06, 2.3]} />
        <primitive object={materials.walkway} attach="material" />
      </mesh>
      <mesh position={[0, 0.245, 2.63]} castShadow receiveShadow>
        <boxGeometry args={[4.0, 0.16, 0.55]} />
        <primitive object={materials.lightConcrete} attach="material" />
      </mesh>
      <mesh position={[0, 0.365, 2.35]} castShadow receiveShadow>
        <boxGeometry args={[4.0, 0.16, 0.45]} />
        <primitive object={materials.lightConcrete} attach="material" />
      </mesh>
    </group>
  );
}

function Interior({
  materials,
  mobile,
}: {
  materials: BuildingMaterials;
  mobile: boolean;
}) {
  const shelfUnits = mobile ? [-1.7, 1.7] : [-2.05, 0, 2.05];
  const shelfHeights = [0.3, 0.74, 1.18, 1.62];
  const productsPerShelf = mobile ? 4 : 6;

  return (
    <group>
      <mesh position={[0, 0.58, -0.2]} receiveShadow>
        <boxGeometry args={[6.2, 0.05, 4.4]} />
        <primitive object={materials.interiorFloor} attach="material" />
      </mesh>
      <mesh position={[0, 2.35, -2.375]}>
        <boxGeometry args={[6.0, 3.2, 0.05]} />
        <primitive object={materials.interiorWall} attach="material" />
      </mesh>

      {shelfUnits.map((x, unitIndex) => (
        <group key={x} position={[x, 0.62, -2.0]}>
          <mesh position={[0, 1.15, -0.24]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 2.2, 0.07]} />
            <primitive object={materials.interiorWall} attach="material" />
          </mesh>
          {shelfHeights.map((height, shelfIndex) => (
            <group key={height}>
              <mesh position={[0, height, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.5, 0.05, 0.5]} />
                <primitive object={materials.shelf} attach="material" />
              </mesh>
              {Array.from({ length: productsPerShelf }).map((_, productIndex) => {
                const productHeight = 0.14 + ((shelfIndex + productIndex) % 3) * 0.045;
                return (
                  <mesh
                    key={productIndex}
                    position={[
                      -0.56 + (productIndex * 1.12) / Math.max(productsPerShelf - 1, 1),
                      height + 0.03 + productHeight / 2,
                      0.04,
                    ]}
                    castShadow
                  >
                    <boxGeometry args={[0.17, productHeight, 0.29]} />
                    <primitive
                      object={
                        materials.productMaterials[
                          (unitIndex * 5 + shelfIndex * 3 + productIndex) %
                            materials.productMaterials.length
                        ]
                      }
                      attach="material"
                    />
                  </mesh>
                );
              })}
            </group>
          ))}
        </group>
      ))}

      <group position={[2.15, 0.62, 0.85]}>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.35, 0.92, 0.62]} />
          <primitive object={materials.lightConcrete} attach="material" />
        </mesh>
        <mesh position={[0, 0.98, 0]} castShadow>
          <boxGeometry args={[1.45, 0.06, 0.7]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        <mesh position={[-0.2, 1.18, -0.08]} castShadow>
          <boxGeometry args={[0.42, 0.34, 0.36]} />
          <primitive object={materials.accent} attach="material" />
        </mesh>
      </group>

      <group position={[-2.05, 0.62, 0.82]}>
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.54, 0.8]} />
          <primitive object={materials.accentSoft} attach="material" />
        </mesh>
        {Array.from({ length: 12 }).map((_, index) => (
          <mesh
            key={index}
            position={[
              -0.5 + (index % 4) * 0.33,
              0.58 + (index % 2) * 0.03,
              -0.2 + Math.floor(index / 4) * 0.24,
            ]}
            castShadow
          >
            <sphereGeometry args={[0.11, 12, 10]} />
            <primitive
              object={materials.fruitMaterials[index % materials.fruitMaterials.length]}
              attach="material"
            />
          </mesh>
        ))}
      </group>

      {[-1.9, 0, 1.9].map((x) => (
        <mesh key={x} position={[x, 3.55, -0.7]}>
          <boxGeometry args={[0.16, 0.045, 3.5]} />
          <primitive object={materials.coolLight} attach="material" />
        </mesh>
      ))}
      <pointLight position={[-1.35, 3.1, 0.35]} intensity={7} distance={6.5} color="#FFE4B8" />
      <pointLight position={[1.35, 3.1, 0.35]} intensity={7} distance={6.5} color="#FFE4B8" />
    </group>
  );
}

function RoofDetails({
  materials,
  mobile,
}: {
  materials: BuildingMaterials;
  mobile: boolean;
}) {
  const parapets = [
    { position: [0, 4.98, 2.24], size: [7.0, 0.46, 0.18] },
    { position: [0, 4.98, -2.64], size: [7.0, 0.46, 0.18] },
    { position: [-3.41, 4.98, -0.2], size: [0.18, 0.46, 5.0] },
    { position: [3.41, 4.98, -0.2], size: [0.18, 0.46, 5.0] },
  ] as const;
  const copings = [
    { position: [0, 5.22, 2.24], size: [7.06, 0.06, 0.22] },
    { position: [0, 5.22, -2.64], size: [7.06, 0.06, 0.22] },
    { position: [-3.41, 5.22, -0.2], size: [0.22, 0.06, 5.06] },
    { position: [3.41, 5.22, -0.2], size: [0.22, 0.06, 5.06] },
  ] as const;

  return (
    <group>
      <mesh position={[0, 4.66, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[7.0, 0.22, 5.0]} />
        <primitive object={materials.roof} attach="material" />
      </mesh>

      {parapets.map((parapet) => (
        <mesh
          key={`${parapet.position[0]}-${parapet.position[2]}`}
          position={[parapet.position[0], parapet.position[1], parapet.position[2]]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[parapet.size[0], parapet.size[1], parapet.size[2]]} />
          <primitive object={materials.wall} attach="material" />
        </mesh>
      ))}

      {copings.map((coping) => (
        <mesh
          key={`coping-${coping.position[0]}-${coping.position[2]}`}
          position={[coping.position[0], coping.position[1], coping.position[2]]}
          castShadow
        >
          <boxGeometry args={[coping.size[0], coping.size[1], coping.size[2]]} />
          <primitive object={materials.accent} attach="material" />
        </mesh>
      ))}

      <group position={[-1.85, 4.77, -0.55]}>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 0.08, 1.08]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.68, 0.96]} />
          <primitive object={materials.steel} attach="material" />
        </mesh>
        <mesh position={[0, 0.79, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.1, 24]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        {[0, 1, 2, 3].map((blade) => (
          <mesh
            key={blade}
            position={[0, 0.85, 0]}
            rotation={[0, (blade * Math.PI) / 2, 0]}
          >
            <boxGeometry args={[0.56, 0.02, 0.08]} />
            <primitive object={materials.steel} attach="material" />
          </mesh>
        ))}
        {[-0.34, -0.12, 0.12, 0.34].map((x) => (
          <mesh key={x} position={[x, 0.42, 0.49]}>
            <boxGeometry args={[0.035, 0.5, 0.02]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        ))}
      </group>

      <group position={[1.75, 4.73, -1.35]}>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.08, 0.92]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.5, 0.8]} />
          <primitive object={materials.steel} attach="material" />
        </mesh>
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.08, 20]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        {[-0.22, -0.07, 0.08, 0.23].map((x) => (
          <mesh key={x} position={[x, 0.33, 0.41]}>
            <boxGeometry args={[0.03, 0.38, 0.02]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        ))}
      </group>

      <group position={[0.55, 4.9, -0.65]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.5, 1.6]} />
          <primitive object={materials.steel} attach="material" />
        </mesh>
        {[-0.6, 0.6].map((z) => (
          <mesh key={z} position={[0, -0.3, z]}>
            <boxGeometry args={[0.28, 0.12, 0.22]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        ))}
      </group>

      <group position={[-0.85, 4.79, 0.55]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.16, 1.0]} />
          <primitive object={materials.accent} attach="material" />
        </mesh>
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[1.4, 0.06, 0.85]} />
          <primitive object={materials.glassDark} attach="material" />
        </mesh>
      </group>

      <group position={[2.35, 4.8, -0.15]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.14, 0.92]} />
          <primitive object={materials.accent} attach="material" />
        </mesh>
        <mesh position={[0, 0.11, 0]} castShadow>
          <boxGeometry args={[1.38, 0.06, 0.78]} />
          <primitive object={materials.glassDark} attach="material" />
        </mesh>
      </group>

      {!mobile && (
        <group position={[-1.55, 4.86, -1.75]} rotation={[-0.3, 0.14, 0]}>
          {[-0.92, 0, 0.92].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.84, 0.05, 0.58]} />
                <primitive object={materials.solar} attach="material" />
              </mesh>
              <mesh position={[0, 0.03, 0]}>
                <boxGeometry args={[0.8, 0.01, 0.54]} />
                <meshStandardMaterial color="#3E678A" roughness={0.22} metalness={0.68} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      <group position={[2.55, 4.78, 1.25]}>
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.06, 0.8]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.22, 0.68]} />
          <primitive object={materials.steel} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

function Building({
  materials,
  mobile,
}: {
  materials: BuildingMaterials;
  mobile: boolean;
}) {
  const mullions = [-3.16, -2.28, -1.4, 1.4, 2.28, 3.16];
  const glassPanels = [-2.67, -1.83, 1.83, 2.67];

  return (
    <group>
      <mesh position={[0, 0.35, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[6.9, 0.4, 4.9]} />
        <primitive object={materials.concrete} attach="material" />
      </mesh>

      <mesh position={[0, 2.55, -2.375]} castShadow receiveShadow>
        <boxGeometry args={[6.6, 4.0, 0.25]} />
        <primitive object={materials.wall} attach="material" />
      </mesh>
      {[-3.175, 3.175].map((x) => (
        <mesh key={x} position={[x, 2.55, -0.2]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 4.0, 4.6]} />
          <primitive object={materials.wall} attach="material" />
        </mesh>
      ))}

      <mesh position={[0, 4.05, 1.98]} castShadow receiveShadow>
        <boxGeometry args={[6.75, 1.0, 0.3]} />
        <primitive object={materials.wall} attach="material" />
      </mesh>

      {glassPanels.map((x) => (
        <mesh key={x} position={[x, 2.05, 2.035]}>
          <boxGeometry args={[0.8, 3.0, 0.035]} />
          <primitive object={materials.glass} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, 3.33, 2.035]}>
        <boxGeometry args={[2.7, 0.44, 0.035]} />
        <primitive object={materials.glass} attach="material" />
      </mesh>

      {mullions.map((x) => (
        <mesh key={`mullion-${x}`} position={[x, 2.05, 2.06]} castShadow>
          <boxGeometry args={[0.09, 3.0, 0.14]} />
          <primitive object={materials.accent} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, 2.66, 2.06]}>
        <boxGeometry args={[6.5, 0.06, 0.12]} />
        <primitive object={materials.accent} attach="material" />
      </mesh>
      <mesh position={[0, 3.55, 2.05]} castShadow>
        <boxGeometry args={[6.75, 0.16, 0.26]} />
        <primitive object={materials.accent} attach="material" />
      </mesh>
      <mesh position={[0, 0.62, 2.03]}>
        <boxGeometry args={[6.75, 0.14, 0.24]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      <mesh position={[0, 3.575, 2.135]}>
        <boxGeometry args={[6.5, 0.035, 0.02]} />
        <primitive object={materials.lime} attach="material" />
      </mesh>

      {[-1.36, 1.36].map((x) => (
        <mesh key={`door-post-${x}`} position={[x, 1.85, 2.11]} castShadow>
          <boxGeometry args={[0.1, 2.55, 0.18]} />
          <primitive object={materials.accent} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, 3.08, 2.11]} castShadow>
        <boxGeometry args={[2.8, 0.12, 0.18]} />
        <primitive object={materials.accent} attach="material" />
      </mesh>
      <mesh position={[0, 0.585, 2.11]}>
        <boxGeometry args={[2.8, 0.07, 0.2]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>
      {[-0.63, 0.63].map((x) => (
        <group key={`door-${x}`}>
          <mesh position={[x, 1.83, 2.14]}>
            <boxGeometry args={[1.16, 2.4, 0.04]} />
            <primitive object={materials.glass} attach="material" />
          </mesh>
          <mesh position={[x + (x < 0 ? 0.5 : -0.5), 1.82, 2.18]}>
            <boxGeometry args={[0.035, 1.05, 0.035]} />
            <primitive object={materials.steel} attach="material" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.19, 2.06]}>
        <boxGeometry args={[0.24, 0.08, 0.1]} />
        <primitive object={materials.darkMetal} attach="material" />
      </mesh>

      <RoundedBox
        args={[4.3, 0.16, 1.15]}
        radius={0.055}
        smoothness={4}
        position={[0, 3.44, 2.68]}
        castShadow
        receiveShadow
        material={materials.accent}
      />
      <mesh position={[0, 3.36, 3.23]} castShadow>
        <boxGeometry args={[4.3, 0.56, 0.12]} />
        <primitive object={materials.accent} attach="material" />
      </mesh>
      <mesh position={[0, 3.36, 3.295]} castShadow>
        <boxGeometry args={[4.18, 0.48, 0.02]} />
        <primitive object={materials.accentSoft} attach="material" />
      </mesh>
      <mesh position={[0, 3.36, 3.307]}>
        <planeGeometry args={[2.35, 0.47]} />
        <primitive object={materials.canopyLabel} attach="material" />
      </mesh>
      <mesh position={[0, 3.09, 3.3]}>
        <boxGeometry args={[4.16, 0.03, 0.03]} />
        <primitive object={materials.lime} attach="material" />
      </mesh>
      {[-1.35, 0, 1.35].map((x) => (
        <mesh key={`canopy-light-${x}`} position={[x, 3.3, 2.68]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.03, 16]} />
          <primitive object={materials.warmLight} attach="material" />
        </mesh>
      ))}

      <RoundedBox
        args={[4.55, 0.84, 0.16]}
        radius={0.07}
        smoothness={4}
        position={[0, 4.07, 2.19]}
        castShadow
        receiveShadow
        material={materials.accent}
      />
      <mesh position={[0, 4.07, 2.276]}>
        <planeGeometry args={[4.44, 0.814]} />
        <primitive object={materials.sign} attach="material" />
      </mesh>
      {[-2.62, -2.87, -3.12, 2.62, 2.87, 3.12].map((x) => (
        <mesh key={`fin-${x}`} position={[x, 4.05, 2.145]} castShadow>
          <boxGeometry args={[0.055, 0.68, 0.035]} />
          <primitive object={materials.accentSoft} attach="material" />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <group key={`side-window-${side}`} position={[side * 3.315, 2.3, -0.35]}>
          <mesh>
            <boxGeometry args={[0.05, 1.45, 2.55]} />
            <primitive object={materials.glassDark} attach="material" />
          </mesh>
          {[-1.3, 1.3].map((z) => (
            <mesh key={z} position={[0, 0, z]} castShadow>
              <boxGeometry args={[0.08, 1.55, 0.08]} />
              <primitive object={materials.accent} attach="material" />
            </mesh>
          ))}
          <mesh position={[0, 0.76, 0]} castShadow>
            <boxGeometry args={[0.08, 0.08, 2.68]} />
            <primitive object={materials.accent} attach="material" />
          </mesh>
          <mesh position={[0, -0.76, 0]} castShadow>
            <boxGeometry args={[0.08, 0.08, 2.68]} />
            <primitive object={materials.accent} attach="material" />
          </mesh>
          <mesh position={[0, -0.86, 0]}>
            <boxGeometry args={[0.12, 0.08, 2.76]} />
            <primitive object={materials.lightConcrete} attach="material" />
          </mesh>
        </group>
      ))}

      <group position={[1.4, 1.68, -2.515]}>
        <mesh castShadow>
          <boxGeometry args={[1.0, 2.2, 0.06]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        <mesh position={[0, 0.5, -0.035]}>
          <boxGeometry args={[0.68, 0.6, 0.02]} />
          <primitive object={materials.steel} attach="material" />
        </mesh>
      </group>
      <mesh position={[1.4, 2.93, -2.62]} castShadow>
        <boxGeometry args={[1.35, 0.08, 0.55]} />
        <primitive object={materials.accent} attach="material" />
      </mesh>
      <group position={[-1.45, 1.7, -2.515]}>
        <mesh>
          <boxGeometry args={[0.95, 0.62, 0.06]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
        {[-0.22, -0.07, 0.08, 0.23].map((y) => (
          <mesh key={y} position={[0, y, -0.04]}>
            <boxGeometry args={[0.84, 0.025, 0.02]} />
            <primitive object={materials.steel} attach="material" />
          </mesh>
        ))}
      </group>
      <mesh position={[-0.95, 3.5, -2.515]}>
        <boxGeometry args={[2.0, 0.9, 0.05]} />
        <primitive object={materials.accentSoft} attach="material" />
      </mesh>
      <mesh position={[0.35, 3.5, -2.515]}>
        <boxGeometry args={[0.72, 0.62, 0.05]} />
        <primitive object={materials.glassDark} attach="material" />
      </mesh>

      {[
        [-3.36, 2.14],
        [3.36, 2.14],
        [-3.36, -2.55],
        [3.36, -2.55],
      ].map(([x, z]) => (
        <mesh key={`pipe-${x}-${z}`} position={[x, 2.55, z]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 4.0, 12]} />
          <primitive object={materials.darkMetal} attach="material" />
        </mesh>
      ))}

      {[
        [-3.32, 3.15, 1.5],
        [3.32, 3.15, 1.5],
        [-3.32, 3.15, -2.1],
        [3.32, 3.15, -2.1],
      ].map(([x, y, z]) => (
        <group key={`sconce-${x}-${z}`} position={[x, y, z]}>
          <mesh>
            <boxGeometry args={[0.05, 0.28, 0.12]} />
            <primitive object={materials.warmLight} attach="material" />
          </mesh>
          <mesh position={[x > 0 ? -0.04 : 0.04, 0, 0]}>
            <boxGeometry args={[0.04, 0.34, 0.16]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
        </group>
      ))}

      <Interior materials={materials} mobile={mobile} />
    </group>
  );
}

function Tree({
  position,
  materials,
  scale = 1,
}: {
  position: [number, number, number];
  materials: BuildingMaterials;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.44, 0.24, 18]} />
        <primitive object={materials.concrete} attach="material" />
      </mesh>
      <mesh position={[0, 0.37, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.04, 18]} />
        <primitive object={materials.soil} attach="material" />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 1.1, 10]} />
        <primitive object={materials.soil} attach="material" />
      </mesh>
      {[
        [0, 1.75, 0, 0.52],
        [-0.32, 1.58, 0.1, 0.38],
        [0.33, 1.62, -0.08, 0.4],
        [0.1, 2.02, 0.22, 0.34],
        [-0.15, 1.95, -0.28, 0.33],
        [0.04, 2.22, -0.03, 0.3],
      ].map(([x, y, z, radius], index) => (
        <mesh
          key={index}
          position={[x, y, z]}
          scale={[radius, radius * 1.12, radius]}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[1, 12, 10]} />
          <primitive
            object={materials.foliageMaterials[index % materials.foliageMaterials.length]}
            attach="material"
          />
        </mesh>
      ))}
    </group>
  );
}

function Hedge({
  position,
  materials,
  width = 1,
}: {
  position: [number, number, number];
  materials: BuildingMaterials;
  width?: number;
}) {
  const count = Math.max(3, Math.round(width * 5));
  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, index) => {
        const offset = (index / Math.max(count - 1, 1) - 0.5) * width;
        const radius = 0.16 + (index % 3) * 0.025;
        return (
          <mesh
            key={index}
            position={[offset, 0.16 + (index % 2) * 0.035, (index % 2 ? 1 : -1) * 0.06]}
            scale={[radius, radius * 0.9, radius]}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[1, 10, 8]} />
            <primitive
              object={materials.foliageMaterials[(index + 1) % materials.foliageMaterials.length]}
              attach="material"
            />
          </mesh>
        );
      })}
    </group>
  );
}

function Landscaping({ materials }: { materials: BuildingMaterials }) {
  return (
    <group>
      {[-2.95, 2.95].map((x) => (
        <group key={`planter-${x}`} position={[x, 0, 3.02]}>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.44, 0.68]} />
            <primitive object={materials.lightConcrete} attach="material" />
          </mesh>
          <mesh position={[0, 0.59, 0]}>
            <boxGeometry args={[0.9, 0.04, 0.55]} />
            <primitive object={materials.soil} attach="material" />
          </mesh>
          <Hedge position={[0, 0.58, 0]} materials={materials} width={0.82} />
        </group>
      ))}

      <Tree position={[-4.25, 0.1, 0.55]} materials={materials} scale={1.05} />
      <Tree position={[4.25, 0.1, 0.15]} materials={materials} scale={0.92} />
      <Tree position={[-3.9, 0.1, -3.15]} materials={materials} scale={0.82} />
      <Tree position={[4.0, 0.1, -3.05]} materials={materials} scale={0.76} />

      <Hedge position={[-4.35, 0.16, -1.55]} materials={materials} width={0.95} />
      <Hedge position={[4.35, 0.16, -1.85]} materials={materials} width={0.8} />
      <Hedge position={[-1.4, 0.16, -4.45]} materials={materials} width={1.5} />
      <Hedge position={[1.55, 0.16, -4.45]} materials={materials} width={1.4} />

      {[
        [-1.62, 3.28],
        [1.62, 3.28],
        [-1.62, 4.45],
        [1.62, 4.45],
      ].map(([x, z]) => (
        <group key={`bollard-${x}-${z}`} position={[x, 0.2, z]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.075, 0.6, 12]} />
            <primitive object={materials.darkMetal} attach="material" />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.067, 0.067, 0.035, 12]} />
            <primitive object={materials.lime} attach="material" />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow>
            <sphereGeometry args={[0.07, 10, 8]} />
            <primitive object={materials.steel} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StoreModel({
  materials,
  mobile,
}: {
  materials: BuildingMaterials;
  mobile: boolean;
}) {
  return (
    <group>
      <Plaza materials={materials} />
      <Building materials={materials} mobile={mobile} />
      <RoofDetails materials={materials} mobile={mobile} />
      <Landscaping materials={materials} />
    </group>
  );
}

function SceneLighting({ mobile }: { mobile: boolean }) {
  const shadowSize = mobile ? 1024 : 2048;

  return (
    <>
      <ambientLight intensity={0.52} />
      <hemisphereLight args={["#FFF8EA", "#7E7868", 0.72]} />
      <directionalLight
        position={[8, 14, 10]}
        intensity={2.3}
        color="#FFF1D8"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={0.5}
        shadow-camera-far={38}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-radius={3}
      />
      <directionalLight position={[-7, 8, -6]} intensity={0.5} color="#CFE4FF" />
      <pointLight
        position={[0, 3.02, 2.95]}
        intensity={11}
        distance={7.5}
        decay={2}
        color="#FFDCA0"
      />
      <pointLight
        position={[-6, 3.4, -2]}
        intensity={5}
        distance={8}
        decay={2}
        color="#DCEBBC"
      />
      <Environment
        resolution={mobile ? 128 : 256}
        frames={1}
        environmentIntensity={0.78}
      >
        <Lightformer
          form="rect"
          intensity={3}
          color="#FFF8EC"
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#D9ECFF"
          position={[-6, 3, 4]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[7, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#FFEDD0"
          position={[6, 2.5, 4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          color="#FFFFFF"
          position={[0, 2, -7]}
          scale={[8, 5, 1]}
        />
      </Environment>
    </>
  );
}

export default function StorefrontScene() {
  const [quality] = useState(() => {
    if (typeof window === "undefined") {
      return { mobile: false, reducedMotion: false };
    }
    return {
      mobile:
        window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 640,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  });
  const assets = useMemo(() => createAssets(), []);
  const materials = useMemo(() => createMaterials(assets), [assets]);

  useEffect(
    () => () => {
      Object.values(materials).forEach((value) => {
        if (Array.isArray(value)) {
          value.forEach((entry) => entry.dispose());
          return;
        }
        value.dispose();
      });
      Object.values(assets).forEach((texture) => texture.dispose());
    },
    [assets, materials],
  );

  return (
    <Canvas
      shadows="soft"
      dpr={quality.mobile ? [1, 1.3] : [1, 1.75]}
      camera={{ position: [9.6, 5.8, 13.0], fov: 42, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.06;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.setClearColor(0x000000, 0);
      }}
    >
      <SceneLighting mobile={quality.mobile} />
      <StoreModel materials={materials} mobile={quality.mobile} />
      <ContactShadows
        position={[0, 0.2, 0]}
        opacity={0.48}
        scale={11.4}
        blur={2.5}
        far={4.5}
        resolution={quality.mobile ? 512 : 1024}
        frames={1}
        color="#25271F"
      />
      <OrbitControls
        makeDefault
        target={[0, 2.45, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.07}
        autoRotate={!quality.reducedMotion}
        autoRotateSpeed={quality.mobile ? 0.45 : 0.6}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 2.2}
      />
    </Canvas>
  );
}
