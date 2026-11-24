import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Interactive Donde foot: drag to turn it, `setColor` recolours it live.
 *
 * The foot is a stylised, procedurally-built stand-in. When the real model
 * arrives (ideally a .glb), replace `buildFoot()` with the loaded mesh and
 * apply `footMaterial` to the part(s) that should change colour.
 */

export type DondeScene = {
  setColor: (hex: string) => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
};

/* ------------------------------------------------------------------------ */
/* Geometry                                                                 */
/* ------------------------------------------------------------------------ */

/** Foot body swept from heel (u = 0) to toe tip (u = 1). */
function buildFootBody() {
  const SEG_U = 120;
  const SEG_V = 64;
  const zHeel = -0.46;
  const zToe = 0.56;

  const lerpTable = (u: number, table: [number, number][]) => {
    for (let i = 0; i < table.length - 1; i++) {
      const [u0, v0] = table[i];
      const [u1, v1] = table[i + 1];
      if (u >= u0 && u <= u1) {
        const t = (u - u0) / (u1 - u0);
        const s = t * t * (3 - 2 * t); // smooth
        return v0 + (v1 - v0) * s;
      }
    }
    return table[table.length - 1][1];
  };

  // Half-width, top height and medial bias (big-toe side bulge) along the foot
  const width: [number, number][] = [
    [0, 0.125], [0.18, 0.135], [0.45, 0.15], [0.7, 0.19], [0.86, 0.18], [1, 0.12],
  ];
  const height: [number, number][] = [
    [0, 0.17], [0.15, 0.23], [0.35, 0.21], [0.55, 0.15], [0.75, 0.085], [0.9, 0.06], [1, 0.045],
  ];
  // Arch: lift the medial underside in the middle of the foot
  const arch = (u: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.22) / 0.45)))) * 0.03;

  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i <= SEG_U; i++) {
    const u = i / SEG_U;
    // Round caps at both ends
    const capHeel = Math.sqrt(Math.min(1, u / 0.07));
    const capToe = Math.sqrt(Math.min(1, (1 - u) / 0.05));
    const cap = Math.min(capHeel, capToe);
    const w = lerpTable(u, width) * cap;
    const h = lerpTable(u, height) * Math.max(0.15, cap);
    const z = zHeel + (zToe - zHeel) * u;

    for (let j = 0; j <= SEG_V; j++) {
      const t = (j / SEG_V) * Math.PI * 2;
      const c = Math.cos(t);
      const s = Math.sin(t);
      // Superellipse for a fuller, flatter-soled section
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 0.75);
      const sy = Math.sign(s) * Math.pow(Math.abs(s), s > 0 ? 0.9 : 0.6);
      let x = w * sx;
      let y = s > 0 ? h * sy : 0.04 * sy;
      // Medial arch on the -x side underneath
      if (s < 0 && c < 0) y += arch(u) * Math.abs(c);
      // Slight toe-spring
      if (u > 0.8) y += Math.pow((u - 0.8) / 0.2, 2) * 0.025;
      // Big-toe side is fuller at the front
      if (u > 0.6 && c < 0) x *= 1 + 0.06 * ((u - 0.6) / 0.4);
      pos.push(x, y + 0.035, z);
      uvs.push(j / SEG_V, u);
    }
  }
  for (let i = 0; i < SEG_U; i++) {
    for (let j = 0; j < SEG_V; j++) {
      const a = i * (SEG_V + 1) + j;
      const b = a + SEG_V + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function buildFoot() {
  const parts: THREE.BufferGeometry[] = [buildFootBody()];

  // Toes: five rounded bumps along the front, big toe on the medial side
  const toes: [number, number, number, number][] = [
    // x, z, radius, height
    [-0.105, 0.47, 0.062, 0.095],
    [-0.035, 0.5, 0.047, 0.083],
    [0.025, 0.49, 0.044, 0.077],
    [0.08, 0.465, 0.04, 0.07],
    [0.13, 0.43, 0.036, 0.063],
  ];
  for (const [x, z, r, y] of toes) {
    const t = new THREE.SphereGeometry(r, 28, 20);
    t.scale(1, 0.75, 1.25);
    t.translate(x, y, z);
    parts.push(t);
  }

  // Ankle column rising from the heel, with a rounded transition
  const ankle = new THREE.LatheGeometry(
    new THREE.SplineCurve(
      [
        [0.0, 0.5], [0.105, 0.5], [0.112, 0.4], [0.118, 0.3], [0.135, 0.2], [0.15, 0.12],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
    ).getPoints(40),
    64,
  );
  ankle.scale(1, 1, 1.15);
  ankle.translate(0, 0, -0.27);
  parts.push(ankle);

  // Merge for one recolourable mesh (all parts need the same attributes)
  const cleaned = parts.map((p) => {
    const g = p.index ? p.toNonIndexed() : p;
    ["normal", "uv"].forEach((a) => {
      if (!g.getAttribute(a)) throw new Error("missing " + a);
    });
    return g;
  });
  const merged = mergeGeometries(cleaned, false)!;
  merged.computeVertexNormals();
  return merged;
}

/** Fine horizontal "print layer" lines, used as a bump map. */
function layerLinesTexture() {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  for (let y = 0; y < 64; y++) {
    const v = 128 + Math.sin((y / 64) * Math.PI * 2 * 8) * 60;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 4, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 6);
  return tex;
}

/* ------------------------------------------------------------------------ */
/* Scene                                                                    */
/* ------------------------------------------------------------------------ */

export function createDondeScene(
  canvas: HTMLCanvasElement,
  opts: { color: string; reducedMotion: boolean },
): DondeScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.95, 2.6);
  camera.lookAt(0, 0.12, 0);

  const key = new THREE.DirectionalLight("#ffffff", 1.6);
  key.position.set(2, 3, 2);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#19cbd4", 1.2);
  rim.position.set(-2, 1, -2);
  scene.add(rim);

  // Platform: dark glass disc with a glowing teal rim
  const platform = new THREE.Group();
  const discMat = new THREE.MeshPhysicalMaterial({
    color: "#0b1414",
    roughness: 0.25,
    metalness: 0.2,
    clearcoat: 1,
    transparent: true,
    opacity: 0.92,
  });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.025, 96), discMat);
  disc.position.y = -0.0125;
  platform.add(disc);
  const rimMat = new THREE.MeshBasicMaterial({ color: "#19cbd4", transparent: true, opacity: 0.85 });
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.006, 8, 160), rimMat);
  rimRing.rotation.x = Math.PI / 2;
  platform.add(rimRing);
  // Soft glow under the disc
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 60, 128, 128, 128);
    g.addColorStop(0, "rgba(25,203,212,0.0)");
    g.addColorStop(0.72, "rgba(25,203,212,0.28)");
    g.addColorStop(1, "rgba(25,203,212,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), glowMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = -0.03;
  platform.add(glow);
  scene.add(platform);

  // Foot
  const lines = layerLinesTexture();
  const footMaterial = new THREE.MeshPhysicalMaterial({
    color: opts.color,
    roughness: 0.5,
    metalness: 0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.4,
    sheen: 0.4,
    sheenRoughness: 0.6,
    bumpMap: lines,
    bumpScale: 0.18,
  });
  const footGeo = buildFoot();
  const foot = new THREE.Mesh(footGeo, footMaterial);
  foot.scale.setScalar(1.3);
  const pivot = new THREE.Group();
  pivot.add(foot);
  pivot.rotation.y = -0.7;
  scene.add(pivot);

  // Size to the card
  const resize = () => {
    const parent = canvas.parentElement!;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull back on narrow cards so the platform still fits
    camera.position.z = 2.6 * Math.max(1, 1.25 / camera.aspect);
    camera.position.y = 0.95 * Math.max(1, 1.25 / camera.aspect);
    camera.lookAt(0, 0.12, 0);
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement!);

  // Drag to turn (with momentum); mouse can also tilt slightly.
  // Touch: horizontal swipes turn the foot, vertical swipes scroll the page.
  let yaw = -0.7;
  let pitch = 0;
  let vel = 0;
  let dragging = false;
  let lastInteract = -10;
  let pid = -1;
  let sx = 0, sy = 0, lx = 0, ly = 0, lt = 0;
  let decided = false;

  const onDown = (e: PointerEvent) => {
    pid = e.pointerId;
    sx = lx = e.clientX;
    sy = ly = e.clientY;
    lt = performance.now();
    decided = e.pointerType === "mouse";
    if (decided) {
      dragging = true;
      vel = 0;
      canvas.setPointerCapture(pid);
    }
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    if (!decided) {
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      decided = true;
      if (Math.abs(dy) > Math.abs(dx)) {
        pid = -1;
        return;
      }
      dragging = true;
      vel = 0;
      canvas.setPointerCapture(e.pointerId);
    }
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lx;
    const dy = e.clientY - ly;
    yaw += dx * 0.012;
    if (e.pointerType === "mouse") pitch = Math.max(-0.35, Math.min(0.35, pitch + dy * 0.006));
    vel = (dx * 0.012) / Math.max(1, now - lt) * 16;
    lx = e.clientX;
    ly = e.clientY;
    lt = now;
    lastInteract = clock.getElapsedTime();
    kick();
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = -1;
    if (dragging && performance.now() - lt > 120) vel = 0;
    dragging = false;
    lastInteract = clock.getElapsedTime();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  // Colour fades towards the target
  const targetColor = new THREE.Color(opts.color);

  const clock = new THREE.Clock();
  let raf = 0;
  let visible = false;
  let active = true;
  let last = 0;
  const tick = () => {
    raf = 0;
    if (!visible || !active) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(0.05, t - last);
    last = t;
    if (!dragging) {
      yaw += vel;
      vel *= Math.exp(-dt * 4);
      if (Math.abs(vel) < 0.0002) vel = 0;
      // Gentle auto-turn after a few idle seconds
      if (!opts.reducedMotion && t - lastInteract > 3 && vel === 0) yaw += dt * 0.25;
      pitch += (0 - pitch) * (1 - Math.exp(-dt * 2));
    }
    pivot.rotation.y = yaw;
    pivot.rotation.x = pitch;
    footMaterial.color.lerp(targetColor, 1 - Math.exp(-dt * 8));
    // Subtle breathing glow on the rim
    rimMat.opacity = 0.7 + Math.sin(t * 1.6) * 0.15;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (!raf && visible && active) {
      last = clock.getElapsedTime();
      raf = requestAnimationFrame(tick);
    }
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  io.observe(canvas);
  renderer.render(scene, camera);

  return {
    setColor(hex) {
      targetColor.set(hex);
      kick();
    },
    setActive(a) {
      active = a;
      kick();
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      footGeo.dispose();
      footMaterial.dispose();
      lines.dispose();
      disc.geometry.dispose();
      discMat.dispose();
      rimRing.geometry.dispose();
      rimMat.dispose();
      glow.geometry.dispose();
      glowMat.dispose();
      glowTex.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
