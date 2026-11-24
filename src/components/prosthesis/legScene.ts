import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

/**
 * Isometric transtibial prosthetic leg — carbon socket, metal pylon and
 * adapters, a perforated 3D-printed cover and the Dynalimb Macy foot — that
 * assembles out of particles as `progress` goes 0 → 1.
 *
 * progress 0        → a drifting cloud of particles
 * ~0.05 – 0.85      → particles fly in and land, foot first, socket last
 * ~0.45 – 1         → the solid surfaces materialise behind them with a
 *                     glowing, grainy "disintegration" edge
 *
 * Everything is modelled procedurally. To use a real model later (e.g. a
 * Blender .glb), replace `buildLeg()` with the loaded meshes — the sampler,
 * particles and dissolve shader work on any geometry.
 */

export type LegScene = {
  setProgress: (p: number) => void;
  dispose: () => void;
};

type Options = {
  particleCount: number;
  reducedMotion: boolean;
};

/** Model turn (radians) at the start and end of the reveal. */
const START_ROT = -1.65;
const FINAL_ROT = -0.62;

const TEAL = new THREE.Color("#19cbd4");
const TEAL_LIGHT = new THREE.Color("#9ff1f5");

/* ------------------------------------------------------------------------ */
/* Cover perforation pattern (shared by the shader and the particle sampler) */
/* ------------------------------------------------------------------------ */

const HOLE_COLS = 22;
const HOLE_ROWS = 13;

const holeGLSL = /* glsl */ `
  float coverHole(vec2 uv) {
    if (uv.y < 0.08 || uv.y > 0.92) return 0.0;
    float vy = uv.y * ${HOLE_ROWS.toFixed(1)};
    float row = floor(vy);
    float ux = uv.x * ${HOLE_COLS.toFixed(1)} + mod(row, 2.0) * 0.5;
    float cx = fract(ux) - 0.5;
    float t = (fract(vy) - 0.08) / 0.84;
    if (t <= 0.0 || t >= 1.0) return 0.0;
    // Teardrop: rounded at the bottom, pointed at the top
    float halfW = 0.34 * pow(sin(3.14159265 * t), 0.7) * (1.0 - 0.42 * t);
    return abs(cx) < halfW ? 1.0 : 0.0;
  }
`;

function coverHole(u: number, v: number) {
  if (v < 0.08 || v > 0.92) return false;
  const vy = v * HOLE_ROWS;
  const row = Math.floor(vy);
  const ux = u * HOLE_COLS + (row % 2) * 0.5;
  const cx = ux - Math.floor(ux) - 0.5;
  const t = (vy - row - 0.08) / 0.84;
  if (t <= 0 || t >= 1) return false;
  const halfW = 0.34 * Math.pow(Math.sin(Math.PI * t), 0.7) * (1 - 0.42 * t);
  return Math.abs(cx) < halfW;
}

/* ------------------------------------------------------------------------ */
/* Geometry                                                                 */
/* ------------------------------------------------------------------------ */

type MaterialKey = "foot" | "metal" | "carbon" | "cover" | "coverInner";
type Piece = { geometry: THREE.BufferGeometry; material: MaterialKey; perforated?: boolean };

/** The leg's vertical axis sits slightly behind the foot's midline. */
const AXIS_Z = -0.06;

/**
 * Macy foot — a side profile (sole, sloping top shell, zigzag truss and heel
 * slot) extruded across the foot and tapered to a foot-shaped width.
 */
function buildMacyFoot(): THREE.BufferGeometry {
  // Profile drawn in (z = forward, y = up)
  const top = (z: number) => {
    // Top shell height along the foot
    const pts: [number, number][] = [
      [-0.26, 0.3],
      [-0.12, 0.37],
      [0.02, 0.31],
      [0.2, 0.21],
      [0.42, 0.12],
      [0.62, 0.08],
      [0.84, 0.06],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const [z0, y0] = pts[i];
      const [z1, y1] = pts[i + 1];
      if (z >= z0 && z <= z1) return y0 + ((z - z0) / (z1 - z0)) * (y1 - y0);
    }
    return 0.06;
  };

  const s = new THREE.Shape();
  s.moveTo(-0.2, 0);
  s.lineTo(0.7, 0.0);
  s.quadraticCurveTo(0.86, 0.0, 0.9, 0.045); // toe springs up slightly
  s.quadraticCurveTo(0.9, 0.07, 0.84, 0.065);
  for (const z of [0.62, 0.42, 0.2, 0.02]) s.lineTo(z, top(z));
  s.quadraticCurveTo(-0.06, 0.375, -0.12, 0.375); // ankle cup
  s.quadraticCurveTo(-0.24, 0.37, -0.27, 0.27); // back of heel
  s.quadraticCurveTo(-0.29, 0.08, -0.2, 0);

  // Zigzag truss between the sole and the top shell
  const sole = 0.045;
  const rib = 0.022;
  // Truss cells only where the foot is tall enough (forefoot is a thin blade)
  const zs = [-0.06, 0.04, 0.14, 0.24, 0.34, 0.44];
  for (let i = 0; i < zs.length - 1; i++) {
    const z0 = zs[i] + rib;
    const z1 = zs[i + 1] - rib;
    const zm = (z0 + z1) / 2;
    const hole = new THREE.Path();
    if (i % 2 === 0) {
      // ▲ — base on the sole, apex under the top shell
      hole.moveTo(z0, sole);
      hole.lineTo(z1, sole);
      hole.lineTo(zm, top(zm) - rib * 1.6);
    } else {
      // ▼ — base under the top shell, apex at the sole
      hole.moveTo(z0, top(z0) - rib * 1.3);
      hole.lineTo(zm, sole + rib * 0.6);
      hole.lineTo(z1, top(z1) - rib * 1.3);
    }
    hole.closePath();
    s.holes.push(hole);
  }

  // Heel slot
  const slot = new THREE.Path();
  slot.moveTo(-0.22, 0.2);
  slot.lineTo(-0.1, 0.22);
  slot.quadraticCurveTo(-0.085, 0.235, -0.1, 0.25);
  slot.lineTo(-0.22, 0.235);
  slot.quadraticCurveTo(-0.235, 0.2175, -0.22, 0.2);
  s.holes.push(slot);

  const W = 0.26;
  const g = new THREE.ExtrudeGeometry(s, {
    depth: W,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 16,
  });
  // Extruded along +z of the shape → turn so the extrusion runs across (x)
  g.rotateY(-Math.PI / 2);
  g.translate(W / 2, 0, 0);

  // Taper to a foot-shaped width: narrow heel, broad forefoot, rounded toe
  const widthAt = (z: number) => {
    if (z < -0.1) return 0.2;
    if (z < 0.5) return 0.2 + ((z + 0.1) / 0.6) * 0.1;
    return 0.3 - Math.max(0, (z - 0.5) / 0.4) ** 2 * 0.14;
  };
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    pos.setX(i, (pos.getX(i) / W) * widthAt(z));
  }
  return g;
}

/** Lathe around the leg axis, with an optional backwards calf bulge. */
function lathe(profile: [number, number][], segments: number, calfBulge = 1) {
  const pts = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(
    profile.length * 8,
  );
  const g = new THREE.LatheGeometry(pts, segments);
  if (calfBulge !== 1) {
    const pos = g.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      if (z < 0) pos.setZ(i, z * calfBulge);
    }
  }
  g.translate(0, 0, AXIS_Z);
  return g;
}

function cylinder(rTop: number, rBottom: number, h: number, y: number, radial = 32) {
  const g = new THREE.CylinderGeometry(rTop, rBottom, h, radial);
  g.translate(0, y, AXIS_Z);
  return g;
}

function buildLeg(): Piece[] {
  const pieces: Piece[] = [];

  pieces.push({ geometry: buildMacyFoot(), material: "foot" });

  // Metal: foot adapter, pylon, clamp and pyramid adapter under the socket
  pieces.push({ geometry: cylinder(0.06, 0.065, 0.06, 0.4), material: "metal" });
  pieces.push({ geometry: cylinder(0.045, 0.045, 0.09, 0.47), material: "metal" });
  pieces.push({ geometry: cylinder(0.03, 0.03, 0.9, 0.95, 24), material: "metal" });
  pieces.push({ geometry: cylinder(0.045, 0.045, 0.1, 1.3), material: "metal" });
  const pyramid = new THREE.CylinderGeometry(0.045, 0.075, 0.07, 4);
  pyramid.rotateY(Math.PI / 4);
  pyramid.translate(0, 1.38, AXIS_Z);
  pieces.push({ geometry: pyramid, material: "metal" });
  pieces.push({ geometry: cylinder(0.085, 0.085, 0.03, 1.43), material: "metal" });

  // Perforated cover — calf-shaped double shell around the pylon
  const coverProfile: [number, number][] = [
    [0.085, 0.43],
    [0.1, 0.55],
    [0.13, 0.72],
    [0.17, 0.92],
    [0.2, 1.12],
    [0.208, 1.28],
    [0.2, 1.42],
    [0.19, 1.5],
  ];
  pieces.push({ geometry: lathe(coverProfile, 96, 1.18), material: "cover", perforated: true });
  pieces.push({
    geometry: lathe(
      coverProfile.map(([r, y]) => [r * 0.93, y]),
      96,
      1.18,
    ),
    material: "coverInner",
    perforated: true,
  });

  // Carbon socket — rounded cup, open at the top with a visible rim
  pieces.push({
    geometry: lathe(
      [
        [0.002, 1.4],
        [0.09, 1.42],
        [0.15, 1.49],
        [0.195, 1.62],
        [0.222, 1.82],
        [0.236, 2.02],
        [0.242, 2.18],
        [0.23, 2.21],
        [0.222, 2.08],
        [0.212, 1.88],
        [0.17, 1.66],
        [0.1, 1.53],
        [0.002, 1.5],
      ],
      72,
    ),
    material: "carbon",
  });

  return pieces;
}

/** Procedural 2×2 twill carbon-fibre weave. */
function carbonWeaveTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#15171b";
  ctx.fillRect(0, 0, size, size);
  const cell = 16;
  for (let y = 0; y < size / cell; y++) {
    for (let x = 0; x < size / cell; x++) {
      const horizontal = Math.floor((x + y) / 2) % 2 === 0;
      const x0 = x * cell;
      const y0 = y * cell;
      const g = horizontal
        ? ctx.createLinearGradient(x0, y0, x0, y0 + cell)
        : ctx.createLinearGradient(x0, y0, x0 + cell, y0);
      g.addColorStop(0, "#1a1c21");
      g.addColorStop(0.5, "#454a54");
      g.addColorStop(1, "#1a1c21");
      ctx.fillStyle = g;
      ctx.fillRect(x0 + 1, y0 + 1, cell - 2, cell - 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ------------------------------------------------------------------------ */
/* Materialise shader (dissolve + optional perforation)                     */
/* ------------------------------------------------------------------------ */

type DissolveUniforms = {
  uReveal: { value: number };
  uMinY: { value: number };
  uMaxY: { value: number };
  uEdgeColor: { value: THREE.Color };
};

function withDissolve<M extends THREE.MeshStandardMaterial>(
  material: M,
  uniforms: DissolveUniforms,
  perforated = false,
) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObjPos;\nvarying vec2 vHoleUv;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvObjPos = position;\nvHoleUv = uv;",
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uReveal;
        uniform float uMinY;
        uniform float uMaxY;
        uniform vec3 uEdgeColor;
        varying vec3 vObjPos;
        varying vec2 vHoleUv;
        ${holeGLSL}
        float dHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
        float dEdge() {
          float yN = (vObjPos.y - uMinY) / (uMaxY - uMinY);
          return yN + dHash(floor(vObjPos * 52.0)) * 0.09;
        }`,
      )
      .replace(
        "void main() {",
        `void main() {
        ${perforated ? "if (coverHole(vHoleUv) > 0.5) discard;" : ""}
        if (dEdge() > uReveal) discard;`,
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        float glow = 1.0 - smoothstep(0.0, 0.045, uReveal - dEdge());
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uEdgeColor, glow * 0.9);`,
      );
  };
  // three.js caches programs by onBeforeCompile's source text, which is the
  // same for every material here — key on the variant so the perforated
  // cover doesn't reuse the solid shader.
  material.customProgramCacheKey = () => (perforated ? "dissolve-perforated" : "dissolve");
  return material;
}

/* ------------------------------------------------------------------------ */
/* Particles                                                                */
/* ------------------------------------------------------------------------ */

const particleVertex = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uMinY;
  uniform float uMaxY;
  attribute vec3 aStart;
  attribute float aDelay;
  attribute float aRand;
  varying float vAlpha;
  varying float vLanded;

  void main() {
    float t = clamp((uProgress - aDelay) / 0.32, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - t, 3.0);
    float drift = 1.0 - e;

    vec3 p = mix(aStart, position, e);
    p.x += sin(uTime * 0.9 + aRand * 6.2831) * 0.07 * drift;
    p.y += cos(uTime * 0.7 + aRand * 9.0) * 0.07 * drift;
    p.z += sin(uTime * 0.6 + aRand * 4.0) * 0.07 * drift;

    float yN = (position.y - uMinY) / (uMaxY - uMinY);
    float solid = (uProgress - 0.45) / 0.5 * 1.12;
    float covered = smoothstep(yN + 0.02, yN + 0.12, solid);

    vAlpha = (0.22 + 0.78 * e) * (1.0 - covered);
    vLanded = e;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (1.0 + drift * 0.9);
  }
`;

const particleFragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vAlpha;
  varying float vLanded;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.1, d) * vAlpha;
    gl_FragColor = vec4(mix(uColorB, uColorA, vLanded), a);
  }
`;

/* ------------------------------------------------------------------------ */
/* Scene                                                                    */
/* ------------------------------------------------------------------------ */

export function createLegScene(canvas: HTMLCanvasElement, opts: Options): LegScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();

  // Studio-style reflections so metal, carbon and the cover read properly
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  // Isometric orthographic camera
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.copy(new THREE.Vector3(1, 0.82, 1).normalize().multiplyScalar(12));
  camera.lookAt(0, 0, 0);

  const key = new THREE.DirectionalLight("#ffffff", 1.4);
  key.position.set(3, 6, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#19cbd4", 0.6);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  // Model
  const pieces = buildLeg();
  const bbox = new THREE.Box3();
  pieces.forEach((p) => {
    p.geometry.computeBoundingBox();
    bbox.union(p.geometry.boundingBox!);
  });
  const center = bbox.getCenter(new THREE.Vector3());
  pieces.forEach((p) => {
    p.geometry.translate(-center.x, -center.y, -center.z);
    p.geometry.computeVertexNormals();
  });
  bbox.translate(center.clone().negate());
  const minY = bbox.min.y;
  const maxY = bbox.max.y;

  const dissolve: DissolveUniforms = {
    uReveal: { value: 0 },
    uMinY: { value: minY },
    uMaxY: { value: maxY },
    uEdgeColor: { value: TEAL.clone() },
  };

  const weave = carbonWeaveTexture();
  const materials: Record<MaterialKey, THREE.MeshStandardMaterial> = {
    // Matte 3D-printed nylon
    foot: withDissolve(
      new THREE.MeshStandardMaterial({
        color: "#3a3d43",
        roughness: 0.78,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
      dissolve,
    ),
    metal: withDissolve(
      new THREE.MeshStandardMaterial({ color: "#d4d7dd", roughness: 0.22, metalness: 1 }),
      dissolve,
    ),
    carbon: withDissolve(
      new THREE.MeshPhysicalMaterial({
        map: weave,
        color: "#ffffff",
        roughness: 0.42,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        side: THREE.DoubleSide,
      }),
      dissolve,
    ),
    // Champagne 3D-printed cover
    cover: withDissolve(
      new THREE.MeshStandardMaterial({
        color: "#d9cdb0",
        roughness: 0.38,
        metalness: 0.45,
        side: THREE.DoubleSide,
      }),
      dissolve,
      true,
    ),
    coverInner: withDissolve(
      new THREE.MeshStandardMaterial({
        color: "#8c836d",
        roughness: 0.6,
        metalness: 0.2,
        side: THREE.DoubleSide,
      }),
      dissolve,
      true,
    ),
  };

  const model = new THREE.Group();
  const meshes = pieces.map((p) => new THREE.Mesh(p.geometry, materials[p.material]));
  meshes.forEach((m) => model.add(m));

  // Particles sampled from the surfaces (weighted by area). On the cover,
  // samples that fall inside a perforation are rejected so the holes form
  // as the particles land.
  const samplers = meshes.map((m) => new MeshSurfaceSampler(m).build());
  const areas = samplers.map((s, i) => {
    const dist = (s as unknown as { distribution: Float32Array }).distribution;
    const area = dist[dist.length - 1] || 0;
    // Inner cover shell is mostly hidden — give it fewer particles
    return pieces[i].material === "coverInner" ? area * 0.25 : area;
  });
  const totalArea = areas.reduce((a, b) => a + b, 0) || 1;

  const count = opts.particleCount;
  const targets = new Float32Array(count * 3);
  const starts = new Float32Array(count * 3);
  const delays = new Float32Array(count);
  const rands = new Float32Array(count);
  const tmp = new THREE.Vector3();
  const tmpN = new THREE.Vector3();
  const tmpUv = new THREE.Vector2();
  let i = 0;
  samplers.forEach((sampler, si) => {
    const n = si === samplers.length - 1 ? count - i : Math.round((areas[si] / totalArea) * count);
    const perforated = pieces[si].perforated;
    for (let k = 0; k < n && i < count; k++, i++) {
      let guard = 0;
      do {
        sampler.sample(tmp, tmpN, undefined, tmpUv);
      } while (perforated && coverHole(tmpUv.x, tmpUv.y) && ++guard < 20);

      targets.set([tmp.x, tmp.y, tmp.z], i * 3);

      // Scattered start: dust blown off to the side and upwards
      const dir = new THREE.Vector3(
        Math.random() - 0.5 + 0.55,
        Math.random() - 0.35,
        Math.random() - 0.5 - 0.2,
      ).normalize();
      const dist = 0.7 + Math.random() * 1.8;
      starts.set([tmp.x + dir.x * dist, tmp.y + dir.y * dist, tmp.z + dir.z * dist], i * 3);

      const yN = (tmp.y - minY) / (maxY - minY);
      delays[i] = 0.05 + yN * 0.5 + Math.random() * 0.06;
      rands[i] = Math.random();
    }
  });

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(targets, 3));
  pGeo.setAttribute("aStart", new THREE.BufferAttribute(starts, 3));
  pGeo.setAttribute("aDelay", new THREE.BufferAttribute(delays, 1));
  pGeo.setAttribute("aRand", new THREE.BufferAttribute(rands, 1));

  const pMat = new THREE.ShaderMaterial({
    vertexShader: particleVertex,
    fragmentShader: particleFragment,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 3 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uMinY: { value: minY },
      uMaxY: { value: maxY },
      uColorA: { value: TEAL.clone() },
      uColorB: { value: TEAL_LIGHT.clone() },
    },
  });
  const points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  model.add(points);

  // Soft contact shadow under the foot
  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(11,11,61,0.32)");
    g.addColorStop(1, "rgba(11,11,61,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, minY - 0.005, 0.32 - center.z);
  model.add(shadow);

  scene.add(model);

  // Fit the real silhouette (over the angles it turns through once
  // assembled) into the card, centred, whatever the card's shape.
  camera.updateMatrixWorld();
  const camRight = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const camUp = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const silhouette = (() => {
    const pts: THREE.Vector3[] = [];
    pieces.forEach((p) => {
      const pos = p.geometry.getAttribute("position");
      for (let k = 0; k < pos.count; k += 5) pts.push(new THREE.Vector3().fromBufferAttribute(pos, k));
    });
    let minR = Infinity,
      maxR = -Infinity,
      minU = Infinity,
      maxU = -Infinity;
    const v = new THREE.Vector3();
    for (const angle of [FINAL_ROT - 0.14, FINAL_ROT, FINAL_ROT + 0.14]) {
      const rot = new THREE.Matrix4().makeRotationY(angle);
      for (const pt of pts) {
        v.copy(pt).applyMatrix4(rot);
        const r = v.dot(camRight);
        const u = v.dot(camUp);
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minU = Math.min(minU, u);
        maxU = Math.max(maxU, u);
      }
    }
    return { cx: (minR + maxR) / 2, cy: (minU + maxU) / 2, w: maxR - minR, h: maxU - minU };
  })();

  const resize = () => {
    const parent = canvas.parentElement!;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    const halfH = Math.max(silhouette.h / 2, silhouette.w / 2 / aspect) * 1.14;
    camera.top = silhouette.cy + halfH;
    camera.bottom = silhouette.cy - halfH;
    camera.left = silhouette.cx - halfH * aspect;
    camera.right = silhouette.cx + halfH * aspect;
    camera.updateProjectionMatrix();
    pMat.uniforms.uSize.value = Math.max(2, Math.min(3.2, h / 210));
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement!);

  // Loop — only while on screen
  let target = opts.reducedMotion ? 1 : 0;
  let current = target;
  let visible = false;
  let raf = 0;
  const clock = new THREE.Clock();

  const apply = (p: number, time: number) => {
    pMat.uniforms.uProgress.value = p;
    pMat.uniforms.uTime.value = time;
    dissolve.uReveal.value = ((p - 0.45) / 0.5) * 1.12;
    shadowMat.opacity = THREE.MathUtils.smoothstep(p, 0.35, 0.9);
    const sway = opts.reducedMotion ? 0 : Math.sin(time * 0.5) * 0.12;
    model.rotation.y = START_ROT + (FINAL_ROT - START_ROT) * p + sway;
  };

  let last = 0;
  const tick = () => {
    raf = 0;
    if (!visible) return;
    const time = clock.getElapsedTime();
    // Time-based easing so slow devices catch up as fast as fast ones
    const dt = Math.min(0.1, time - last || 1 / 60);
    last = time;
    current += (target - current) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - current) < 0.0005) current = target;
    apply(current, time);
    renderer.render(scene, camera);
    if (!opts.reducedMotion) raf = requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    },
    { rootMargin: "100px" },
  );
  io.observe(canvas);

  apply(current, 0);
  renderer.render(scene, camera);

  return {
    setProgress(p: number) {
      if (opts.reducedMotion) return;
      target = Math.min(1, Math.max(0, p));
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      pieces.forEach((p) => p.geometry.dispose());
      Object.values(materials).forEach((m) => m.dispose());
      weave.dispose();
      envTex.dispose();
      pmrem.dispose();
      pGeo.dispose();
      pMat.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
      shadow.geometry.dispose();
      renderer.dispose();
    },
  };
}
