/* Intro: premium WebGL gift box. Rounded glossy box, gold ribbons, satin bow, lid flies off with a burst of light */
(function () {
  const stage = document.getElementById('giftStage');
  if (!stage || !window.THREE) return;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.physicallyCorrectLights = false;
  stage.appendChild(renderer.domElement);
  stage.classList.add('webgl');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 2.5, 6.6);
  camera.lookAt(0, 1.0, 0);

  // ---- Studio environment for glossy reflections on the gold
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x3a2850, side: THREE.BackSide })));
  const panel = (color, w, h, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
  };
  panel(0xffffff, 14, 6, [0, 12, 4]);   // big top softbox
  panel(0xffe2b0, 6, 10, [10, 3, 4]);   // warm key
  panel(0xff8cc0, 6, 10, [-10, 2, 2]);  // pink fill
  panel(0xc9b6ff, 10, 4, [0, 2, -12]);  // lavender back
  panel(0xfff4dd, 8, 3, [0, -2, 12]);   // front bounce
  scene.environment = pmrem.fromScene(env, 0.03).texture;

  // ---- Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xfff0dc, 1.2); key.position.set(3, 6, 5); scene.add(key);
  const rimP = new THREE.PointLight(0xff6fae, 1.6, 15); rimP.position.set(-3.5, 2.5, -2.5); scene.add(rimP);
  const rimL = new THREE.PointLight(0xb79cff, 1.3, 15); rimL.position.set(3.5, 1.5, -3); scene.add(rimL);
  const inner = new THREE.PointLight(0xffd27a, 0, 8); inner.position.set(0, 1.6, 0); scene.add(inner);

  // ---- Helpers
  function roundedBox(w, h, d, r, b) {
    const s = new THREE.Shape();
    const W = w - 2 * b, D = d - 2 * b, x = -W / 2, y = -D / 2;
    s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.quadraticCurveTo(x + W, y, x + W, y + r);
    s.lineTo(x + W, y + D - r); s.quadraticCurveTo(x + W, y + D, x + W - r, y + D);
    s.lineTo(x + r, y + D); s.quadraticCurveTo(x, y + D, x, y + D - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 10 });
    g.rotateX(-Math.PI / 2); g.center();
    return g;
  }
  function canvasTex(size, draw) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    draw(c.getContext('2d'), size);
    return new THREE.CanvasTexture(c);
  }

  // Wrapping paper: rich rose with tone-on-tone dots and tiny gold stars
  const paper = canvasTex(256, (x, n) => {
    const g = x.createLinearGradient(0, 0, n, n);
    g.addColorStop(0, '#e23a7c'); g.addColorStop(1, '#c2185b');
    x.fillStyle = g; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = i * 64 + (j % 2 ? 32 : 0) + 16, cy = j * 64 + 32;
      x.fillStyle = 'rgba(255,170,205,.35)'; x.beginPath(); x.arc(cx, cy, 9, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,215,140,.85)'; x.beginPath(); x.arc(cx + 32, cy - 32, 3, 0, 7); x.fill();
    }
  });
  paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(1.3, 1.3);

  const boxMat = new THREE.MeshPhysicalMaterial({ map: paper, roughness: 0.38, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.8 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xf5cf7e, metalness: 0.75, roughness: 0.26, clearcoat: 0.8, emissive: 0x5a3a08, envMapIntensity: 2.2 });
  const satinMat = new THREE.MeshPhysicalMaterial({ color: 0xf8d996, metalness: 0.7, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, emissive: 0x4a3008, envMapIntensity: 2 });

  // ---- Gift model
  const gift = new THREE.Group();
  scene.add(gift);

  const BW = 1.6, BH = 1.35, LH = 0.36, LW = 1.76;
  const body = new THREE.Mesh(roundedBox(BW, BH, BW, 0.1, 0.06), boxMat);
  body.position.y = BH / 2; gift.add(body);
  const rb1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, BH - 0.02, BW + 0.025), goldMat); rb1.position.y = BH / 2; gift.add(rb1);
  const rb2 = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.025, BH - 0.02, 0.26), goldMat); rb2.position.y = BH / 2; gift.add(rb2);

  const lid = new THREE.Group();
  lid.position.y = BH + LH / 2 - 0.04;
  gift.add(lid);
  lid.add(new THREE.Mesh(roundedBox(LW, LH, LW, 0.1, 0.06), boxMat));
  const rl1 = new THREE.Mesh(new THREE.BoxGeometry(0.27, LH + 0.02, LW + 0.025), goldMat); lid.add(rl1);
  const rl2 = new THREE.Mesh(new THREE.BoxGeometry(LW + 0.025, LH + 0.02, 0.27), goldMat); lid.add(rl2);

  // Bow: four satin loops, a knot and two tails
  const bow = new THREE.Group(); bow.position.y = LH / 2; lid.add(bow);
  const loopGeo = new THREE.TorusGeometry(0.3, 0.075, 18, 64);
  for (let k = 0; k < 4; k++) {
    const arm = new THREE.Group(); arm.rotation.y = k * Math.PI / 2 + Math.PI / 4;
    const loop = new THREE.Mesh(loopGeo, satinMat);
    loop.position.set(0.3, 0.2, 0); loop.rotation.z = -0.65; loop.scale.set(1, 0.85, 1.9);
    arm.add(loop); bow.add(arm);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), satinMat);
  knot.scale.set(1, 0.8, 1); knot.position.y = 0.12; bow.add(knot);
  const tailGeo = new THREE.BoxGeometry(0.2, 0.025, 0.8);
  [-1, 1].forEach((s) => {
    const t = new THREE.Mesh(tailGeo, satinMat);
    t.position.set(s * 0.26, 0.02, 0.32); t.rotation.y = -s * 0.55; bow.add(t);
  });

  // Soft contact shadow
  const shadowTex = canvasTex(128, (x, n) => {
    const g = x.createRadialGradient(n / 2, n / 2, 4, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, n, n);
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.25; scene.add(shadow);

  // ---- Sparkles orbiting the gift
  const glowTex = canvasTex(64, (x, n) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,224,160,.9)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    x.fillStyle = g; x.fillRect(0, 0, n, n);
  });
  const NS = 140;
  const sPos = new Float32Array(NS * 3);
  for (let i = 0; i < NS; i++) {
    const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 1.2;
    sPos[i * 3] = Math.cos(a) * r; sPos[i * 3 + 1] = Math.random() * 2.8 - 0.2; sPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const sparkles = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.09, map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe3a6 }));
  scene.add(sparkles);

  // ---- Opening effects
  const burstGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  burstGlow.position.set(0, BH, 0); burstGlow.scale.setScalar(0.01); scene.add(burstGlow);

  const NB = 160;
  const bPos = new Float32Array(NB * 3), bVel = [];
  for (let i = 0; i < NB; i++) {
    bPos[i * 3 + 1] = BH;
    const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 3;
    bVel.push(new THREE.Vector3(Math.cos(a) * sp * 0.45, 2.5 + Math.random() * 3.5, Math.sin(a) * sp * 0.45));
  }
  const bGeo = new THREE.BufferGeometry(); bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  const burst = new THREE.Points(bGeo, new THREE.PointsMaterial({ size: 0.14, map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff0c8, opacity: 0 }));
  scene.add(burst);

  // ---- Interaction: hover tilt
  let tx = 0, ty = 0, cx = 0, cy = 0;
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  stage.addEventListener('pointerleave', () => { tx = 0; ty = 0; });

  // ---- Sizing
  function resize() {
    const s = stage.clientWidth || 300;
    renderer.setSize(s, s, false);
    camera.aspect = 1; camera.updateProjectionMatrix();
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);

  // ---- Animation
  let openT = -1, running = true, spin = 0;
  const clock = new THREE.Clock();
  const ease = (p) => 1 - Math.pow(1 - Math.min(Math.max(p, 0), 1), 3);

  function tick() {
    if (!running) return;
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;

    spin += dt * (openT < 0 ? 0.55 : 0.2);
    gift.rotation.y = spin + cx * 0.6;
    gift.rotation.x = 0.06 + cy * 0.12;
    gift.position.y = Math.sin(t * 1.6) * 0.08;
    shadow.scale.setScalar(1 - Math.sin(t * 1.6) * 0.06);
    bow.rotation.y = Math.sin(t * 2) * 0.05;
    sparkles.rotation.y = -t * 0.25;
    sparkles.material.size = 0.08 + Math.sin(t * 3) * 0.02;

    if (openT >= 0) {
      openT += dt;
      const o = openT;
      // anticipation shake
      gift.rotation.z = o < 0.35 ? Math.sin(o * 60) * 0.06 * (1 - o / 0.35) : 0;
      // lid flies off
      const p = ease((o - 0.3) / 0.9);
      lid.position.y = BH + LH / 2 - 0.04 + p * 4.2;
      lid.position.x = p * 0.6;
      lid.rotation.set(-p * 0.9, p * 1.4, p * 0.7);
      // light bursts from inside
      const g = ease((o - 0.3) / 0.7);
      burstGlow.material.opacity = Math.min(1, g * 1.4) * (o > 1.1 ? Math.max(0, 1 - (o - 1.1) / 0.8) : 1);
      burstGlow.scale.setScalar(0.01 + g * 6);
      inner.intensity = g * 4;
      if (o > 0.35) {
        burst.material.opacity = Math.max(0, 1 - (o - 0.35) / 1.5);
        const arr = bGeo.attributes.position.array;
        for (let i = 0; i < NB; i++) {
          bVel[i].y -= dt * 3;
          arr[i * 3] += bVel[i].x * dt; arr[i * 3 + 1] += bVel[i].y * dt; arr[i * 3 + 2] += bVel[i].z * dt;
        }
        bGeo.attributes.position.needsUpdate = true;
      }
      if (o > 3) { running = false; renderer.dispose(); }
    }
    renderer.render(scene, camera);
  }
  tick();

  window.gift3d = {
    open() { if (openT < 0) openT = 0; }
  };
})();
