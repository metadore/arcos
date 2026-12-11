export interface ContactChannel {
  id: 'email' | 'phone' | 'website' | 'github' | 'linkedin' | 'location';
  slot: number;
  label: string;
  blockName: string;
  value: string;
  displayValue: string;
  href?: string;
  external?: boolean;
  copyable: boolean;
  accentHex: string;
  badgeText: string;
  description: string;
  /** 3D position on the Voxel Contact Plaza */
  position: [number, number, number];
}

export const PROFILE_FROM_PDF = {
  name: 'PRATHA SINGH KHARSAN',
  handle: '@Metadore',
  role: 'CSE Student · Independent Researcher · AI/ML Explorer',
  education: 'B.Tech, Computer Science & Engineering · VIT Chennai (2nd Year)',
  tagline:
    'Spiking brains, biochar, glowing globes and other questions without straightforward answers.',
  about:
    'Second-year CSE student at VIT Chennai, fascinated by where computer science meets the natural world — neural systems, environmental ML and interactive visual experiences.',
  manifesto: [
    'Ask weird questions.',
    'Build things to answer them.',
    'Ship the negative results too.',
  ],
  footerQuote: 'Built with curiosity. Debugged with persistence. Still under development.',
  arcadePrompt: '1 PLAY = 1 HELLO',
  stats: [
    { label: 'PROJECTS', value: '06' },
    { label: 'PAGE MANUSCRIPT', value: '157' },
    { label: 'HELD-OUT R²', value: '0.7078' },
    { label: 'COUNTRIES EMBEDDED', value: '80+' },
  ],
  researchInterests: [
    'AI & ML',
    'Computational Neuroscience',
    'Connectomics',
    'Bio-inspired AI',
    'Bioimaging',
    'Scientific Computing',
    'Interactive Visualisation',
  ],
  toolkitHighlights: [
    'PyTorch · CatBoost · SHAP',
    'Three.js · WebGL · GLSL',
    'Spiking NNs · YOLOv11n · ONNX',
    'Minecraft Bedrock Add-ons',
  ],
  achievements: [
    'IIT Bombay — Global Scientific Conference 2025 (ACS Poster Presentation)',
    'Student Council Member — IIC–VNEST Incubation Centre, VIT Chennai',
    'DraperU India Incubation Summit — Networking Arena Invitee',
  ],
};

export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: 'email',
    slot: 1,
    label: 'EMAIL',
    blockName: 'Redstone Signal Beacon',
    value: 'prathasinghkharsan@gmail.com',
    displayValue: 'prathasinghkharsan@gmail.com',
    href: 'mailto:prathasinghkharsan@gmail.com',
    copyable: true,
    accentHex: '#ef4444',
    badgeText: 'SEND MAIL',
    description:
      'Best channel for research collaborations, AI/ML experiments, internships, or weird questions.',
    position: [-7, 0, -5],
  },
  {
    id: 'phone',
    slot: 2,
    label: 'PHONE',
    blockName: 'Gold Note Block Bell',
    value: '7024824579',
    displayValue: '+91 7024824579',
    href: 'tel:+917024824579',
    copyable: true,
    accentHex: '#facc15',
    badgeText: 'CALL / PING',
    description: 'Direct phone line for quick syncs, hackathons, and urgent project pings.',
    position: [0, 0, -8],
  },
  {
    id: 'website',
    slot: 3,
    label: 'WEBSITE',
    blockName: 'Amethyst Ender Portal',
    value: 'https://metadore.vercel.app',
    displayValue: 'metadore.vercel.app',
    href: 'https://metadore.vercel.app',
    external: true,
    copyable: true,
    accentHex: '#c084fc',
    badgeText: 'ENTER PORTAL',
    description: 'Live portfolio hub showcasing interactive 3D worlds, research builds, and demos.',
    position: [7, 0, -5],
  },
  {
    id: 'github',
    slot: 4,
    label: 'GITHUB',
    blockName: 'Diamond Forge Table',
    value: 'https://github.com/Metadore',
    displayValue: 'github.com/Metadore',
    href: 'https://github.com/Metadore',
    external: true,
    copyable: true,
    accentHex: '#22d3ee',
    badgeText: 'OPEN REPOS',
    description:
      'Open-source code: Fly-Surfer SNNs, Biochar ML, Anime Earth, Three.js Expert Skill & Stormbound Labyrinth.',
    position: [-7, 0, 5],
  },
  {
    id: 'linkedin',
    slot: 5,
    label: 'LINKEDIN',
    blockName: 'Lapis Scholar Lectern',
    value: 'https://www.linkedin.com/in/pratha-kharsan-9aa456387',
    displayValue: 'linkedin.com/in/pratha-kharsan-9aa456387',
    href: 'https://www.linkedin.com/in/pratha-kharsan-9aa456387',
    external: true,
    copyable: true,
    accentHex: '#3b82f6',
    badgeText: 'CONNECT',
    description:
      'Academic milestones, IIT Bombay ACS conference updates, IIC–VNEST & DraperU leadership.',
    position: [7, 0, 5],
  },
  {
    id: 'location',
    slot: 6,
    label: 'BASED AT',
    blockName: 'Emerald Spawn Compass',
    value: 'VIT Chennai, India',
    displayValue: 'VIT Chennai, India',
    copyable: true,
    accentHex: '#4ade80',
    badgeText: 'SPAWN POINT',
    description:
      'Vellore Institute of Technology, Chennai · B.Tech Computer Science & Engineering (2nd Year).',
    position: [0, 0, 8],
  },
];

export interface VoxelBlockPaletteItem {
  id: 'grass' | 'cobble' | 'oak' | 'diamond' | 'glowstone' | 'redstone';
  name: string;
  color: string;
  accent: string;
}

export const BUILD_BLOCK_PALETTE: VoxelBlockPaletteItem[] = [
  { id: 'grass', name: 'Grass Block', color: '#5b8c32', accent: '#7c5533' },
  { id: 'cobble', name: 'Cobblestone', color: '#7a7a7a', accent: '#525252' },
  { id: 'oak', name: 'Oak Planks', color: '#b5894f', accent: '#805c30' },
  { id: 'diamond', name: 'Diamond Ore', color: '#38bdf8', accent: '#6b7280' },
  { id: 'glowstone', name: 'Glowstone', color: '#fde047', accent: '#ca8a04' },
  { id: 'redstone', name: 'Redstone Ore', color: '#ef4444', accent: '#6b7280' },
];
