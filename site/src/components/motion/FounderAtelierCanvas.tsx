"use client";

import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FounderAtelierFallbackSvg } from "@/components/motion/FounderAtelierFallbackSvg";

export { FounderAtelierFallbackSvg };

export interface FounderAtelierCanvasProps {
  /** Мутабельный прогресс скролла секции 0..1 (без React ререндеров). */
  progressRef: MutableRefObject<number>;
  /** Нормализованная позиция курсора [-1..1] (без React ререндеров). */
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  /** Управляет паузой GPU вне экрана (frameloop="always" | "never"). */
  inView: boolean;
  /** Колбэк при потере WebGL-контекста или ошибке инициализации. */
  onFallback?: () => void;
}

/** Детерминированный генератор случайных чисел (без Math.random() в рендере). */
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(value: number) {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function smoothRange(value: number, min: number, max: number) {
  const t = clamp01((value - min) / (max - min));
  return t * t * (3 - 2 * t);
}

/** Мягкая радиальная CanvasTexture для световых пылинок и гало маячков. */
function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(255, 250, 236, 0.72)");
    grad.addColorStop(0.62, "rgba(210, 232, 248, 0.18)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/** Добавляет продольный градиент цветов (#F7E3BE → #4CA9CF) по UV.x к TubeGeometry. */
function applyTubeGradientColors(
  geometry: THREE.TubeGeometry,
  colorStartHex: string,
  colorEndHex: string,
) {
  const posAttr = geometry.attributes.position;
  const uvAttr = geometry.attributes.uv;
  const colors = new Float32Array(posAttr.count * 3);
  const start = new THREE.Color(colorStartHex);
  const end = new THREE.Color(colorEndHex);
  const temp = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const u = uvAttr.getX(i);
    temp.copy(start).lerp(end, u);
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

interface BoundaryProps {
  fallback: ReactNode;
  onError?: () => void;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface AtelierSceneContentProps {
  progressRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  onContextLost: () => void;
}

function AtelierSceneContent({
  progressRef,
  pointerRef,
  onContextLost,
}: AtelierSceneContentProps) {
  const { gl } = useThree();

  const armillaryRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const aegeanRingRef = useRef<THREE.Mesh>(null);
  const degreeTicksRef = useRef<THREE.InstancedMesh>(null);
  const geodesicRef = useRef<THREE.LineSegments>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const beaconMeshesRef = useRef<THREE.InstancedMesh>(null);
  const beaconHalosRef = useRef<THREE.Points>(null);
  const arcMeshesRef = useRef<(THREE.Mesh | null)[]>([]);

  const elapsedRef = useRef(0);
  const camOffsetRef = useRef({ x: 0, y: 0 });

  // Подписка на потерю WebGL-контекста для тихого отката к SVG-орбитам
  useEffect(() => {
    const dom = gl.domElement;
    const handleLost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };
    dom.addEventListener("webglcontextlost", handleLost, false);
    return () => {
      dom.removeEventListener("webglcontextlost", handleLost, false);
    };
  }, [gl, onContextLost]);

  // Создаём геометрии, материалы и текстуры один раз с аккуратной очисткой
  const resources = useMemo(() => {
    const glowTexture = createSoftGlowTexture();

    // 1. Внешний меридиан (золото шампань)
    const outerRingGeo = new THREE.TorusGeometry(4.2, 0.013, 8, 128);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: "#E6C18A",
      metalness: 0.88,
      roughness: 0.28,
      transparent: true,
      opacity: 0.42,
    });

    // 2. Наклонная эгейская орбита
    const aegeanRingGeo = new THREE.TorusGeometry(3.55, 0.011, 8, 128);
    const aegeanRingMat = new THREE.MeshStandardMaterial({
      color: "#4CA9CF",
      emissive: "#1D6F96",
      emissiveIntensity: 0.55,
      metalness: 0.52,
      roughness: 0.34,
      transparent: true,
      opacity: 0.34,
    });

    // 3. Внешнее градусное кольцо (72 микро-риски)
    const tickGeo = new THREE.BoxGeometry(0.015, 0.09, 0.015);
    const tickMat = new THREE.MeshBasicMaterial({
      color: "#C7D8EC",
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });

    // 4. 3 дуги перелётов + 4 маячка-сферы (одна опорная точка + 3 направления)
    const radius = 3.55;
    const hub = new THREE.Vector3(-0.35, 2.25, 2.72).normalize().multiplyScalar(radius);
    const destAegean = new THREE.Vector3(1.18, 0.72, 3.26).normalize().multiplyScalar(radius);
    const destCappadocia = new THREE.Vector3(2.86, 0.42, 2.04).normalize().multiplyScalar(radius);
    const destWorld = new THREE.Vector3(-2.65, -1.18, 2.02).normalize().multiplyScalar(radius);

    const buildArc = (start: THREE.Vector3, end: THREE.Vector3, lift: number) => {
      const mid1 = start.clone().lerp(end, 0.33).normalize().multiplyScalar(radius * lift);
      const mid2 = start.clone().lerp(end, 0.67).normalize().multiplyScalar(radius * (lift + 0.03));
      const curve = new THREE.CatmullRomCurve3([start, mid1, mid2, end]);
      const geo = new THREE.TubeGeometry(curve, 96, 0.012, 6, false);
      applyTubeGradientColors(geo, "#F7E3BE", "#4CA9CF");
      const totalIndices = geo.index ? geo.index.count : geo.attributes.position.count;
      geo.userData.totalIndices = totalIndices;
      geo.setDrawRange(0, 0);
      return { geo, totalIndices };
    };

    const arcs = [
      buildArc(hub, destAegean, 1.24),
      buildArc(hub, destCappadocia, 1.32),
      buildArc(hub, destWorld, 1.36),
    ];

    const arcMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const beaconPoints = [hub, destAegean, destCappadocia, destWorld];
    const beaconGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: "#F7E3BE",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const haloPositions = new Float32Array(beaconPoints.length * 3);
    const haloColors = new Float32Array(beaconPoints.length * 3);
    const cGold = new THREE.Color("#F7E3BE");
    const cAegean = new THREE.Color("#4CA9CF");
    beaconPoints.forEach((pt, i) => {
      haloPositions[i * 3] = pt.x;
      haloPositions[i * 3 + 1] = pt.y;
      haloPositions[i * 3 + 2] = pt.z;
      const col = i === 0 ? cGold : cAegean.clone().lerp(cGold, i === 1 ? 0.55 : 0.25);
      haloColors[i * 3] = col.r;
      haloColors[i * 3 + 1] = col.g;
      haloColors[i * 3 + 2] = col.b;
    });
    const beaconHaloGeo = new THREE.BufferGeometry();
    beaconHaloGeo.setAttribute("position", new THREE.BufferAttribute(haloPositions, 3));
    beaconHaloGeo.setAttribute("color", new THREE.BufferAttribute(haloColors, 3));
    const beaconHaloMat = new THREE.PointsMaterial({
      size: 0.42,
      sizeAttenuation: true,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // 5. Внутренний геодезический контур
    const icoBase = new THREE.IcosahedronGeometry(2.0, 2);
    const geodesicGeo = new THREE.EdgesGeometry(icoBase);
    icoBase.dispose();
    const geodesicMat = new THREE.LineBasicMaterial({
      color: "#8DC5E3",
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
    });

    // 6. Световые пылинки (150 шт., детерминированный seed)
    const rand = createSeededRandom(20261224);
    const particleCount = 150;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const dustGold = new THREE.Color("#EED2A1");
    const dustAegean = new THREE.Color("#7BC4E2");

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = -8 + rand() * 16;
      pPositions[i * 3 + 1] = -5 + rand() * 10;
      pPositions[i * 3 + 2] = -6 + rand() * 9;
      const col = rand() < 0.65 ? dustGold : dustAegean;
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particlesGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.16,
      sizeAttenuation: true,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    return {
      glowTexture,
      outerRingGeo,
      outerRingMat,
      aegeanRingGeo,
      aegeanRingMat,
      tickGeo,
      tickMat,
      arcs,
      arcMat,
      beaconPoints,
      beaconGeo,
      beaconMat,
      beaconHaloGeo,
      beaconHaloMat,
      geodesicGeo,
      geodesicMat,
      particlesGeo,
      particlesMat,
    };
  }, []);

  // Расстановка 72 рисок градусного кольца и 4 маячков в InstancedMesh
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (degreeTicksRef.current) {
      const count = 72;
      const ringRadius = 4.9;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const isMajor = i % 6 === 0;
        dummy.position.set(
          Math.cos(angle) * ringRadius,
          Math.sin(angle) * ringRadius,
          0,
        );
        dummy.rotation.set(0, 0, angle - Math.PI / 2);
        dummy.scale.set(isMajor ? 1.35 : 1, isMajor ? 1.65 : 1, 1);
        dummy.updateMatrix();
        degreeTicksRef.current.setMatrixAt(i, dummy.matrix);
      }
      degreeTicksRef.current.instanceMatrix.needsUpdate = true;
    }

    if (beaconMeshesRef.current) {
      resources.beaconPoints.forEach((pt, i) => {
        dummy.position.copy(pt);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(i === 0 ? 1.25 : 1);
        dummy.updateMatrix();
        beaconMeshesRef.current?.setMatrixAt(i, dummy.matrix);
      });
      beaconMeshesRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [resources]);

  // Освобождение всех геометрий, материалов и текстур при размонтировании
  useEffect(() => {
    return () => {
      resources.glowTexture.dispose();
      resources.outerRingGeo.dispose();
      resources.outerRingMat.dispose();
      resources.aegeanRingGeo.dispose();
      resources.aegeanRingMat.dispose();
      resources.tickGeo.dispose();
      resources.tickMat.dispose();
      resources.arcs.forEach((arc) => arc.geo.dispose());
      resources.arcMat.dispose();
      resources.beaconGeo.dispose();
      resources.beaconMat.dispose();
      resources.beaconHaloGeo.dispose();
      resources.beaconHaloMat.dispose();
      resources.geodesicGeo.dispose();
      resources.geodesicMat.dispose();
      resources.particlesGeo.dispose();
      resources.particlesMat.dispose();
    };
  }, [resources]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    elapsedRef.current += delta;
    const t = elapsedRef.current;
    const p = clamp01(progressRef.current);

    // Подъезд сферы 0.15 → 0.55
    const approach = smoothRange(p, 0.15, 0.55);
    const masterOpacity = 0.08 + approach * 0.92;

    if (armillaryRef.current) {
      armillaryRef.current.position.x = THREE.MathUtils.lerp(0.6, 2.9, approach);
      armillaryRef.current.position.y = 0.3 + Math.sin(t * 0.32) * 0.07;
      armillaryRef.current.position.z = THREE.MathUtils.lerp(-5.2, -1.8, approach);
      const s = THREE.MathUtils.lerp(0.72, 1.0, approach);
      armillaryRef.current.scale.setScalar(s);

      // Общий поворот + мягкое дыхание в зоне покоя
      armillaryRef.current.rotation.y = p * 1.35 + t * 0.035;
      armillaryRef.current.rotation.x = 0.16 + p * 0.38 + Math.sin(t * 0.24) * 0.025;
    }

    // Дифференциальное вращение колец и обновление непрозрачности через refs (без ререндеров)
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = 0.32 + p * 0.9 + t * 0.028;
      outerRingRef.current.rotation.z = t * 0.018;
      const mat = outerRingRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = (0.42 + approach * 0.16) * masterOpacity;
    }
    if (aegeanRingRef.current) {
      aegeanRingRef.current.rotation.z = -0.4 - p * 1.4 - t * 0.036;
      const mat = aegeanRingRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.34 * masterOpacity;
    }
    if (degreeTicksRef.current) {
      degreeTicksRef.current.rotation.z = p * 0.45 + t * 0.015;
      const mat = degreeTicksRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.16 * masterOpacity;
    }
    if (geodesicRef.current) {
      geodesicRef.current.rotation.y = -t * 0.028 - p * 0.35;
      geodesicRef.current.rotation.x = t * 0.016;
      const mat = geodesicRef.current.material as THREE.LineBasicMaterial;
      mat.opacity = 0.055 * masterOpacity;
    }

    // Прорисовка 3 дуг перелётов 0.45 → 0.85
    const arcBaseProgress = smoothRange(p, 0.45, 0.85);
    const arcOpacity = 0.72 * masterOpacity * smoothRange(p, 0.42, 0.62);
    arcMeshesRef.current.forEach((mesh, i) => {
      if (!mesh) return;
      const geo = mesh.geometry as THREE.TubeGeometry;
      const totalIndices = Number(geo.userData.totalIndices ?? 0);
      const localArc = clamp01((arcBaseProgress - i * 0.12) / (1 - i * 0.12));
      // TubeGeometry: 6 индексов на квад → держим кратность 6 без рваных граней
      const visibleCount = Math.floor((localArc * totalIndices) / 6) * 6;
      geo.setDrawRange(0, visibleCount);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = arcOpacity;
    });

    const beaconAlpha = smoothRange(p, 0.48, 0.76) * masterOpacity;
    if (beaconMeshesRef.current) {
      const mat = beaconMeshesRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.9 * beaconAlpha;
    }
    if (beaconHalosRef.current) {
      const mat = beaconHalosRef.current.material as THREE.PointsMaterial;
      mat.opacity = (0.58 + Math.sin(t * 1.9) * 0.08) * beaconAlpha;
    }

    // Дрейф пылинок
    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.012 + p * 0.12;
      particlesRef.current.position.y = (p - 0.5) * 0.38;
      const mat = particlesRef.current.material as THREE.PointsMaterial;
      mat.opacity = (0.35 + approach * 0.17) * (0.3 + approach * 0.7);
    }

    // Плавное смещение камеры от курсора (±0.45 по X, ±0.28 по Y, ~0.04 damp при 60 fps)
    const dampFactor = 1 - Math.exp(-2.45 * delta);
    const targetX = pointerRef.current.x * 0.45;
    const targetY = pointerRef.current.y * 0.28;
    camOffsetRef.current.x += (targetX - camOffsetRef.current.x) * dampFactor;
    camOffsetRef.current.y += (targetY - camOffsetRef.current.y) * dampFactor;

    const cam = state.camera;
    cam.position.x = camOffsetRef.current.x;
    cam.position.y = camOffsetRef.current.y;
    cam.lookAt(0, 0, -1.2);
  });

  return (
    <>
      {/* 3 источника освещения, 0 теней */}
      <ambientLight color="#C8DCEF" intensity={0.55} />
      <directionalLight color="#FFE1B2" intensity={2.2} position={[6, 5, 6]} />
      <pointLight color="#3DA0C8" intensity={1.8} position={[-6, -3, 2]} />

      {/* Световые пылинки (150 шт.) */}
      <points
        ref={particlesRef}
        geometry={resources.particlesGeo}
        material={resources.particlesMat}
        frustumCulled={false}
      />

      {/* Армиллярная сфера */}
      <group ref={armillaryRef} position={[0.6, 0.3, -5.2]} scale={0.72}>
        {/* 1. Внешний золотой меридиан */}
        <mesh
          ref={outerRingRef}
          geometry={resources.outerRingGeo}
          material={resources.outerRingMat}
        />

        {/* 2. Наклонная эгейская орбита */}
        <mesh
          ref={aegeanRingRef}
          geometry={resources.aegeanRingGeo}
          material={resources.aegeanRingMat}
          rotation={[0.95, 0.35, -0.4]}
        />

        {/* 3. Градусное кольцо (72 микро-риски) */}
        <instancedMesh
          ref={degreeTicksRef}
          args={[resources.tickGeo, resources.tickMat, 72]}
          rotation={[0.18, -0.22, 0]}
        />

        {/* 4. 3 дуги перелётов + 4 маячка-сферы с гало */}
        {resources.arcs.map((arc, idx) => (
          <mesh
            key={idx}
            ref={(node) => {
              arcMeshesRef.current[idx] = node;
            }}
            geometry={arc.geo}
            material={resources.arcMat}
          />
        ))}
        <instancedMesh
          ref={beaconMeshesRef}
          args={[resources.beaconGeo, resources.beaconMat, resources.beaconPoints.length]}
        />
        <points
          ref={beaconHalosRef}
          geometry={resources.beaconHaloGeo}
          material={resources.beaconHaloMat}
          frustumCulled={false}
        />

        {/* 5. Внутренний геодезический каркас */}
        <lineSegments
          ref={geodesicRef}
          geometry={resources.geodesicGeo}
          material={resources.geodesicMat}
        />
      </group>
    </>
  );
}

export function FounderAtelierCanvas({
  progressRef,
  pointerRef,
  inView,
  onFallback,
}: FounderAtelierCanvasProps) {
  const [contextLost, setContextLost] = useState(false);

  const handleFallback = useCallback(() => {
    setContextLost(true);
    onFallback?.();
  }, [onFallback]);

  if (contextLost) {
    return (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-end overflow-hidden pr-[4%]">
        <FounderAtelierFallbackSvg className="h-[min(86svh,760px)] w-[min(86svh,760px)] opacity-90" />
      </div>
    );
  }

  return (
    <WebGLErrorBoundary
      onError={handleFallback}
      fallback={
        <div className="pointer-events-none absolute inset-0 flex items-center justify-end overflow-hidden pr-[4%]">
          <FounderAtelierFallbackSvg className="h-[min(86svh,760px)] w-[min(86svh,760px)] opacity-90" />
        </div>
      }
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={[1, 1.5]}
          camera={{ fov: 34, position: [0, 0, 11], near: 0.1, far: 45 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            depth: true,
            stencil: false,
          }}
          style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        >
          <AtelierSceneContent
            progressRef={progressRef}
            pointerRef={pointerRef}
            onContextLost={handleFallback}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
