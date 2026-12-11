export interface ArtPlate {
  id: string;
  plateNumber: string;
  title: string;
  subtitle: string;
  image: string;
  story: string;
  about: string;
  caption: string;
  medium: string;
}

export type PageTemplate =
  | 'cover'
  | 'editorial'
  | 'scrapbook-double'
  | 'scrapbook-feature'
  | 'comic-panel'
  | 'vinyl-sleeve'
  | 'back-cover';

export interface MagazinePageSpec {
  pageNumber: string;
  totalPages: number;
  template: PageTemplate;
  sectionTag: string;
  headline: string;
  subheadline?: string;
  bodyCopy?: string;
  stickyNote?: string;
  calloutBadge?: string;
  bgTone: 'mustard' | 'cream' | 'teal' | 'polka' | 'midnight';
  accentColor: string;
  coverImages?: string[];
  plates: ArtPlate[];
}

export interface MagazineSheet {
  sheetIndex: number;
  label: string;
  front: MagazinePageSpec; // Right-hand side before flip
  back: MagazinePageSpec;  // Left-hand side after flip
}

export interface PlateMetadataOverride {
  title?: string;
  subtitle?: string;
  story?: string;
  about?: string;
  caption?: string;
  medium?: string;
}

export const KNOWN_PLATE_METADATA: Record<string, PlateMetadataOverride> = {
  'genesis.png': {
    title: 'Artism #01',
    subtitle: 'Digital Origin · Studio Plate',
    story:
      'Created during a 14-hour coding marathon. Somewhere around hour eleven, logic and colour started speaking the same language.',
    about:
      'An exploration of how biological curiosity and computational structure collide—layered gradients and sharp architectural geometry.',
    caption: 'grown, not generated — artism 01',
    medium: 'Digital Illustration · 2026',
  },
  'compiler_tear.png': {
    title: 'Artism #02',
    subtitle: 'First-Try Build Euphoria',
    story:
      'A visual representation of what my brain feels like when a gnarly C++ / PyTorch pipeline actually compiles on the first try.',
    about:
      'Captures the rare, euphoric moment of pure logical alignment—high-contrast edges breaking through static noise.',
    caption: 'zero warnings, pure dopamine',
    medium: 'Mixed Digital · 2026',
  },
  'hermit_circuit.png': {
    title: 'Artism #03',
    subtitle: 'Sensors & Solitude',
    story:
      'Ultrasonic sensors and late-night ink. This is what happens when you prefer talking to microcontrollers over small talk.',
    about:
      'Celebrates the quiet beauty of hardware traces and hidden electronic pathways usually sealed inside black enclosures.',
    caption: 'debug mode: permanently on',
    medium: 'Circuit Study · 2026',
  },
  'molecular_espresso.png': {
    title: 'Artism #04',
    subtitle: 'Chemistry + Code + Caffeine',
    story:
      'Chemistry + Code + Desperation = this plate. Drawn while waiting three days for a model to finish converging.',
    about:
      'Visualizes molecular bonds as luminous digital nodes, bridging organic chemistry notebooks with shader math.',
    caption: 'epoch 300 // third espresso',
    medium: 'Chem-Art Synthesis · 2026',
  },
  'art_1.jpeg': {
    title: 'Artism #05',
    subtitle: 'Between Lectures',
    story:
      'Collected in the margins between computer architecture lectures—proof that a ruler and an ink pen beat boredom every time.',
    about:
      'Traditional hand-drawn linework exploring rhythm, proportion, and sharp tonal contrast on textured paper.',
    caption: 'margin notes // VIT Chennai',
    medium: 'Ink & Paper',
  },
  'art_2.jpeg': {
    title: 'Artism #06',
    subtitle: 'Quiet Hours',
    story:
      'I tried explaining this composition to my parents. They politely asked if I was still going to graduate on time.',
    about:
      'A study in shadow weight and negative space, letting raw paper texture carry the highlights.',
    caption: 'midnight studio pass',
    medium: 'Graphite & Pigment',
  },
  'art_3.jpeg': {
    title: 'Artism #07',
    subtitle: 'Curiosity Artifact',
    story:
      'A card-carrying nerd’s interpretation of stillness—mostly instinct, slightly mathematical.',
    about:
      'Balances delicate hatching with bold silhouette framing, echoing vintage printmaker plates.',
    caption: 'always shipping, always sketching',
    medium: 'Illustration',
  },
  'art_4.jpeg': {
    title: 'Artism #08',
    subtitle: 'Boundary Study',
    story:
      'I named this one "Segmentation Fault" because, like a chaotic week before deadlines, it refuses to stay inside neat bounds.',
    about:
      'Intentional breaks in contour and overlapping planes explore how order dissolves into expressive motion.',
    caption: 'out of bounds // handle with care',
    medium: 'Mixed Media',
  },
  'art_5.jpeg': {
    title: 'Artism #09',
    subtitle: 'Natural Systems',
    story:
      'Inspired by the branching geometry of neural trees and real leaves—biology always had the best algorithms.',
    about:
      'Organic textures layered with deliberate symmetry, tying together connectomics curiosity and fine art.',
    caption: 'biology wrote the blueprint',
    medium: 'Paper & Colour',
  },
  'art_6.jpeg': {
    title: 'Artism #10',
    subtitle: 'Retro Palette Test',
    story:
      'Tested how much emotion you can squeeze out of five stubborn colours and a single brush.',
    about:
      'Warm midtones juxtaposed against deep ink accents, echoing the retro print palette of Issue 07.',
    caption: 'five inks, zero shortcuts',
    medium: 'Colour Study',
  },
  'art_7.jpeg': {
    title: 'Artism #11',
    subtitle: 'Cartography Note',
    story:
      'Drawn right after staring at 12-D embedding globes for hours—everything started looking like constellations.',
    about:
      'Maps emotional depth into visual altitude with layered washes and crisp horizon markers.',
    caption: 'latitude // unknown',
    medium: 'Traditional Study',
  },
  'art_8.jpeg': {
    title: 'Artism #12',
    subtitle: 'Structural Form',
    story:
      'Inspired by the structural beauty of a clean architecture diagram—or maybe it just looked cool at 2 AM.',
    about:
      'Geometric balance and interlocking forms show how modular building blocks form a cohesive whole.',
    caption: 'modular by default',
    medium: 'Pen & Wash',
  },
  'art_9.jpeg': {
    title: 'Artism #13',
    subtitle: 'Analogue Frame',
    story:
      'Sometimes the fastest way to debug a stubborn problem is to close the laptop and draw until the answer appears.',
    about:
      'Tactile brushwork that intentionally preserves grain, smudges, and human imperfections.',
    caption: 'offline debugging',
    medium: 'Sketchbook Plate',
  },
  'art_10.jpeg': {
    title: 'Artism #14',
    subtitle: 'Light & Shadow',
    story:
      'Chasing warm afternoon light across a messy desk stacked with notebooks and jumper wires.',
    about:
      'Focuses on directional contrast and warm highlights cut cleanly against cool ink shadows.',
    caption: 'first light // desk corner',
    medium: 'Visual Study',
  },
  'art_11.jpeg': {
    title: 'Artism #15',
    subtitle: 'Motion Study',
    story:
      'Tried capturing speed on a stationary page—curves and counter-weights doing all the heavy lifting.',
    about:
      'Dynamic diagonal composition pulling the viewer’s eye across the spread.',
    caption: 'in motion // frame 15',
    medium: 'Illustration',
  },
  'art_12.jpeg': {
    title: 'Artism #16',
    subtitle: 'Vault Selection',
    story:
      'Pulled straight from the bottom of the portfolio folder—too honest to hide, too weird to leave out.',
    about:
      'Dense detail work rewarding slow inspection, built stroke by patient stroke.',
    caption: 'ship the experiments too',
    medium: 'Detailed Ink',
  },
  'art_13.jpeg': {
    title: 'Artism #17',
    subtitle: 'Colour Experiment',
    story:
      'A reminder that playfulness belongs inside serious technical work.',
    about:
      'Playful chromatic interplay anchored by strong editorial framing.',
    caption: 'curious by default',
    medium: 'Mixed Media',
  },
  'art_14.jpeg': {
    title: 'Artism #18',
    subtitle: 'Spotlight Study',
    story:
      'One of my favourite pieces from the archive—layered patience turned into texture.',
    about:
      'Rich tonal depth and confident silhouette work.',
    caption: 'issue 07 spotlight',
    medium: 'Signature Plate',
  },
  'art_15.jpeg': {
    title: 'Artism #19',
    subtitle: 'Closing Plate',
    story:
      'Still asking questions, still filling sketchbooks.',
    about:
      'Closes the magazine on a warm, reflective note—where art and engineering meet.',
    caption: 'still under development',
    medium: 'Archival Print',
  },
};

export function createPlateFromAsset(
  filename: string,
  imageUrl: string,
  index: number,
  override?: PlateMetadataOverride
): ArtPlate {
  const known = KNOWN_PLATE_METADATA[filename] ?? {};
  const merged = { ...known, ...override };
  const num = String(index + 1).padStart(2, '0');
  const title = merged.title ?? `Artism #${num}`;

  return {
    id: `${index + 1}-${filename.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    plateNumber: num,
    title,
    subtitle: merged.subtitle ?? 'Artism Studio Archive',
    image: imageUrl,
    story:
      merged.story ??
      'Added straight to the Artism archive—captured between experiments, sketches, and late-night builds.',
    about:
      merged.about ??
      'Automatically curated into the 3D retro zine archive from the Artism gallery.',
    caption: merged.caption ?? `artism ${num} // studio archive`,
    medium: merged.medium ?? 'Artism Artwork',
  };
}

const SPREAD_PRESETS: Array<{
  template: PageTemplate;
  bgTone: MagazinePageSpec['bgTone'];
  accentColor: string;
  headline: string;
  subheadline: string;
  sectionPrefix: string;
  stickyNote: string;
  maxPlates: number;
}> = [
  {
    template: 'comic-panel',
    bgTone: 'polka',
    accentColor: '#d94832',
    headline: 'RETRO REWIND!',
    subheadline: 'HIGH UPGRADE · WHEN COMPILERS MEET CANVAS',
    sectionPrefix: 'CHAPTER 01 // DIGITAL SYNTHESIS',
    stickyNote: 'DEBUG MODE: ON',
    maxPlates: 3,
  },
  {
    template: 'scrapbook-double',
    bgTone: 'cream',
    accentColor: '#3b9c89',
    headline: 'Things I drew',
    subheadline: 'collected between lectures',
    sectionPrefix: '90s ERA ZINE',
    stickyNote: 'best studio note ever: Closing the laptop often fixes the bug.',
    maxPlates: 2,
  },
  {
    template: 'scrapbook-double',
    bgTone: 'polka',
    accentColor: '#d94832',
    headline: 'Margins & Static',
    subheadline: 'side quests in ink',
    sectionPrefix: 'SPECIAL ISSUE',
    stickyNote: 'dragon mode: on. — always shipping, always sketching',
    maxPlates: 2,
  },
  {
    template: 'scrapbook-feature',
    bgTone: 'mustard',
    accentColor: '#18202c',
    headline: 'Natural Systems',
    subheadline: 'grown, not generated',
    sectionPrefix: 'SCRAPBOOK FEATURE',
    stickyNote: 'pitch. present. sketch. repeat.',
    maxPlates: 2,
  },
  {
    template: 'vinyl-sleeve',
    bgTone: 'midnight',
    accentColor: '#3b9c89',
    headline: 'LATENT HORIZONS',
    subheadline: 'VIBES: LOUD · STUDIO LP',
    sectionPrefix: 'NOW_PLAYING // STUDIO LP',
    stickyNote: 'SIDE A',
    maxPlates: 2,
  },
  {
    template: 'scrapbook-double',
    bgTone: 'cream',
    accentColor: '#d94832',
    headline: 'First Light & Paper',
    subheadline: 'offline debugging sessions',
    sectionPrefix: 'RETRO ZINE',
    stickyNote: 'Keep asking why. Every smudge counts as telemetry.',
    maxPlates: 3,
  },
  {
    template: 'scrapbook-double',
    bgTone: 'teal',
    accentColor: '#eab654',
    headline: 'Vault & Velvet',
    subheadline: 'patience, noise & prism drift',
    sectionPrefix: 'ARCHIVE VAULT',
    stickyNote: 'still under development · always adding new plates',
    maxPlates: 3,
  },
];

/**
 * Dynamically builds a complete 3D magazine (Cover, Editor's Letter, N interior spreads, Back Cover)
 * for any number of artwork plates!
 */
export function buildMagazineSheets(plates: ArtPlate[]): MagazineSheet[] {
  const safePlates = plates.length > 0 ? plates : [];
  const introPlate = safePlates[0] ? [safePlates[0]] : [];
  const closingPlate =
    safePlates.length > 1 ? [safePlates[safePlates.length - 1]] : [];

  const interiorPool =
    safePlates.length > 2
      ? safePlates.slice(1, safePlates.length - 1)
      : safePlates.length === 2
        ? [safePlates[1]]
        : [];

  // Build interior pages dynamically from remaining plates
  const interiorPages: Omit<MagazinePageSpec, 'pageNumber' | 'totalPages'>[] = [];
  let cursor = 0;
  let presetIdx = 0;

  while (cursor < interiorPool.length) {
    const preset = SPREAD_PRESETS[presetIdx % SPREAD_PRESETS.length];
    const remaining = interiorPool.length - cursor;
    // Avoid leaving a tiny 1-plate orphan page unless unavoidable
    const take =
      remaining === 4
        ? 2
        : Math.min(preset.maxPlates, remaining);

    const chunk = interiorPool.slice(cursor, cursor + take);
    const firstNum = chunk[0].plateNumber;
    const lastNum = chunk[chunk.length - 1].plateNumber;
    const rangeLabel =
      firstNum === lastNum ? `PLATE ${firstNum}` : `PLATES ${firstNum}–${lastNum}`;

    interiorPages.push({
      template: preset.template,
      sectionTag: `${preset.sectionPrefix} · ${rangeLabel}`,
      headline: preset.headline,
      subheadline: preset.subheadline,
      bodyCopy:
        'Curated sketches, digital paintings, and experiments from the studio vault.',
      stickyNote: preset.stickyNote,
      calloutBadge: 'HEY!',
      bgTone: preset.bgTone,
      accentColor: preset.accentColor,
      plates: chunk,
    });

    cursor += take;
    presetIdx++;
  }

  // Ensure even number of interior pages (plus intro + back cover) so sheets pair cleanly
  if (interiorPages.length % 2 !== 0) {
    interiorPages.push({
      template: 'scrapbook-feature',
      sectionTag: 'STUDIO COLOPHON // NOTES & ADDITIONS',
      headline: 'More to come!',
      subheadline: 'drop new art anytime',
      bodyCopy:
        'This zine grows automatically whenever new artwork is added to the gallery folder.',
      stickyNote: 'always shipping, always sketching · 2026',
      bgTone: 'cream',
      accentColor: '#3b9c89',
      plates: closingPlate,
    });
  }

  const totalPages = 2 + interiorPages.length + 1 + 1; // Cover + Intro + Interior + Back (even total)
  const sheets: MagazineSheet[] = [];

  // Sheet 0: Cover (front) + Editor's Letter (back)
  sheets.push({
    sheetIndex: 0,
    label: 'Cover / Reboot',
    front: {
      pageNumber: '01',
      totalPages,
      template: 'cover',
      sectionTag: 'PRATHA // RETRO REBOOT EDITION · VOL. 01',
      headline: 'Reboot!',
      subheadline: '90s ERA · SPECIAL ISSUE · 2026',
      bodyCopy:
        'Ask weird questions. Build things to answer them. Ship the negative results too.',
      calloutBadge: 'COOL!',
      stickyNote: `${safePlates.length} ORIGINAL ART PLATES`,
      bgTone: 'mustard',
      accentColor: '#d94832',
      coverImages: [
        '/images/art/magazine/cover-manga.jpg',
        '/images/art/magazine/portrait-studio.jpg',
      ],
      plates: [],
    },
    back: {
      pageNumber: '02',
      totalPages,
      template: 'editorial',
      sectionTag: 'STUDIO REBOOT // EDITOR’S LETTER',
      headline: "PRATHA'S OWN!",
      subheadline: 'HIGH UPGRADE · JAN 17, 2026 · @METADORE',
      bodyCopy:
        'Second-year CSE student at VIT Chennai, blending neural systems, environmental ML, Minecraft voxels, and ink-stained sketchbooks. Welcome to Issue 07.',
      stickyNote: 'CLICK ANY PLATE TO INSPECT · CLICK PAGE EDGE TO FLIP',
      calloutBadge: 'SPECIAL ISSUE',
      bgTone: 'mustard',
      accentColor: '#3b9c89',
      coverImages: [
        '/images/art/magazine/portrait-studio.jpg',
        '/images/art/magazine/portrait-jan.jpg',
      ],
      plates: introPlate,
    },
  });

  // Pair interior pages into physical sheets (front = odd page, back = even page)
  let pageNum = 3;
  for (let i = 0; i < interiorPages.length; i += 2) {
    const frontSpec = interiorPages[i];
    const backSpec = interiorPages[i + 1];

    if (backSpec) {
      const sheetIdx = sheets.length;
      sheets.push({
        sheetIndex: sheetIdx,
        label: `Pages ${String(pageNum).padStart(2, '0')}–${String(pageNum + 1).padStart(2, '0')}`,
        front: {
          ...frontSpec,
          pageNumber: String(pageNum).padStart(2, '0'),
          totalPages,
        },
        back: {
          ...backSpec,
          pageNumber: String(pageNum + 1).padStart(2, '0'),
          totalPages,
        },
      });
      pageNum += 2;
    } else {
      // Single remaining interior page pairs directly with Back Cover
      const sheetIdx = sheets.length;
      sheets.push({
        sheetIndex: sheetIdx,
        label: `Page ${String(pageNum).padStart(2, '0')} / Back`,
        front: {
          ...frontSpec,
          pageNumber: String(pageNum).padStart(2, '0'),
          totalPages,
        },
        back: {
          pageNumber: String(pageNum + 1).padStart(2, '0'),
          totalPages,
          template: 'back-cover',
          sectionTag: "90's ERA // RETRO REWIND COLOPHON",
          headline: "90's ERA!",
          subheadline: 'THROWBACK NEVER LOOKED THIS GOOD · 2026',
          bodyCopy:
            'Built with curiosity. Debugged with persistence. Still under development. Visit the 3D Voxel Contact Hub to collaborate.',
          calloutBadge: 'HEY!',
          stickyNote:
            'prathasinghkharsan@gmail.com // github.com/Metadore // metadore.vercel.app',
          bgTone: 'polka',
          accentColor: '#d94832',
          coverImages: ['/images/art/magazine/portrait-jan.jpg'],
          plates: closingPlate,
        },
      });
      return sheets;
    }
  }

  // Final Back Cover Sheet if interiorPages had an even count
  const lastFrontPage: MagazinePageSpec = {
    pageNumber: String(pageNum).padStart(2, '0'),
    totalPages: pageNum + 1,
    template: 'scrapbook-feature',
    sectionTag: 'STUDIO ARCHIVE // INDEX & NOTES',
    headline: 'Keep asking why!',
    subheadline: `${safePlates.length} plates and counting`,
    bodyCopy:
      'Every drawing in this magazine is loaded straight from the studio art collection—drop a new piece in the folder or GitHub art repo and it joins the next page automatically.',
    stickyNote: 'built with curiosity · debugged with persistence',
    bgTone: 'cream',
    accentColor: '#3b9c89',
    plates: closingPlate,
  };

  sheets.push({
    sheetIndex: sheets.length,
    label: 'Colophon / Back',
    front: lastFrontPage,
    back: {
      pageNumber: String(pageNum + 1).padStart(2, '0'),
      totalPages: pageNum + 1,
      template: 'back-cover',
      sectionTag: "90's ERA // RETRO REWIND COLOPHON",
      headline: "90's ERA!",
      subheadline: 'THROWBACK NEVER LOOKED THIS GOOD · 2026',
      bodyCopy:
        'Built with curiosity. Debugged with persistence. Still under development. Visit the 3D Voxel Contact Hub to collaborate.',
      calloutBadge: 'HEY!',
      stickyNote:
        'prathasinghkharsan@gmail.com // github.com/Metadore // metadore.vercel.app',
      bgTone: 'polka',
      accentColor: '#d94832',
      coverImages: ['/images/art/magazine/portrait-jan.jpg'],
      plates: closingPlate,
    },
  });

  // Normalize totalPages across all sheets
  const finalTotalPages = sheets.length * 2;
  sheets.forEach((s) => {
    s.front.totalPages = finalTotalPages;
    s.back.totalPages = finalTotalPages;
  });

  return sheets;
}
