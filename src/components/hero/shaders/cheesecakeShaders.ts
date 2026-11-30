import * as THREE from "three";

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface LeafTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
}

// Seeded value noise keeps baked detail identical across resize and replay.
function hash(x: number, y: number): number {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function noise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let u = x - ix;
  let v = y - iy;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, octaves = 5): number {
  let sum = 0;
  let amp = 0.52;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise(x, y) * amp;
    norm += amp;
    x = x * 2.07 + 13.4;
    y = y * 2.07 + 7.8;
    amp *= 0.48;
  }
  return sum / norm;
}

function ridgeFbm(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.55;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(noise(x, y) * 2 - 1);
    sum += n * n * amp;
    norm += amp;
    x = x * 2.13 + 9.2;
    y = y * 2.13 + 5.7;
    amp *= 0.48;
  }
  return sum / norm;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function createCanvasTexture(
  canvas: HTMLCanvasElement,
  colorSpace: THREE.ColorSpace,
  anisotropy = 8,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Converts a scalar heightfield [0..1] into a tangent-space normal map via 3x3 Sobel filter.
 */
function buildNormalMapFromHeight(
  heightField: Float32Array,
  width: number,
  height: number,
  strength: number,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(width, height);
  const out = img.data;

  const sample = (x: number, y: number) => {
    const cx = x < 0 ? 0 : x >= width ? width - 1 : x;
    const cy = y < 0 ? 0 : y >= height ? height - 1 : y;
    return heightField[cy * width + cx];
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * width + x) * 4;
      out[idx] = (nx * 0.5 + 0.5) * 255;
      out[idx + 1] = (ny * 0.5 + 0.5) * 255;
      out[idx + 2] = (nz * 0.5 + 0.5) * 255;
      out[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return createCanvasTexture(canvas, THREE.NoColorSpace, 8);
}

function buildGrayscaleTexture(
  values: Float32Array,
  width: number,
  height: number,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(width, height);
  const out = img.data;

  for (let i = 0; i < values.length; i++) {
    const v = clampByte(values[i] * 255);
    const idx = i * 4;
    out[idx] = v;
    out[idx + 1] = v;
    out[idx + 2] = v;
    out[idx + 3] = 255;
  }

  ctx.putImageData(img, 0, 0);
  return createCanvasTexture(canvas, THREE.NoColorSpace, 8);
}

let cachedScorchedSet: PbrTextureSet | null = null;
let cachedCustardSet: PbrTextureSet | null = null;
let cachedCrustSet: PbrTextureSet | null = null;
let cachedKraftSet: PbrTextureSet | null = null;
let cachedMintSet: LeafTextureSet | null = null;
let cachedBlueberrySet: LeafTextureSet | null = null;

/**
 * High-detail Basque burnt top crust:
 * Maillard caramel gradients, deep espresso char pockets, puffed sugar blisters,
 * collapsed oven crackles, and fine caramelized sugar grain.
 */
export function createBasqueScorchedTextureSet(size = 1024): PbrTextureSet {
  if (cachedScorchedSet) return cachedScorchedSet;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const out = img.data;
  const heightField = new Float32Array(size * size);
  const roughnessField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = 1 - y / size;
    const dy = (v - 0.5) * 2;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const dx = (u - 0.5) * 2;
      const r = Math.hypot(dx, dy);

      // Domain warp for organic oven-baked asymmetry
      const warpX = (fbm(dx * 2.5 + 3.1, dy * 2.5 + 1.7, 3) - 0.5) * 0.45;
      const warpY = (fbm(dx * 2.5 + 8.4, dy * 2.5 + 6.2, 3) - 0.5) * 0.45;
      const wx = dx + warpX;
      const wy = dy + warpY;

      const broad = fbm(wx * 3.8 + 5.2, wy * 3.8 + 8.4, 5);
      const mid = fbm(wx * 14.0 + 1.3, wy * 14.0 + 4.7, 4);
      const fine = fbm(dx * 46.0, dy * 46.0, 3);
      const crackle = ridgeFbm(wx * 9.5 + 2.1, wy * 9.5 + 7.3, 4);

      // Center tends to be slightly darker scorched, rim transitions to golden amber
      const centerScorch = (1 - smoothstep(0.15, 0.88, r)) * 0.16;
      const burnMix = smoothstep(
        0.26,
        0.74,
        broad * 0.72 + mid * 0.2 + centerScorch + crackle * 0.08,
      );

      // Base Maillard palette: golden-amber -> rich caramel -> deep espresso char
      let cr = lerp(206, 128, smoothstep(0.0, 0.55, burnMix));
      let cg = lerp(136, 62, smoothstep(0.0, 0.55, burnMix));
      let cb = lerp(64, 24, smoothstep(0.0, 0.55, burnMix));

      const deepChar = smoothstep(0.52, 0.96, burnMix);
      cr = lerp(cr, 34, deepChar);
      cg = lerp(cg, 15, deepChar);
      cb = lerp(cb, 9, deepChar);

      // Puffed caramelized blisters catching oven heat
      const blisterField = noise(wx * 34.0 + 1.7, wy * 34.0 + 3.2);
      const blister = Math.pow(blisterField, 6.5);
      cr = lerp(cr, 232, blister * 0.55);
      cg = lerp(cg, 174, blister * 0.55);
      cb = lerp(cb, 96, blister * 0.55);

      // Collapsed oven-fold dark crevices
      const crease = smoothstep(0.76, 0.95, crackle);
      cr = lerp(cr, 24, crease * 0.55);
      cg = lerp(cg, 10, crease * 0.55);
      cb = lerp(cb, 6, crease * 0.55);

      // Warm toasted outer rim collar
      const rim = smoothstep(0.76, 0.98, r);
      cr = lerp(cr, 148, rim * 0.42);
      cg = lerp(cg, 82, rim * 0.42);
      cb = lerp(cb, 36, rim * 0.42);

      // Micro-grain sugar & oven char speckles
      const micro = (fine - 0.5) * 18 + (hash(x, y) - 0.5) * 10;

      const pIdx = y * size + x;
      const idx = pIdx * 4;
      out[idx] = clampByte(cr + micro);
      out[idx + 1] = clampByte(cg + micro * 0.85);
      out[idx + 2] = clampByte(cb + micro * 0.7);
      out[idx + 3] = 255;

      // Heightfield: blisters rise, crackles & pores dip
      heightField[pIdx] = clamp01(
        0.5 +
          (broad - 0.5) * 0.25 +
          blister * 0.35 -
          crease * 0.28 +
          (fine - 0.5) * 0.14 +
          (hash(x, y) - 0.5) * 0.04,
      );

      // Roughness: caramelized blisters are glossy (0.20), charred ridges matte (0.86)
      roughnessField[pIdx] = clamp01(
        lerp(0.46, 0.84, deepChar) -
          blister * 0.32 +
          crease * 0.12 +
          (fine - 0.5) * 0.08,
      );
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedScorchedSet = {
    map: createCanvasTexture(canvas, THREE.SRGBColorSpace, 8),
    normalMap: buildNormalMapFromHeight(heightField, size, size, 2.8),
    roughnessMap: buildGrayscaleTexture(roughnessField, size, size),
  };
  return cachedScorchedSet;
}

/**
 * High-detail Custard Cross-Section:
 * Molten creamy center transitioning to firmer baked outer ring,
 * knife-slice drag striations, vanilla bean specks, and micro air-pockets.
 */
export function createCustardCrossSectionTextureSet(
  width = 1024,
  height = 512,
): PbrTextureSet {
  if (cachedCustardSet) return cachedCustardSet;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(width, height);
  const out = img.data;
  const heightField = new Float32Array(width * height);
  const roughnessField = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    const v = 1 - y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;

      // Molten core near inner center (u=0..0.48, v=0.25..0.75), firmer baked ring toward u=1
      const coreDist = Math.hypot((u - 0.14) * 0.92, (v - 0.5) * 1.45);
      const moltenFactor = 1 - smoothstep(0.15, 0.85, coreDist);
      const outerBake = smoothstep(0.68, 0.99, u);

      // Rich ivory-cream molten core -> warm custard -> golden baked edge
      let cr = lerp(236, 255, moltenFactor);
      let cg = lerp(212, 245, moltenFactor);
      let cb = lerp(162, 214, moltenFactor);

      cr = lerp(cr, 196, outerBake * 0.62);
      cg = lerp(cg, 154, outerBake * 0.62);
      cb = lerp(cb, 94, outerBake * 0.62);

      // Knife-slice drag striations (horizontal/slightly curved creamy smears)
      const knifeWave = fbm(u * 6.5 + 1.2, v * 42.0 + u * 3.5, 4);
      const microSmear = fbm(u * 22.0, v * 75.0, 3);
      const smearDelta = (knifeWave - 0.5) * 16 + (microSmear - 0.5) * 8;
      cr += smearDelta;
      cg += smearDelta * 0.92;
      cb += smearDelta * 0.78;

      // Subtle custard pores / micro air pockets (more visible in firmer outer zone)
      const poreGridU = u * 72;
      const poreGridV = v * 44;
      const cu = Math.floor(poreGridU);
      const cv = Math.floor(poreGridV);
      const fu = poreGridU - cu - 0.5;
      const fv = poreGridV - cv - 0.5;
      const cellHash = hash(cu * 17 + 3, cv * 31 + 7);
      let poreDepth = 0;
      if (cellHash > 0.84) {
        const d = Math.hypot(fu, fv);
        const rad = 0.14 + (cellHash - 0.84) * 0.6;
        if (d < rad) {
          poreDepth = 1 - d / rad;
          const shade = poreDepth * (0.18 + outerBake * 0.18);
          cr = lerp(cr, 168, shade);
          cg = lerp(cg, 134, shade);
          cb = lerp(cb, 88, shade);
        }
      }

      // Tiny authentic vanilla bean specks
      const speckHash = hash(Math.floor(u * 220), Math.floor(v * 120));
      if (speckHash > 0.9965) {
        cr = lerp(cr, 52, 0.72);
        cg = lerp(cg, 34, 0.72);
        cb = lerp(cb, 22, 0.72);
      }

      // Organic scorched top crust & toasted bottom crust bleed
      const topWave = 0.92 + (fbm(u * 16, 2.3, 3) - 0.5) * 0.04;
      const topCrust = smoothstep(topWave, 0.995, v);
      cr = lerp(cr, 54, topCrust);
      cg = lerp(cg, 26, topCrust);
      cb = lerp(cb, 14, topCrust);

      const botWave = 0.065 + (fbm(u * 14, 9.1, 3) - 0.5) * 0.025;
      const botCrust = 1 - smoothstep(0.015, botWave, v);
      cr = lerp(cr, 68, botCrust * 0.88);
      cg = lerp(cg, 36, botCrust * 0.88);
      cb = lerp(cb, 20, botCrust * 0.88);

      const grain = (hash(x, y) - 0.5) * 4;
      const pIdx = y * width + x;
      const idx = pIdx * 4;
      out[idx] = clampByte(cr + grain);
      out[idx + 1] = clampByte(cg + grain);
      out[idx + 2] = clampByte(cb + grain);
      out[idx + 3] = 255;

      heightField[pIdx] = clamp01(
        0.55 +
          (knifeWave - 0.5) * 0.22 +
          (microSmear - 0.5) * 0.1 -
          poreDepth * 0.35 -
          topCrust * 0.15,
      );

      // Molten core is glossy/wet (0.16), firmer outer ring more satin-matte (0.58)
      roughnessField[pIdx] = clamp01(
        lerp(0.56, 0.16, moltenFactor) +
          outerBake * 0.12 +
          poreDepth * 0.18 +
          topCrust * 0.2,
      );
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedCustardSet = {
    map: createCanvasTexture(canvas, THREE.SRGBColorSpace, 8),
    normalMap: buildNormalMapFromHeight(heightField, width, height, 1.8),
    roughnessMap: buildGrayscaleTexture(roughnessField, width, height),
  };
  return cachedCustardSet;
}

/**
 * High-detail Outer Baked Crust:
 * Irregular parchment-pleat vertical folds, toasted Maillard ridges,
 * golden-cream fold valleys, and caramelized top/bottom rims.
 */
export function createBakedCrustTextureSet(
  width = 1024,
  height = 512,
): PbrTextureSet {
  if (cachedCrustSet) return cachedCrustSet;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(width, height);
  const out = img.data;
  const heightField = new Float32Array(width * height);
  const roughnessField = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    const v = 1 - y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;

      // Non-uniform parchment pleats pinched slightly more at top
      const pleatWarp = fbm(u * 18.0, v * 5.0, 4) * 2.4;
      const pleatPhase = u * Math.PI * 76.0 + pleatWarp + v * 1.8;
      const pleatWave = 0.5 + 0.5 * Math.sin(pleatPhase);
      const sharpPleat = Math.pow(pleatWave, 4.5);

      const toast = fbm(u * 15.0 + 4.2, v * 6.5 + 1.8, 5);
      const fineBake = fbm(u * 65.0, v * 32.0, 3);

      // Golden-cream valleys -> toasted caramel ridges
      const roastMix = clamp01(
        smoothstep(0.28, 0.74, toast) * 0.78 + sharpPleat * 0.34,
      );
      let cr = lerp(236, 118, roastMix);
      let cg = lerp(204, 62, roastMix);
      let cb = lerp(152, 28, roastMix);

      // Darken top scorched overhang and bottom base
      const topChar = smoothstep(0.78, 0.99, v + (toast - 0.5) * 0.08);
      cr = lerp(cr, 48, topChar * 0.92);
      cg = lerp(cg, 23, topChar * 0.92);
      cb = lerp(cb, 14, topChar * 0.92);

      const botChar = 1 - smoothstep(0.0, 0.11, v + (toast - 0.5) * 0.04);
      cr = lerp(cr, 62, botChar * 0.78);
      cg = lerp(cg, 32, botChar * 0.78);
      cb = lerp(cb, 18, botChar * 0.78);

      const grain = (fineBake - 0.5) * 18 + (hash(x, y) - 0.5) * 8;
      const pIdx = y * width + x;
      const idx = pIdx * 4;
      out[idx] = clampByte(cr + grain);
      out[idx + 1] = clampByte(cg + grain * 0.88);
      out[idx + 2] = clampByte(cb + grain * 0.75);
      out[idx + 3] = 255;

      heightField[pIdx] = clamp01(
        0.48 +
          (sharpPleat - 0.35) * 0.42 +
          (toast - 0.5) * 0.16 +
          (fineBake - 0.5) * 0.14,
      );

      roughnessField[pIdx] = clamp01(
        lerp(0.68, 0.42, roastMix) + topChar * 0.24 + (fineBake - 0.5) * 0.08,
      );
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedCrustSet = {
    map: createCanvasTexture(canvas, THREE.SRGBColorSpace, 8),
    normalMap: buildNormalMapFromHeight(heightField, width, height, 2.6),
    roughnessMap: buildGrayscaleTexture(roughnessField, width, height),
  };
  return cachedCrustSet;
}

/**
 * High-detail Bakery Parchment Paper:
 * Unbleached kraft paper fibers, crisp crinkle creases, subtle butter grease halo,
 * and oven-toasted outer rim.
 */
export function createKraftPaperTextureSet(size = 512): PbrTextureSet {
  if (cachedKraftSet) return cachedKraftSet;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const out = img.data;
  const heightField = new Float32Array(size * size);
  const roughnessField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = 1 - y / size;
    const dy = (v - 0.5) * 2;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const dx = (u - 0.5) * 2;
      const r = Math.hypot(dx, dy);

      const crinkle = ridgeFbm(u * 14.0 + 1.5, v * 14.0 + 2.7, 4);
      const fiber = fbm(u * 70.0, v * 28.0, 3);
      const greaseRing =
        (1 - smoothstep(0.58, 0.84, r)) *
        (0.45 + 0.55 * fbm(u * 9.0, v * 9.0, 3));
      const singedRim = smoothstep(0.84, 1.0, r + (fiber - 0.5) * 0.08);

      let cr = 232;
      let cg = 217;
      let cb = 192;

      // Subtle butter-soaked translucency warmth under cake
      cr = lerp(cr, 212, greaseRing * 0.48);
      cg = lerp(cg, 189, greaseRing * 0.48);
      cb = lerp(cb, 152, greaseRing * 0.48);

      // Oven-toasted edges
      cr = lerp(cr, 174, singedRim * 0.55);
      cg = lerp(cg, 128, singedRim * 0.55);
      cb = lerp(cb, 82, singedRim * 0.55);

      const grain =
        (crinkle - 0.5) * 14 + (fiber - 0.5) * 10 + (hash(x, y) - 0.5) * 7;

      const pIdx = y * size + x;
      const idx = pIdx * 4;
      out[idx] = clampByte(cr + grain);
      out[idx + 1] = clampByte(cg + grain);
      out[idx + 2] = clampByte(cb + grain);
      out[idx + 3] = 255;

      heightField[pIdx] = clamp01(
        0.5 + (crinkle - 0.5) * 0.55 + (fiber - 0.5) * 0.12,
      );
      roughnessField[pIdx] = clamp01(0.92 - greaseRing * 0.34 + singedRim * 0.05);
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedKraftSet = {
    map: createCanvasTexture(canvas, THREE.SRGBColorSpace, 8),
    normalMap: buildNormalMapFromHeight(heightField, size, size, 2.2),
    roughnessMap: buildGrayscaleTexture(roughnessField, size, size),
  };
  return cachedKraftSet;
}

/**
 * Botanical Mint Leaf Texture & Vein Normal Map
 */
export function createMintLeafTextureSet(size = 256): LeafTextureSet {
  if (cachedMintSet) return cachedMintSet;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const out = img.data;
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = 1 - y / size; // 0 = stem base, 1 = leaf tip
    for (let x = 0; x < size; x++) {
      const u = x / size; // 0.5 = midrib
      const distMid = Math.abs(u - 0.5) * 2;

      const midrib = Math.exp(-distMid * distMid * 180);
      // Branching lateral veins curving toward tip
      const veinCoord = (v - distMid * 0.38) * 24.0;
      const lateral = Math.pow(Math.max(0, Math.cos(veinCoord)), 14) * (1 - distMid * 0.4);
      const leafNoise = fbm(u * 26.0, v * 26.0, 3);

      let cr = lerp(46, 76, leafNoise);
      let cg = lerp(104, 146, leafNoise);
      let cb = lerp(26, 44, leafNoise);

      // Lighter pale-green veins
      const veinMix = clamp01(midrib * 0.7 + lateral * 0.45);
      cr = lerp(cr, 128, veinMix);
      cg = lerp(cg, 174, veinMix);
      cb = lerp(cb, 76, veinMix);

      const pIdx = y * size + x;
      const idx = pIdx * 4;
      out[idx] = clampByte(cr);
      out[idx + 1] = clampByte(cg);
      out[idx + 2] = clampByte(cb);
      out[idx + 3] = 255;

      heightField[pIdx] = clamp01(
        0.5 + midrib * 0.35 - lateral * 0.22 + (leafNoise - 0.5) * 0.1,
      );
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedMintSet = {
    map: createCanvasTexture(canvas, THREE.SRGBColorSpace, 4),
    normalMap: buildNormalMapFromHeight(heightField, size, size, 2.0),
  };
  return cachedMintSet;
}

/**
 * Blueberry Skin Texture with Dusty Waxy Bloom
 */
export function createBlueberryTextureSet(size = 256): LeafTextureSet {
  if (cachedBlueberrySet) return cachedBlueberrySet;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const out = img.data;
  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = 1 - y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const bloom = fbm(u * 10.0 + 3.1, v * 10.0 + 6.4, 4);
      const micro = noise(u * 48.0, v * 48.0);
      const bloomMix = smoothstep(0.32, 0.74, bloom);

      const cr = lerp(22, 82, bloomMix) + (micro - 0.5) * 6;
      const cg = lerp(30, 102, bloomMix) + (micro - 0.5) * 6;
      const cb = lerp(54, 138, bloomMix) + (micro - 0.5) * 8;

      const pIdx = y * size + x;
      const idx = pIdx * 4;
      out[idx] = clampByte(cr);
      out[idx + 1] = clampByte(cg);
      out[idx + 2] = clampByte(cb);
      out[idx + 3] = 255;

      heightField[pIdx] = clamp01(0.5 + (micro - 0.5) * 0.16);
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedBlueberrySet = {
    map: createCanvasTexture(canvas, THREE.SRGBColorSpace, 4),
    normalMap: buildNormalMapFromHeight(heightField, size, size, 1.2),
  };
  return cachedBlueberrySet;
}
