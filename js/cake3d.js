/* Interactive 3D birthday cake with 29 candles */
(function () {
  if (!window.THREE) return;
  const stage = document.getElementById('cakeStage');
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.75 : 2));
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  // ---- Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xfff4e6, 0.9); key.position.set(4, 8, 6); scene.add(key);
  const rim = new THREE.PointLight(0xff7eb3, 1.2, 20); rim.position.set(-5, 3, -4); scene.add(rim);
  const rim2 = new THREE.PointLight(0xb79cff, 0.9, 20); rim2.position.set(5, 2, -3); scene.add(rim2);
  const candleLight = new THREE.PointLight(0xffa040, 1.8, 7, 1.5); candleLight.position.set(0, 3.9, 0); scene.add(candleLight);

  const cake = new THREE.Group();
  scene.add(cake);

  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.05 }, o));
  const goldMat = std(0xf5d08a, { metalness: 0.95, roughness: 0.2, emissive: 0x3a2506 });
  const creamMat = std(0xfffaf0, { roughness: 0.35 });

  // ---- Fake soft shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sx = sc.getContext('2d');
  const sg = sx.createRadialGradient(64, 64, 10, 64, 64, 64);
  sg.addColorStop(0, 'rgba(0,0,0,.6)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.01;
  scene.add(shadow);

  // ---- Plate
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.55, 0.12, 72), std(0xf3eef8, { metalness: 0.4, roughness: 0.25 }));
  plate.position.y = 0.06; cake.add(plate);
  const plateRim = new THREE.Mesh(new THREE.TorusGeometry(2.68, 0.045, 12, 96), goldMat);
  plateRim.rotation.x = Math.PI / 2; plateRim.position.y = 0.12; cake.add(plateRim);

  // ---- Tiers
  const tiers = [
    { r: 2.0, h: 1.1, color: 0xf7c6d6 },
    { r: 1.45, h: 0.95, color: 0xfff1e0 },
    { r: 1.0, h: 0.8, color: 0xf4a7c1 }
  ];
  let y = 0.12;
  const dripGeoCache = {};
  tiers.forEach((t, idx) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, t.h, 72), std(t.color, { roughness: 0.6 }));
    body.position.y = y + t.h / 2; cake.add(body);
    const top = y + t.h;

    // frosting cap + rolled edge
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(t.r + 0.03, t.r + 0.03, 0.08, 72), creamMat);
    cap.position.y = top; cake.add(cap);
    const edge = new THREE.Mesh(new THREE.TorusGeometry(t.r, 0.075, 12, 96), creamMat);
    edge.rotation.x = Math.PI / 2; edge.position.y = top; cake.add(edge);

    // drips
    const nDrips = Math.round(t.r * 14);
    for (let k = 0; k < nDrips; k++) {
      const a = (k / nDrips) * Math.PI * 2 + Math.random() * 0.1;
      const len = 0.12 + Math.random() * (t.h * 0.45);
      const keyL = len.toFixed(2);
      const g = dripGeoCache[keyL] || (dripGeoCache[keyL] = new THREE.CylinderGeometry(0.065, 0.065, len, 10));
      const d = new THREE.Mesh(g, creamMat);
      const rr = t.r + 0.01;
      d.position.set(Math.cos(a) * rr, top - len / 2, Math.sin(a) * rr);
      cake.add(d);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), creamMat);
      tip.position.set(Math.cos(a) * rr, top - len, Math.sin(a) * rr);
      cake.add(tip);
    }

    // gold pearls at base
    const nP = Math.round(t.r * 26);
    const pearlGeo = new THREE.SphereGeometry(0.055, 10, 8);
    for (let k = 0; k < nP; k++) {
      const a = (k / nP) * Math.PI * 2;
      const p = new THREE.Mesh(pearlGeo, goldMat);
      p.position.set(Math.cos(a) * (t.r + 0.03), y + 0.06, Math.sin(a) * (t.r + 0.03));
      cake.add(p);
    }

    // little sugar roses on the middle tier ledge
    if (idx === 1) {
      const roseMat = std(0xff5f9e, { roughness: 0.4 });
      const leafMat = std(0x6fbf73, { roughness: 0.5 });
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + 0.3;
        const rose = new THREE.Mesh(new THREE.TorusKnotGeometry(0.08, 0.04, 40, 8, 2, 3), roseMat);
        rose.position.set(Math.cos(a) * 1.22, top + 0.1, Math.sin(a) * 1.22);
        cake.add(rose);
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), leafMat);
        leaf.scale.set(1.6, 0.4, 0.8);
        leaf.position.set(Math.cos(a + 0.12) * 1.3, top + 0.05, Math.sin(a + 0.12) * 1.3);
        cake.add(leaf);
      }
    }
    y = top;
  });
  const cakeTop = y + 0.04;

  // sprinkles on top tier
  const sprinkleGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.08, 6);
  const sprinkleCols = [0xf5d08a, 0xff5f9e, 0xb79cff, 0xffffff, 0x7fd6ff];
  for (let k = 0; k < 90; k++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.92;
    const s = new THREE.Mesh(sprinkleGeo, std(sprinkleCols[k % sprinkleCols.length], { roughness: 0.3 }));
    s.position.set(Math.cos(a) * r, cakeTop + 0.005, Math.sin(a) * r);
    s.rotation.set(Math.PI / 2, 0, Math.random() * Math.PI);
    cake.add(s);
  }

  // ---- Candles (29 = 1 + 10 + 18)
  const stripe = document.createElement('canvas'); stripe.width = stripe.height = 64;
  const st = stripe.getContext('2d');
  st.fillStyle = '#fff6ea'; st.fillRect(0, 0, 64, 64);
  st.strokeStyle = '#ff5f9e'; st.lineWidth = 10;
  for (let i = -64; i < 128; i += 22) { st.beginPath(); st.moveTo(i, 64); st.lineTo(i + 64, 0); st.stroke(); }
  const stripeTex = new THREE.CanvasTexture(stripe);
  stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping; stripeTex.repeat.set(1, 2);
  const candleMat = std(0xffffff, { map: stripeTex, roughness: 0.4 });
  const candleGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.42, 14);
  const wickGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6);
  const wickMat = std(0x222222);

  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  const gx = gc.getContext('2d');
  const gg = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gg.addColorStop(0, 'rgba(255,240,200,1)'); gg.addColorStop(0.3, 'rgba(255,170,60,.6)'); gg.addColorStop(1, 'rgba(255,120,20,0)');
  gx.fillStyle = gg; gx.fillRect(0, 0, 64, 64);
  const glowTex = new THREE.CanvasTexture(gc);

  const flameGeo = new THREE.SphereGeometry(0.045, 12, 10);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffe08a });
  const flames = [];
  const positions = [[0, 0]];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; positions.push([Math.cos(a) * 0.44, Math.sin(a) * 0.44]); }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + 0.17; positions.push([Math.cos(a) * 0.8, Math.sin(a) * 0.8]); }

  positions.forEach(([px, pz]) => {
    const c = new THREE.Mesh(candleGeo, candleMat); c.position.set(px, cakeTop + 0.21, pz); cake.add(c);
    const w = new THREE.Mesh(wickGeo, wickMat); w.position.set(px, cakeTop + 0.45, pz); cake.add(w);
    const fg = new THREE.Group(); fg.position.set(px, cakeTop + 0.52, pz);
    const core = new THREE.Mesh(flameGeo, flameMat); core.scale.set(1, 2, 1); fg.add(core);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.set(0.42, 0.55, 1); fg.add(glow);
    fg.userData = { ph: Math.random() * 10, life: 1, target: 1 };
    cake.add(fg); flames.push(fg);
  });

  // ---- Smoke
  const smc = document.createElement('canvas'); smc.width = smc.height = 64;
  const smx = smc.getContext('2d');
  const smg = smx.createRadialGradient(32, 32, 0, 32, 32, 32);
  smg.addColorStop(0, 'rgba(220,215,230,.55)'); smg.addColorStop(1, 'rgba(220,215,230,0)');
  smx.fillStyle = smg; smx.fillRect(0, 0, 64, 64);
  const smokeTex = new THREE.CanvasTexture(smc);
  const smokes = [];
  function puff(pos) {
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.8 }));
      s.position.copy(pos); s.position.y += i * 0.05; s.scale.setScalar(0.15);
      s.userData = { life: 0, delay: i * 0.15, vx: (Math.random() - 0.5) * 0.2 };
      cake.add(s); smokes.push(s);
    }
  }

  // ---- Controls (drag to rotate)
  let rotY = 0.4, vel = 0.004, dragging = false, lastX = 0;
  stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    vel = dx * 0.006; rotY += vel;
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  // ---- Sizing
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    const far = camera.aspect < 0.8 ? 12.5 : camera.aspect < 1.2 ? 10.5 : 9;
    camera.position.set(0, 4.4, far);
    camera.lookAt(0, 1.75, 0);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ---- Public API
  let lit = true;
  window.cake3d = {
    blow() {
      if (!lit) return false;
      lit = false;
      flames.forEach((f, i) => {
        setTimeout(() => {
          f.userData.target = 0;
          const p = new THREE.Vector3(); p.copy(f.position);
          puff(p);
        }, Math.random() * 450);
      });
      return true;
    },
    relight() {
      lit = true;
      flames.forEach((f, i) => setTimeout(() => { f.userData.target = 1; }, i * 40));
    },
    get lit() { return lit; }
  };

  // ---- Render only while on screen
  const clock = new THREE.Clock();
  let visible = false;
  new IntersectionObserver((ents) => { visible = ents[0].isIntersecting; if (visible) clock.getDelta(); }, { rootMargin: '100px' }).observe(stage);

  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (!dragging) { vel += (0.004 - vel) * 0.03; rotY += vel; }
    cake.rotation.y = rotY;
    cake.position.y = Math.sin(t * 1.2) * 0.04;

    let litSum = 0;
    flames.forEach((f) => {
      const u = f.userData;
      u.life += (u.target - u.life) * (u.target ? 0.08 : 0.25);
      const flick = 1 + Math.sin(t * 18 + u.ph) * 0.08 + Math.sin(t * 31 + u.ph * 2) * 0.05;
      f.scale.set(u.life * (2 - flick), u.life * flick, u.life * (2 - flick));
      f.visible = u.life > 0.02;
      litSum += u.life;
    });
    candleLight.intensity = (litSum / flames.length) * (1.6 + Math.sin(t * 20) * 0.15);

    for (let i = smokes.length - 1; i >= 0; i--) {
      const s = smokes[i], u = s.userData;
      if (u.delay > 0) { u.delay -= dt; continue; }
      u.life += dt;
      s.position.y += dt * 0.55;
      s.position.x += u.vx * dt;
      s.scale.setScalar(0.15 + u.life * 0.35);
      s.material.opacity = Math.max(0, 0.8 - u.life * 0.4);
      if (u.life > 2) { cake.remove(s); s.material.dispose(); smokes.splice(i, 1); }
    }

    renderer.render(scene, camera);
  }
  tick();
})();
