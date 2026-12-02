"use client";

import { useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { inputState } from "@/lib/inputState";
import {
  getCreamTileFloorTexture,
  getFreshmartWallLogoTexture,
  getHangingBannerTexture,
  type SignIconType,
} from "@/components/three/supermarketTextures";

function HangingSign({
  z,
  title,
  subtitle,
  icon,
}: {
  z: number;
  title: string;
  subtitle: string;
  icon: SignIconType;
}) {
  const group = useRef<THREE.Group>(null);
  const texture = useMemo(
    () => getHangingBannerTexture(title, subtitle, icon, "wide"),
    [title, subtitle, icon],
  );

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.6 + z) * 0.0025;
  });

  return (
    <group ref={group} position={[0, 4.35, z]}>
      {[-1.72, 1.72].map((x) => (
        <mesh key={x} position={[x, 0.9, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.8, 8]} />
          <meshStandardMaterial color="#4B554F" metalness={0.75} roughness={0.35} />
        </mesh>
      ))}
      {/* Main dark green signboard frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[4.15, 0.92, 0.09]} />
        <meshStandardMaterial color="#0F351F" roughness={0.58} metalness={0.08} />
      </mesh>
      {/* Front & back crisp canvas sign faces */}
      {[0.048, -0.048].map((zOffset, idx) => (
        <mesh
          key={idx}
          position={[0, 0, zOffset]}
          rotation={[0, idx === 1 ? Math.PI : 0, 0]}
        >
          <planeGeometry args={[4.05, 0.84]} />
          <meshStandardMaterial
            map={texture ?? undefined}
            color="#FFFFFF"
            roughness={0.5}
            emissive="#113D25"
            emissiveIntensity={0.22}
          />
        </mesh>
      ))}
    </group>
  );
}

function Plant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Cream stone architectural planter matching GIF Frame 0 & 4 */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.56, 0.72]} />
        <meshStandardMaterial color="#E6DEC8" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.57, 0]}>
        <boxGeometry args={[0.64, 0.04, 0.64]} />
        <meshStandardMaterial color="#5A422E" roughness={0.92} />
      </mesh>
      {Array.from({ length: 10 }).map((_, index) => {
        const angle = (index / 10) * Math.PI * 2;
        const height = 0.88 + (index % 3) * 0.12;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.2, height, Math.sin(angle) * 0.2]}
            rotation={[0.38, angle, 0.2]}
            scale={[0.12, 0.48 + (index % 2) * 0.1, 0.04]}
            castShadow
          >
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial
              color={index % 2 === 0 ? "#2E6F3A" : "#4E9346"}
              roughness={0.82}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function HangingFern({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 1.3, 6]} />
        <meshStandardMaterial color="#3A423D" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.26, 0.18, 0.22, 10]} />
        <meshStandardMaterial color="#252C28" roughness={0.7} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.22, -0.02 - (i % 2) * 0.08, Math.sin(angle) * 0.22]}
            rotation={[0.65, angle, 0]}
            scale={[0.14, 0.34, 0.05]}
          >
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#4D923E" : "#70B54B"}
              roughness={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function ChilledSideIsland({ x }: { x: number }) {
  const facingSign = x < 0 ? 1 : -1;
  const headerTex = useMemo(
    () => getHangingBannerTexture("Dairy & Chilled", "Fresh Milk & Beverages", "bottle", "shelf"),
    [],
  );

  return (
    <group position={[x, 0, -2]}>
      {/* Main charcoal insulated fridge cabinet */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.05, 2.3, 4.18]} />
        <meshStandardMaterial color="#1D2320" roughness={0.55} metalness={0.25} />
      </mesh>
      {/* Warm natural wood lower kickplate */}
      <mesh position={[facingSign * 0.02, 0.16, 0]} receiveShadow>
        <boxGeometry args={[2.08, 0.32, 4.2]} />
        <meshStandardMaterial color="#A4703F" roughness={0.72} />
      </mesh>
      {/* Cool-white illuminated interior glow panel */}
      <mesh position={[facingSign * 0.96, 1.24, 0]}>
        <boxGeometry args={[0.04, 1.65, 3.88]} />
        <meshStandardMaterial
          color="#EAF5FF"
          emissive="#D7EEFF"
          emissiveIntensity={0.72}
          roughness={0.35}
        />
      </mesh>
      {/* Interior fridge shelves + colorful stock rows */}
      {[0.65, 1.05, 1.45, 1.82].map((y, rowIdx) => (
        <group key={y}>
          <mesh position={[facingSign * 0.85, y, 0]}>
            <boxGeometry args={[0.32, 0.03, 3.84]} />
            <meshStandardMaterial color="#E2ECE8" roughness={0.4} />
          </mesh>
          {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((z, colIdx) => {
            const palette = ["#F4F7FA", "#E88B2E", "#2C78B8", "#6EB24E", "#D94D43", "#F0C848"];
            return (
              <mesh
                key={z}
                position={[facingSign * 0.88, y + 0.15, z]}
              >
                <cylinderGeometry args={[0.07, 0.075, 0.25, 8]} />
                <meshStandardMaterial
                  color={palette[(rowIdx + colIdx) % palette.length]}
                  roughness={0.35}
                />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* Glass doors & sleek vertical black door mullions + handles */}
      <mesh position={[facingSign * 1.04, 1.22, 0]}>
        <boxGeometry args={[0.025, 1.75, 3.92]} />
        <meshStandardMaterial
          color="#CBE4EC"
          transparent
          opacity={0.22}
          roughness={0.12}
          metalness={0.18}
        />
      </mesh>
      {[-1.92, -0.96, 0, 0.96, 1.92].map((z) => (
        <mesh key={z} position={[facingSign * 1.055, 1.22, z]}>
          <boxGeometry args={[0.035, 1.76, 0.045]} />
          <meshStandardMaterial color="#141816" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* Green Freshmart Dairy & Chilled header above case */}
      <mesh position={[facingSign * 0.95, 2.52, 0]}>
        <boxGeometry args={[0.24, 0.44, 4.18]} />
        <meshStandardMaterial color="#113D25" roughness={0.55} />
      </mesh>
      <mesh
        position={[facingSign * 1.08, 2.52, 0]}
        rotation={[0, facingSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
      >
        <planeGeometry args={[4.05, 0.4]} />
        <meshStandardMaterial
          map={headerTex ?? undefined}
          color="#FFFFFF"
          emissive="#113D25"
          emissiveIntensity={0.2}
          roughness={0.5}
        />
      </mesh>
    </group>
  );
}

function CheckoutCounter({ onOpenCart }: { onOpenCart: () => void }) {
  const checkoutBannerTex = useMemo(
    () => getHangingBannerTexture("Checkout", "Tap counter to review cart & pay", "cart", "wide"),
    [],
  );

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
      {/* Natural warm oak counter cabinet matching Frame 6 */}
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.92, 1.15]} />
        <meshStandardMaterial color="#A97444" roughness={0.72} />
      </mesh>
      {/* Dark charcoal base kickplate */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[4.84, 0.12, 1.18]} />
        <meshStandardMaterial color="#1E2421" roughness={0.7} />
      </mesh>
      {/* Dark slate countertop + conveyor belt */}
      <mesh position={[-0.75, 0.96, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.15, 0.08, 1.1]} />
        <meshStandardMaterial color="#272F2B" roughness={0.62} />
      </mesh>
      {Array.from({ length: 12 }).map((_, index) => (
        <mesh key={index} position={[-2.1 + index * 0.22, 1.005, 0]}>
          <boxGeometry args={[0.015, 0.008, 0.92]} />
          <meshStandardMaterial color="#4E5852" roughness={0.6} />
        </mesh>
      ))}
      {/* Packing area */}
      <mesh position={[1.55, 0.97, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 0.09, 1.1]} />
        <meshStandardMaterial color="#EFE7D8" roughness={0.65} />
      </mesh>
      {/* POS register + glowing touchscreen monitor */}
      <mesh position={[1.15, 1.18, -0.08]} castShadow>
        <boxGeometry args={[0.42, 0.32, 0.42]} />
        <meshStandardMaterial color="#1B221E" roughness={0.45} metalness={0.3} />
      </mesh>
      <mesh position={[1.15, 1.46, 0.14]} rotation={[-0.32, 0, 0]} castShadow>
        <boxGeometry args={[0.56, 0.34, 0.04]} />
        <meshStandardMaterial
          color="#2566A8"
          emissive="#1C68B8"
          emissiveIntensity={0.45}
          roughness={0.22}
        />
      </mesh>
      {/* Friendly Freshmart green-uniformed cashier behind counter */}
      <group position={[1.05, 0, -0.82]}>
        <mesh position={[0, 0.96, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.38, 6, 12]} />
          <meshStandardMaterial color="#195E33" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.48, 0]} castShadow>
          <sphereGeometry args={[0.17, 14, 12]} />
          <meshStandardMaterial color="#D9AD86" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.56, -0.02]} scale={[1.05, 0.75, 1.05]}>
          <sphereGeometry args={[0.17, 12, 10]} />
          <meshStandardMaterial color="#2C221B" roughness={0.9} />
        </mesh>
      </group>

      {/* Overhead Freshmart Checkout hanging sign */}
      {[-1.55, 1.55].map((x) => (
        <mesh key={x} position={[x, 3.25, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 2.2, 8]} />
          <meshStandardMaterial color="#4B554F" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2.45, 0]} castShadow>
        <boxGeometry args={[3.4, 0.78, 0.08]} />
        <meshStandardMaterial color="#0F351F" roughness={0.55} />
      </mesh>
      {[0.044, -0.044].map((zOffset, idx) => (
        <mesh
          key={idx}
          position={[0, 2.45, zOffset]}
          rotation={[0, idx === 1 ? Math.PI : 0, 0]}
        >
          <planeGeometry args={[3.32, 0.7]} />
          <meshStandardMaterial
            map={checkoutBannerTex ?? undefined}
            color="#FFFFFF"
            emissive="#113D25"
            emissiveIntensity={0.25}
            roughness={0.48}
          />
        </mesh>
      ))}

      {/* Single accessible action pill for keyboard & direct Checkout button click */}
      <Html
        center
        position={[0, 1.72, 0]}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: "auto" }}
      >
        <button
          type="button"
          onClick={onOpenCart}
          className="cursor-pointer whitespace-nowrap rounded-full border border-lime-300/60 bg-[#123A20] px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#BEF04A] shadow-lg transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.04] active:scale-100"
        >
          Checkout →
        </button>
      </Html>
    </group>
  );
}

function EntranceArch() {
  const logoTex = useMemo(() => getFreshmartWallLogoTexture(), []);
  const hoursTex = useMemo(
    () => getHangingBannerTexture("OPEN 24 HOURS", "FRESH  •  LOCAL  •  EVERYDAY", "leaf", "shelf"),
    [],
  );

  return (
    <group position={[0, 0, 15.2]}>
      {[-5.2, 5.2].map((x) => (
        <mesh key={x} position={[x, 2.25, 0]} castShadow>
          <boxGeometry args={[0.5, 4.5, 0.55]} />
          <meshStandardMaterial color="#134227" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 4.65, 0]} castShadow>
        <boxGeometry args={[10.8, 1.1, 0.62]} />
        <meshStandardMaterial color="#113D25" roughness={0.55} />
      </mesh>
      {[0.32, -0.32].map((zOff, idx) => (
        <mesh
          key={idx}
          position={[0, 4.65, zOff]}
          rotation={[0, idx === 0 ? 0 : Math.PI, 0]}
        >
          <planeGeometry args={[5.8, 0.96]} />
          <meshStandardMaterial
            map={logoTex ?? undefined}
            color="#FFFFFF"
            emissive="#144529"
            emissiveIntensity={0.28}
            roughness={0.45}
          />
        </mesh>
      ))}
      <mesh position={[0, 3.88, 0]}>
        <boxGeometry args={[5.8, 0.44, 0.52]} />
        <meshStandardMaterial color="#0F351F" roughness={0.55} />
      </mesh>
      <mesh position={[0, 3.88, -0.27]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[5.4, 0.38]} />
        <meshStandardMaterial
          map={hoursTex ?? undefined}
          color="#FFFFFF"
          emissive="#113D25"
          emissiveIntensity={0.2}
          roughness={0.5}
        />
      </mesh>
      {[-2.8, 2.8].map((x) => (
        <mesh key={x} position={[x, 1.7, 0]}>
          <boxGeometry args={[4.2, 3.2, 0.045]} />
          <meshStandardMaterial
            color="#C9DED7"
            transparent
            opacity={0.22}
            roughness={0.12}
            metalness={0.22}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[10, 0.05, 0.62]} />
        <meshStandardMaterial color="#144529" roughness={0.6} />
      </mesh>
    </group>
  );
}

function BackFeatureWall() {
  const logoTex = useMemo(() => getFreshmartWallLogoTexture(), []);
  return (
    <group position={[0, 0, -28.8]}>
      {/* Warm cream lower wall */}
      <mesh position={[0, 3, 0]} receiveShadow>
        <boxGeometry args={[23.5, 6, 0.35]} />
        <meshStandardMaterial color="#DFD4C0" roughness={0.85} />
      </mesh>
      {/* Iconic Freshmart Deep Forest Green upper feature panel (Frame 8) */}
      <mesh position={[0, 4.1, 0.2]}>
        <boxGeometry args={[12.8, 2.35, 0.14]} />
        <meshStandardMaterial color="#113D25" roughness={0.55} />
      </mesh>
      <mesh position={[0, 4.1, 0.28]}>
        <planeGeometry args={[9.2, 2.1]} />
        <meshStandardMaterial
          map={logoTex ?? undefined}
          color="#FFFFFF"
          emissive="#144529"
          emissiveIntensity={0.3}
          roughness={0.45}
        />
      </mesh>
      {/* Warm backlit display niche beneath the sign */}
      <mesh position={[0, 1.45, 0.2]}>
        <boxGeometry args={[12.2, 2.2, 0.12]} />
        <meshStandardMaterial
          color="#FFF2D6"
          emissive="#FFE3AA"
          emissiveIntensity={0.45}
          roughness={0.5}
        />
      </mesh>
      {/* Glass mullions across display niche */}
      {[-4, -2, 0, 2, 4].map((x) => (
        <mesh key={x} position={[x, 1.45, 0.28]}>
          <boxGeometry args={[0.08, 2.22, 0.08]} />
          <meshStandardMaterial color="#232A26" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export function SupermarketEnvironment({ onOpenCart }: { onOpenCart: () => void }) {
  const floorTexture = useMemo(() => getCreamTileFloorTexture(), []);

  const aislePairs: Array<{
    z: number;
    title: string;
    subtitle: string;
    icon: SignIconType;
  }> = [
    { z: 8, title: "Fresh Produce", subtitle: "Fruits & Vegetables", icon: "leaf" },
    { z: 2, title: "Cool Drinks & Ice Cream", subtitle: "Chilled & Frozen", icon: "drink" },
    { z: -4, title: "Snacks & Dairy", subtitle: "Dairy & Chilled", icon: "bottle" },
    { z: -10, title: "Eggs & Bakery", subtitle: "Artisan Bread & Farm Eggs", icon: "bakery" },
    { z: -16, title: "Groceries & Meat", subtitle: "Pantry & Cold Counter", icon: "cart" },
    { z: -22, title: "Household", subtitle: "Home Care & Essentials", icon: "home" },
  ];

  return (
    <group>
      {/* Balanced realistic supermarket lighting (warm overhead LEDs + soft cream bounce) */}
      <ambientLight intensity={0.48} color="#FFF8EC" />
      <hemisphereLight args={["#FFF8E6", "#9E8D74", 0.72]} />
      <directionalLight
        position={[7, 15, 11]}
        intensity={1.15}
        color="#FFF5E4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0004}
      />
      {[8, -4, -16].map((z) => (
        <pointLight
          key={z}
          position={[0, 5.2, z]}
          intensity={14}
          distance={20}
          decay={1.8}
          color="#FFE9C4"
        />
      ))}

      {/* Warm cream polished stone tile floor */}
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
          color={floorTexture ? "#FFFFFF" : "#EDE4D3"}
          roughness={0.34}
          metalness={0.05}
        />
      </mesh>

      {/* Modern industrial-warm ceiling deck */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6.15, -5]}>
        <planeGeometry args={[24, 48]} />
        <meshStandardMaterial color="#252B27" roughness={0.92} side={THREE.DoubleSide} />
      </mesh>

      {/* Exposed dark structural ceiling rafters + warm linear LED strip lights (matching GIF) */}
      {[-8.5, -4.5, 0, 4.5, 8.5].map((x) => (
        <mesh key={`beam-${x}`} position={[x, 5.95, -5]}>
          <boxGeometry args={[0.18, 0.34, 47]} />
          <meshStandardMaterial color="#1C211E" roughness={0.75} metalness={0.35} />
        </mesh>
      ))}
      {[-18, -10, -2, 6, 14].map((z) => (
        <mesh key={`crossbeam-${z}`} position={[0, 5.98, z]}>
          <boxGeometry args={[23, 0.24, 0.2]} />
          <meshStandardMaterial color="#1E2420" roughness={0.75} metalness={0.35} />
        </mesh>
      ))}
      {[-7.2, -3.6, 0, 3.6, 7.2].map((x) => (
        <mesh key={`led-${x}`} position={[x, 5.74, -5]}>
          <boxGeometry args={[0.14, 0.05, 45]} />
          <meshStandardMaterial
            color="#FFFDF5"
            emissive="#FFECC2"
            emissiveIntensity={0.85}
            roughness={0.35}
          />
        </mesh>
      ))}

      {/* Side perimeter walls with warm wood wainscoting & green accent band */}
      {[-11.6, 11.6].map((x) => {
        const innerSign = x < 0 ? 1 : -1;
        return (
          <group key={x}>
            <mesh position={[x, 3, -5]} receiveShadow>
              <boxGeometry args={[0.35, 6, 48]} />
              <meshStandardMaterial color="#ECE3D2" roughness={0.88} />
            </mesh>
            {/* Warm wood lower wainscoting */}
            <mesh position={[x + innerSign * 0.2, 0.6, -5]} receiveShadow>
              <boxGeometry args={[0.08, 1.2, 48]} />
              <meshStandardMaterial color="#A37041" roughness={0.74} />
            </mesh>
            {/* Deep forest green upper fascia ribbon */}
            <mesh position={[x + innerSign * 0.2, 4.5, -5]}>
              <boxGeometry args={[0.08, 0.55, 48]} />
              <meshStandardMaterial color="#123F26" roughness={0.62} />
            </mesh>
          </group>
        );
      })}

      <BackFeatureWall />
      <mesh position={[0, 3, 19]} receiveShadow>
        <boxGeometry args={[23.5, 6, 0.35]} />
        <meshStandardMaterial color="#E6DDD0" roughness={0.9} />
      </mesh>

      {aislePairs.map((pair) => (
        <HangingSign
          key={pair.z}
          z={pair.z}
          title={pair.title}
          subtitle={pair.subtitle}
          icon={pair.icon}
        />
      ))}

      <CheckoutCounter onOpenCart={onOpenCart} />
      <EntranceArch />

      {/* Architectural stone planters with lush greenery */}
      <Plant position={[-7.8, 0, 11]} />
      <Plant position={[7.8, 0, 11]} />
      <Plant position={[-7.8, 0, -26]} />
      <Plant position={[7.8, 0, -26]} />

      {/* Hanging ferns from ceiling beams matching GIF Produce & Checkout frames */}
      <HangingFern position={[-4.5, 4.85, 8]} />
      <HangingFern position={[4.5, 4.85, 8]} />
      <HangingFern position={[-4.5, 4.85, -4]} />
      <HangingFern position={[4.5, 4.85, -4]} />
      <HangingFern position={[-4.5, 4.85, 13.5]} />
      <HangingFern position={[4.5, 4.85, 13.5]} />

      {/* Chilled glass-door Dairy & Beverage side islands */}
      <ChilledSideIsland x={-7.5} />
      <ChilledSideIsland x={7.5} />
    </group>
  );
}
