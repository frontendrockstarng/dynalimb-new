import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

/**
 * "From scan to step" — the real DynaX socket revealed in four acts as
 * `progress` goes 0 → 1 (one quarter per step on the page):
 *
 *   0.00 – 0.25  Scan    scattered points settle onto the surface under a sweeping ring
 *   0.25 – 0.50  Design  wireframe + measured circumference rings
 *   0.50 – 0.75  Print   solid socket built bottom-up behind a glowing nozzle band
 *   0.75 – 1.00  Walk    pylon grows down, the Donde Foot rises in, camera pulls back
 *
 * Meshes are the compact .bin format in /public/assets/models (decoded below).
 * Source STLs live alongside them.
 */

export type SocketScene = {
  setProgress: (p: number) => void;
  dispose: () => void;
};

type Options = {
  particleCount: number;
  reducedMotion: boolean;
  socketUrl?: string;
  footUrl?: string;
};

const TEAL = new THREE.Color("#19cbd4");
const TEAL_LIGHT = new THREE.Color("#b9f6f9");

/** Socket height in scene units (the mesh is scaled to this). */
const SOCKET_H = 2;
/** Real-world sizes (mm) for the parts we model ourselves. */
const PYLON_LEN_MM = 170;
const PYLON_R_MM = 15;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);

/* ------------------------------------------------------------------------ */
/* Mesh loading                                                             */
/* ------------------------------------------------------------------------ */

type Decoded = { geometry: THREE.BufferGeometry; positions: Float32Array; count: number; sizeMM: number[] };

/**
 * Format: u32 vertCount, u32 indexCount, f32[3] bbox size (mm), i16 positions
 * quantised over the half-bbox (centred), padding to 4 bytes, u16|u32 indices.
 * Source is Z-up; returned geometry is Y-up, centred, scaled by `unitsPerMM`.
 */
async function loadMesh(url: string, unitsPerMM: number | ((sizeMM: number[]) => number), signal?: AbortSignal): Promise<Decoded> {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  const buf = await r.arrayBuffer();
  const dv = new DataView(buf);
  const n = dv.getUint32(0, true);
  const ic = dv.getUint32(4, true);
  const size = [dv.getFloat32(8, true), dv.getFloat32(12, true), dv.getFloat32(16, true)];
  const q = new Int16Array(buf, 20, n * 3);
  let off = 20 + n * 6;
  if (off % 4) off += 4 - (off % 4);
  const index = n < 65536 ? new Uint16Array(buf, off, ic) : new Uint32Array(buf, off, ic);
  const s = typeof unitsPerMM === "function" ? unitsPerMM(size) : unitsPerMM;

  const pos = new Float32Array(n * 3);
  for (let v = 0; v < n; v++) {
    const x = (q[v * 3] / 32767) * (size[0] / 2);
    const y = (q[v * 3 + 1] / 32767) * (size[1] / 2);
    const z = (q[v * 3 + 2] / 32767) * (size[2] / 2);
    pos[v * 3] = x * s;
    pos[v * 3 + 1] = z * s;
    pos[v * 3 + 2] = -y * s;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  return { geometry, positions: pos, count: n, sizeMM: size };
}

/** Centre (x, z) of the vertices within `eps` of the highest or lowest point. */
function endPoint(positions: Float32Array, count: number, which: "top" | "bottom") {
  const sign = which === "top" ? 1 : -1;
  let best = -Infinity;
  for (let v = 0; v < count; v++) best = Math.max(best, sign * positions[v * 3 + 1]);
  const eps = 0.02 * Math.abs(best) + 1e-4;
  let sx = 0, sz = 0, k = 0;
  for (let v = 0; v < count; v++) {
    if (best - sign * positions[v * 3 + 1] < eps) {
      sx += positions[v * 3];
      sz += positions[v * 3 + 2];
      k++;
    }
  }
  return { x: sx / k, y: sign * best, z: sz / k };
}

/** Elliptical cross-section of the mesh at height `y` (for the "measured" rings). */
function crossSection(positions: Float32Array, count: number, y: number, band: number) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let v = 0; v < count; v++) {
    if (Math.abs(positions[v * 3 + 1] - y) > band) continue;
    const x = positions[v * 3], z = positions[v * 3 + 2];
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
  }
  if (!isFinite(minX)) return null;
  return { cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, rx: (maxX - minX) / 2, rz: (maxZ - minZ) / 2 };
}

function radialTexture(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ------------------------------------------------------------------------ */
/* Scene                                                                    */
/* ------------------------------------------------------------------------ */

export async function createSocketScene(canvas: HTMLCanvasElement, opts: Options): Promise<SocketScene> {
  const abort = new AbortController();
  const socket = await loadMesh(
    opts.socketUrl ?? "/assets/models/socket.bin",
    (size) => SOCKET_H / size[2],
    abort.signal,
  );
  const s = SOCKET_H / socket.sizeMM[2]; // scene units per mm
  const bb = socket.geometry.boundingBox!;
  const minY = bb.min.y;
  const maxY = bb.max.y;
  const H = maxY - minY;
  const socketW = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 100);

  // Render-loop state (declared early: resize and the foot loader touch it)
  let target = 0;
  let current = 0;
  let visible = false;
  let raf = 0;
  let needsRender = true;
  let last = 0;
  const clock = new THREE.Clock();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x0a1240, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x19cbd4, 2.6);
  rim.position.set(-4, 2, -3);
  scene.add(rim);
  const warm = new THREE.DirectionalLight(0xffcaa0, 0.6);
  warm.position.set(2, -2, 3);
  scene.add(warm);

  // Everything turns together; world Y == model Y, so clipping planes stay simple.
  const model = new THREE.Group();
  scene.add(model);

  /* Act 1 — scan points ------------------------------------------------- */
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(socket.geometry)).build();
  const N = opts.particleCount;
  const pPos = new Float32Array(N * 3);
  const pDir = new Float32Array(N * 3);
  const pRand = new Float32Array(N);
  const tmp = new THREE.Vector3();
  const rnd = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    sampler.sample(tmp);
    pPos.set([tmp.x, tmp.y, tmp.z], i * 3);
    // Scatter mostly outward from the socket's axis, with some noise
    rnd.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.6);
    const out = new THREE.Vector3(tmp.x, 0, tmp.z).normalize().add(rnd).normalize();
    pDir.set([out.x, out.y, out.z], i * 3);
    pRand[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("aDir", new THREE.BufferAttribute(pDir, 3));
  pGeo.setAttribute("aRand", new THREE.BufferAttribute(pRand, 1));

  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uScan: { value: 0 },
      uFade: { value: 1 },
      uTime: { value: 0 },
      uSize: { value: 2.4 },
      uPix: { value: renderer.getPixelRatio() },
      uMinY: { value: minY },
      uMaxY: { value: maxY },
      uColor: { value: TEAL },
      uFlash: { value: TEAL_LIGHT },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aDir;
      attribute float aRand;
      uniform float uScan, uFade, uTime, uSize, uPix, uMinY, uMaxY;
      varying float vAlpha;
      varying float vFlash;
      void main() {
        float h = (position.y - uMinY) / (uMaxY - uMinY);
        // Top of the socket is scanned first
        float local = clamp((uScan * 1.6 - (1.0 - h) - aRand * 0.3) / 0.3, 0.0, 1.0);
        float loose = 1.0 - local;
        vec3 p = position + aDir * loose * (0.35 + aRand * 0.9);
        p += aDir * sin(uTime * 0.7 + aRand * 40.0) * 0.03 * loose;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * uPix * (0.7 + aRand * 0.6) * (6.0 / -mv.z);
        vAlpha = (0.16 + 0.84 * local) * uFade;
        vFlash = local * loose * 4.0;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uFlash;
      varying float vAlpha;
      varying float vFlash;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.1, d);
        gl_FragColor = vec4(mix(uColor, uFlash, clamp(vFlash, 0.0, 1.0)), soft * vAlpha);
      }
    `,
  });
  const points = new THREE.Points(pGeo, pMat);
  model.add(points);

  // Scanner ring that sweeps down the socket
  const sweepTex = radialTexture("rgba(25,203,212,0)", "rgba(25,203,212,0.9)");
  const sweepMat = new THREE.MeshBasicMaterial({
    map: sweepTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const sweep = new THREE.Mesh(new THREE.RingGeometry(socketW * 0.55, socketW * 0.75, 96), sweepMat);
  sweep.rotation.x = -Math.PI / 2;
  model.add(sweep);

  /* Act 2 — design: wireframe + measured rings -------------------------- */
  const wireGeo = new THREE.WireframeGeometry(socket.geometry);
  const wireMat = new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: 0, depthWrite: false });
  const wire = new THREE.LineSegments(wireGeo, wireMat);
  model.add(wire);

  const rings: { line: THREE.LineLoop; mat: THREE.LineBasicMaterial }[] = [];
  for (const f of [0.22, 0.5, 0.78]) {
    const y = minY + H * f;
    const cs = crossSection(socket.positions, socket.count, y, H * 0.012);
    if (!cs) continue;
    const pts: THREE.Vector3[] = [];
    const pad = 1.06;
    for (let i = 0; i < 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(cs.cx + Math.cos(a) * cs.rx * pad, y, cs.cz + Math.sin(a) * cs.rz * pad));
    }
    const mat = new THREE.LineBasicMaterial({ color: TEAL_LIGHT, transparent: true, opacity: 0, depthWrite: false });
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
    model.add(line);
    rings.push({ line, mat });
  }

  /* Act 3 — print: solid socket clipped bottom-up + nozzle band ----------- */
  const cutPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), minY); // keeps y <= constant
  const bandPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -minY); // keeps y >= -constant
  const solidMat = new THREE.MeshPhysicalMaterial({
    color: 0xe4eaee,
    roughness: 0.45,
    metalness: 0.05,
    clearcoat: 0.4,
    clearcoatRoughness: 0.4,
    side: THREE.DoubleSide,
    clippingPlanes: [cutPlane],
  });
  const solid = new THREE.Mesh(socket.geometry, solidMat);
  model.add(solid);

  const nozzleMat = new THREE.MeshBasicMaterial({
    color: TEAL_LIGHT,
    side: THREE.DoubleSide,
    clippingPlanes: [cutPlane, bandPlane],
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nozzle = new THREE.Mesh(socket.geometry, nozzleMat);
  nozzle.renderOrder = 2;
  model.add(nozzle);
  const BAND = H * 0.018;

  /* Act 4 — walk: pylon + Donde Foot ----------------------------------- */
  const bottom = endPoint(socket.positions, socket.count, "bottom");
  const pylonLen = PYLON_LEN_MM * s;
  const pylonMat = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.28, transparent: true });
  const pylon = new THREE.Mesh(new THREE.CylinderGeometry(PYLON_R_MM * s, PYLON_R_MM * s, pylonLen, 40), pylonMat);
  // Pivot at the top so scaling grows it downwards
  pylon.geometry.translate(0, -pylonLen / 2, 0);
  pylon.position.set(bottom.x, minY + 0.01, bottom.z);
  model.add(pylon);

  const adapterMat = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.95, roughness: 0.25, transparent: true });
  const adapter = new THREE.Mesh(new THREE.CylinderGeometry(PYLON_R_MM * s * 1.9, PYLON_R_MM * s * 1.4, 18 * s, 40), adapterMat);
  adapter.position.set(bottom.x, minY - 6 * s, bottom.z);
  model.add(adapter);

  const floorY = minY - pylonLen - 101 * s; // Donde Foot is ~101 mm tall; refined once loaded
  let footBottom = floorY;
  const footMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a2f38,
    roughness: 0.4,
    metalness: 0.05,
    clearcoat: 0.6,
    clearcoatRoughness: 0.35,
    transparent: true,
  });
  let foot: THREE.Mesh | null = null;
  const footHome = new THREE.Vector3();
  loadMesh(opts.footUrl ?? "/assets/models/donde-foot.bin", s, abort.signal)
    .then((f) => {
      const top = endPoint(f.positions, f.count, "top");
      foot = new THREE.Mesh(f.geometry, footMat);
      footHome.set(bottom.x - top.x, minY - pylonLen - top.y, bottom.z - top.z);
      footBottom = footHome.y + f.geometry.boundingBox!.min.y;
      foot.position.copy(footHome);
      foot.visible = false;
      model.add(foot);
      floorGlow.position.y = footBottom - 0.005;
      needsRender = true;
      kick();
    })
    .catch(() => {
      /* Leg still reads without the foot */
    });

  const glowTex = radialTexture("rgba(25,203,212,0.55)", "rgba(25,203,212,0)");
  const floorGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 64),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: 0 }),
  );
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = floorY;
  model.add(floorGlow);

  /* Camera framing ------------------------------------------------------ */
  let aspect = 1;
  const lookAt = new THREE.Vector3();
  const frame = (w: number) => {
    // Socket alone → whole leg
    const bot = THREE.MathUtils.lerp(minY, footBottom, w);
    const height = maxY - bot;
    const width = THREE.MathUtils.lerp(socketW, Math.max(socketW, 1.55), w);
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(height / 2 / t, width / 2 / (t * aspect)) * 1.32;
    const cy = (maxY + bot) / 2;
    const elev = 0.22;
    camera.position.set(0, cy + dist * elev, dist);
    lookAt.set(0, cy, 0);
    camera.lookAt(lookAt);
  };

  const resize = () => {
    const parent = canvas.parentElement!;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    pMat.uniforms.uSize.value = Math.max(1.6, Math.min(3, h / 220));
    needsRender = true;
    kick();
  };

  /* Progress → scene ---------------------------------------------------- */
  const apply = (p: number, time: number) => {
    // 1. Scan
    const scan = ease(ramp(p, 0.0, 0.2));
    pMat.uniforms.uScan.value = scan;
    pMat.uniforms.uTime.value = time;
    const sweepH = clamp01(1.3 - 1.6 * scan);
    sweep.position.y = minY + H * sweepH;
    sweepMat.opacity = scan > 0.01 && scan < 0.99 ? 0.85 : 0;
    sweep.visible = sweepMat.opacity > 0;

    // 2. Design
    const design = ease(ramp(p, 0.25, 0.43));
    // 3. Print
    const print = ease(ramp(p, 0.5, 0.69));

    pMat.uniforms.uFade.value = (1 - 0.55 * design) * (1 - print);
    points.visible = pMat.uniforms.uFade.value > 0.01;

    wireMat.opacity = 0.22 * design * (1 - print);
    wire.visible = wireMat.opacity > 0.005;

    rings.forEach((r, i) => {
      const a = ease(ramp(design, i * 0.2, i * 0.2 + 0.5));
      r.mat.opacity = 0.9 * a * (1 - ease(ramp(print, 0, 0.4)));
      r.line.visible = r.mat.opacity > 0.01;
      const sc = 0.92 + 0.08 * a;
      r.line.scale.set(sc, 1, sc);
    });

    const cut = minY - 0.001 + (H + 0.002) * print;
    cutPlane.constant = cut;
    bandPlane.constant = -(cut - BAND);
    solid.visible = print > 0;
    nozzle.visible = print > 0.001 && print < 0.999;

    // 4. Walk
    const walk = ramp(p, 0.75, 0.92);
    const grow = ease(ramp(walk, 0, 0.4));
    pylon.visible = grow > 0;
    pylon.scale.y = Math.max(0.001, grow);
    pylonMat.opacity = Math.min(1, grow * 3);
    adapter.visible = grow > 0;
    adapterMat.opacity = pylonMat.opacity;

    const fIn = ease(ramp(walk, 0.3, 0.85));
    if (foot) {
      foot.visible = fIn > 0;
      footMat.opacity = fIn;
      footMat.depthWrite = fIn > 0.98;
      foot.position.set(footHome.x, footHome.y - (1 - fIn) * 0.5, footHome.z);
    }
    (floorGlow.material as THREE.MeshBasicMaterial).opacity = 0.8 * fIn;

    frame(ease(ramp(walk, 0, 0.7)));

    // Slow turntable across the whole section, plus an idle sway
    const sway = opts.reducedMotion ? 0 : Math.sin(time * 0.45) * 0.1;
    model.rotation.y = -0.5 + p * 2.4 + sway;
  };

  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement!);

  const tick = () => {
    raf = 0;
    if (!visible) return;
    const time = clock.getElapsedTime();
    const dt = Math.min(0.1, time - last || 1 / 60);
    last = time;
    if (opts.reducedMotion) {
      current = target;
    } else {
      current += (target - current) * (1 - Math.exp(-dt * 6));
      if (Math.abs(target - current) < 0.0005) current = target;
    }
    apply(current, opts.reducedMotion ? 0 : time);
    renderer.render(scene, camera);
    needsRender = false;
    // Idle animation keeps running while on screen; reduced motion renders on demand
    if (!opts.reducedMotion) raf = requestAnimationFrame(tick);
  };
  function kick() {
    if (visible && !raf) raf = requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      kick();
    },
    { rootMargin: "100px" },
  );
  io.observe(canvas);

  apply(0, 0);
  renderer.render(scene, camera);

  return {
    setProgress(p: number) {
      target = clamp01(p);
      if (opts.reducedMotion || needsRender) kick();
    },
    dispose() {
      abort.abort();
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      socket.geometry.dispose();
      (foot as THREE.Mesh | null)?.geometry.dispose();
      pGeo.dispose();
      pMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      rings.forEach((r) => {
        r.line.geometry.dispose();
        r.mat.dispose();
      });
      sweep.geometry.dispose();
      sweepMat.dispose();
      sweepTex.dispose();
      solidMat.dispose();
      nozzleMat.dispose();
      pylon.geometry.dispose();
      pylonMat.dispose();
      adapter.geometry.dispose();
      adapterMat.dispose();
      footMat.dispose();
      floorGlow.geometry.dispose();
      (floorGlow.material as THREE.Material).dispose();
      glowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
