import * as THREE from 'three';
import { brand } from '@/config/brand';
import type { Product } from '@/types';

const cache = new Map<string, THREE.CanvasTexture>();
let emblem: HTMLImageElement | null = null;
let emblemPromise: Promise<HTMLImageElement | null> | null = null;

const loadEmblem = () => {
  emblemPromise ??= new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      emblem = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = brand.logo.emblemPng;
  });
  return emblemPromise;
};

let fontsPromise: Promise<unknown> | null = null;
const loadFonts = () => {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
  fontsPromise ??= Promise.all([
    document.fonts.load('600 40px "Cormorant Garamond"'),
    document.fonts.load('400 40px "Bodoni Moda"'),
    document.fonts.load('500 20px "Manrope Variable"'),
  ]).catch(() => undefined);
  return fontsPromise;
};

const draw = (canvas: HTMLCanvasElement, product: Product) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width: W, height: H } = canvas;
  const { labelColor, labelInk, metalColor } = product.theme;
  ctx.clearRect(0, 0, W, H);

  // paper
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, labelColor);
  g.addColorStop(1, shade(labelColor, -0.06));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // double hairline frame
  ctx.strokeStyle = metalColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  // emblem
  if (emblem) {
    const eh = H * 0.27;
    const ew = (emblem.width / emblem.height) * eh;
    ctx.drawImage(emblem, (W - ew) / 2, H * 0.09, ew, eh);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = labelInk;
  ctx.font = `600 ${Math.round(W * 0.085)}px "Cormorant Garamond", Georgia, serif`;
  drawSpaced(ctx, 'VEYRANE', W / 2, H * 0.47, W * 0.03);

  ctx.font = `400 ${Math.round(W * 0.155)}px "Bodoni Moda", Didot, Georgia, serif`;
  ctx.fillStyle = metalColor;
  drawSpaced(ctx, product.shortName, W / 2, H * 0.63, W * 0.012);

  ctx.strokeStyle = metalColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.3, H * 0.74);
  ctx.lineTo(W * 0.7, H * 0.74);
  ctx.stroke();

  ctx.fillStyle = labelInk;
  ctx.font = `500 ${Math.round(W * 0.036)}px "Manrope Variable", Manrope, sans-serif`;
  drawSpaced(ctx, product.category.toUpperCase(), W / 2, H * 0.81, W * 0.012);
  ctx.globalAlpha = 0.75;
  drawSpaced(ctx, product.tagline.toUpperCase(), W / 2, H * 0.88, W * 0.008);
  ctx.globalAlpha = 1;
};

const drawSpaced = (ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) => {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i]! + spacing;
  });
  ctx.textAlign = 'center';
};

const shade = (hex: string, amt: number) => {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + amt)));
  return `#${c.getHexString()}`;
};

/** Canvas texture for a product label. Redraws once fonts and the emblem have loaded. */
export const getLabelTexture = (product: Product): THREE.CanvasTexture => {
  const existing = cache.get(product.id);
  if (existing) return existing;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 576;
  draw(canvas, product);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(product.id, tex);
  const redraw = () => {
    draw(canvas, product);
    tex.needsUpdate = true;
  };
  void Promise.all([loadEmblem(), loadFonts()]).then(redraw);
  return tex;
};
