import fs from 'fs';
import path from 'path';
import {
  ArtPlate,
  createPlateFromAsset,
  PlateMetadataOverride,
} from './magazineData';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif']);

const SIGNATURE_ORDER = [
  'genesis.png',
  'compiler_tear.png',
  'hermit_circuit.png',
  'molecular_espresso.png',
];

function sortArtFilenames(a: string, b: string): number {
  const sigA = SIGNATURE_ORDER.indexOf(a);
  const sigB = SIGNATURE_ORDER.indexOf(b);
  if (sigA !== -1 && sigB !== -1) return sigA - sigB;
  if (sigA !== -1) return -1;
  if (sigB !== -1) return 1;

  const numA = a.match(/^art_(\d+)\./i);
  const numB = b.match(/^art_(\d+)\./i);
  if (numA && numB) return Number(numA[1]) - Number(numB[1]);
  if (numA) return -1;
  if (numB) return 1;

  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Automatically scans `public/images/art/` for artwork files and merges optional
 * metadata from `public/images/art/captions.json`.
 * Dropping any new image into `public/images/art/` adds it to the 3D magazine with zero code changes!
 */
export function getLocalArtPlates(): ArtPlate[] {
  const artDir = path.join(process.cwd(), 'public', 'images', 'art');
  if (!fs.existsSync(artDir)) return [];

  let captions: Record<string, PlateMetadataOverride> = {};
  const captionsPath = path.join(artDir, 'captions.json');
  if (fs.existsSync(captionsPath)) {
    try {
      captions = JSON.parse(fs.readFileSync(captionsPath, 'utf-8'));
    } catch {
      // Ignore malformed captions.json and fall back to filename-based titles
    }
  }

  const entries = fs.readdirSync(artDir, { withFileTypes: true });
  const imageFiles = entries
    .filter(
      (entry) =>
        entry.isFile() &&
        IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
    )
    .map((entry) => entry.name)
    .sort(sortArtFilenames);

  return imageFiles.map((filename, idx) =>
    createPlateFromAsset(
      filename,
      `/images/art/${encodeURIComponent(filename)}`,
      idx,
      captions[filename]
    )
  );
}
