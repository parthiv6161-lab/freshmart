"use client";

import { useEffect, useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { inputState } from "@/lib/inputState";

function createTileTexture(ceiling = false): THREE.CanvasTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = ceiling ? "#F8F4EA" : "#E9E2D5";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = ceiling ? "#DED7C9" : "#D1C7B4";
  ctx.lineWidth = 3;
  for (let offset = 0; offset <= 256; offset += 128) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset, 256);
    ctx.moveTo(0, offset);
    ctx.lineTo(256, offset);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 1;
  for (let offset = 3; offset <= 256; offset += 128) {
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset, 256);
    ctx.moveTo(0, offset);
    ctx.lineTo(256, offset);
    ctx.stroke();
  }
  for (let index = 0; index < 420; index += 1) {
    const x = (index * 73) % 256;
    const y = (index * 137) % 256;
    ctx.fillStyle = index % 3 === 0 ? "rgba(90,76,54,0.045)" : "rgba(255,255,255,0.18)";
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 24);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function HangingSign({
  z,
  left,
  right,
}: {
  z: number;
  left: string;
  right: string;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.7 + z) * 0.004;
  });

  return (
    <group ref={group} position={[0, 4.35, z]}>
      {[-1.65, 1.65].map((x) => (
        <mesh key={x} position={[x, 0.82, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.65, 8]} />
          <meshStandardMaterial color="#66736B" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[4.1, 0.58, 0.1]} />
        <meshStandardMaterial color="#F7F3EA" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0, 0.055]}>
        <boxGeometry args={[4, 0.48, 0.02]} />
        <meshStandardMaterial color="#194A29" roughness={0.6} />
      </mesh>
      <Html
        center
        position={[-0.95, 0, 0.075]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div className="whitespace-nowrap rounded-full bg-[#194A29]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#BEF04A]">
          {left}
        </div>
      </Html>
      <Html
        center
        position={[0.95, 0, 0.075]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div className="whitespace-nowrap rounded-full bg-[#194A29]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFFDF7]">
          {right}
        </div>
      </Html>
    </group>
  );
}

function Plant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.29, 0.22, 0.52, 18]} />
        <meshStandardMaterial color="#A66F45" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.53, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.29, 0.05, 18]} />
        <meshStandardMaterial color="#6E4B32" roughness={0.9} />
      </mesh>
      {Array.from({ length: 9 }).map((_, index) => {
        const angle = (index / 9) * Math.PI * 2;
        const height = 0.82 + (index % 3) * 0.1;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.18, height, Math.sin(angle) * 0.18]}
            rotation={[0.3, angle, 0.24]}
            scale={[0.1, 0.44 + (index % 2) * 0.08, 0.035]}
            castShadow
          >
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial color={index % 2 ? "#4B8A48" : "#6DAB55"} roughness={0.86} />
          </mesh>
        );
      })}
    </group>
  );
}

function CheckoutCounter({ onOpenCart }: { onOpenCart: () => void }) {
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (performance.now() < inputState.suppressProductClickUntil) return;
    event.stopPropagation();
    onOpenCart();
  };

  return (
    <group
      position={[0, 0, 14.2]}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.9, 1.1]} />
        <meshStandardMaterial color="#C9B89D" roughness={0.75} />
      </mesh>
      <mesh position={[-0.9, 0.96, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.7, 0.08, 0.95]} />
        <meshStandardMaterial color="#37423D" roughness={0.8} />
      </mesh>
      {Array.from({ length: 13 }).map((_, index) => (
        <mesh key={index} position={[-2.16 + index * 0.21, 1.01, 0]}>
          <boxGeometry args={[0.015, 0.01, 0.92]} />
          <meshStandardMaterial color="#5A6660" roughness={0.72} />
        </mesh>
      ))}
      <mesh position={[1.25, 1.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.35, 0.09, 0.95]} />
        <meshStandardMaterial color="#E6DED0" roughness={0.7} />
      </mesh>
      <mesh position={[1.35, 1.25, -0.08]} castShadow>
        <boxGeometry args={[0.68, 0.42, 0.62]} />
        <meshStandardMaterial color="#225E33" roughness={0.5} />
      </mesh>
      <mesh position={[1.35, 1.48, 0.24]} rotation={[-0.38, 0, 0]} castShadow>
        <boxGeometry args={[0.54, 0.32, 0.055]} />
        <meshStandardMaterial color="#DCE8DD" emissive="#365D42" emissiveIntensity={0.16} roughness={0.28} />
      </mesh>
      <mesh position={[0, 1.74, 0]}>
        <boxGeometry args={[1.8, 0.05, 0.06]} />
        <meshStandardMaterial color="#66736B" metalness={0.65} roughness={0.4} />
      </mesh>
      <Html
        center
        position={[0, 1.86, 0]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "auto" }}
      >
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenCart}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              onOpenCart();
            }
          }}
          className="cursor-pointer whitespace-nowrap rounded-full bg-[#BEF04A] px-4 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#123A20] shadow-lg transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.04] active:scale-100"
        >
          Checkout
        </div>
      </Html>
    </group>
  );
}

function EntranceArch() {
  return (
    <group position={[0, 0, 15.2]}>
      {[-5.2, 5.2].map((x) => (
        <mesh key={x} position={[x, 2.25, 0]} castShadow>
          <boxGeometry args={[0.5, 4.5, 0.55]} />
          <meshStandardMaterial color="#194A29" roughness={0.65} />
        </mesh>
      ))}
      <mesh position={[0, 4.45, 0]} castShadow>
        <boxGeometry args={[10.8, 0.75, 0.6]} />
        <meshStandardMaterial color="#194A29" roughness={0.65} />
      </mesh>
      <Html
        center
        position={[0, 4.45, 0.35]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div className="whitespace-nowrap rounded-lg bg-[#194A29] px-3 py-1 text-[12px] font-black uppercase tracking-[0.24em] text-[#BEF04A] shadow-lg">
          Freshmart
        </div>
      </Html>
      {[-2.7, 2.7].map((x) => (
        <mesh key={x} position={[x, 1.7, 0]}>
          <boxGeometry args={[4.3, 3.2, 0.045]} />
          <meshStandardMaterial color="#C9DED7" transparent opacity={0.24} roughness={0.12} metalness={0.18} />
        </mesh>
      ))}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[10, 0.08, 0.62]} />
        <meshStandardMaterial color="#BEF04A" roughness={0.55} />
      </mesh>
    </group>
  );
}

export function SupermarketEnvironment({ onOpenCart }: { onOpenCart: () => void }) {
  const floorTexture = useMemo(() => createTileTexture(), []);
  const ceilingTexture = useMemo(() => createTileTexture(true), []);
  const aislePairs = [
    { z: 8, left: "Fruits", right: "Vegetables" },
    { z: 2, left: "Drinks", right: "Ice Cream" },
    { z: -4, left: "Snacks", right: "Dairy" },
    { z: -10, left: "Eggs", right: "Bakery" },
    { z: -16, left: "Groceries", right: "Meat" },
    { z: -22, left: "Household", right: "Exit" },
  ];

  useEffect(
    () => () => {
      floorTexture?.dispose();
      ceilingTexture?.dispose();
    },
    [floorTexture, ceilingTexture],
  );

  return (
    <group>
      <ambientLight intensity={0.42} />
      <hemisphereLight args={["#FFF6DF", "#817A6A", 0.62]} />
      <directionalLight
        position={[7, 14, 10]}
        intensity={1.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0004}
      />
      {[10, 2, -6, -14, -22].map((z) => (
        <pointLight key={z} position={[0, 5.35, z]} intensity={15} distance={17} color="#FFE8C0" />
      ))}

      <mesh
        name="store-floor"
        userData={{ walkableFloor: true }}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, -5]}
        receiveShadow
      >
        <planeGeometry args={[24, 48]} />
        <meshStandardMaterial
          map={floorTexture ?? undefined}
          color={floorTexture ? "#FFFFFF" : "#E9E2D5"}
          roughness={0.82}
          metalness={0.02}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6.1, -5]}>
        <planeGeometry args={[24, 48]} />
        <meshStandardMaterial
          map={ceilingTexture ?? undefined}
          color={ceilingTexture ? "#FFFFFF" : "#F8F4EA"}
          roughness={0.98}
          side={THREE.DoubleSide}
        />
      </mesh>

      {[-11.6, 11.6].map((x) => (
        <group key={x}>
          <mesh position={[x, 3, -5]} receiveShadow>
            <boxGeometry args={[0.35, 6, 48]} />
            <meshStandardMaterial color="#E4DACA" roughness={0.95} />
          </mesh>
          <mesh position={[x + (x < 0 ? 0.19 : -0.19), 0.16, -5]} receiveShadow>
            <boxGeometry args={[0.08, 0.32, 48]} />
            <meshStandardMaterial color="#C4B69E" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3, -29]} receiveShadow>
        <boxGeometry args={[23.5, 6, 0.35]} />
        <meshStandardMaterial color="#DED3C0" roughness={0.95} />
      </mesh>
      <mesh position={[0, 3, 19]} receiveShadow>
        <boxGeometry args={[23.5, 6, 0.35]} />
        <meshStandardMaterial color="#E8DFCE" roughness={0.95} />
      </mesh>
      {[-8, -4, 0, 4, 8].map((x) => (
        <mesh key={x} position={[x, 5.94, -5]} castShadow>
          <boxGeometry args={[0.15, 0.3, 47]} />
          <meshStandardMaterial color="#C8BCA4" roughness={0.8} />
        </mesh>
      ))}
      {[-7, -3.5, 0, 3.5, 7].map((x) => (
        <mesh key={x} position={[x, 5.75, -5]}>
          <boxGeometry args={[0.14, 0.05, 46]} />
          <meshStandardMaterial color="#FFFDF2" emissive="#FFEFC8" emissiveIntensity={0.42} roughness={0.6} />
        </mesh>
      ))}
      {[10, 2, -6, -14, -22].map((z) => (
        <group key={z} position={[0, 5.62, z]}>
          <mesh>
            <boxGeometry args={[2.1, 0.08, 0.38]} />
            <meshStandardMaterial color="#FFFDF2" emissive="#FFEFC8" emissiveIntensity={0.36} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {aislePairs.map((pair) => (
        <HangingSign key={pair.z} z={pair.z} left={pair.left} right={pair.right} />
      ))}

      <CheckoutCounter onOpenCart={onOpenCart} />
      <EntranceArch />
      <Plant position={[-7.8, 0, 11]} />
      <Plant position={[7.8, 0, 11]} />
      <Plant position={[-7.8, 0, -26]} />
      <Plant position={[7.8, 0, -26]} />

      {[-7.5, 7.5].map((x) => (
        <group key={x} position={[x, 0, -2]}>
          <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 2.2, 4.2]} />
            <meshStandardMaterial color="#D9CDB8" roughness={0.8} />
          </mesh>
          <mesh position={[x < 0 ? 1.06 : -1.06, 1.15, 0]}>
            <boxGeometry args={[0.035, 1.85, 3.8]} />
            <meshStandardMaterial color="#B8D6CE" transparent opacity={0.35} roughness={0.18} metalness={0.12} />
          </mesh>
          <mesh position={[x < 0 ? 1.09 : -1.09, 1.15, 0]}>
            <boxGeometry args={[0.04, 0.05, 3.8]} />
            <meshStandardMaterial color="#66736B" metalness={0.65} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
