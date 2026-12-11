import * as THREE from 'three';

type PixelDrawer = (ctx: CanvasRenderingContext2D, size: number) => void;

function makePixelTexture(drawer: PixelDrawer, size = 16): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  drawer(ctx, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

function seededNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function fillNoisyGrid(
  ctx: CanvasRenderingContext2D,
  size: number,
  palette: string[],
  seed: number
) {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = Math.floor(seededNoise(x, y, seed) * palette.length);
      ctx.fillStyle = palette[idx];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

export function createOreTexture(
  stonePalette: string[],
  oreColor: string,
  oreHighlight: string,
  seed: number
): THREE.CanvasTexture {
  return makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, stonePalette, seed);
    const specks: [number, number, boolean][] = [
      [3, 3, true], [4, 3, false], [3, 4, false],
      [10, 4, true], [11, 4, false], [11, 5, false],
      [5, 9, true], [6, 9, false], [5, 10, false],
      [11, 11, true], [12, 11, false], [12, 12, false],
      [2, 12, false], [8, 7, true],
    ];
    for (const [x, y, bright] of specks) {
      ctx.fillStyle = bright ? oreHighlight : oreColor;
      ctx.fillRect(x, y, 1, 1);
    }
  });
}

export function createMinecraftBlockTextures() {
  const stonePalette = ['#6e6e6e', '#7a7a7a', '#646464', '#858585'];

  const cobble = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#5b5b5b', '#747474', '#828282', '#666666'], 11);
    ctx.fillStyle = '#484848';
    ctx.fillRect(0, 5, size, 1);
    ctx.fillRect(0, 11, size, 1);
    ctx.fillRect(6, 0, 1, 6);
    ctx.fillRect(11, 5, 1, 7);
    ctx.fillRect(4, 11, 1, 5);
  });

  const oakPlanks = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#b88b52', '#a87c45', '#c5975c', '#9c713c'], 22);
    ctx.fillStyle = '#735027';
    for (let y = 0; y < size; y += 4) {
      ctx.fillRect(0, y, size, 1);
    }
    ctx.fillRect(7, 0, 1, 4);
    ctx.fillRect(13, 4, 1, 4);
    ctx.fillRect(4, 8, 1, 4);
    ctx.fillRect(11, 12, 1, 4);
  });

  const oakLog = makePixelTexture((ctx, size) => {
    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        const stripe = x % 3 === 0 ? '#4d361d' : seededNoise(x, y, 31) > 0.5 ? '#664928' : '#583f22';
        ctx.fillStyle = stripe;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const leaves = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#2d6a27', '#3b7e31', '#255520', '#4d963f'], 45);
    // Subtle dark pixel gaps for classic Minecraft leaf depth
    ctx.fillStyle = '#1b3f17';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (seededNoise(x, y, 49) > 0.82) ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const water = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#1e6fd9', '#257be8', '#1a61c2', '#3a8ef2'], 58);
  });

  const glowstone = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#d99b26', '#f4c542', '#fff1a8', '#b87614'], 72);
    ctx.fillStyle = '#fff9d6';
    ctx.fillRect(4, 4, 3, 3);
    ctx.fillRect(10, 9, 3, 3);
  });

  const goldBlock = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#eab308', '#facc15', '#fef08a', '#ca8a04'], 83);
    ctx.fillStyle = '#a16207';
    ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(2, 2, 4, 2);
  });

  const obsidian = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#130b24', '#1d1236', '#2a194d', '#0d0718'], 91);
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(3, 5, 1, 1);
    ctx.fillRect(11, 3, 1, 1);
    ctx.fillRect(8, 12, 1, 1);
  });

  const lapisBlock = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#1d4ed8', '#2563eb', '#1e40af', '#60a5fa'], 102);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, size, 1);
    ctx.fillRect(0, size - 1, size, 1);
    ctx.fillRect(0, 0, 1, size);
    ctx.fillRect(size - 1, 0, 1, size);
  });

  const emeraldBlock = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#16a34a', '#22c55e', '#4ade80', '#15803d'], 114);
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(3, 3, 3, 3);
    ctx.fillRect(4, 4, 5, 1);
  });

  const diamondBlock = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#06b6d4', '#22d3ee', '#67e8f9', '#0891b2'], 125);
    ctx.fillStyle = '#cffafe';
    ctx.fillRect(2, 2, 4, 3);
    ctx.fillRect(10, 10, 3, 3);
  });

  const redstoneBlock = makePixelTexture((ctx, size) => {
    fillNoisyGrid(ctx, size, ['#b91c1c', '#dc2626', '#ef4444', '#991b1b'], 136);
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(3, 3, 3, 2);
    ctx.fillRect(10, 9, 2, 3);
  });

  const diamondOre = createOreTexture(stonePalette, '#06b6d4', '#a5f3fc', 141);
  const redstoneOre = createOreTexture(stonePalette, '#dc2626', '#fca5a5', 142);

  return {
    cobble,
    oakPlanks,
    oakLog,
    leaves,
    water,
    glowstone,
    goldBlock,
    obsidian,
    lapisBlock,
    emeraldBlock,
    diamondBlock,
    redstoneBlock,
    diamondOre,
    redstoneOre,
  };
}

/** Crisp Minecraft wooden/pixel sign texture for floating 3D monument labels */
export function createSignTexture(
  title: string,
  subtitle: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Dark oak sign background with pixel border
  ctx.fillStyle = '#1a120b';
  ctx.fillRect(0, 0, 256, 96);

  ctx.fillStyle = '#3b2818';
  ctx.fillRect(4, 4, 248, 88);

  // Accent pixel bar at top
  ctx.fillStyle = accentHex;
  ctx.fillRect(4, 4, 248, 10);

  // Corner bolts
  ctx.fillStyle = '#d4d4d8';
  ctx.fillRect(10, 18, 4, 4);
  ctx.fillRect(242, 18, 4, 4);
  ctx.fillRect(10, 82, 4, 4);
  ctx.fillRect(242, 82, 4, 4);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 128, 42);

  // Subtitle
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 15px "Courier New", monospace';
  ctx.fillText(subtitle.slice(0, 26), 128, 72);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}
