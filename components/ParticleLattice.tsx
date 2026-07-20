"use client";

/**
 * ParticleLattice — the brand object.
 *
 * A dyadic lattice: 17³ = 4,913 points rendered as THREE.Points over a single
 * BufferGeometry — exactly ONE draw call. A ~12% subset of nodes glows accent
 * cyan; the rest sit as a quiet slate grid.
 *
 * Behaviors
 *   1. Slow ambient rotation + sin-phase shimmer on the lit subset (shader).
 *   2. Mouse parallax — pointer writes a ref, useFrame lerps toward it.
 *   3. GSAP ScrollTrigger orchestration — scroll progress contracts the
 *      "continuous cloud" onto the discrete lattice (the quantization
 *      metaphor) and dollies the camera in. See useScrollScene.ts for the
 *      writer side of the ref contract; useFrame below is the consumer.
 *
 * MATERIAL CHOICE — custom ShaderMaterial, not PointsMaterial. Justification:
 * the converge animation morphs every point between two poses each frame.
 * With PointsMaterial that would mean rewriting a 4,913×3 Float32Array on the
 * CPU and re-uploading it every frame; the shader instead blends
 * `position + aScatter·(1−t)` on the GPU from ONE scalar uniform per frame.
 * It also gives us per-point shimmer phase, per-point size, and the two-tone
 * dim/lit palette — none of which PointsMaterial exposes — still in a single
 * draw call with zero per-frame buffer traffic.
 *
 * Designed to be mounted inside dynamic(() => import(...), { ssr: false }):
 * no window access at module scope; all browser APIs live inside effects.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useScrollScene } from "./useScrollScene";

// ─── Tuning constants ───────────────────────────────────────────────────────
const GRID = 17; // 17³ = 4,913 points — inside the 4k–6k budget
const SPACING = 0.42; // tight-lattice spacing (world units)
const SCATTER_RADIUS = 1.5; // max off-grid drift in the "continuous" pose
const LIT_RATIO = 0.12; // fraction of nodes glowing accent cyan
const CAMERA_Z = 9; // resting camera distance
const DOLLY = 1.4; // camera dollies to z = 7.6 as progress → 1
const BASE_TILT_X = 0.28; // resting pose reads as a crystal, not a flat grid
const BASE_YAW = 0.45;

// ─── Shaders (plain strings at module scope — no browser APIs) ──────────────
const VERT = /* glsl */ `
  attribute vec3 aScatter;  // random offset = the pre-quantization "continuous" pose
  attribute float aPhase;   // per-point random phase for shimmer
  attribute float aLit;     // 1.0 for the accent-lit subset
  attribute float aSize;    // per-point size variance

  uniform float uTime;
  uniform float uProgress;   // 0 = loose cloud (hero) → 1 = tight lattice
  uniform float uPixelRatio;

  varying float vLit;
  varying float vAlpha;

  void main() {
    // Smoothstep-ease the raw scroll progress so the contraction settles.
    float t = uProgress * uProgress * (3.0 - 2.0 * uProgress);

    // QUANTIZATION METAPHOR: at t=0 every point floats off-grid (lattice site
    // + random scatter, grid slightly expanded); as t→1 the scatter collapses
    // to zero and the grid tightens — continuous values snapping onto the
    // discrete lattice.
    vec3 p = position * mix(1.35, 1.0, t) + aScatter * (1.0 - t);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Depth-attenuated size, clamped so near points never blob out.
    gl_PointSize = min(aSize * uPixelRatio * (34.0 / -mv.z), 22.0);

    // Shimmer: sin-phase alpha on the lit subset only; dim points stay steady.
    float tw = 0.5 + 0.5 * sin(uTime * 1.6 + aPhase);
    vAlpha = mix(0.30, 0.25 + 0.75 * tw, aLit);
    vLit = aLit;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColorDim;
  uniform vec3 uColorLit;

  varying float vLit;
  varying float vAlpha;

  void main() {
    // Soft round sprite: bright core, feathered edge — no texture fetch.
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.06, d);
    vec3 col = mix(uColorDim, uColorLit, vLit);
    gl_FragColor = vec4(col, core * vAlpha);
    #include <colorspace_fragment>
  }
`;

// ─── Geometry + material construction (once per mount) ──────────────────────
function buildLattice(): {
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
} {
  const count = GRID * GRID * GRID;
  const positions = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  const lit = new Float32Array(count);
  const size = new Float32Array(count);

  const half = (GRID - 1) / 2;
  let i = 0;
  for (let x = 0; x < GRID; x++) {
    for (let y = 0; y < GRID; y++) {
      for (let z = 0; z < GRID; z++) {
        const i3 = i * 3;
        positions[i3] = (x - half) * SPACING;
        positions[i3 + 1] = (y - half) * SPACING;
        positions[i3 + 2] = (z - half) * SPACING;

        // Random offset inside a sphere — the "continuous" pre-quantization
        // pose. Slight bias toward the shell (r^0.75) reads more organic.
        const theta = Math.random() * Math.PI * 2;
        const cosPhi = Math.random() * 2 - 1;
        const sinPhi = Math.sqrt(1 - cosPhi * cosPhi);
        const r = Math.pow(Math.random(), 0.75) * SCATTER_RADIUS;
        scatter[i3] = r * sinPhi * Math.cos(theta);
        scatter[i3 + 1] = r * sinPhi * Math.sin(theta);
        scatter[i3 + 2] = r * cosPhi;

        const isLit = Math.random() < LIT_RATIO;
        lit[i] = isLit ? 1 : 0;
        phase[i] = Math.random() * Math.PI * 2;
        // Lit nodes are larger; dim nodes vary subtly so the grid isn't sterile.
        size[i] = isLit ? 1.5 + Math.random() * 0.5 : 0.8 + Math.random() * 0.35;
        i++;
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  geometry.setAttribute("aLit", new THREE.BufferAttribute(lit, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uPixelRatio: { value: 1 },
      uColorDim: { value: new THREE.Color("#64748B") }, // slate.dim — quiet grid
      uColorLit: { value: new THREE.Color("#06B6D4") }, // accent — THE glow moment
    },
    transparent: true,
    // Additive blending over the #0B0F19 ground gives the lit subset its halo
    // for free; depth writes/tests are off so 4,913 translucent sprites never
    // need sorting.
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });

  return { geometry, material };
}

// ─── Scene contents (inside the Canvas) ─────────────────────────────────────
type SceneProps = {
  scrollProgressRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
};

function LatticePoints({ scrollProgressRef, pointerRef, reducedMotion }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);

  const { geometry, material } = useMemo(buildLattice, []);

  // Full GPU cleanup on unmount. geometry/material are created imperatively
  // (not as JSX children), so R3F will NOT auto-dispose them — we must.
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  // dpr is clamped to [1, 1.75] on the Canvas; read the resolved value once
  // so gl_PointSize stays consistent across screens.
  useEffect(() => {
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
  }, [gl, material]);

  // prefers-reduced-motion → static lattice: freeze in the final, fully
  // quantized pose (no rotation, no shimmer motion, no scroll transforms) and
  // render exactly one frame via invalidate() (Canvas runs frameloop="demand").
  useEffect(() => {
    if (!reducedMotion) return;
    material.uniforms.uProgress.value = 1;
    material.uniforms.uTime.value = 0;
    groupRef.current?.rotation.set(BASE_TILT_X, BASE_YAW, 0);
    invalidate();
  }, [reducedMotion, material, invalidate]);

  // Per-frame scratch state: plain numbers in one ref — ZERO allocations
  // inside useFrame (no vectors, no objects, no closures created per frame).
  const sim = useRef({ time: 0, ambient: 0, px: 0, py: 0, progress: 0 });

  useFrame((state, rawDelta) => {
    if (reducedMotion) return; // static: nothing animates
    const g = groupRef.current;
    if (!g) return;
    const s = sim.current;
    const dt = Math.min(rawDelta, 0.1); // clamp delta spikes after tab switches

    // (1) shimmer clock + slow ambient rotation
    s.time += dt;
    material.uniforms.uTime.value = s.time;
    s.ambient += dt * 0.05;

    // (2) mouse parallax — frame-rate-independent lerp toward the pointer ref
    const kPointer = 1 - Math.exp(-4.5 * dt);
    s.px += (pointerRef.current.x - s.px) * kPointer;
    s.py += (pointerRef.current.y - s.py) * kPointer;

    // (3) SCROLL ORCHESTRATION — consumer side of the ScrollTrigger contract
    // (writer side: useScrollScene.ts). ScrollTrigger.onUpdate wrote the raw
    // progress into scrollProgressRef; we ease toward it here so fast flick
    // scrolling can't visibly step the lattice, then feed it to the shader
    // (contraction) and the camera (dolly).
    const kScroll = 1 - Math.exp(-8 * dt);
    s.progress += (scrollProgressRef.current - s.progress) * kScroll;
    material.uniforms.uProgress.value = s.progress;
    state.camera.position.z = CAMERA_Z - s.progress * DOLLY;

    g.rotation.y = BASE_YAW + s.ambient + s.px * 0.14;
    g.rotation.x = BASE_TILT_X + s.py * 0.1;
  });

  return (
    <group ref={groupRef} rotation={[BASE_TILT_X, BASE_YAW, 0]}>
      {/* One draw call: THREE.Points over a single BufferGeometry. Culling is
          off because the cloud always surrounds the view — cheaper than
          recomputing bounds while the pose morphs. */}
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

// ─── Public component ───────────────────────────────────────────────────────
export default function ParticleLattice({ className }: { className?: string }) {
  const { scrollProgressRef, pointerRef, reducedMotion } = useScrollScene();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  // PERFORMANCE: hard-pause the frameloop when the canvas scrolls offscreen
  // (IntersectionObserver, with margin so it resumes just before re-entry)
  // or the tab is hidden (visibilitychange). scrollProgressRef keeps updating
  // while paused, so the pose is already correct on resume.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { rootMargin: "15%" }
    );
    io.observe(el);
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // reduced motion renders single frames on demand; otherwise run only while
  // actually visible.
  const frameloop: "always" | "never" | "demand" = reducedMotion
    ? "demand"
    : inView && pageVisible
      ? "always"
      : "never";

  return (
    // Decorative brand canvas — hidden from the accessibility tree. The
    // wrapper takes the caller's sizing/positioning via className; the Canvas
    // fills it (R3F default is 100% × 100% of the parent).
    <div ref={wrapperRef} className={className} aria-hidden="true">
      <Canvas
        frameloop={frameloop}
        dpr={[1, 1.75]} // hard clamp — retina crispness without 3x fill cost
        camera={{ position: [0, 0, CAMERA_Z], fov: 50, near: 0.1, far: 50 }}
        gl={{
          antialias: false, // soft point sprites don't benefit from MSAA
          alpha: true, // page's dot-grid ground shows through
          powerPreference: "high-performance",
          stencil: false,
        }}
        // Never intercept clicks on hero content layered above; the parallax
        // listener lives on window (see useScrollScene), so interactivity keeps
        // working through this.
        style={{ pointerEvents: "none" }}
      >
        <LatticePoints
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
