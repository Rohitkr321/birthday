/* 3D background: floating balloons, gift boxes, gold hearts, sparkles & confetti */
(function () {
  if (!window.THREE) return;
  const canvas = document.getElementById('bg3d');
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0716, 0.022);
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 12);

  // ---- Studio environment (reflections on balloons, gold hearts & ribbons)
  (function () {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: 0x2a1c40, side: THREE.BackSide })));
    [[0xffffff, [0, 12, 4], 14, 6], [0xffe2b0, [10, 3, 4], 6, 10], [0xff8cc0, [-10, 2, 2], 6, 10], [0xc9b6ff, [0, 2, -12], 10, 4]].forEach(([c, p, w, h]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
      m.position.set(...p); m.lookAt(0, 0, 0); env.add(m);
    });
    scene.environment = pmrem.fromScene(env, 0.04).texture;
  })();

  // ---- Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const key = new THREE.DirectionalLight(0xfff1dd, 1.5); key.position.set(5, 8, 6); scene.add(key);
  const rose = new THREE.PointLight(0xff7eb3, 1.6, 40); rose.position.set(-8, -3, 5); scene.add(rose);
  const lav = new THREE.PointLight(0xb79cff, 1.3, 40); lav.position.set(8, 4, 0); scene.add(lav);
  const gold = new THREE.PointLight(0xf5d08a, 1.0, 30); gold.position.set(0, -6, 6); scene.add(gold);

  const COLORS = [0xff5f9e, 0xf5c46b, 0xb79cff, 0xff9a8b, 0xff8fc7, 0xe8b866, 0xd63384];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rand = (a, b) => a + Math.random() * (b - a);

  const floaters = [];
  const SPREAD_Y = 11;

  // ---- Balloons (lathe teardrop shape)
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28, a = t * Math.PI;
    pts.push(new THREE.Vector2(Math.max(0.001, Math.sin(a) * (0.72 + 0.32 * t)), -Math.cos(a) * 1.18));
  }
  const balloonGeo = new THREE.LatheGeometry(pts, 40);
  const knotGeo = new THREE.ConeGeometry(0.12, 0.18, 12);

  function makeBalloon() {
    const color = pick(COLORS);
    const mat = new THREE.MeshPhysicalMaterial({ color, metalness: 0.25, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 });
    const g = new THREE.Group();
    const body = new THREE.Mesh(balloonGeo, mat);
    const knot = new THREE.Mesh(knotGeo, mat); knot.position.y = -1.25;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.32, 0), new THREE.Vector3(0.15, -2.2, 0),
      new THREE.Vector3(-0.15, -3.1, 0), new THREE.Vector3(0.1, -4.0, 0)
    ]);
    const string = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),
      new THREE.LineBasicMaterial({ color: 0xf5d08a, transparent: true, opacity: 0.55 })
    );
    g.add(body, knot, string);
    return g;
  }

  // ---- Gift boxes
  function makeGift() {
    const g = new THREE.Group();
    const boxMat = new THREE.MeshStandardMaterial({ color: pick([0xff5f9e, 0xb79cff, 0x8e1446, 0x2a1650]), roughness: 0.35, metalness: 0.2 });
    const ribMat = new THREE.MeshStandardMaterial({ color: 0xf5d08a, roughness: 0.25, metalness: 0.85, emissive: 0x3a2506 });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), boxMat));
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 1.1), boxMat); lid.position.y = 0.55; g.add(lid);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.25, 0.16), ribMat); r1.position.y = 0.06; g.add(r1);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 1.12), ribMat); r2.position.y = 0.06; g.add(r2);
    const bowGeo = new THREE.TorusGeometry(0.2, 0.06, 10, 24);
    const b1 = new THREE.Mesh(bowGeo, ribMat); b1.position.set(-0.17, 0.78, 0); b1.rotation.set(0, 0, 0.6); g.add(b1);
    const b2 = new THREE.Mesh(bowGeo, ribMat); b2.position.set(0.17, 0.78, 0); b2.rotation.set(0, 0, -0.6); g.add(b2);
    g.scale.setScalar(0.75);
    return g;
  }

  // ---- Gold hearts
  const hs = new THREE.Shape();
  hs.moveTo(0, 0.35);
  hs.bezierCurveTo(0, 0.55, -0.35, 0.75, -0.6, 0.5);
  hs.bezierCurveTo(-0.9, 0.2, -0.6, -0.2, 0, -0.65);
  hs.bezierCurveTo(0.6, -0.2, 0.9, 0.2, 0.6, 0.5);
  hs.bezierCurveTo(0.35, 0.75, 0, 0.55, 0, 0.35);
  const heartGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.25, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4, curveSegments: 24 });
  heartGeo.center();
  function makeHeart() {
    const mat = new THREE.MeshStandardMaterial({ color: pick([0xf5d08a, 0xff7eb3, 0xffc1d9]), metalness: 0.9, roughness: 0.2, emissive: 0x2a1205 });
    const m = new THREE.Mesh(heartGeo, mat); m.scale.setScalar(rand(0.5, 0.9));
    return m;
  }

  function addFloater(obj, opts) {
    obj.position.set(rand(-11, 11), rand(-SPREAD_Y, SPREAD_Y), rand(-11, -0.5));
    obj.userData = {
      speed: rand(0.25, 0.6) * (opts.speed || 1),
      sway: rand(0.2, 0.6), phase: rand(0, Math.PI * 2),
      rot: new THREE.Vector3(rand(-0.3, 0.3), rand(-0.5, 0.5), rand(-0.3, 0.3)).multiplyScalar(opts.spin || 1),
      baseX: obj.position.x
    };
    if (opts.upright) u_upright(obj);
    else obj.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
    scene.add(obj); floaters.push(obj);
  }

  // Balloons stay upright: only spin around Y and sway gently on Z
  function u_upright(obj) { obj.userData.rot.set(0, rand(-0.4, 0.4), 0); }

  const nB = isMobile ? 9 : 16, nG = isMobile ? 3 : 6, nH = isMobile ? 5 : 9;
  for (let i = 0; i < nB; i++) addFloater(makeBalloon(), { speed: 1, upright: true });
  for (let i = 0; i < nG; i++) addFloater(makeGift(), { speed: 0.6, spin: 1 });
  for (let i = 0; i < nH; i++) addFloater(makeHeart(), { speed: 0.8, spin: 1.2 });

  // ---- Sparkles (soft round points)
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = spriteCanvas.height = 64;
  const sctx = spriteCanvas.getContext('2d');
  const grd = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,230,170,.9)'); grd.addColorStop(1, 'rgba(255,200,120,0)');
  sctx.fillStyle = grd; sctx.fillRect(0, 0, 64, 64);
  const sprite = new THREE.CanvasTexture(spriteCanvas);

  const nP = isMobile ? 350 : 800;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(nP * 3);
  for (let i = 0; i < nP; i++) { pPos[i * 3] = rand(-18, 18); pPos[i * 3 + 1] = rand(-14, 14); pPos[i * 3 + 2] = rand(-14, 6); }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const sparkles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.16, map: sprite, color: 0xffe2a8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  scene.add(sparkles);

  // ---- Confetti (instanced)
  const nC = isMobile ? 90 : 200;
  const confetti = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.12, 0.22),
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 }),
    nC
  );
  const cData = [];
  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();
  for (let i = 0; i < nC; i++) {
    cData.push({ x: rand(-14, 14), y: rand(-12, 12), z: rand(-8, 4), rx: rand(0, 6), ry: rand(0, 6), vr: rand(1, 3), vy: rand(0.3, 0.9), ph: rand(0, 6) });
    confetti.setColorAt(i, cColor.setHex(pick([0xf5d08a, 0xff7eb3, 0xb79cff, 0xffffff, 0xff9a8b])));
  }
  scene.add(confetti);

  // ---- Interaction
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let scrollF = 0;
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollF = max > 0 ? window.scrollY / max : 0;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Burst: briefly speeds everything up (used when gift opens / candles blown)
  let boost = 0;
  window.bgBoost = () => { boost = 4; };

  const clock = new THREE.Clock();
  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    boost *= 0.97;
    const sp = 1 + boost;

    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    camera.position.x = mouse.x * 1.6;
    camera.position.y = -mouse.y * 1.0 - scrollF * 5;
    camera.lookAt(0, -scrollF * 5, 0);
    camera.rotation.z = Math.sin(t * 0.15) * 0.02;

    for (const o of floaters) {
      const u = o.userData;
      o.position.y += u.speed * dt * sp;
      o.position.x = u.baseX + Math.sin(t * 0.6 + u.phase) * u.sway;
      o.rotation.x += u.rot.x * dt;
      o.rotation.y += u.rot.y * dt * sp;
      o.rotation.z = u.rot.z ? o.rotation.z + u.rot.z * dt : Math.sin(t + u.phase) * 0.12;
      if (o.position.y > SPREAD_Y + 4) { o.position.y = -SPREAD_Y - 4; u.baseX = rand(-11, 11); }
    }

    for (let i = 0; i < nC; i++) {
      const c = cData[i];
      c.y -= c.vy * dt * sp;
      if (c.y < -13) { c.y = 13; c.x = rand(-14, 14); }
      c.rx += c.vr * dt; c.ry += c.vr * 0.7 * dt;
      dummy.position.set(c.x + Math.sin(t + c.ph) * 0.4, c.y, c.z);
      dummy.rotation.set(c.rx, c.ry, 0);
      dummy.updateMatrix();
      confetti.setMatrixAt(i, dummy.matrix);
    }
    confetti.instanceMatrix.needsUpdate = true;

    sparkles.rotation.y = t * 0.02;
    sparkles.material.size = 0.14 + Math.sin(t * 2) * 0.03;
    rose.position.x = Math.sin(t * 0.4) * 9;
    lav.position.y = Math.cos(t * 0.3) * 6;

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
})();
