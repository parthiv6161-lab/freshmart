"use client";

import * as THREE from "three";

const signTextureCache = new Map<string, THREE.CanvasTexture>();
let floorTextureCache: THREE.CanvasTexture | null = null;
let shadowTextureCache: THREE.CanvasTexture | null = null;
let logoTextureCache: THREE.CanvasTexture | null = null;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function getCreamTileFloorTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  if (floorTextureCache) return floorTextureCache;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Warm cream terrazzo / polished limestone base matching the GIF floor
  ctx.fillStyle = "#EDE4D3";
  ctx.fillRect(0, 0, size, size);

  // Subtle tile variation
  const tile = 256;
  const shades = ["#EFE7D8", "#EAE0CE", "#ECE3D2", "#F1E9DA"];
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      ctx.fillStyle = shades[(row * 2 + col) % shades.length];
      ctx.fillRect(col * tile, row * tile, tile, tile);
    }
  }

  // Soft stone mineral flecks
  for (let i = 0; i < 650; i += 1) {
    const x = (i * 97) % size;
    const y = (i * 173) % size;
    const r = (i % 3) + 0.8;
    ctx.fillStyle =
      i % 4 === 0
        ? "rgba(130, 112, 86, 0.055)"
        : i % 4 === 1
          ? "rgba(255, 253, 247, 0.25)"
          : "rgba(176, 156, 126, 0.045)";
    ctx.fillRect(x, y, r, r);
  }

  // Crisp subtle grout lines
  ctx.strokeStyle = "rgba(168, 152, 128, 0.42)";
  ctx.lineWidth = 3;
  for (let pos = 0; pos <= size; pos += tile) {
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  // Highlight bevel next to grout
  ctx.strokeStyle = "rgba(255, 252, 245, 0.45)";
  ctx.lineWidth = 1.5;
  for (let pos = 3; pos <= size; pos += tile) {
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 18);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  floorTextureCache = texture;
  return texture;
}

export function getRadialShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  if (shadowTextureCache) return shadowTextureCache;

  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, "rgba(18, 34, 24, 0.42)");
  grad.addColorStop(0.55, "rgba(18, 34, 24, 0.16)");
  grad.addColorStop(1, "rgba(18, 34, 24, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  shadowTextureCache = texture;
  return texture;
}

export type SignIconType =
  | "leaf"
  | "cart"
  | "bottle"
  | "drink"
  | "home"
  | "bakery"
  | "meat"
  | "snow"
  | "egg";

function drawSignIcon(
  ctx: CanvasRenderingContext2D,
  icon: SignIconType,
  cx: number,
  cy: number,
  size: number,
) {
  ctx.save();
  ctx.translate(cx, cy);

  if (icon === "leaf") {
    // Freshmart twin-leaf emblem in lime green (#B4E31E)
    ctx.fillStyle = "#B4E31E";
    ctx.beginPath();
    ctx.moveTo(0, size * 0.48);
    ctx.quadraticCurveTo(-size * 0.52, size * 0.12, -size * 0.36, -size * 0.46);
    ctx.quadraticCurveTo(0, -size * 0.2, 0, size * 0.48);
    ctx.fill();

    ctx.fillStyle = "#95D11B";
    ctx.beginPath();
    ctx.moveTo(0, size * 0.48);
    ctx.quadraticCurveTo(size * 0.52, size * 0.12, size * 0.36, -size * 0.46);
    ctx.quadraticCurveTo(0, -size * 0.2, 0, size * 0.48);
    ctx.fill();

    ctx.strokeStyle = "#113D25";
    ctx.lineWidth = Math.max(2, size * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.52);
    ctx.lineTo(0, -size * 0.26);
    ctx.stroke();
  } else if (icon === "cart") {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = size * 0.1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-size * 0.46, -size * 0.34);
    ctx.lineTo(-size * 0.26, -size * 0.34);
    ctx.lineTo(-size * 0.14, size * 0.16);
    ctx.lineTo(size * 0.38, size * 0.16);
    ctx.lineTo(size * 0.48, -size * 0.18);
    ctx.lineTo(-size * 0.22, -size * 0.18);
    ctx.stroke();

    ctx.fillStyle = "#B4E31E";
    ctx.fillRect(-size * 0.06, -size * 0.14, size * 0.34, size * 0.22);

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(-size * 0.08, size * 0.36, size * 0.09, 0, Math.PI * 2);
    ctx.arc(size * 0.3, size * 0.36, size * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === "bottle") {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = size * 0.09;
    ctx.fillStyle = "#E8F4EC";
    roundRect(ctx, -size * 0.22, -size * 0.14, size * 0.44, size * 0.58, size * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#B4E31E";
    ctx.fillRect(-size * 0.12, -size * 0.38, size * 0.24, size * 0.22);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-size * 0.14, -size * 0.46, size * 0.28, size * 0.1);
  } else if (icon === "drink") {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = size * 0.09;
    ctx.beginPath();
    ctx.moveTo(-size * 0.26, -size * 0.22);
    ctx.lineTo(-size * 0.18, size * 0.42);
    ctx.lineTo(size * 0.18, size * 0.42);
    ctx.lineTo(size * 0.26, -size * 0.22);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "#B4E31E";
    ctx.beginPath();
    ctx.moveTo(-size * 0.21, 0);
    ctx.lineTo(-size * 0.15, size * 0.36);
    ctx.lineTo(size * 0.15, size * 0.36);
    ctx.lineTo(size * 0.21, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(size * 0.05, -size * 0.22);
    ctx.lineTo(size * 0.16, -size * 0.48);
    ctx.lineTo(size * 0.32, -size * 0.48);
    ctx.stroke();
  } else if (icon === "home") {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.44);
    ctx.lineTo(size * 0.46, -size * 0.02);
    ctx.lineTo(size * 0.32, -size * 0.02);
    ctx.lineTo(size * 0.32, size * 0.4);
    ctx.lineTo(-size * 0.32, size * 0.4);
    ctx.lineTo(-size * 0.32, -size * 0.02);
    ctx.lineTo(-size * 0.46, -size * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#113D25";
    roundRect(ctx, -size * 0.1, size * 0.08, size * 0.2, size * 0.32, 3);
    ctx.fill();
  } else if (icon === "snow") {
    ctx.strokeStyle = "#B4E31E";
    ctx.lineWidth = size * 0.09;
    ctx.lineCap = "round";
    for (let a = 0; a < 3; a += 1) {
      ctx.save();
      ctx.rotate((a * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.42);
      ctx.lineTo(0, size * 0.42);
      ctx.stroke();
      ctx.restore();
    }
  } else if (icon === "bakery") {
    ctx.fillStyle = "#F4C97E";
    ctx.beginPath();
    ctx.ellipse(0, 0.06 * size, size * 0.42, size * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#113D25";
    ctx.lineWidth = size * 0.07;
    for (const ox of [-0.16, 0, 0.16]) {
      ctx.beginPath();
      ctx.moveTo(ox * size - 4, -size * 0.1);
      ctx.lineTo(ox * size + 6, size * 0.14);
      ctx.stroke();
    }
  } else if (icon === "egg") {
    ctx.fillStyle = "#FFF4DC";
    ctx.beginPath();
    ctx.ellipse(-size * 0.16, size * 0.04, size * 0.18, size * 0.26, -0.1, 0, Math.PI * 2);
    ctx.ellipse(size * 0.16, size * 0.06, size * 0.18, size * 0.26, 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // meat
    ctx.fillStyle = "#F79B8E";
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.4, size * 0.26, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFDF7";
    ctx.beginPath();
    ctx.arc(-size * 0.14, -size * 0.02, size * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function getHangingBannerTexture(
  title: string,
  subtitle: string | null,
  icon: SignIconType,
  variant: "wide" | "shelf" = "wide",
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `${variant}|${icon}|${title}|${subtitle ?? ""}`;
  const existing = signTextureCache.get(key);
  if (existing) return existing;

  const width = variant === "wide" ? 1024 : 768;
  const height = variant === "wide" ? 256 : 160;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Deep Freshmart forest green background
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#15492B");
  grad.addColorStop(1, "#0E351F");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle top lime accent stripe
  ctx.fillStyle = "#B4E31E";
  ctx.fillRect(0, 0, width, variant === "wide" ? 8 : 6);

  // Clean subtle inner border
  ctx.strokeStyle = "rgba(190, 240, 74, 0.22)";
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 14, width - 20, height - 24);

  const iconSize = variant === "wide" ? 96 : 64;
  const iconX = variant === "wide" ? 130 : 90;
  const iconY = height / 2 + 2;
  drawSignIcon(ctx, icon, iconX, iconY, iconSize);

  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const textX = variant === "wide" ? 215 : 152;
  if (subtitle) {
    ctx.font = `800 ${variant === "wide" ? 64 : 42}px system-ui, -apple-system, Segoe UI, sans-serif`;
    ctx.fillText(title, textX, height * 0.42);
    ctx.fillStyle = "#C7F464";
    ctx.font = `700 ${variant === "wide" ? 30 : 22}px system-ui, -apple-system, Segoe UI, sans-serif`;
    ctx.fillText(subtitle, textX, height * 0.74);
  } else {
    ctx.font = `800 ${variant === "wide" ? 72 : 46}px system-ui, -apple-system, Segoe UI, sans-serif`;
    ctx.fillText(title, textX, height / 2 + 4);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  signTextureCache.set(key, texture);
  return texture;
}

export function getFreshmartWallLogoTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  if (logoTextureCache) return logoTextureCache;

  const width = 1024;
  const height = 320;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#124226");
  grad.addColorStop(1, "#0C301B");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Lime circle + leaf emblem matching Frame 0 & Frame 8 of the GIF
  const cx = 210;
  const cy = 148;
  ctx.fillStyle = "#B9E924";
  ctx.beginPath();
  ctx.arc(cx, cy, 66, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#113D25";
  ctx.beginPath();
  ctx.moveTo(cx, cy + 32);
  ctx.quadraticCurveTo(cx - 38, cy + 4, cx - 26, cy - 34);
  ctx.quadraticCurveTo(cx, cy - 14, cx, cy + 32);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, cy + 32);
  ctx.quadraticCurveTo(cx + 38, cy + 4, cx + 26, cy - 34);
  ctx.quadraticCurveTo(cx, cy - 14, cx, cy + 32);
  ctx.fill();

  // FRESHMART bold white wordmark
  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = "900 108px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("FRESHMART", 308, 144);

  // Tagline
  ctx.fillStyle = "#D4F292";
  ctx.font = "700 24px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FRESH  •  LOCAL  •  EVERYDAY", width / 2 + 40, 242);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  logoTextureCache = texture;
  return texture;
}

export function getChalkboardTagTexture(
  name: string,
  priceText: string,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `chalk|${name}|${priceText}`;
  const existing = signTextureCache.get(key);
  if (existing) return existing;

  const width = 320;
  const height = 192;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#1C231F";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#8C6239";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, width - 10, height - 10);

  ctx.fillStyle = "#F7F3EA";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 32px system-ui, -apple-system, Segoe UI, sans-serif";
  const shortName = name.length > 16 ? `${name.slice(0, 15)}…` : name;
  ctx.fillText(shortName, width / 2, 66);

  ctx.fillStyle = "#C7F464";
  ctx.font = "800 42px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(priceText, width / 2, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  signTextureCache.set(key, texture);
  return texture;
}
