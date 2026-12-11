"use client";

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ArtPlate, MagazineSheet } from './magazineData';
import {
  createMagazinePageTexture,
  PageHitRegion,
} from './magazineTextures';

interface RetroMagazine3DProps {
  sheets: MagazineSheet[];
  /** Number of sheets flipped from right to left (0 = Cover, 1..N-1 = Open Spreads, N = Back Cover) */
  currentSpread: number;
  cameraPreset: 'reading' | 'angled';
  onFlipNext: () => void;
  onFlipPrev: () => void;
  onSelectPlate: (plate: ArtPlate) => void;
  onHoverHint: (hint: string | null) => void;
}

const PAGE_W = 3.0;
const PAGE_H = 4.0;
const SEG_X = 28;
const SEG_Y = 14;

function createSubdividedPageGeometry(isFront: boolean): {
  geometry: THREE.BufferGeometry;
  baseR: Float32Array;
  baseV: Float32Array;
} {
  const cols = SEG_X + 1;
  const rows = SEG_Y + 1;
  const vertCount = cols * rows;

  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const baseR = new Float32Array(vertCount);
  const baseV = new Float32Array(vertCount);
  const indices: number[] = [];

  let ptr = 0;
  for (let iz = 0; iz <= SEG_Y; iz++) {
    const vNorm = iz / SEG_Y; // 0 = bottom (+H/2), 1 = top (-H/2)
    for (let ix = 0; ix <= SEG_X; ix++) {
      const r = ix / SEG_X; // 0 = spine, 1 = outer edge
      baseR[ptr] = r;
      baseV[ptr] = vNorm;

      positions[ptr * 3] = r * PAGE_W;
      positions[ptr * 3 + 1] = 0;
      positions[ptr * 3 + 2] = (0.5 - vNorm) * PAGE_H;

      normals[ptr * 3] = 0;
      normals[ptr * 3 + 1] = isFront ? 1 : -1;
      normals[ptr * 3 + 2] = 0;

      uvs[ptr * 2] = isFront ? r : 1 - r;
      uvs[ptr * 2 + 1] = vNorm;

      ptr++;
    }
  }

  for (let iz = 0; iz < SEG_Y; iz++) {
    for (let ix = 0; ix < SEG_X; ix++) {
      const a = iz * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;

      if (isFront) {
        // Counter-clockwise when viewed from +Y (top)
        indices.push(a, b, d, a, d, c);
      } else {
        // Counter-clockwise when viewed from -Y (bottom, becomes +Y when flipped)
        indices.push(a, d, b, a, c, d);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  return { geometry, baseR, baseV };
}

function deformPageMesh(
  mesh: THREE.Mesh,
  baseR: Float32Array,
  baseV: Float32Array,
  isFront: boolean,
  progress: number,
  yBase: number
) {
  const geo = mesh.geometry;
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;

  const theta = progress * Math.PI;
  const mid = Math.sin(theta);
  const restWeight = 1 - mid;
  const sideOffset = isFront ? 0.0022 : -0.0022;

  for (let i = 0; i < baseR.length; i++) {
    const r = baseR[i];
    const vNorm = baseV[i];

    // Natural spine-gutter arch when resting flat
    const gutterArch = Math.sin(Math.min(1, r * 3.2) * Math.PI) * 0.065 * restWeight;

    // Outer edge & corner wave lag during flip
    const lag = mid * (r * 0.58 + (1 - vNorm) * r * 0.16);
    const localAngle = Math.max(0, Math.min(Math.PI, theta - lag));

    const rad = r * PAGE_W;
    const perpOffset = gutterArch + sideOffset;

    const nx = Math.cos(localAngle) * rad - Math.sin(localAngle) * perpOffset;
    const ny =
      yBase +
      Math.sin(localAngle) * rad +
      Math.cos(localAngle) * perpOffset +
      mid * Math.sin(r * Math.PI) * 0.14;
    const nz = (0.5 - vNorm) * PAGE_H;

    arr[i * 3] = nx;
    arr[i * 3 + 1] = ny;
    arr[i * 3 + 2] = nz;
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
}

export default function RetroMagazine3D({
  sheets: magazineSheets,
  currentSpread,
  cameraPreset,
  onFlipNext,
  onFlipPrev,
  onSelectPlate,
  onHoverHint,
}: RetroMagazine3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const propsRef = useRef({
    magazineSheets,
    currentSpread,
    cameraPreset,
    onFlipNext,
    onFlipPrev,
    onSelectPlate,
    onHoverHint,
  });

  useEffect(() => {
    propsRef.current = {
      magazineSheets,
      currentSpread,
      cameraPreset,
      onFlipNext,
      onFlipPrev,
      onSelectPlate,
      onHoverHint,
    };
  });

  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    look: THREE.Vector3;
  }>({
    active: true,
    pos: new THREE.Vector3(1.5, 5.8, 3.6),
    look: new THREE.Vector3(1.5, 0.05, 0),
  });

  // Update smooth camera framing when spread or preset changes
  useEffect(() => {
    const total = magazineSheets.length;
    const centerX =
      currentSpread === 0
        ? PAGE_W * 0.5
        : currentSpread === total
          ? -PAGE_W * 0.5
          : 0;

    if (cameraPreset === 'reading') {
      cameraGoalRef.current = {
        active: true,
        pos: new THREE.Vector3(centerX, currentSpread === 0 || currentSpread === total ? 5.6 : 6.4, 2.2),
        look: new THREE.Vector3(centerX, 0.08, 0.05),
      };
    } else {
      cameraGoalRef.current = {
        active: true,
        pos: new THREE.Vector3(centerX + 0.9, 4.9, 4.5),
        look: new THREE.Vector3(centerX, 0.1, 0.1),
      };
    }
  }, [currentSpread, cameraPreset, magazineSheets.length]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(1.5, 5.8, 3.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.minDistance = 3.6;
    controls.maxDistance = 12;
    controls.target.set(1.5, 0.05, 0);

    const stopGoal = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', stopGoal);

    // ── Studio Desk Lighting ────────────────────────────────────────────────────
    const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3b2a22, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(3.5, 8.5, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0008;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 1.8, 18);
    rimLight.position.set(-5, 3.5, -4);
    scene.add(rimLight);

    const warmLamp = new THREE.PointLight(0xfbbf24, 2.6, 16);
    warmLamp.position.set(4.5, 3.5, -2.5);
    scene.add(warmLamp);

    // ── Transparent Shadow-Catcher Surface over Retro Sunburst Background ───────
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.ShadowMaterial({ opacity: 0.42 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.08;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // ── Magazine Binding & Spine Cover ──────────────────────────────────────────
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0x18202c,
      roughness: 0.65,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xd94832,
      roughness: 0.55,
    });

    const rightBoard = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W + 0.12, 0.05, PAGE_H + 0.14),
      coverMat
    );
    rightBoard.position.set((PAGE_W + 0.12) / 2, -0.045, 0);
    rightBoard.castShadow = true;
    rightBoard.receiveShadow = true;
    scene.add(rightBoard);

    const leftBoard = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W + 0.12, 0.05, PAGE_H + 0.14),
      coverMat
    );
    leftBoard.position.set(-(PAGE_W + 0.12) / 2, -0.045, 0);
    leftBoard.castShadow = true;
    leftBoard.receiveShadow = true;
    scene.add(leftBoard);

    const spineMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, PAGE_H + 0.16, 12),
      spineMat
    );
    spineMesh.rotation.x = Math.PI / 2;
    spineMesh.position.set(0, -0.02, 0);
    spineMesh.castShadow = true;
    scene.add(spineMesh);

    // ── Build All Flipping Sheets ───────────────────────────────────────────────
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const activeSheets = propsRef.current.magazineSheets;
    const totalSheets = activeSheets.length;
    const sheetThickness = Math.min(0.022, 0.16 / Math.max(1, totalSheets));

    interface SheetRuntime {
      index: number;
      progress: number;
      targetProgress: number;
      frontMesh: THREE.Mesh;
      backMesh: THREE.Mesh;
      frontBaseR: Float32Array;
      frontBaseV: Float32Array;
      backBaseR: Float32Array;
      backBaseV: Float32Array;
      frontHitRegions: () => PageHitRegion[];
      backHitRegions: () => PageHitRegion[];
    }

    const sheets: SheetRuntime[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    activeSheets.forEach((sheetData, idx) => {
      const frontRendered = createMagazinePageTexture(
        sheetData.front,
        'left',
        maxAnisotropy
      );
      const backRendered = createMagazinePageTexture(
        sheetData.back,
        'right',
        maxAnisotropy
      );

      const frontGeoData = createSubdividedPageGeometry(true);
      const backGeoData = createSubdividedPageGeometry(false);

      const frontMat = new THREE.MeshStandardMaterial({
        map: frontRendered.texture,
        roughness: 0.62,
        metalness: 0.02,
      });
      const backMat = new THREE.MeshStandardMaterial({
        map: backRendered.texture,
        roughness: 0.62,
        metalness: 0.02,
      });

      const frontMesh = new THREE.Mesh(frontGeoData.geometry, frontMat);
      frontMesh.castShadow = true;
      frontMesh.receiveShadow = true;
      frontMesh.userData = { sheetIndex: idx, side: 'front' };

      const backMesh = new THREE.Mesh(backGeoData.geometry, backMat);
      backMesh.castShadow = true;
      backMesh.receiveShadow = true;
      backMesh.userData = { sheetIndex: idx, side: 'back' };

      const initialP = idx < propsRef.current.currentSpread ? 1 : 0;
      const yBase =
        initialP < 0.5
          ? (totalSheets - idx) * sheetThickness
          : (idx + 1) * sheetThickness;

      deformPageMesh(
        frontMesh,
        frontGeoData.baseR,
        frontGeoData.baseV,
        true,
        initialP,
        yBase
      );
      deformPageMesh(
        backMesh,
        backGeoData.baseR,
        backGeoData.baseV,
        false,
        initialP,
        yBase
      );

      scene.add(frontMesh, backMesh);
      hitMeshes.push(frontMesh, backMesh);

      sheets.push({
        index: idx,
        progress: initialP,
        targetProgress: initialP,
        frontMesh,
        backMesh,
        frontBaseR: frontGeoData.baseR,
        frontBaseV: frontGeoData.baseV,
        backBaseR: backGeoData.baseR,
        backBaseV: backGeoData.baseV,
        frontHitRegions: () => frontRendered.hitRegions,
        backHitRegions: () => backRendered.hitRegions,
      });
    });

    // ── Ambient Floating Dust Motes in Warm Lamp Light ──────────────────────────
    const moteCount = 40;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 9;
      motePositions[i * 3 + 1] = 0.2 + Math.random() * 3.5;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    const motesGeo = new THREE.BufferGeometry();
    motesGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const motes = new THREE.Points(
      motesGeo,
      new THREE.PointsMaterial({
        color: 0xfef3c7,
        size: 0.04,
        transparent: true,
        opacity: 0.5,
      })
    );
    scene.add(motes);

    // ── Raycasting for Page Flips & Artwork Plate Inspection ────────────────────
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHint: string | null = null;

    const getVisibleHit = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const spread = propsRef.current.currentSpread;
      // Only raycast against the currently visible top left (spread-1 back) & top right (spread front)
      const activeMeshes: THREE.Mesh[] = [];
      if (spread > 0 && sheets[spread - 1]) {
        activeMeshes.push(sheets[spread - 1].backMesh);
      }
      if (spread < totalSheets && sheets[spread]) {
        activeMeshes.push(sheets[spread].frontMesh);
      }

      const hits = raycaster.intersectObjects(activeMeshes, false);
      return hits[0] ?? null;
    };

    const findPlateAtHit = (hit: THREE.Intersection): ArtPlate | null => {
      if (!hit.uv) return null;
      const { sheetIndex, side } = hit.object.userData as {
        sheetIndex: number;
        side: 'front' | 'back';
      };
      const sheet = sheets[sheetIndex];
      if (!sheet) return null;

      const u = hit.uv.x;
      // UV.y is 1 at top of canvas, 0 at bottom; hitRegions store vTop from top (0..1)
      const vTop = 1 - hit.uv.y;
      const regions =
        side === 'front' ? sheet.frontHitRegions() : sheet.backHitRegions();

      for (const reg of regions) {
        if (
          u >= reg.uMin &&
          u <= reg.uMax &&
          vTop >= reg.vTopMin &&
          vTop <= reg.vTopMax
        ) {
          return reg.plate;
        }
      }
      return null;
    };

    const updateHint = (next: string | null) => {
      if (lastHint !== next) {
        lastHint = next;
        propsRef.current.onHoverHint(next);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const hit = getVisibleHit(event);
      if (!hit) {
        renderer.domElement.style.cursor = 'grab';
        updateHint(null);
        return;
      }

      const plate = findPlateAtHit(hit);
      if (plate) {
        renderer.domElement.style.cursor = 'zoom-in';
        updateHint(`Inspect Plate ${plate.plateNumber}: ${plate.title}`);
        return;
      }

      const { side } = hit.object.userData as { side: 'front' | 'back' };
      renderer.domElement.style.cursor = 'pointer';
      updateHint(
        side === 'front' ? 'Click page to flip forward →' : '← Click page to flip back'
      );
    };

    const onPointerDown = (event: PointerEvent) => {
      pointerDownPos = { x: event.clientX, y: event.clientY };
    };

    const onPointerUp = (event: PointerEvent) => {
      if (
        Math.hypot(
          event.clientX - pointerDownPos.x,
          event.clientY - pointerDownPos.y
        ) > 6
      ) {
        return;
      }

      const hit = getVisibleHit(event);
      if (!hit) return;

      const plate = findPlateAtHit(hit);
      if (plate) {
        propsRef.current.onSelectPlate(plate);
        return;
      }

      const { side } = hit.object.userData as { side: 'front' | 'back' };
      if (side === 'front') {
        propsRef.current.onFlipNext();
      } else {
        propsRef.current.onFlipPrev();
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

    // ── Animation Loop ──────────────────────────────────────────────────────────
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const targetSpread = propsRef.current.currentSpread;

      // Update left/right cover boards visibility smoothly
      leftBoard.visible = targetSpread > 0 || sheets[0].progress > 0.05;
      rightBoard.visible =
        targetSpread < totalSheets || sheets[totalSheets - 1].progress < 0.95;

      // Animate every sheet toward its targetProgress
      for (const s of sheets) {
        s.targetProgress = s.index < targetSpread ? 1 : 0;
        const diff = s.targetProgress - s.progress;

        if (Math.abs(diff) > 0.0005) {
          // Staggered smooth spring-like velocity
          const speed = 3.4;
          const step = diff * Math.min(1, dt * speed * 2.2);
          s.progress = Math.max(0, Math.min(1, s.progress + step));
          if (Math.abs(s.targetProgress - s.progress) < 0.002) {
            s.progress = s.targetProgress;
          }

          const rightY = (totalSheets - s.index) * sheetThickness;
          const leftY = (s.index + 1) * sheetThickness;
          const yBase = THREE.MathUtils.lerp(rightY, leftY, s.progress);

          deformPageMesh(
            s.frontMesh,
            s.frontBaseR,
            s.frontBaseV,
            true,
            s.progress,
            yBase
          );
          deformPageMesh(
            s.backMesh,
            s.backBaseR,
            s.backBaseV,
            false,
            s.progress,
            yBase
          );
        }
      }

      // Gentle ambient dust drift
      motes.rotation.y = elapsed * 0.025;

      // Smooth camera preset glide
      if (cameraGoalRef.current.active) {
        camera.position.lerp(cameraGoalRef.current.pos, 0.065);
        controls.target.lerp(cameraGoalRef.current.look, 0.08);
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.03 &&
          controls.target.distanceTo(cameraGoalRef.current.look) < 0.03
        ) {
          cameraGoalRef.current.active = false;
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
      controls.removeEventListener('start', stopGoal);
      controls.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-0 w-full h-full" />;
}
