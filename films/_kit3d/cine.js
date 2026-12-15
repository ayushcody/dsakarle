// cine.js (films/_kit3d): the cinematic layer, first built for the Trapping Rain Water film.
// A graded sky dome, image-based light, layered hills, a paper village, clouds that drift and cast shadows,
// lightning, splash rings, rippling water, a sun; and a post chain: depth of field (auto-focus on the camera's
// look point), bloom (lanterns, lightning, sun), grade (vignette, grain, flash) and ACES tone mapping.
// Everything is a pure function of time t: seeded layouts, no Math.random / Date / rAF.
import { THREE, clamp, lerp, rng, tree } from "./lib.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// ---------------------------------------------------------------- per-theme sky and grade (site palette)
const SKY = {
  light: { top: "#7FA3BE", hor: "#E4D3B6", stormTop: "#3E4B57", stormHor: "#8C9298", sunTop: "#E9A86A", sunHor: "#FFE2B0", exposure: 1.0, env: 0.3,
    hills: ["#93A88F", "#7A9184", "#62786F"], ground: "#C4AE8A", wall: "#F4EEE3" },
  dark: { top: "#070B10", hor: "#1B2630", stormTop: "#05070A", stormHor: "#121A22", sunTop: "#3A2414", sunHor: "#8A4E24", exposure: 1.0, env: 0.22,
    hills: ["#243039", "#1C262E", "#151D24"], ground: "#4A3F35", wall: "#3E3833" },
};

// ---------------------------------------------------------------- post chain (one for the whole film)
let POST = null;
const GRADE = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vignette: { value: 0.32 }, grain: { value: 0.045 }, flash: { value: 0 }, contrast: { value: 1.12 }, sat: { value: 1.14 }, lift: { value: new THREE.Vector3(0, 0, 0) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vignette, grain, flash, contrast, sat; uniform vec3 lift; varying vec2 vUv;
    // grain hash (Hoskins hash12): its inputs stay below ~2,800, so float32 keeps every bit fract() needs at any film time
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      c.rgb += lift + flash * vec3(0.85, 0.9, 1.0);
      float lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(lum), c.rgb, sat);                       // a touch more colour
      c.rgb = clamp((c.rgb - 0.5) * contrast + 0.5, 0.0, 1.0);  // and more separation, so the subject never washes out
      vec2 q = vUv - 0.5; q.x *= 1.25;
      c.rgb *= mix(1.0, smoothstep(0.95, 0.25, length(q)), vignette);
      // Grain changes 24 times a second. The old hash multiplied (pixel + 7.31 x frame number) by ~444: past ~30 s of film
      // float32 lost the low bits, and the grain became a grid, then 1-px stripes that flipped every frame (fine lines
      // crawling over every surface, worst at 1:30-2:00), then nothing. Keep the frame term small (mod 251).
      float fr = mod(floor(time * 24.0), 251.0);
      float n = h(vUv * vec2(1920.0, 1080.0) + vec2(3.17, 1.91) * fr) - 0.5;
      c.rgb += n * grain * (0.6 + 0.4 * (1.0 - dot(c.rgb, vec3(0.33))));
      gl_FragColor = c;
    }`,
};
function post(R, scene, camera) {
  if (POST) return POST;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  const composer = new EffectComposer(R, new THREE.WebGLRenderTarget(1920, 1080, { type: THREE.HalfFloatType, samples: 4 }));
  composer.setPixelRatio(1); composer.setSize(1920, 1080);
  const rp = new RenderPass(scene, camera);
  const bokeh = new BokehPass(scene, camera, { focus: 12, aperture: 0.0008, maxblur: 0.006 });
  const bloom = new UnrealBloomPass(new THREE.Vector2(1920, 1080), 0.42, 0.55, 0.985);
  const grade = new ShaderPass(GRADE);
  composer.addPass(rp); composer.addPass(bokeh); composer.addPass(bloom); composer.addPass(grade); composer.addPass(new OutputPass());
  POST = { composer, rp, bokeh, bloom, grade };
  return POST;
}

/**
 * Turn a studio W into a cinematic one. Adds the sky dome, image-based light, distant hills and post.
 * Then each frame: W.mood({ storm, sun, flash, aperture, bloom, focusAt }) and W.render(T).
 */
export function cinematic(W, o = {}) {
  const theme = W.P.ink === "#F5F5F4" ? "dark" : "light", S = SKY[theme], R = W.R;
  W.theme = theme;
  // sky dome: vertical gradient, re-graded per frame
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(S.top) }, hor: { value: new THREE.Color(S.hor) }, sunDir: { value: new THREE.Vector3(-0.4, 0.25, -1).normalize() }, sunK: { value: 0 } },
    vertexShader: `varying vec3 vW; void main(){ vW = normalize((modelMatrix * vec4(position,1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 top, hor, sunDir; uniform float sunK; varying vec3 vW;
      void main(){ float y = clamp(vW.y * 1.6 + 0.08, 0.0, 1.0); vec3 c = mix(hor, top, pow(y, 0.7));
        float s = max(dot(normalize(vW), sunDir), 0.0); c += sunK * (pow(s, 24.0) * vec3(1.0, 0.82, 0.55) * 0.8 + pow(s, 3.0) * vec3(1.0, 0.78, 0.5) * 0.18);
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24), skyMat); dome.renderOrder = -10; W.scene.add(dome);
  W.scene.background = null;
  // image-based light (soft studio reflections on stone and water)
  const pm = new THREE.PMREMGenerator(R);
  W.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  W.scene.environmentIntensity = S.env;
  // fog that matches the horizon
  W.scene.fog = new THREE.Fog(new THREE.Color(S.hor), o.fogNear ?? 34, o.fogFar ?? 150);
  // the floor stops being paper: a warm ground plane under the grid
  { // ground: a neutral grid texture tinted by the theme's ground colour (the site's graph-paper motif, as soil)
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d");
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(0,0,0,0.07)"; g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { const p = i * 64; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 256); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(256, p); g.stroke(); }
    const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(40, 40); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    W.floor.material.map = tex; W.floor.material.color = new THREE.Color(S.ground); W.floor.material.needsUpdate = true;
  }

  // distant hills: three layers of low-poly ridges
  const hills = new THREE.Group(); W.scene.add(hills);
  const r = rng(o.seed ?? 3);
  [[S.hills[0], -38, 1.0], [S.hills[1], -52, 1.5], [S.hills[2], -68, 2.1]].forEach(([cl, z, s], layer) => {
    const mat = new THREE.MeshStandardMaterial({ color: cl, roughness: 1, flatShading: true });
    for (let k = 0; k < 9; k++) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(6 + r() * 6, (4 + r() * 6) * s, 5 + Math.floor(r() * 3)), mat);
      m.position.set(-60 + k * 15 + r() * 6, ((4 + r() * 6) * s) / 2 - 0.5, z + r() * 6); m.rotation.y = r() * 3; hills.add(m);
    }
  });

  const sunLight = new THREE.DirectionalLight(new THREE.Color("#FFD9A0"), 0); sunLight.position.set(-12, 9, -20); W.scene.add(sunLight);
  const base = { amb: W.scene.children.find((c) => c.isAmbientLight), hemi: W.scene.children.find((c) => c.isHemisphereLight) };
  const baseAmb = base.amb?.intensity ?? 0.3, baseHemi = base.hemi?.intensity ?? 0.5, baseKey = W.key.intensity;
  const cTop = new THREE.Color(), cHor = new THREE.Color();
  W.mood = (m = {}) => {
    const storm = clamp(m.storm ?? 0), sun = clamp(m.sun ?? 0), flash = clamp(m.flash ?? 0);
    cTop.set(S.top).lerp(new THREE.Color(S.stormTop), storm).lerp(new THREE.Color(S.sunTop), sun);
    cHor.set(S.hor).lerp(new THREE.Color(S.stormHor), storm).lerp(new THREE.Color(S.sunHor), sun);
    skyMat.uniforms.top.value.copy(cTop); skyMat.uniforms.hor.value.copy(cHor); skyMat.uniforms.sunK.value = sun;
    W.scene.fog.color.copy(cHor);
    if (base.amb) base.amb.intensity = baseAmb * lerp(1, 0.75, storm) + flash * 2;
    if (base.hemi) base.hemi.intensity = baseHemi * lerp(1, 0.7, storm) + flash * 2;
    W.key.intensity = baseKey * lerp(1, 0.45, storm) * lerp(1, 0.8, sun);
    sunLight.intensity = 1.8 * sun;
    W._post = { flash, aperture: m.aperture, bloom: m.bloom };
  };
  W.mood({});
  W.render = (T = 0) => {
    const P = post(R, W.scene, W.camera);
    P.rp.scene = W.scene; P.rp.camera = W.camera;
    P.bokeh.scene = W.scene; P.bokeh.camera = W.camera;
    const u = P.bokeh.uniforms; u.focus.value = W._focus ?? 12; u.aperture.value = W._post?.aperture ?? 0.0006; u.maxblur.value = 0.006;
    u.nearClip && (u.nearClip.value = W.camera.near); u.farClip && (u.farClip.value = W.camera.far);
    P.bloom.strength = W._post?.bloom ?? 0.42;
    P.grade.uniforms.time.value = T; P.grade.uniforms.flash.value = (W._post?.flash ?? 0) * 0.35;
    R.toneMappingExposure = S.exposure; P.grade.uniforms.contrast.value = W.theme === "dark" ? 1.06 : 1.12; P.grade.uniforms.sat.value = W.theme === "dark" ? 1.08 : 1.14;
    P.composer.render();
  };
  // auto-focus on the look point; a slight handheld drift
  const look0 = W.look;
  W.look = (pos, look, t = null) => {
    if (t !== null) { pos = pos.clone(); pos.x += Math.sin(t * 0.61) * 0.05 + Math.sin(t * 1.37) * 0.02; pos.y += Math.sin(t * 0.83 + 1) * 0.035; }
    look0(pos, look); W._focus = pos.distanceTo(look);
  };
  return W;
}

// ---------------------------------------------------------------- clouds
/** A puffy cloud of soft spheres; cl.set({x, y, z, s, dark, fade}). Casts a moving shadow. */
export function cloud(W, seed = 1, o = {}) {
  const r = rng(seed), g = new THREE.Group(); W.scene.add(g);
  const light = new THREE.Color(W.theme === "dark" ? "#5B5550" : "#FFFFFF"), dark = new THREE.Color(W.theme === "dark" ? "#24211F" : "#8E8882");
  const mat = new THREE.MeshStandardMaterial({ color: light.clone(), roughness: 1, transparent: true, flatShading: false });
  const n = o.n ?? 11, geo = new THREE.IcosahedronGeometry(1, 2);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mat), a = (i / n) * Math.PI * 2;
    const rad = 0.7 + r() * 0.9;
    m.scale.setScalar(rad); m.position.set(Math.cos(a) * (1.2 + r() * 1.4) * 1.4, r() * 0.7 + (rad > 1.2 ? 0.25 : 0), Math.sin(a) * (0.5 + r() * 0.8));
    m.castShadow = true; g.add(m);
  }
  return {
    group: g,
    set(s) {
      const fade = s.fade ?? 1; g.visible = fade > 0.002;
      g.position.set(s.x ?? 0, s.y ?? 6, s.z ?? -2); g.scale.setScalar((s.s ?? 1) * lerp(0.6, 1, fade));
      mat.color.copy(light).lerp(dark, clamp(s.dark ?? 0)); mat.opacity = fade;
      g.children.forEach((m) => (m.castShadow = fade > 0.5));
    },
  };
}
/** A field of n clouds drifting slowly in x. cf.set(t, {fade, dark, x0, x1, y, z0, z1, wind}) */
export function cloudField(W, n = 7, seed = 9) {
  const r = rng(seed), C = [...Array(n)].map((_, i) => ({ c: cloud(W, seed * 31 + i), u: r(), y: r(), z: r(), s: 0.8 + r() * 0.8 }));
  return {
    set(t, s = {}) {
      const x0 = s.x0 ?? -18, x1 = s.x1 ?? 18, span = x1 - x0, wind = s.wind ?? 0.35;
      C.forEach((k, i) => {
        const x = x0 + (((k.u * span + t * wind * (0.7 + k.s * 0.3)) % span) + span) % span;
        const edge = clamp(Math.min(x - x0, x1 - x) / 3);
        k.c.set({ x, y: (s.y ?? 7) + k.y * 1.6, z: lerp(s.z0 ?? -6, s.z1 ?? 1, k.z), s: k.s * (s.scale ?? 1), dark: s.dark ?? 0, fade: (s.fade ?? 1) * edge * clamp((s.count ?? n) - i) });
      });
    },
  };
}

// ---------------------------------------------------------------- lightning
/** A jagged bolt from (x, top) to the ground; bolt.set({x, top, k (0..1 flash), seed}) */
export function bolt(W, o = {}) {
  const pts = [], r = rng(o.seed ?? 4); let x = 0;
  for (let i = 0; i <= 10; i++) { pts.push(new THREE.Vector3(x, 1 - i / 10, (r() - 0.5) * 0.3)); x += (r() - 0.5) * 0.35; }
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#F2F6FF"), transparent: true, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1), 80, 0.012, 5), mat); W.scene.add(mesh);
  return { set(s) { const k = clamp(s.k ?? 0); mesh.visible = k > 0.01; mat.opacity = k; mesh.position.set(s.x ?? 0, 0, s.z ?? -4); mesh.scale.set(6, s.top ?? 9, 6); } };
}
/** Flash envelope: quick double flicker at each time in ts. */
export const flashAt = (t, ts) => ts.reduce((m, t0) => Math.max(m, Math.exp(-Math.max(0, t - t0) * 9) * (t >= t0 ? 1 : 0), Math.exp(-Math.max(0, t - t0 - 0.16) * 12) * (t >= t0 + 0.16 ? 0.7 : 0)), 0);

// ---------------------------------------------------------------- splash rings
/** n rings that pop up on surfaces; spl.set(t, {fade, x0, x1, z0, z1, surf(x), rate}) */
export function splashes(W, n = 70, seed = 13) {
  const r = rng(seed), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(W.theme === "dark" ? "#BFE0FF" : "#FFFFFF"), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const geo = new THREE.RingGeometry(0.8, 1, 24);
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; W.scene.add(im);
  const D = [...Array(n)].map(() => ({ x: r(), z: r(), ph: r(), p: 0.5 + r() * 0.6 }));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), Sv = new THREE.Vector3(), Pv = new THREE.Vector3();
  return {
    set(t, s = {}) {
      const fade = s.fade ?? 1; im.visible = fade > 0.01; mat.opacity = 0.7 * fade;
      D.forEach((d, i) => {
        const age = ((t / d.p + d.ph) % 1);
        const x = lerp(s.x0 ?? -6, s.x1 ?? 6, (d.x + Math.floor(t / d.p + d.ph) * 0.618) % 1);
        const y = (s.surf ? s.surf(x) : 0) + 0.02, rad = 0.05 + age * 0.28;
        Sv.setScalar(i / n < (s.density ?? 1) ? rad * (1 - age * 0.2) : 0.0001); Pv.set(x, y, lerp(s.z0 ?? -0.5, s.z1 ?? 0.5, d.z));
        M.compose(Pv, Q, Sv); im.setMatrixAt(i, M);
      });
      im.instanceMatrix.needsUpdate = true;
      mat.opacity = 0.65 * fade;
    },
  };
}

// ---------------------------------------------------------------- rippling water (replaces lib water in the skyline)
export function water2(W, o = {}) {
  const P = W.P, col = new THREE.Color(o.color ?? P.water);
  const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.08, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, depthWrite: false, emissive: col, emissiveIntensity: 0.18 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); W.scene.add(body);
  const seg = 10, tg = new THREE.PlaneGeometry(1, 1, seg, seg); tg.rotateX(-Math.PI / 2);
  const base = tg.attributes.position.array.slice();
  const tmat = new THREE.MeshPhysicalMaterial({ color: col.clone().lerp(new THREE.Color("#ffffff"), 0.35), roughness: 0.04, metalness: 0.1, clearcoat: 1, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const top = new THREE.Mesh(tg, tmat); W.scene.add(top);
  return {
    mesh: body,
    set(s) {
      const h = s.h ?? 0, fade = s.fade ?? 1, w = s.w ?? 1, d = s.d ?? 1.1, y = s.y ?? 0, x = s.x ?? 0, z = s.z ?? 0, t = s.t ?? 0;
      const vis = fade > 0.002 && h > 0.004; body.visible = top.visible = vis; if (!vis) return;
      if (s.color) { mat.color.set(s.color); mat.emissive.set(s.color); tmat.color.set(s.color).lerp(new THREE.Color("#ffffff"), 0.35); }
      body.scale.set(w, h, d); body.position.set(x, y + h / 2, z); mat.opacity = (s.op ?? P.waterOp) * fade;
      top.scale.set(w, 1, d); top.position.set(x, y + h + 0.004, z); tmat.opacity = 0.75 * fade;
      const a = tg.attributes.position.array, amp = (s.wave ?? 1) * 0.025;
      for (let i = 0; i < a.length; i += 3) {
        const wx = (base[i] * w + x), wz = base[i + 2] * d + z;
        a[i + 1] = amp * (Math.sin(wx * 5.1 + t * 2.3) + 0.6 * Math.sin(wz * 7.3 - t * 3.1) + 0.4 * Math.sin((wx + wz) * 9 + t * 4.7));
      }
      tg.attributes.position.needsUpdate = true; tg.computeVertexNormals();
    },
  };
}

// ---------------------------------------------------------------- village
/** A small paper house: walls, pitched roof, a warm window that glows in storms. */
export function house(W, o = {}) {
  const P = W.P, g = new THREE.Group(); W.scene.add(g);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: new THREE.Color(o.wall ?? (W.theme === "dark" ? "#3E3833" : "#F4EEE3")), roughness: 0.9 }));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.7, 4), new THREE.MeshStandardMaterial({ color: new THREE.Color(o.roof ?? P.coral), roughness: 0.8, flatShading: true }));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.26), new THREE.MeshStandardMaterial({ color: new THREE.Color("#3a2a10"), emissive: new THREE.Color("#FFB347"), emissiveIntensity: 0 }));
  wall.position.y = 0.5; roof.position.y = 1.35; roof.rotation.y = Math.PI / 4; win.position.set(0.18, 0.55, 0.501);
  [wall, roof].forEach((m) => { m.castShadow = true; m.receiveShadow = true; }); g.add(wall, roof, win);
  return { group: g, set(s) { g.position.set(s.x, 0, s.z ?? -4); g.rotation.y = s.ry ?? 0; g.scale.setScalar(s.s ?? 1); g.visible = (s.fade ?? 1) > 0.01; win.material.emissiveIntensity = (s.glow ?? 0) * 1.6; } };
}
/** A village strip behind the towers: houses and trees, seeded. vil.set({fade, glow}) */
export function village(W, o = {}) {
  const r = rng(o.seed ?? 21), P = W.P, items = [];
  const roofs = [P.coral, P.amber, "#8C6A56", P.coral, "#9A7B4F"];
  for (let k = 0; k < (o.n ?? 9); k++) {
    const x = (o.x0 ?? -16) + k * ((o.x1 ?? 16) - (o.x0 ?? -16)) / ((o.n ?? 9) - 1) + (r() - 0.5) * 1.2;
    if (Math.abs(x) < (o.gap ?? 0)) continue;
    const hs = house(W, { roof: roofs[k % roofs.length] });
    items.push({ kind: "h", o: hs, x, z: (o.z ?? -5) - r() * 2.5, s: 0.9 + r() * 0.6, ry: (r() - 0.5) * 0.6 });
    const tr = tree(W, { s: 0.8 + r() * 0.5, color: W.theme === "dark" ? "#2F6B5F" : "#5E9C82" });
    items.push({ kind: "t", o: tr, x: x + 1.3 + r(), z: (o.z ?? -5) - 0.8 - r() * 3, s: 0.8 + r() * 0.6 });
  }
  return { set(s = {}) { items.forEach((it) => (it.kind === "h" ? it.o.set({ x: it.x, z: it.z, s: it.s, ry: it.ry, glow: s.glow ?? 0, fade: s.fade ?? 1 }) : it.o.set({ x: it.x, z: it.z, scale: it.s, fade: s.fade ?? 1 }))); } };
}

/** The sun: a glowing disc low in the sky (blooms). sun.set({k, x, y, z}) */
export function sunDisc(W) {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFE2A8"), transparent: true, toneMapped: false, fog: false });
  const m = new THREE.Mesh(new THREE.SphereGeometry(2.2, 32, 16), mat); W.scene.add(m);
  return { set(s) { const k = clamp(s.k ?? 0); m.visible = k > 0.01; mat.opacity = k; mat.color.setRGB(1.6, 1.25, 0.8); m.position.set(s.x ?? -18, lerp(-4, s.y ?? 9, k), s.z ?? -60); } };
}

/** The shared world behind a scene: the village strip and a few drifting fair-weather clouds. bd.set(t, {fade, dark, glow}) */
export function backdrop(W, o = {}) {
  const vil = o.village === false ? null : village(W, { x0: (o.cx ?? 0) - 17, x1: (o.cx ?? 0) + 17, z: o.z ?? -6.5, n: 10, seed: o.seed ?? 21 });
  const cf = cloudField(W, o.clouds ?? 5, (o.seed ?? 21) + 2);
  return {
    set(t, s = {}) {
      vil?.set({ glow: s.glow ?? 0, fade: s.fade ?? 1 });
      cf.set(t, { fade: s.cloudFade ?? 0.9, dark: s.dark ?? 0, y: 8.5, x0: (o.cx ?? 0) - 24, x1: (o.cx ?? 0) + 24, z0: -14, z1: -5, wind: 0.3, scale: 1.1 });
    },
  };
}
