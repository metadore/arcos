import * as THREE from 'three';
import { ArtPlate, MagazinePageSpec } from './magazineData';

export const PAGE_TEX_W = 1024;
export const PAGE_TEX_H = 1365;

export interface PageHitRegion {
  plate: ArtPlate;
  /** Normalized UV bounds [0..1] in canvas space (u: left->right, vTop: top->bottom) */
  uMin: number;
  uMax: number;
  vTopMin: number;
  vTopMax: number;
}

export interface RenderedPageTexture {
  texture: THREE.CanvasTexture;
  hitRegions: PageHitRegion[];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) {
        const remaining = words.slice(i).join(' ');
        const clipped =
          remaining.length > 44 ? `${remaining.slice(0, 41)}...` : remaining;
        ctx.fillText(clipped, x, curY);
        return curY + lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function drawPaperGrain(ctx: CanvasRenderingContext2D, isDark = false) {
  ctx.save();
  for (let i = 0; i < 2000; i++) {
    const x = ((i * 7919) % 1000) * 0.001 * PAGE_TEX_W;
    const y = ((i * 104729) % 1000) * 0.001 * PAGE_TEX_H;
    ctx.fillStyle = isDark
      ? i % 2 === 0
        ? 'rgba(255,255,255,0.035)'
        : 'rgba(0,0,0,0.09)'
      : i % 2 === 0
        ? 'rgba(255,255,255,0.16)'
        : 'rgba(55,35,15,0.05)';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function drawPolkaDots(
  ctx: CanvasRenderingContext2D,
  color: string,
  spacing = 46,
  radius = 8
) {
  ctx.save();
  ctx.fillStyle = color;
  for (let y = 20; y < PAGE_TEX_H; y += spacing) {
    const offset = (Math.floor(y / spacing) % 2) * (spacing / 2);
    for (let x = 20 + offset; x < PAGE_TEX_W; x += spacing) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSunburstRays(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rayCount = 16,
  color = 'rgba(217, 72, 50, 0.14)'
) {
  ctx.save();
  ctx.fillStyle = color;
  const maxR = 1650;
  for (let i = 0; i < rayCount; i++) {
    if (i % 2 !== 0) continue;
    const a1 = (i * Math.PI * 2) / rayCount;
    const a2 = ((i + 1) * Math.PI * 2) / rayCount;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a1) * maxR, cy + Math.sin(a1) * maxR);
    ctx.lineTo(cx + Math.cos(a2) * maxR, cy + Math.sin(a2) * maxR);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawOutlinedRetroText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  fill: string,
  innerOutline = '#f6ecd7',
  outerOutline = '#d94832',
  align: CanvasTextAlign = 'center',
  tilt = 0
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  // Outer red/ink stroke
  ctx.lineWidth = 22;
  ctx.strokeStyle = outerOutline;
  ctx.strokeText(text, 0, 0);

  // Inner cream stroke
  ctx.lineWidth = 11;
  ctx.strokeStyle = innerOutline;
  ctx.strokeText(text, 0, 0);

  ctx.fillStyle = fill;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawRetroPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  bg: string,
  fg: string,
  border: string,
  tilt = 0,
  w = 180,
  h = 46
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.fillStyle = border;
  drawRoundedRect(ctx, -w / 2 + 4, -h / 2 + 4, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = bg;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = '900 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  vertical = false
) {
  ctx.save();
  if (vertical) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.translate(-h / 2, -w / 2);
    const tmpW = w;
    w = h;
    h = tmpW;
  } else {
    ctx.translate(x, y);
  }

  ctx.fillStyle = '#f6ecd7';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#18202c';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, w, h);

  let bx = 10;
  let i = 0;
  while (bx < w - 12) {
    const bw = ((i * 7 + 3) % 4) + 2;
    ctx.fillStyle = '#18202c';
    ctx.fillRect(bx, 8, bw, h - 26);
    bx += bw + (((i * 5 + 2) % 4) + 2);
    i++;
  }
  ctx.fillStyle = '#18202c';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('87 896 5669 2026', w / 2, h - 6);
  ctx.restore();
}

function drawZigZag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  amp = 10,
  step = 26,
  color = '#f6ecd7'
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  let up = true;
  for (let px = x; px <= x + w; px += step) {
    ctx.lineTo(px, up ? y - amp : y + amp);
    up = !up;
  }
  ctx.lineWidth = 5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}

function drawGutterShadow(
  ctx: CanvasRenderingContext2D,
  spineSide: 'left' | 'right'
) {
  ctx.save();
  const grad =
    spineSide === 'left'
      ? ctx.createLinearGradient(0, 0, 110, 0)
      : ctx.createLinearGradient(PAGE_TEX_W - 110, 0, PAGE_TEX_W, 0);
  if (spineSide === 'left') {
    grad.addColorStop(0, 'rgba(15, 10, 5, 0.24)');
    grad.addColorStop(0.45, 'rgba(15, 10, 5, 0.07)');
    grad.addColorStop(1, 'rgba(15, 10, 5, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 110, PAGE_TEX_H);
  } else {
    grad.addColorStop(0, 'rgba(15, 10, 5, 0)');
    grad.addColorStop(0.55, 'rgba(15, 10, 5, 0.07)');
    grad.addColorStop(1, 'rgba(15, 10, 5, 0.24)');
    ctx.fillStyle = grad;
    ctx.fillRect(PAGE_TEX_W - 110, 0, 110, PAGE_TEX_H);
  }
  ctx.restore();
}

function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  fillColor: string,
  line1: string,
  line2: string,
  textColor = '#f6ecd7',
  strokeColor = '#18202c'
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  ctx.translate(cx, cy);
  ctx.rotate(-0.14);
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 24px sans-serif';
  if (line2) {
    ctx.fillText(line1, 0, -12);
    ctx.fillText(line2, 0, 14);
  } else {
    ctx.fillText(line1, 0, 0);
  }
  ctx.restore();
}

function drawWashiTape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  angle = -0.05
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxAspect = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgAspect > boxAspect) {
    sw = img.naturalHeight * boxAspect;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxAspect;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/** Draw a 5-point star photo cutout like Image 5 ("90's ERA") */
function drawStarPhotoCutout(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  borderColor = '#f6ecd7',
  outlineColor = '#9a3412'
) {
  ctx.save();
  const buildStar = (rOut: number, rIn: number) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? rOut : rIn;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  // Outer brown/red frame
  buildStar(outerR + 14, innerR + 8);
  ctx.fillStyle = outlineColor;
  ctx.fill();

  buildStar(outerR + 6, innerR + 3);
  ctx.fillStyle = borderColor;
  ctx.fill();

  buildStar(outerR, innerR);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    drawImageCover(
      ctx,
      img,
      cx - outerR,
      cy - outerR,
      outerR * 2,
      outerR * 2
    );
  } else {
    ctx.fillStyle = '#3b9c89';
    ctx.fillRect(cx - outerR, cy - outerR, outerR * 2, outerR * 2);
  }
  ctx.restore();
}

function drawPolaroid(
  ctx: CanvasRenderingContext2D,
  plate: ArtPlate,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  tiltRad: number,
  frameColor: string,
  tapeColor: string,
  hitRegions: PageHitRegion[],
  darkFrame = false
) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.translate(cx, cy);
  ctx.rotate(tiltRad);

  // Crisp comic/zine drop shadow
  ctx.fillStyle = '#18202c';
  ctx.fillRect(-w / 2 + 10, -h / 2 + 10, w, h);

  // Frame card (Teal/Cream border like Image 4!)
  ctx.fillStyle = frameColor;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#18202c';
  ctx.strokeRect(-w / 2, -h / 2, w, h);

  const pad = 16;
  const imgW = w - pad * 2;
  const imgH = h - pad * 2 - 58;
  const ix = -w / 2 + pad;
  const iy = -h / 2 + pad;

  ctx.fillStyle = '#18202c';
  ctx.fillRect(ix, iy, imgW, imgH);
  if (img && img.complete && img.naturalWidth > 0) {
    drawImageCover(ctx, img, ix, iy, imgW, imgH);
  } else {
    ctx.fillStyle = '#eab654';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`PLATE ${plate.plateNumber}`, 0, iy + imgH / 2);
  }
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f6ecd7';
  ctx.strokeRect(ix, iy, imgW, imgH);

  // Plate stamp
  ctx.fillStyle = '#d94832';
  ctx.fillRect(ix + 10, iy + 10, 106, 30);
  ctx.strokeStyle = '#f6ecd7';
  ctx.lineWidth = 2;
  ctx.strokeRect(ix + 10, iy + 10, 106, 30);
  ctx.fillStyle = '#f6ecd7';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`NO. ${plate.plateNumber}`, ix + 20, iy + 30);

  // Caption
  ctx.fillStyle = darkFrame ? '#f6ecd7' : '#18202c';
  ctx.font = '900 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(plate.title, 0, h / 2 - 36);

  ctx.fillStyle = darkFrame ? '#eab654' : '#7c2d12';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(plate.caption.toUpperCase(), 0, h / 2 - 14);

  ctx.restore();

  drawWashiTape(ctx, cx, y + 4, 118, 28, tapeColor, tiltRad * 0.5);

  hitRegions.push({
    plate,
    uMin: x / PAGE_TEX_W,
    uMax: (x + w) / PAGE_TEX_W,
    vTopMin: y / PAGE_TEX_H,
    vTopMax: (y + h) / PAGE_TEX_H,
  });
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  pageNumber: string,
  totalPages: number,
  dark = false
) {
  ctx.save();
  ctx.fillStyle = dark ? '#18202c' : '#18202c';
  ctx.fillRect(0, PAGE_TEX_H - 58, PAGE_TEX_W, 58);
  ctx.fillStyle = '#d94832';
  ctx.fillRect(0, PAGE_TEX_H - 64, PAGE_TEX_W, 6);

  ctx.fillStyle = '#f6ecd7';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PRATHA SINGH KHARSAN // RETRO ART ZINE 2026', 40, PAGE_TEX_H - 22);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#eab654';
  ctx.fillText(
    `${pageNumber} / ${String(totalPages).padStart(2, '0')}`,
    PAGE_TEX_W - 40,
    PAGE_TEX_H - 22
  );
  ctx.restore();
}

function renderPageToCanvas(
  ctx: CanvasRenderingContext2D,
  spec: MagazinePageSpec,
  spineSide: 'left' | 'right',
  imagesMap: Map<string, HTMLImageElement>
): PageHitRegion[] {
  const hitRegions: PageHitRegion[] = [];
  ctx.clearRect(0, 0, PAGE_TEX_W, PAGE_TEX_H);

  // Base retro zine paper colours (matching Images 4, 5, 6)
  const bgMap: Record<MagazinePageSpec['bgTone'], string> = {
    mustard: '#eab654',
    cream: '#f6ecd7',
    teal: '#3b9c89',
    polka: '#f5ead3',
    midnight: '#18202c',
  };
  ctx.fillStyle = bgMap[spec.bgTone];
  ctx.fillRect(0, 0, PAGE_TEX_W, PAGE_TEX_H);

  const isDark = spec.bgTone === 'midnight';
  if (spec.bgTone === 'polka') {
    drawPolkaDots(ctx, 'rgba(217, 72, 50, 0.24)', 48, 9);
  } else if (spec.bgTone === 'mustard') {
    drawSunburstRays(ctx, PAGE_TEX_W / 2, 460, 18, 'rgba(217, 72, 50, 0.14)');
  } else if (spec.bgTone === 'teal') {
    drawPolkaDots(ctx, 'rgba(246, 236, 215, 0.16)', 54, 7);
  }
  drawPaperGrain(ctx, isDark);

  // ── TEMPLATE 1: COVER (Images 3, 4 & 5 Mashup!) ─────────────────────────────
  if (spec.template === 'cover') {
    // Top dark navy banner (exact Image 4 top bar)
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, PAGE_TEX_W, 74);
    ctx.fillStyle = '#f6ecd7';
    ctx.font = '900 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('PRATHA #07', 40, 46);
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#eab654';
    ctx.fillText('ART & CODE SPECIAL ISSUE', PAGE_TEX_W - 40, 46);

    // Main framed manga/voxel cover art (Image 3: cover-manga.jpg)
    const heroImg = spec.coverImages?.[0]
      ? imagesMap.get(spec.coverImages[0])
      : undefined;

    const frameX = 64;
    const frameY = 190;
    const frameW = 896;
    const frameH = 1040;

    // Hard ink shadow + teal/cream zine border
    ctx.fillStyle = '#18202c';
    ctx.fillRect(frameX + 14, frameY + 14, frameW, frameH);
    ctx.fillStyle = '#3b9c89';
    ctx.fillRect(frameX - 10, frameY - 10, frameW + 20, frameH + 20);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#18202c';
    ctx.strokeRect(frameX - 10, frameY - 10, frameW + 20, frameH + 20);

    ctx.fillStyle = '#18202c';
    ctx.fillRect(frameX, frameY, frameW, frameH);
    if (heroImg && heroImg.complete && heroImg.naturalWidth > 0) {
      drawImageCover(ctx, heroImg, frameX, frameY, frameW, frameH);
    }

    // Bold 90s "Reboot!" Mint-Teal & Red Outlined Display Title at Top
    drawOutlinedRetroText(
      ctx,
      'Reboot!',
      PAGE_TEX_W / 2,
      142,
      'italic 900 132px Georgia, serif',
      '#3b9c89',
      '#f6ecd7',
      '#d94832',
      'center',
      -0.04
    );

    // Top-right rotated sticker from Image 4
    ctx.save();
    ctx.translate(888, 130);
    ctx.rotate(0.12);
    ctx.fillStyle = '#3b9c89';
    ctx.fillRect(-102, -34, 204, 68);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#18202c';
    ctx.strokeRect(-102, -34, 204, 68);
    ctx.fillStyle = '#f6ecd7';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ASK WEIRD QUESTIONS', 0, -8);
    ctx.fillText('SHIP ART & CODE', 0, 14);
    ctx.restore();

    // Retro "COOL" pill sticker (Image 4)
    drawRetroPill(
      ctx,
      'COOL',
      138,
      360,
      '#3b9c89',
      '#f6ecd7',
      '#f6ecd7',
      -0.08,
      158,
      54
    );

    // "HEY!" Comic Burst (Image 5)
    drawStarburst(
      ctx,
      865,
      525,
      104,
      62,
      12,
      '#eab654',
      'HEY!',
      '',
      '#18202c',
      '#d94832'
    );

    // Star-shaped inset portrait of studio illustration (Image 2 + Image 5 star cutout!)
    const insetImg = spec.coverImages?.[1]
      ? imagesMap.get(spec.coverImages[1])
      : undefined;
    drawStarPhotoCutout(ctx, insetImg, 185, 865, 130, 62, '#f6ecd7', '#d94832');

    // Bottom "2026 SPECIAL ISSUE" outlined badge (Image 5)
    drawOutlinedRetroText(
      ctx,
      '2026',
      180,
      1068,
      '900 84px sans-serif',
      '#d94832',
      '#f6ecd7',
      '#18202c',
      'center'
    );
    drawOutlinedRetroText(
      ctx,
      'SPECIAL ISSUE',
      228,
      1138,
      '900 38px sans-serif',
      '#eab654',
      '#f6ecd7',
      '#18202c',
      'center'
    );
    drawZigZag(ctx, 76, 1172, 340, 8, 22, '#f6ecd7');

    // Bottom red ribbon banner (Image 4 bottom)
    ctx.fillStyle = '#d94832';
    ctx.fillRect(54, 1192, 790, 90);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#18202c';
    ctx.strokeRect(54, 1192, 790, 90);

    ctx.fillStyle = '#f6ecd7';
    ctx.fillRect(74, 1208, 260, 58);
    ctx.fillStyle = '#d94832';
    ctx.font = '900 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRATHA!', 204, 1250);

    ctx.fillStyle = '#f6ecd7';
    ctx.font = '900 26px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(spec.stickyNote ?? 'ORIGINAL ART PLATES', 356, 1232);
    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('CLICK RIGHT PAGE TO FLIP →', 356, 1264);

    // Barcode on bottom-right (Image 4 & 5)
    drawBarcode(ctx, 875, 1020, 74, 240, true);

    drawFooter(ctx, spec.pageNumber, spec.totalPages);
  }

  // ── TEMPLATE 2: EDITORIAL (Image 4 "Reboot!" Double Portrait Spread) ────────
  else if (spec.template === 'editorial') {
    // Top navy bar
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, PAGE_TEX_W, 64);
    ctx.fillStyle = '#f6ecd7';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(spec.sectionTag, PAGE_TEX_W / 2, 40);

    // Outlined retro headline
    drawOutlinedRetroText(
      ctx,
      spec.headline,
      365,
      145,
      'italic 900 84px Georgia, serif',
      '#3b9c89',
      '#f6ecd7',
      '#d94832',
      'center',
      -0.025
    );

    // Left hero studio portrait (Image 2: portrait-studio.jpg)
    const studioImg = spec.coverImages?.[0]
      ? imagesMap.get(spec.coverImages[0])
      : undefined;
    ctx.save();
    ctx.translate(285, 515);
    ctx.rotate(-0.03);
    ctx.fillStyle = '#18202c';
    ctx.fillRect(-215, -280, 445, 575);
    ctx.fillStyle = '#3b9c89';
    ctx.fillRect(-225, -290, 445, 575);
    ctx.strokeStyle = '#f6ecd7';
    ctx.lineWidth = 6;
    ctx.strokeRect(-215, -280, 425, 555);
    if (studioImg && studioImg.complete && studioImg.naturalWidth > 0) {
      drawImageCover(ctx, studioImg, -210, -275, 415, 545);
    }
    ctx.restore();

    drawRetroPill(
      ctx,
      'ARTIST',
      140,
      275,
      '#3b9c89',
      '#f6ecd7',
      '#f6ecd7',
      -0.07,
      165,
      46
    );

    // Right tilted Polaroid (Image 1: portrait-jan.jpg)
    const janImg = spec.coverImages?.[1]
      ? imagesMap.get(spec.coverImages[1])
      : undefined;
    ctx.save();
    ctx.translate(765, 365);
    ctx.rotate(0.055);
    ctx.fillStyle = '#18202c';
    ctx.fillRect(-175, -210, 365, 435);
    ctx.fillStyle = '#f6ecd7';
    ctx.fillRect(-185, -220, 365, 435);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#3b9c89';
    ctx.strokeRect(-185, -220, 365, 435);
    if (janImg && janImg.complete && janImg.naturalWidth > 0) {
      drawImageCover(ctx, janImg, -168, -202, 330, 355);
    }
    ctx.fillStyle = '#d94832';
    ctx.font = 'italic 900 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('JAN 17, 2026', -2, 185);
    ctx.restore();

    // "DECEMBER / 2026" rotated red stamp
    ctx.save();
    ctx.translate(585, 215);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#18202c';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ISSUE 07', 3, 3);
    ctx.fillStyle = '#d94832';
    ctx.fillText('ISSUE 07', 0, 0);
    ctx.restore();

    // Featured Genesis Plate #01 on bottom-right
    const p1 = spec.plates[0];
    if (p1) {
      drawPolaroid(
        ctx,
        p1,
        imagesMap.get(p1.image),
        570,
        635,
        390,
        435,
        -0.02,
        '#3b9c89',
        'rgba(217, 72, 50, 0.78)',
        hitRegions,
        true
      );
    }

    // Editor's Note Cream Card on bottom-left
    ctx.fillStyle = '#18202c';
    ctx.fillRect(58, 845, 485, 365);
    ctx.fillStyle = '#f6ecd7';
    ctx.fillRect(48, 835, 485, 365);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#18202c';
    ctx.strokeRect(48, 835, 485, 365);

    ctx.fillStyle = '#d94832';
    ctx.fillRect(48, 835, 485, 46);
    ctx.fillStyle = '#f6ecd7';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HIGH UPGRADE // EDITOR’S NOTE', 70, 864);

    ctx.fillStyle = '#18202c';
    ctx.font = '22px Georgia, serif';
    wrapText(ctx, spec.bodyCopy ?? '', 70, 922, 440, 32, 6);

    ctx.fillStyle = '#3b9c89';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(spec.stickyNote ?? '', 70, 1170);

    // Starburst badge
    drawStarburst(
      ctx,
      885,
      1150,
      78,
      54,
      12,
      '#d94832',
      'SPECIAL',
      'ZINE',
      '#f6ecd7'
    );

    drawFooter(ctx, spec.pageNumber, spec.totalPages);
  }

  // ── TEMPLATE 3: COMIC PANEL (Images 3 & 5 Retro Comic Style) ────────────────
  else if (spec.template === 'comic-panel') {
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, PAGE_TEX_W, 56);
    ctx.fillStyle = '#eab654';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(spec.sectionTag, 40, 35);

    // Outlined headline
    drawOutlinedRetroText(
      ctx,
      spec.headline,
      440,
      138,
      '900 72px sans-serif',
      '#18202c',
      '#f6ecd7',
      '#3b9c89',
      'center'
    );

    drawStarburst(ctx, 885, 138, 76, 48, 12, '#eab654', 'HEY!', '', '#18202c', '#d94832');

    // 3 Retro Comic Panels (Teal, Red, Mustard)
    const panelConfigs = [
      { x: 48, y: 235, w: 450, h: 495, bg: '#3b9c89', tag: 'COOL!' },
      { x: 526, y: 235, w: 450, h: 495, bg: '#d94832', tag: 'ZAP!' },
      { x: 48, y: 760, w: 928, h: 500, bg: '#eab654', tag: 'SYNTH!' },
    ];

    spec.plates.slice(0, 3).forEach((plate, idx) => {
      const cfg = panelConfigs[idx];
      ctx.fillStyle = '#18202c';
      ctx.fillRect(cfg.x + 8, cfg.y + 8, cfg.w, cfg.h);
      ctx.fillStyle = cfg.bg;
      ctx.fillRect(cfg.x, cfg.y, cfg.w, cfg.h);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#18202c';
      ctx.strokeRect(cfg.x, cfg.y, cfg.w, cfg.h);

      const pad = 18;
      const imgW = idx === 2 ? 440 : cfg.w - pad * 2;
      const imgH = idx === 2 ? cfg.h - pad * 2 : cfg.h - 135;
      const ix = cfg.x + pad;
      const iy = cfg.y + pad;

      ctx.fillStyle = '#18202c';
      ctx.fillRect(ix, iy, imgW, imgH);
      const img = imagesMap.get(plate.image);
      if (img && img.complete && img.naturalWidth > 0) {
        drawImageCover(ctx, img, ix, iy, imgW, imgH);
      }
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#f6ecd7';
      ctx.strokeRect(ix, iy, imgW, imgH);

      ctx.fillStyle = '#18202c';
      ctx.fillRect(ix + 10, iy + 10, 128, 34);
      ctx.fillStyle = '#eab654';
      ctx.font = '900 18px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${cfg.tag} #${plate.plateNumber}`, ix + 18, iy + 33);

      ctx.fillStyle = '#f6ecd7';
      if (idx === 2) {
        ctx.fillRect(ix + imgW + 22, iy, cfg.w - imgW - pad * 2 - 22, imgH);
        ctx.strokeStyle = '#18202c';
        ctx.strokeRect(ix + imgW + 22, iy, cfg.w - imgW - pad * 2 - 22, imgH);
        ctx.fillStyle = '#18202c';
        ctx.font = '900 32px Georgia, serif';
        ctx.fillText(plate.title, ix + imgW + 44, iy + 62);
        ctx.font = 'bold 17px monospace';
        ctx.fillStyle = '#d94832';
        ctx.fillText(plate.medium, ix + imgW + 44, iy + 96);
        ctx.fillStyle = '#1e293b';
        ctx.font = '21px Georgia, serif';
        wrapText(ctx, plate.story, ix + imgW + 44, iy + 148, 390, 32, 6);
        ctx.fillStyle = '#3b9c89';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('CLICK PLATE TO INSPECT →', ix + imgW + 44, iy + imgH - 28);
      } else {
        ctx.fillRect(ix, iy + imgH + 12, imgW, 88);
        ctx.strokeStyle = '#18202c';
        ctx.strokeRect(ix, iy + imgH + 12, imgW, 88);
        ctx.fillStyle = '#18202c';
        ctx.font = '900 22px Georgia, serif';
        ctx.fillText(plate.title, ix + 14, iy + imgH + 46);
        ctx.font = 'bold 14px monospace';
        ctx.fillStyle = '#7c2d12';
        ctx.fillText(plate.caption.toUpperCase(), ix + 14, iy + imgH + 78);
      }

      hitRegions.push({
        plate,
        uMin: ix / PAGE_TEX_W,
        uMax: (ix + imgW) / PAGE_TEX_W,
        vTopMin: iy / PAGE_TEX_H,
        vTopMax: (iy + imgH) / PAGE_TEX_H,
      });
    });

    drawFooter(ctx, spec.pageNumber, spec.totalPages);
  }

  // ── TEMPLATE 4: VINYL SLEEVE (Retro Turntable + Sunburst Palette) ──────────
  else if (spec.template === 'vinyl-sleeve') {
    drawSunburstRays(ctx, PAGE_TEX_W / 2, 475, 20, 'rgba(59, 156, 137, 0.14)');

    ctx.fillStyle = '#3b9c89';
    ctx.fillRect(48, 44, 260, 38);
    ctx.fillStyle = '#18202c';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('● NOW_PLAYING // LP', 62, 68);

    ctx.fillStyle = '#eab654';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('SIDE A · 1987-2026', PAGE_TEX_W - 48, 68);

    const discX = PAGE_TEX_W / 2;
    const discY = 475;
    ctx.beginPath();
    ctx.arc(discX, discY, 340, 0, Math.PI * 2);
    ctx.fillStyle = '#11151d';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#eab654';
    ctx.stroke();

    [290, 250, 210].forEach((r) => {
      ctx.beginPath();
      ctx.arc(discX, discY, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(246, 236, 215, 0.15)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    const p1 = spec.plates[0];
    if (p1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(discX, discY, 175, 0, Math.PI * 2);
      ctx.clip();
      const img = imagesMap.get(p1.image);
      if (img && img.complete && img.naturalWidth > 0) {
        drawImageCover(ctx, img, discX - 175, discY - 175, 350, 350);
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(discX, discY, 175, 0, Math.PI * 2);
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#d94832';
      ctx.stroke();

      hitRegions.push({
        plate: p1,
        uMin: (discX - 180) / PAGE_TEX_W,
        uMax: (discX + 180) / PAGE_TEX_W,
        vTopMin: (discY - 180) / PAGE_TEX_H,
        vTopMax: (discY + 180) / PAGE_TEX_H,
      });
    }

    // Tonearm
    ctx.strokeStyle = '#f6ecd7';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(860, 170);
    ctx.lineTo(705, 515);
    ctx.stroke();
    ctx.fillStyle = '#d94832';
    ctx.beginPath();
    ctx.arc(860, 170, 24, 0, Math.PI * 2);
    ctx.fill();

    const p2 = spec.plates[1];
    if (p2) {
      drawPolaroid(
        ctx,
        p2,
        imagesMap.get(p2.image),
        625,
        855,
        345,
        405,
        -0.025,
        '#3b9c89',
        'rgba(234, 182, 84, 0.8)',
        hitRegions,
        true
      );
    }

    drawOutlinedRetroText(
      ctx,
      spec.headline,
      305,
      910,
      '900 50px sans-serif',
      '#eab654',
      '#f6ecd7',
      '#d94832',
      'center'
    );

    ctx.textAlign = 'left';
    ctx.fillStyle = '#3b9c89';
    ctx.font = 'bold 19px monospace';
    ctx.fillText(spec.subheadline ?? '', 48, 968);

    ctx.fillStyle = '#f6ecd7';
    ctx.font = '21px Georgia, serif';
    wrapText(ctx, spec.bodyCopy ?? '', 48, 1015, 540, 32, 4);

    ctx.fillStyle = '#d94832';
    ctx.fillRect(48, 1175, 540, 40);
    ctx.fillStyle = '#f6ecd7';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('THREE.JS ✦ WEBGL ✦ GLSL ✦ SKETCHBOOK LP', 64, 1201);

    drawFooter(ctx, spec.pageNumber, spec.totalPages, true);
  }

  // ── TEMPLATE 5: BACK COVER (Image 5 "90's ERA / RETRO REWIND" Style) ───────
  else if (spec.template === 'back-cover') {
    drawOutlinedRetroText(
      ctx,
      "90's ERA",
      PAGE_TEX_W / 2,
      110,
      '900 120px sans-serif',
      '#1e293b',
      '#f6ecd7',
      '#18202c',
      'center'
    );

    // Dark brown/red pill banner "RETRO REWIND"
    drawRetroPill(
      ctx,
      'RETRO REWIND',
      380,
      235,
      '#7c2d12',
      '#f6ecd7',
      '#f6ecd7',
      0,
      540,
      70
    );

    // Main center portrait (portrait-jan.jpg)
    const janImg = spec.coverImages?.[0]
      ? imagesMap.get(spec.coverImages[0])
      : undefined;
    ctx.save();
    ctx.fillStyle = '#18202c';
    ctx.fillRect(102, 312, 470, 560);
    ctx.fillStyle = '#3b9c89';
    ctx.fillRect(90, 300, 470, 560);
    ctx.strokeStyle = '#f6ecd7';
    ctx.lineWidth = 6;
    ctx.strokeRect(102, 312, 446, 536);
    if (janImg && janImg.complete && janImg.naturalWidth > 0) {
      drawImageCover(ctx, janImg, 106, 316, 438, 528);
    }
    ctx.restore();

    // Closing plate #19 inside star cutout!
    const closingPlate = spec.plates[0];
    if (closingPlate) {
      const pImg = imagesMap.get(closingPlate.image);
      drawStarPhotoCutout(ctx, pImg, 770, 585, 165, 80, '#f6ecd7', '#d94832');
      hitRegions.push({
        plate: closingPlate,
        uMin: 605 / PAGE_TEX_W,
        uMax: 935 / PAGE_TEX_W,
        vTopMin: 420 / PAGE_TEX_H,
        vTopMax: 750 / PAGE_TEX_H,
      });
    }

    drawStarburst(ctx, 845, 290, 96, 56, 12, '#eab654', 'HEY!', '', '#18202c', '#18202c');

    drawOutlinedRetroText(
      ctx,
      '2026',
      250,
      965,
      '900 104px sans-serif',
      '#d94832',
      '#f6ecd7',
      '#18202c',
      'center'
    );
    drawOutlinedRetroText(
      ctx,
      'SPECIAL ISSUE',
      310,
      1055,
      '900 44px sans-serif',
      '#3b9c89',
      '#f6ecd7',
      '#18202c',
      'center'
    );
    drawZigZag(ctx, 76, 1105, 520, 10, 26, '#d94832');

    // Bottom tagline box
    ctx.fillStyle = '#7c2d12';
    drawRoundedRect(ctx, 64, 1140, 540, 122, 20);
    ctx.fill();
    ctx.strokeStyle = '#f6ecd7';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#f6ecd7';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    wrapText(
      ctx,
      'Built with curiosity. Debugged with persistence. Still under development.',
      92,
      1182,
      480,
      32,
      3
    );

    // Barcode bottom right
    drawBarcode(ctx, 660, 1145, 295, 112, false);

    drawFooter(ctx, spec.pageNumber, spec.totalPages);
  }

  // ── TEMPLATE 6: RETRO ZINE SCRAPBOOK SPREADS (Pages 04–06, 08–09) ──────────
  else {
    // Navy top header bar
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, PAGE_TEX_W, 54);
    ctx.fillStyle = '#eab654';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(spec.sectionTag, 40, 34);

    drawOutlinedRetroText(
      ctx,
      spec.headline,
      54,
      122,
      'italic 900 68px Georgia, serif',
      '#3b9c89',
      '#f6ecd7',
      '#d94832',
      'left',
      -0.01
    );

    drawRetroPill(
      ctx,
      (spec.subheadline ?? 'RETRO ARCHIVE').toUpperCase(),
      760,
      115,
      '#d94832',
      '#f6ecd7',
      '#18202c',
      0.04,
      370,
      46
    );

    const plates = spec.plates;

    if (plates.length >= 3) {
      drawPolaroid(
        ctx,
        plates[0],
        imagesMap.get(plates[0].image),
        52,
        215,
        435,
        485,
        -0.02,
        '#f6ecd7',
        'rgba(217, 72, 50, 0.78)',
        hitRegions
      );
      drawPolaroid(
        ctx,
        plates[1],
        imagesMap.get(plates[1].image),
        530,
        200,
        435,
        485,
        0.022,
        '#eab654',
        'rgba(59, 156, 137, 0.8)',
        hitRegions
      );
      drawPolaroid(
        ctx,
        plates[2],
        imagesMap.get(plates[2].image),
        60,
        735,
        470,
        495,
        0.014,
        '#3b9c89',
        'rgba(217, 72, 50, 0.75)',
        hitRegions,
        true
      );

      // Retro sticky note next to 3rd plate
      ctx.save();
      ctx.translate(760, 965);
      ctx.rotate(-0.025);
      ctx.fillStyle = '#18202c';
      ctx.fillRect(-177, -157, 370, 330);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-185, -165, 370, 330);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#18202c';
      ctx.strokeRect(-185, -165, 370, 330);
      ctx.fillStyle = '#d94832';
      ctx.font = 'bold 17px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('STUDIO NOTE:', -155, -110);
      ctx.fillStyle = '#18202c';
      ctx.font = 'italic 23px Georgia, serif';
      wrapText(ctx, plates[2].story, -155, -60, 310, 34, 6);
      ctx.restore();
      drawWashiTape(ctx, 760, 795, 110, 28, 'rgba(59, 156, 137, 0.8)', 0.04);
    } else {
      const pA = plates[0];
      const pB = plates[1];

      if (pA) {
        drawPolaroid(
          ctx,
          pA,
          imagesMap.get(pA.image),
          54,
          218,
          445,
          535,
          -0.018,
          '#f6ecd7',
          'rgba(217, 72, 50, 0.78)',
          hitRegions
        );

        ctx.fillStyle = '#18202c';
        ctx.fillRect(544, 240, 435, 315);
        ctx.fillStyle = '#f6ecd7';
        ctx.fillRect(534, 230, 435, 315);
        ctx.strokeStyle = '#18202c';
        ctx.lineWidth = 4;
        ctx.strokeRect(534, 230, 435, 315);
        drawWashiTape(ctx, 750, 230, 120, 28, 'rgba(59, 156, 137, 0.85)', 0);

        ctx.fillStyle = '#d94832';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`PLATE ${pA.plateNumber} · ${pA.medium.toUpperCase()}`, 560, 280);

        ctx.fillStyle = '#18202c';
        ctx.font = '900 28px Georgia, serif';
        ctx.fillText(pA.title, 560, 322);

        ctx.fillStyle = '#334155';
        ctx.font = '21px Georgia, serif';
        wrapText(ctx, pA.story, 560, 370, 380, 32, 5);
      }

      if (pB) {
        drawPolaroid(
          ctx,
          pB,
          imagesMap.get(pB.image),
          518,
          610,
          450,
          550,
          0.02,
          '#3b9c89',
          'rgba(234, 182, 84, 0.85)',
          hitRegions,
          true
        );

        ctx.fillStyle = '#18202c';
        ctx.fillRect(64, 800, 430, 420);
        ctx.fillStyle = '#f6ecd7';
        ctx.fillRect(54, 790, 430, 420);
        ctx.strokeStyle = '#18202c';
        ctx.lineWidth = 4;
        ctx.strokeRect(54, 790, 430, 420);
        drawWashiTape(ctx, 265, 790, 120, 28, 'rgba(217, 72, 50, 0.78)', 0);

        ctx.fillStyle = '#3b9c89';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`PLATE ${pB.plateNumber} · ${pB.medium.toUpperCase()}`, 80, 840);

        ctx.fillStyle = '#18202c';
        ctx.font = '900 28px Georgia, serif';
        ctx.fillText(pB.title, 80, 882);

        ctx.fillStyle = '#334155';
        ctx.font = '20px Georgia, serif';
        wrapText(ctx, pB.story, 80, 928, 378, 30, 5);

        if (spec.stickyNote) {
          ctx.fillStyle = '#eab654';
          ctx.fillRect(80, 1095, 378, 92);
          ctx.strokeStyle = '#18202c';
          ctx.lineWidth = 3;
          ctx.strokeRect(80, 1095, 378, 92);
          ctx.fillStyle = '#18202c';
          ctx.font = 'italic bold 17px Georgia, serif';
          wrapText(ctx, spec.stickyNote, 96, 1128, 345, 24, 3);
        }
      }
    }

    drawFooter(ctx, spec.pageNumber, spec.totalPages);
  }

  drawGutterShadow(ctx, spineSide);
  return hitRegions;
}

export function createMagazinePageTexture(
  spec: MagazinePageSpec,
  spineSide: 'left' | 'right',
  maxAnisotropy: number
): RenderedPageTexture {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_TEX_W;
  canvas.height = PAGE_TEX_H;
  const ctx = canvas.getContext('2d')!;

  const imagesMap = new Map<string, HTMLImageElement>();
  let hitRegions = renderPageToCanvas(ctx, spec, spineSide, imagesMap);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;

  const result: RenderedPageTexture = { texture, hitRegions };

  const allUrls = new Set<string>([
    ...spec.plates.map((p) => p.image),
    ...(spec.coverImages ?? []),
  ]);

  allUrls.forEach((url) => {
    if (imagesMap.has(url)) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imagesMap.set(url, img);
      hitRegions = renderPageToCanvas(ctx, spec, spineSide, imagesMap);
      result.hitRegions = hitRegions;
      texture.needsUpdate = true;
    };
    img.src = url;
  });

  return result;
}
