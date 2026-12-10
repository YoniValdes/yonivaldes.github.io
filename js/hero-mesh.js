/* =====================================================================
   HERO MESH — point cloud + wireframe behind the hero title
   Low-poly architectural models drawn as a scanned point cloud with a
   thin wireframe on top. Every few seconds the wireframe fades, the
   points scatter and regroup into the next model, and its wireframe
   draws back in. Always copper, always faint.
   Landscape screens from 761px only (not phones or portrait tablets); paused off-screen; a single still frame with reduced
   motion. Remove this <script> to drop the effect.
   ===================================================================== */
const CFG = {
  points: 4800,       // points sampled on every model
  hold: 7000,         // ms a model stays put
  morph: 3200,        // ms the transition lasts
  spin: 0.00012,      // rad per ms
  tilt: 0.32,         // rad, looking slightly from above
  scatter: 0.35,      // how far points drift mid-morph
  lineColor: 0xa87850,  // --fg-h-copper
  pointColor: 0xd29a68, // copper, a touch lighter for the points
  lineOpacity: 0.3,
  pointOpacity: 1,
  pointSize: 2.2,     // px at DPR 1
  fitHeight: 1.75,    // model height in scene units (the view is ~1.86 tall)
  fitRadius: 0.8,     // cap on the model's horizontal reach, so wide ones don't overflow
  maxFps: 40,
  centerX: 0.4,       // where the model sits across the canvas (0 = left edge, 0.5 = middle)
};

const hero = document.querySelector(".hero");
// Phones and portrait tablets get only the portrait: there the photo already fills the background.
const desktop = matchMedia("(min-width: 761px) and (orientation: landscape)").matches;
if (hero && desktop) init();

async function init() {
  let THREE;
  try { THREE = await import("./vendor/three.module.min.js"); } catch (_) { return; }
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "hero__mesh";
  canvas.setAttribute("aria-hidden", "true");
  // Above the shade (which darkens the top and bottom) but below the text; it has its own fades.
  const shade = hero.querySelector(".hero__shade");
  shade ? shade.after(canvas) : hero.prepend(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch (_) { canvas.remove(); return; } // no WebGL: the hero just stays as it was
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(21, 1, 0.1, 50);
  camera.position.set(0, 0, 5);

  const rig = new THREE.Group();   // tilt
  const spin = new THREE.Group();  // rotation
  rig.rotation.x = CFG.tilt;
  rig.add(spin);
  scene.add(rig);

  /* ---------- Models ---------- */
  const N = CFG.points;
  const models = [geodesicDome(), steppedTower(), gableHouse(), twistedTower()].map(prepare);

  /* ---------- Point cloud (morphs between models) ---------- */
  const from = models[0].points.slice();
  const to = models[1].points.slice();
  const noise = new Float32Array(N * 3);
  const delay = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const v = randomInSphere(THREE);
    noise.set([v.x, v.y, v.z], i * 3);
    delay[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(from, 3));
  pGeo.setAttribute("aTo", new THREE.BufferAttribute(to, 3));
  pGeo.setAttribute("aNoise", new THREE.BufferAttribute(noise, 3));
  pGeo.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1));
  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uProgress: { value: 0 },
      uScatter: { value: CFG.scatter },
      uSize: { value: CFG.pointSize * renderer.getPixelRatio() },
      uColor: { value: new THREE.Color(CFG.pointColor) },
      uOpacity: { value: CFG.pointOpacity },
    },
    vertexShader: `
      attribute vec3 aTo;
      attribute vec3 aNoise;
      attribute float aDelay;
      uniform float uProgress;
      uniform float uScatter;
      uniform float uSize;
      varying float vFade;
      void main() {
        // each point leaves at its own moment, so the model dissolves instead of sliding
        float t = smoothstep(0.0, 1.0, clamp((uProgress - aDelay * 0.45) / 0.55, 0.0, 1.0));
        vec3 p = mix(position, aTo, t) + aNoise * sin(t * 3.14159) * uScatter;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (5.0 / -mv.z);
        // far side of the model a bit dimmer, for depth
        vFade = clamp(1.4 - (-mv.z - 4.0) * 0.6, 0.35, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vFade;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = dot(c, c);
        if (d > 0.25) discard;
        gl_FragColor = vec4(uColor, uOpacity * vFade * (1.0 - d * 3.0));
      }`,
  });
  spin.add(new THREE.Points(pGeo, pMat));

  /* ---------- Wireframes (cross-fade) ---------- */
  const wires = models.map((m) => {
    const mat = new THREE.LineBasicMaterial({
      color: CFG.lineColor, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const line = new THREE.LineSegments(m.edges, mat);
    spin.add(line);
    return line;
  });
  wires[0].material.opacity = CFG.lineOpacity;

  /* ---------- Layout ---------- */
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // shift the model off-centre, towards the left edge of the screen
    const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    rig.position.x = (CFG.centerX - 0.5) * 2 * halfW;
    // narrow windows: shrink the model so wide ones (dome, house) still fit their area
    rig.scale.setScalar(Math.min(1, (halfW * 0.95) / CFG.fitRadius));
  }
  resize();
  addEventListener("resize", resize);

  /* ---------- Timeline ---------- */
  let current = 0;
  let next = 1;
  let phaseStart = performance.now();
  let morphing = false;

  function startNext() {
    // the morph just ended: the target becomes the start, pick a new target
    current = next;
    next = (next + 1) % models.length;
    from.set(models[current].points);
    to.set(models[next].points);
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.aTo.needsUpdate = true;
    pMat.uniforms.uProgress.value = 0;
  }

  function update(now) {
    const elapsed = now - phaseStart;
    const lineFade = 0.25; // share of the morph used to fade lines out / in
    if (!morphing) {
      if (elapsed >= CFG.hold) { morphing = true; phaseStart = now; }
      return;
    }
    const p = Math.min(1, elapsed / CFG.morph);
    pMat.uniforms.uProgress.value = p;
    wires[current].material.opacity = CFG.lineOpacity * Math.max(0, 1 - p / lineFade);
    wires[next].material.opacity = CFG.lineOpacity * Math.max(0, (p - (1 - lineFade)) / lineFade);
    if (p >= 1) {
      morphing = false;
      phaseStart = now;
      startNext();
    }
  }

  /* ---------- Loop ---------- */
  let visible = true;
  let raf = 0;
  let last = 0;
  let lastFrame = performance.now();

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / CFG.maxFps) return;
    const dt = Math.min(100, now - lastFrame);
    last = lastFrame = now;
    spin.rotation.y += CFG.spin * dt;
    update(now);
    renderer.render(scene, camera);
  }

  function play() {
    if (raf || !visible || document.hidden) return;
    // don't count the paused time against the current phase
    const now = performance.now();
    phaseStart += now - lastFrame;
    lastFrame = now;
    raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  if (reduceMotion) {
    spin.rotation.y = 0.6;
    renderer.render(scene, camera);
    return;
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : stop(); }).observe(hero);
  play();

  /* =================================================================
     Model builders. Each returns a non-indexed BufferGeometry; prepare()
     centres it, scales it to the hero's height (capped in width), samples the point cloud on its
     surface and extracts the feature edges for the wireframe.
     ================================================================= */
  function prepare(geo) {
    geo = geo.index ? geo.toNonIndexed() : geo;
    geo.computeBoundingBox();
    const c = new THREE.Vector3();
    geo.boundingBox.getCenter(c);
    geo.translate(-c.x, -c.y, -c.z);
    const pos = geo.attributes.position;
    let reach = 0;
    for (let i = 0; i < pos.count; i++) reach = Math.max(reach, Math.hypot(pos.getX(i), pos.getZ(i)));
    const height = geo.boundingBox.max.y - geo.boundingBox.min.y;
    const s = Math.min(CFG.fitHeight / height, CFG.fitRadius / reach);
    geo.scale(s, s, s);
    return { points: samplePoints(geo, N), edges: new THREE.EdgesGeometry(geo, 12) };
  }

  // Area-weighted random points on the surface, with a little scanner noise.
  function samplePoints(geo, count) {
    const pos = geo.attributes.position;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    const tris = pos.count / 3;
    const cum = new Float32Array(tris);
    let total = 0;
    for (let i = 0; i < tris; i++) {
      a.fromBufferAttribute(pos, i * 3); b.fromBufferAttribute(pos, i * 3 + 1); c.fromBufferAttribute(pos, i * 3 + 2);
      total += b.clone().sub(a).cross(c.clone().sub(a)).length() / 2;
      cum[i] = total;
    }
    const out = new Float32Array(count * 3);
    for (let k = 0; k < count; k++) {
      const r = Math.random() * total;
      let lo = 0, hi = tris - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; cum[mid] < r ? (lo = mid + 1) : (hi = mid); }
      a.fromBufferAttribute(pos, lo * 3); b.fromBufferAttribute(pos, lo * 3 + 1); c.fromBufferAttribute(pos, lo * 3 + 2);
      let u = Math.random(), v = Math.random();
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const j = 0.006;
      out[k * 3]     = a.x + (b.x - a.x) * u + (c.x - a.x) * v + (Math.random() - 0.5) * j;
      out[k * 3 + 1] = a.y + (b.y - a.y) * u + (c.y - a.y) * v + (Math.random() - 0.5) * j;
      out[k * 3 + 2] = a.z + (b.z - a.z) * u + (c.z - a.z) * v + (Math.random() - 0.5) * j;
    }
    return out;
  }

  function merge(geos) {
    const arrays = geos.map((g) => (g.index ? g.toNonIndexed() : g).attributes.position.array);
    const out = new Float32Array(arrays.reduce((n, a) => n + a.length, 0));
    let o = 0;
    arrays.forEach((a) => { out.set(a, o); o += a.length; });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(out, 3));
    return g;
  }

  // Geodesic dome on a low drum.
  function geodesicDome() {
    const sphere = new THREE.IcosahedronGeometry(1, 2); // already non-indexed
    const p = sphere.attributes.position.array;
    const kept = [];
    for (let i = 0; i < p.length; i += 9) {
      if (p[i + 1] > -0.02 && p[i + 4] > -0.02 && p[i + 7] > -0.02) kept.push(...p.slice(i, i + 9));
    }
    const dome = new THREE.BufferGeometry();
    dome.setAttribute("position", new THREE.Float32BufferAttribute(kept, 3));
    const drum = new THREE.CylinderGeometry(1, 1, 0.3, 20, 1, true);
    drum.translate(0, -0.15, 0);
    return merge([dome, drum]);
  }

  // Setback skyscraper: stacked boxes, each narrower than the last.
  function steppedTower() {
    const parts = [];
    let y = 0;
    [[1.1, 0.9, 0.7], [0.85, 0.75, 1.2], [0.6, 0.55, 1.1], [0.38, 0.38, 0.6]].forEach(([w, d, h]) => {
      const box = new THREE.BoxGeometry(w, h, d, 1, Math.max(1, Math.round(h * 4)), 1);
      box.translate(0, y + h / 2, 0);
      parts.push(box);
      y += h;
    });
    const mast = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4);
    mast.translate(0, y + 0.25, 0);
    parts.push(mast);
    return merge(parts);
  }

  // Pitched-roof house with a lower side wing.
  function gableHouse() {
    const shape = (w, wall, ridge) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, wall);
      s.lineTo(0, ridge); s.lineTo(-w / 2, wall); s.closePath();
      return s;
    };
    const main = new THREE.ExtrudeGeometry(shape(1.2, 0.7, 1.2), { depth: 1.6, bevelEnabled: false });
    main.translate(0, 0, -0.8);
    const wing = new THREE.ExtrudeGeometry(shape(0.8, 0.45, 0.75), { depth: 0.9, bevelEnabled: false });
    wing.rotateY(Math.PI / 2);
    wing.translate(0.55, 0, 0.2);
    const chimney = new THREE.BoxGeometry(0.16, 0.45, 0.16);
    chimney.translate(-0.3, 1.1, -0.4);
    return merge([main, wing, chimney]);
  }

  // Parametric tower: square floor plates, each turned a few degrees.
  function twistedTower() {
    const floors = 14, h = 0.16, r = 0.55, turn = (6 * Math.PI) / 180;
    const corner = (i, k) => {
      const a = i * turn + (k * Math.PI) / 2 + Math.PI / 4;
      return [Math.cos(a) * r, i * h, Math.sin(a) * r];
    };
    const v = [];
    for (let i = 0; i < floors; i++) {
      for (let k = 0; k < 4; k++) {
        const a = corner(i, k), b = corner(i, (k + 1) % 4), c = corner(i + 1, (k + 1) % 4), d = corner(i + 1, k);
        v.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    }
    // roof plate
    const top = [0, 1, 2, 3].map((k) => corner(floors, k));
    v.push(...top[0], ...top[1], ...top[2], ...top[0], ...top[2], ...top[3]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    return g;
  }
}

function randomInSphere(THREE) {
  const v = new THREE.Vector3();
  do { v.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1); } while (v.lengthSq() > 1);
  return v;
}
