"use client";

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import {
  CONTACT_CHANNELS,
  ContactChannel,
  VoxelBlockPaletteItem,
} from './contactData';
import {
  createMinecraftBlockTextures,
  createSignTexture,
} from './minecraftTextures';

interface MinecraftVoxelWorldProps {
  selectedId: ContactChannel['id'] | null;
  onSelectChannel: (id: ContactChannel['id']) => void;
  onOpenHelloModal: () => void;
  onHoverLabel: (label: string | null) => void;
  onVoxelAction: (action: 'place' | 'break') => void;
  buildMode: boolean;
  activeBlockId: VoxelBlockPaletteItem['id'];
  isNight: boolean;
  wallpaperActive: boolean;
  resetCameraTrigger: number;
  clearVoxelsTrigger: number;
}

interface BeaconEntry {
  id: ContactChannel['id'] | 'center';
  label: string;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  emblem: THREE.Mesh;
  wireframe: THREE.LineSegments;
  ring: THREE.Mesh;
  baseEmblemY: number;
  targetLook: THREE.Vector3;
  cameraPos: THREE.Vector3;
}

export default function MinecraftVoxelWorld({
  selectedId,
  onSelectChannel,
  onOpenHelloModal,
  onHoverLabel,
  onVoxelAction,
  buildMode,
  activeBlockId,
  isNight,
  wallpaperActive,
  resetCameraTrigger,
  clearVoxelsTrigger,
}: MinecraftVoxelWorldProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  // Refs for reactive props inside the Three.js loop / listeners
  const propsRef = useRef({
    selectedId,
    buildMode,
    activeBlockId,
    isNight,
    wallpaperActive,
    onSelectChannel,
    onOpenHelloModal,
    onHoverLabel,
    onVoxelAction,
  });

  useEffect(() => {
    propsRef.current = {
      selectedId,
      buildMode,
      activeBlockId,
      isNight,
      wallpaperActive,
      onSelectChannel,
      onOpenHelloModal,
      onHoverLabel,
      onVoxelAction,
    };
  });

  // Camera glide refs
  const glideRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(16, 13, 18),
    targetLook: new THREE.Vector3(0, 1.5, 0),
  });

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    renderer: THREE.WebGLRenderer;
    ambientLight: THREE.AmbientLight;
    sunLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    stars: THREE.Points;
    cloudsGroup: THREE.Group;
    beacons: BeaconEntry[];
    userVoxels: THREE.Mesh[];
    raycastTargets: THREE.Object3D[];
    rollOverMesh: THREE.Mesh;
    updateSky: () => void;
  } | null>(null);

  // Focus camera when selectedId changes from HUD or 3D click
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs || !selectedId) return;
    const entry = refs.beacons.find((b) => b.id === selectedId);
    if (entry) {
      glideRef.current = {
        active: true,
        targetPos: entry.cameraPos.clone(),
        targetLook: entry.targetLook.clone(),
      };
    }
  }, [selectedId]);

  // Reset camera overview
  useEffect(() => {
    if (resetCameraTrigger === 0) return;
    glideRef.current = {
      active: true,
      targetPos: new THREE.Vector3(16, 13, 18),
      targetLook: new THREE.Vector3(0, 1.5, 0),
    };
  }, [resetCameraTrigger]);

  // Clear user-placed voxels
  useEffect(() => {
    if (clearVoxelsTrigger === 0) return;
    const refs = sceneRefs.current;
    if (!refs) return;
    for (const mesh of refs.userVoxels) {
      refs.scene.remove(mesh);
      const idx = refs.raycastTargets.indexOf(mesh);
      if (idx !== -1) refs.raycastTargets.splice(idx, 1);
    }
    refs.userVoxels.length = 0;
  }, [clearVoxelsTrigger]);

  // Update sky / lighting when Day/Night or Wallpaper changes
  useEffect(() => {
    sceneRefs.current?.updateSky();
  }, [isNight, wallpaperActive]);

  // Toggle rollOver helper visibility when buildMode changes
  useEffect(() => {
    if (sceneRefs.current) {
      sceneRefs.current.rollOverMesh.visible = buildMode;
    }
  }, [buildMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 350);
    camera.position.set(16, 13, 18);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 6;
    controls.maxDistance = 42;
    controls.target.set(0, 1.5, 0);

    // Stop camera auto-glide if user manually grabs the orbit controls
    const stopGlide = () => {
      glideRef.current.active = false;
    };
    controls.addEventListener('start', stopGlide);

    // ── Lighting ────────────────────────────────────────────────────────────────
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x3f6212, 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.1);
    sunLight.position.set(18, 28, 14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 22;
    sunLight.shadow.camera.bottom = -22;
    scene.add(sunLight);

    // ── Load Textures (from resources/three.js-dev/examples/textures/minecraft) ─
    const texLoader = new THREE.TextureLoader();
    const atlasTexture = texLoader.load('/textures/minecraft/atlas.png');
    atlasTexture.colorSpace = THREE.SRGBColorSpace;
    atlasTexture.magFilter = THREE.NearestFilter;
    atlasTexture.minFilter = THREE.NearestFilter;

    const outlineTexture = texLoader.load('/textures/minecraft/square-outline-textured.png');
    outlineTexture.colorSpace = THREE.SRGBColorSpace;
    outlineTexture.magFilter = THREE.NearestFilter;

    const blockTex = createMinecraftBlockTextures();

    // ── Voxel Terrain via ImprovedNoise + mergeGeometries (webgl_geometry_minecraft pattern) ─
    const worldSize = 54;
    const halfSize = worldSize / 2;
    const perlin = new ImprovedNoise();
    const noiseSeed = 42.7;

    const heightGrid = new Int8Array(worldSize * worldSize);

    const getTerrainY = (gx: number, gz: number): number => {
      const wx = gx - halfSize;
      const wz = gz - halfSize;
      const plazaDist = Math.max(Math.abs(wx), Math.abs(wz));

      // Flat Contact Spawn Plaza in center
      if (plazaDist <= 9) return 0;

      // Smooth transition from plaza into rolling Minecraft hills
      const blend = Math.min(1, (plazaDist - 9) / 6);
      const n1 = perlin.noise(gx / 11, gz / 11, noiseSeed) * 4.5;
      const n2 = perlin.noise(gx / 5, gz / 5, noiseSeed + 10) * 1.5;
      const raw = Math.max(0, Math.round((n1 + n2 + 1.8) * blend));
      return Math.min(7, raw);
    };

    for (let z = 0; z < worldSize; z++) {
      for (let x = 0; x < worldSize; x++) {
        heightGrid[x + z * worldSize] = getTerrainY(x, z);
      }
    }

    const getH = (x: number, z: number): number => {
      if (x < 0 || x >= worldSize || z < 0 || z >= worldSize) return 0;
      return heightGrid[x + z * worldSize];
    };

    // Unit-1 face geometries with exact atlas.png UV half-offset from webgl_geometry_minecraft.html
    const matrix = new THREE.Matrix4();

    const pxGeometry = new THREE.PlaneGeometry(1, 1);
    pxGeometry.attributes.uv.array[1] = 0.5;
    pxGeometry.attributes.uv.array[3] = 0.5;
    pxGeometry.rotateY(Math.PI / 2);
    pxGeometry.translate(0.5, 0, 0);

    const nxGeometry = new THREE.PlaneGeometry(1, 1);
    nxGeometry.attributes.uv.array[1] = 0.5;
    nxGeometry.attributes.uv.array[3] = 0.5;
    nxGeometry.rotateY(-Math.PI / 2);
    nxGeometry.translate(-0.5, 0, 0);

    const pyGeometry = new THREE.PlaneGeometry(1, 1);
    pyGeometry.attributes.uv.array[5] = 0.5;
    pyGeometry.attributes.uv.array[7] = 0.5;
    pyGeometry.rotateX(-Math.PI / 2);
    pyGeometry.translate(0, 0.5, 0);

    const pzGeometry = new THREE.PlaneGeometry(1, 1);
    pzGeometry.attributes.uv.array[1] = 0.5;
    pzGeometry.attributes.uv.array[3] = 0.5;
    pzGeometry.translate(0, 0, 0.5);

    const nzGeometry = new THREE.PlaneGeometry(1, 1);
    nzGeometry.attributes.uv.array[1] = 0.5;
    nzGeometry.attributes.uv.array[3] = 0.5;
    nzGeometry.rotateY(Math.PI);
    nzGeometry.translate(0, 0, -0.5);

    const terrainGeometries: THREE.BufferGeometry[] = [];

    for (let z = 0; z < worldSize; z++) {
      for (let x = 0; x < worldSize; x++) {
        const h = getH(x, z);
        const wx = x - halfSize;
        const wz = z - halfSize;

        // Fill vertical cliff columns so hills have zero hollow gaps
        const px = getH(x + 1, z);
        const nx = getH(x - 1, z);
        const pz = getH(x, z + 1);
        const nz = getH(x, z - 1);

        matrix.makeTranslation(wx, h - 0.5, wz);
        terrainGeometries.push(pyGeometry.clone().applyMatrix4(matrix));

        const minNeighbor = Math.min(px, nx, pz, nz);
        for (let yLevel = h; yLevel >= minNeighbor; yLevel--) {
          matrix.makeTranslation(wx, yLevel - 0.5, wz);
          if (px < yLevel || x === worldSize - 1) {
            terrainGeometries.push(pxGeometry.clone().applyMatrix4(matrix));
          }
          if (nx < yLevel || x === 0) {
            terrainGeometries.push(nxGeometry.clone().applyMatrix4(matrix));
          }
          if (pz < yLevel || z === worldSize - 1) {
            terrainGeometries.push(pzGeometry.clone().applyMatrix4(matrix));
          }
          if (nz < yLevel || z === 0) {
            terrainGeometries.push(nzGeometry.clone().applyMatrix4(matrix));
          }
        }
      }
    }

    const mergedTerrainGeo = BufferGeometryUtils.mergeGeometries(terrainGeometries);
    mergedTerrainGeo.computeBoundingSphere();
    terrainGeometries.forEach((g) => g.dispose());

    const terrainMat = new THREE.MeshLambertMaterial({
      map: atlasTexture,
      side: THREE.DoubleSide,
    });
    const terrainMesh = new THREE.Mesh(mergedTerrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    const raycastTargets: THREE.Object3D[] = [terrainMesh];

    // ── Contact Plaza Floor Overlay (Cobblestone Rim + Oak Walkways + Pond) ────
    const box1 = new THREE.BoxGeometry(1, 1, 1);
    const cobbleMat = new THREE.MeshLambertMaterial({ map: blockTex.cobble });
    const oakPlankMat = new THREE.MeshLambertMaterial({ map: blockTex.oakPlanks });
    const glowMat = new THREE.MeshBasicMaterial({ map: blockTex.glowstone });
    const waterMat = new THREE.MeshLambertMaterial({
      map: blockTex.water,
      transparent: true,
      opacity: 0.85,
    });

    const cobbleCoords: [number, number][] = [];
    const oakCoords: [number, number][] = [];
    const glowCoords: [number, number][] = [];

    for (let x = -9; x <= 9; x++) {
      for (let z = -9; z <= 9; z++) {
        const isEdge = Math.abs(x) === 9 || Math.abs(z) === 9;
        const isPath = Math.abs(x) <= 1 || Math.abs(z) <= 1;
        const isDiagCorner =
          (Math.abs(x) === 5 && Math.abs(z) === 5) ||
          (Math.abs(x) === 8 && Math.abs(z) === 8);

        if (isDiagCorner) {
          glowCoords.push([x, z]);
        } else if (isEdge) {
          cobbleCoords.push([x, z]);
        } else if (isPath) {
          oakCoords.push([x, z]);
        }
      }
    }

    const createInstancedLayer = (
      coords: [number, number][],
      y: number,
      mat: THREE.Material,
      scaleY = 0.08
    ) => {
      if (coords.length === 0) return;
      const geo = new THREE.BoxGeometry(1, scaleY, 1);
      const inst = new THREE.InstancedMesh(geo, mat, coords.length);
      inst.receiveShadow = true;
      const dummy = new THREE.Object3D();
      coords.forEach(([cx, cz], i) => {
        dummy.position.set(cx, y, cz);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      scene.add(inst);
      raycastTargets.push(inst);
    };

    createInstancedLayer(cobbleCoords, 0.02, cobbleMat, 0.06);
    createInstancedLayer(oakCoords, 0.025, oakPlankMat, 0.06);
    createInstancedLayer(glowCoords, 0.03, glowMat, 0.08);

    // Small reflective water pond beside the plaza
    const pondMesh = new THREE.Mesh(new THREE.BoxGeometry(4, 0.14, 3), waterMat);
    pondMesh.position.set(-4.5, 0.01, -1.5);
    scene.add(pondMesh);

    // ── Voxel Oak Trees & Flowers around the Valley ─────────────────────────────
    const trunkCoords: [number, number, number][] = [];
    const leafCoords: [number, number, number][] = [];

    const treeSpots: [number, number][] = [
      [-14, -13], [14, -14], [-15, 12], [15, 13],
      [-18, 0], [18, -2], [2, -16], [-3, 16],
      [-21, -18], [20, 17], [19, -19], [-20, 19],
    ];

    for (const [tx, tz] of treeSpots) {
      const gx = tx + halfSize;
      const gz = tz + halfSize;
      const baseH = getH(gx, gz);
      const trunkHeight = 4 + ((Math.abs(tx * 7 + tz * 3)) % 2);

      for (let ty = 0; ty < trunkHeight; ty++) {
        trunkCoords.push([tx, baseH + ty + 0.5, tz]);
      }

      const topY = baseH + trunkHeight;
      for (let ly = -1; ly <= 1; ly++) {
        const radius = ly === 1 ? 1 : 2;
        for (let lx = -radius; lx <= radius; lx++) {
          for (let lz = -radius; lz <= radius; lz++) {
            if (Math.abs(lx) === 2 && Math.abs(lz) === 2 && ly === 0) continue;
            if (lx === 0 && lz === 0 && ly === -1) continue;
            leafCoords.push([tx + lx, topY + ly + 0.5, tz + lz]);
          }
        }
      }
    }

    const logMat = new THREE.MeshLambertMaterial({ map: blockTex.oakLog });
    const leafMat = new THREE.MeshLambertMaterial({ map: blockTex.leaves });

    const trunkInst = new THREE.InstancedMesh(box1, logMat, trunkCoords.length);
    trunkInst.castShadow = true;
    trunkInst.receiveShadow = true;
    const tmpObj = new THREE.Object3D();
    trunkCoords.forEach(([x, y, z], i) => {
      tmpObj.position.set(x, y, z);
      tmpObj.updateMatrix();
      trunkInst.setMatrixAt(i, tmpObj.matrix);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    scene.add(trunkInst);
    raycastTargets.push(trunkInst);

    const leafInst = new THREE.InstancedMesh(box1, leafMat, leafCoords.length);
    leafInst.castShadow = true;
    leafInst.receiveShadow = true;
    leafCoords.forEach(([x, y, z], i) => {
      tmpObj.position.set(x, y, z);
      tmpObj.updateMatrix();
      leafInst.setMatrixAt(i, tmpObj.matrix);
    });
    leafInst.instanceMatrix.needsUpdate = true;
    scene.add(leafInst);
    raycastTargets.push(leafInst);

    // ── Decorative Corner Torch Pillars ─────────────────────────────────────────
    const torchPosts: [number, number][] = [
      [-8, -8], [8, -8], [-8, 8], [8, 8],
    ];
    const torchLights: THREE.PointLight[] = [];
    const torchPostMat = cobbleMat;
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    for (const [px, pz] of torchPosts) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.8, 0.65), torchPostMat);
      post.position.set(px, 0.9, pz);
      post.castShadow = true;
      scene.add(post);

      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), glowMat);
      lantern.position.set(px, 2.05, pz);
      scene.add(lantern);

      const flame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), flameMat);
      flame.position.set(px, 2.42, pz);
      scene.add(flame);

      const light = new THREE.PointLight(0xffb74d, 2.2, 12);
      light.position.set(px, 2.6, pz);
      scene.add(light);
      torchLights.push(light);
    }

    // ── Floating Pixel Clouds (PDF Pages 9-10 inspiration) ──────────────────────
    const cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
    });
    const cloudSpecs = [
      { x: -16, y: 17, z: -12, w: 6, d: 3 },
      { x: 10, y: 19, z: -16, w: 8, d: 4 },
      { x: -8, y: 18, z: 14, w: 7, d: 3 },
      { x: 16, y: 20, z: 10, w: 5, d: 3 },
      { x: 0, y: 21, z: -2, w: 6, d: 3 },
    ];
    cloudSpecs.forEach((c) => {
      const cg = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(c.w, 0.85, c.d), cloudMat);
      const puff = new THREE.Mesh(
        new THREE.BoxGeometry(c.w * 0.6, 0.7, c.d * 0.75),
        cloudMat
      );
      puff.position.set(0.5, 0.55, 0);
      cg.add(base, puff);
      cg.position.set(c.x, c.y, c.z);
      cloudsGroup.add(cg);
    });
    scene.add(cloudsGroup);

    // ── Night Starfield ─────────────────────────────────────────────────────────
    const starPositions = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 70 + Math.random() * 35;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 12;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starsMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.6,
      transparent: true,
      opacity: 0.85,
    });
    const stars = new THREE.Points(starsGeo, starsMat);
    scene.add(stars);

    // ── 6 Interactive Voxel Contact Monuments + Central Spawn Beacon ────────────
    const beacons: BeaconEntry[] = [];

    const monumentMaterials: Record<ContactChannel['id'], THREE.Material> = {
      email: new THREE.MeshLambertMaterial({ map: blockTex.redstoneBlock }),
      phone: new THREE.MeshLambertMaterial({ map: blockTex.goldBlock }),
      website: new THREE.MeshLambertMaterial({ map: blockTex.obsidian }),
      github: new THREE.MeshLambertMaterial({ map: blockTex.diamondBlock }),
      linkedin: new THREE.MeshLambertMaterial({ map: blockTex.lapisBlock }),
      location: new THREE.MeshLambertMaterial({ map: blockTex.emeraldBlock }),
    };

    const createSignSprite = (title: string, subtitle: string, accentHex: string) => {
      const signTex = createSignTexture(title, subtitle, accentHex);
      const signMat = new THREE.SpriteMaterial({ map: signTex, transparent: true });
      const sprite = new THREE.Sprite(signMat);
      sprite.scale.set(3.4, 1.28, 1);
      return sprite;
    };

    // Build each Contact Monument
    CONTACT_CHANNELS.forEach((channel) => {
      const [bx, , bz] = channel.position;
      const group = new THREE.Group();
      group.position.set(bx, 0, bz);

      // 1) Pedestal base (3x0.6x3 stone/cobble slab + inner accent core)
      const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 2.4), cobbleMat);
      baseSlab.position.y = 0.25;
      baseSlab.castShadow = true;
      baseSlab.receiveShadow = true;
      group.add(baseSlab);

      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 1.4, 1.2),
        monumentMaterials[channel.id]
      );
      pillar.position.y = 1.2;
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      group.add(pillar);

      // Portal frame detail for Website monument
      if (channel.id === 'website') {
        const portalGlow = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 1.35, 0.2),
          new THREE.MeshBasicMaterial({
            color: 0xc084fc,
            transparent: true,
            opacity: 0.72,
          })
        );
        portalGlow.position.y = 2.95;
        group.add(portalGlow);
      }

      // 2) Floating rotating voxel emblem
      const emblemSize = channel.id === 'website' ? 0.8 : 0.95;
      const emblemGeo = new THREE.BoxGeometry(emblemSize, emblemSize, emblemSize);
      const emblemMat = new THREE.MeshStandardMaterial({
        map:
          channel.id === 'email'
            ? blockTex.redstoneOre
            : channel.id === 'github'
              ? blockTex.diamondOre
              : undefined,
        color: new THREE.Color(channel.accentHex),
        emissive: new THREE.Color(channel.accentHex),
        emissiveIntensity: 0.35,
        roughness: 0.35,
      });
      const emblem = new THREE.Mesh(emblemGeo, emblemMat);
      const baseEmblemY = 2.9;
      emblem.position.y = baseEmblemY;
      emblem.castShadow = true;
      group.add(emblem);

      // 3) Minecraft-style selection wireframe around emblem
      const wireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.35, 1.35, 1.35));
      const wireMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
      });
      const wireframe = new THREE.LineSegments(wireGeo, wireMat);
      wireframe.position.y = baseEmblemY;
      group.add(wireframe);

      // 4) Ground halo ring
      const ringGeo = new THREE.RingGeometry(1.4, 1.65, 4);
      ringGeo.rotateZ(Math.PI / 4);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(channel.accentHex),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.06;
      group.add(ring);

      // 5) Crisp pixel Sign Sprite floating above
      const signSprite = createSignSprite(
        `[${channel.slot}] ${channel.label}`,
        channel.displayValue,
        channel.accentHex
      );
      signSprite.position.y = 4.35;
      group.add(signSprite);

      // 6) Invisible hit volume for generous pointer raycasting
      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 4.6, 2.6),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 2.3;
      hitMesh.userData.beaconId = channel.id;
      group.add(hitMesh);

      scene.add(group);

      // Compute friendly camera angle looking from plaza center outward/inward
      const dir = new THREE.Vector3(bx, 0, bz).normalize();
      const camPos = new THREE.Vector3(bx, 0, bz)
        .addScaledVector(dir, 7.5)
        .add(new THREE.Vector3(2.8, 5.2, 2.8));

      beacons.push({
        id: channel.id,
        label: `${channel.label}: ${channel.displayValue}`,
        group,
        hitMesh,
        emblem,
        wireframe,
        ring,
        baseEmblemY,
        targetLook: new THREE.Vector3(bx, 2.3, bz),
        cameraPos: camPos,
      });
    });

    // Central Spawn Beacon ("1 PLAY = 1 HELLO" Book & Quill / Nether Star Monument)
    {
      const group = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.55, 3.2),
        new THREE.MeshLambertMaterial({ map: blockTex.emeraldBlock })
      );
      base.position.y = 0.275;
      base.receiveShadow = true;
      group.add(base);

      const core = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.1, 1.4),
        new THREE.MeshLambertMaterial({ map: blockTex.diamondBlock })
      );
      core.position.y = 1.1;
      core.castShadow = true;
      group.add(core);

      // Beacon light beam shooting into the sky
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 24, 0.45),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.22,
        })
      );
      beam.position.y = 13;
      group.add(beam);

      const emblem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.75, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.55,
          flatShading: true,
        })
      );
      const baseEmblemY = 2.7;
      emblem.position.y = baseEmblemY;
      group.add(emblem);

      const wireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.45, 1.45, 1.45));
      const wireframe = new THREE.LineSegments(
        wireGeo,
        new THREE.LineBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0 })
      );
      wireframe.position.y = baseEmblemY;
      group.add(wireframe);

      const ringGeo = new THREE.RingGeometry(1.9, 2.2, 4);
      ringGeo.rotateZ(Math.PI / 4);
      ringGeo.rotateX(-Math.PI / 2);
      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.5,
        })
      );
      ring.position.y = 0.06;
      group.add(ring);

      const signSprite = createSignSprite(
        'PRATHA // METADORE',
        '1 PLAY = 1 HELLO (CLICK)',
        '#38bdf8'
      );
      signSprite.position.y = 4.2;
      group.add(signSprite);

      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 4.4, 2.8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 2.2;
      hitMesh.userData.beaconId = 'center';
      group.add(hitMesh);

      scene.add(group);
      beacons.push({
        id: 'center',
        label: '1 PLAY = 1 HELLO — Open Book & Quill',
        group,
        hitMesh,
        emblem,
        wireframe,
        ring,
        baseEmblemY,
        targetLook: new THREE.Vector3(0, 1.8, 0),
        cameraPos: new THREE.Vector3(16, 13, 18),
      });
    }

    // ── Ambient Floating XP / Firefly Voxels ────────────────────────────────────
    const xpOrbCount = 48;
    const xpOrbGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    const xpOrbMat = new THREE.MeshBasicMaterial({ color: 0xa3e635 });
    const xpOrbs = new THREE.InstancedMesh(xpOrbGeo, xpOrbMat, xpOrbCount);
    const orbData = Array.from({ length: xpOrbCount }, () => ({
      x: (Math.random() - 0.5) * 28,
      y: 0.8 + Math.random() * 5,
      z: (Math.random() - 0.5) * 28,
      speed: 0.4 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
    }));
    scene.add(xpOrbs);

    // ── Voxel Painter Roll-Over & Block Materials (webgl_interactive_voxelpainter) ─
    const rollOverMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 1.02, 1.02),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        opacity: 0.48,
        transparent: true,
        depthWrite: false,
      })
    );
    rollOverMesh.visible = propsRef.current.buildMode;
    scene.add(rollOverMesh);

    const paletteMaterials: Record<VoxelBlockPaletteItem['id'], THREE.Material> = {
      grass: new THREE.MeshLambertMaterial({
        color: 0x74b843,
        map: outlineTexture,
      }),
      cobble: cobbleMat,
      oak: oakPlankMat,
      diamond: new THREE.MeshLambertMaterial({ map: blockTex.diamondOre }),
      glowstone: glowMat,
      redstone: new THREE.MeshLambertMaterial({ map: blockTex.redstoneOre }),
    };

    const userVoxels: THREE.Mesh[] = [];
    const voxelBoxGeo = new THREE.BoxGeometry(1, 1, 1);

    // ── Sky / Day-Night / Wallpaper Sync ────────────────────────────────────────
    const dayBg = new THREE.Color(0x7cc8f8); // PDF Pages 9-10 bright Minecraft sky
    const nightBg = new THREE.Color(0x090d22); // PDF Pages 1 & 8 cosmic night

    const updateSky = () => {
      const { isNight: night, wallpaperActive: wp } = propsRef.current;

      if (wp) {
        scene.background = null;
        scene.fog = null;
        renderer.setClearColor(0x000000, 0);
      } else {
        const bg = night ? nightBg : dayBg;
        scene.background = bg;
        scene.fog = new THREE.FogExp2(bg.getHex(), night ? 0.015 : 0.012);
        renderer.setClearColor(bg, 1);
      }

      stars.visible = night && !wp;
      cloudsGroup.visible = !wp;
      ambientLight.intensity = night ? 0.55 : 1.15;
      hemiLight.intensity = night ? 0.4 : 0.9;
      sunLight.intensity = night ? 0.45 : 2.1;
      sunLight.color.setHex(night ? 0x93c5fd : 0xfffbeb);
      torchLights.forEach((l) => {
        l.intensity = night ? 4.2 : 1.8;
      });
    };

    // ── Pointer Raycasting (Explore & Voxel Painter) ────────────────────────────
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredId: string | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (event: PointerEvent) => {
      updatePointer(event);
      raycaster.setFromCamera(pointer, camera);

      if (propsRef.current.buildMode) {
        const hits = raycaster.intersectObjects(raycastTargets, false);
        const hit = hits[0];
        if (hit && hit.face) {
          const pos = hit.point
            .clone()
            .addScaledVector(hit.face.normal, 0.5)
            .floor()
            .addScalar(0.5);
          pos.y = Math.max(0.5, pos.y);
          rollOverMesh.position.copy(pos);
          rollOverMesh.visible = true;
          renderer.domElement.style.cursor = 'crosshair';
        } else {
          rollOverMesh.visible = false;
        }
        if (hoveredId !== null) {
          hoveredId = null;
          propsRef.current.onHoverLabel(null);
        }
        return;
      }

      rollOverMesh.visible = false;
      const hitMeshes = beacons.map((b) => b.hitMesh);
      const hits = raycaster.intersectObjects(hitMeshes, false);

      if (hits.length > 0) {
        const id = hits[0].object.userData.beaconId as string;
        if (hoveredId !== id) {
          hoveredId = id;
          const entry = beacons.find((b) => b.id === id);
          propsRef.current.onHoverLabel(entry?.label ?? null);
        }
        renderer.domElement.style.cursor = 'pointer';
      } else {
        if (hoveredId !== null) {
          hoveredId = null;
          propsRef.current.onHoverLabel(null);
        }
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      pointerDownPos = { x: event.clientX, y: event.clientY };
    };

    const onPointerUp = (event: PointerEvent) => {
      const dx = event.clientX - pointerDownPos.x;
      const dy = event.clientY - pointerDownPos.y;
      // Ignore orbit drag gestures
      if (Math.hypot(dx, dy) > 6) return;

      updatePointer(event);
      raycaster.setFromCamera(pointer, camera);

      if (propsRef.current.buildMode) {
        const hits = raycaster.intersectObjects(raycastTargets, false);
        const hit = hits[0];
        if (hit && hit.face) {
          if (event.shiftKey || event.button === 2) {
            if (userVoxels.includes(hit.object as THREE.Mesh)) {
              scene.remove(hit.object);
              const uIdx = userVoxels.indexOf(hit.object as THREE.Mesh);
              if (uIdx !== -1) userVoxels.splice(uIdx, 1);
              const rIdx = raycastTargets.indexOf(hit.object);
              if (rIdx !== -1) raycastTargets.splice(rIdx, 1);
              propsRef.current.onVoxelAction('break');
            }
          } else {
            const pos = hit.point
              .clone()
              .addScaledVector(hit.face.normal, 0.5)
              .floor()
              .addScalar(0.5);
            pos.y = Math.max(0.5, pos.y);
            const mat = paletteMaterials[propsRef.current.activeBlockId];
            const voxel = new THREE.Mesh(voxelBoxGeo, mat);
            voxel.position.copy(pos);
            voxel.castShadow = true;
            voxel.receiveShadow = true;
            scene.add(voxel);
            userVoxels.push(voxel);
            raycastTargets.push(voxel);
            propsRef.current.onVoxelAction('place');
          }
        }
        return;
      }

      const hitMeshes = beacons.map((b) => b.hitMesh);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.beaconId as ContactChannel['id'] | 'center';
        if (id === 'center') {
          propsRef.current.onOpenHelloModal();
        } else {
          propsRef.current.onSelectChannel(id);
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    sceneRefs.current = {
      scene,
      renderer,
      ambientLight,
      sunLight,
      hemiLight,
      stars,
      cloudsGroup,
      beacons,
      userVoxels,
      raycastTargets,
      rollOverMesh,
      updateSky,
    };

    updateSky();

    // ── Animation Loop ──────────────────────────────────────────────────────────
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Drift pixel clouds smoothly
      cloudsGroup.children.forEach((cloud, idx) => {
        cloud.position.x += 0.008 * (1 + (idx % 3) * 0.25);
        if (cloud.position.x > 30) cloud.position.x = -30;
      });

      // Animate Contact Beacons & selection outlines
      const activeId = propsRef.current.selectedId;
      beacons.forEach((b, idx) => {
        const isSelected = activeId === b.id;
        const isHovered = hoveredId === b.id;
        const bob = Math.sin(t * 2.1 + idx * 1.1) * 0.16;

        b.emblem.position.y = b.baseEmblemY + bob + (isSelected || isHovered ? 0.25 : 0);
        b.emblem.rotation.y += isSelected || isHovered ? 0.032 : 0.012;
        b.wireframe.position.y = b.emblem.position.y;
        b.wireframe.rotation.y = b.emblem.rotation.y;

        const wireMat = b.wireframe.material as THREE.LineBasicMaterial;
        wireMat.opacity = isSelected ? 0.95 : isHovered ? 0.65 : 0;

        const ringMat = b.ring.material as THREE.MeshBasicMaterial;
        ringMat.opacity = isSelected ? 0.9 : 0.4 + Math.sin(t * 2 + idx) * 0.12;
      });

      // Animate XP / Firefly orbs
      for (let i = 0; i < xpOrbCount; i++) {
        const o = orbData[i];
        tmpObj.position.set(
          o.x + Math.sin(t * o.speed + o.phase) * 0.6,
          o.y + Math.sin(t * 1.6 + o.phase) * 0.45,
          o.z + Math.cos(t * o.speed + o.phase) * 0.6
        );
        tmpObj.rotation.set(t + o.phase, t * 0.7, 0);
        tmpObj.updateMatrix();
        xpOrbs.setMatrixAt(i, tmpObj.matrix);
      }
      xpOrbs.instanceMatrix.needsUpdate = true;

      // Smooth camera glide when picking a beacon
      if (glideRef.current.active) {
        camera.position.lerp(glideRef.current.targetPos, 0.06);
        controls.target.lerp(glideRef.current.targetLook, 0.08);
        if (
          camera.position.distanceTo(glideRef.current.targetPos) < 0.08 &&
          controls.target.distanceTo(glideRef.current.targetLook) < 0.05
        ) {
          glideRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('start', stopGlide);
      controls.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
      sceneRefs.current = null;
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-0 w-full h-full" />;
}
