/* Page interactions: intro, music, live stats, carousel, tilt, letter, cake */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fire = (opts) => window.confetti && window.confetti(Object.assign({ zIndex: 200, colors: ['#f5d08a', '#ff7eb3', '#b79cff', '#ffffff', '#ffd9e8'] }, opts));
  const canHover = window.matchMedia('(hover: hover)').matches;

  function bigBurst(duration = 1800) {
    fire({ particleCount: 140, spread: 100, startVelocity: 45, origin: { y: 0.6 } });
    const end = Date.now() + duration;
    (function frame() {
      fire({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } });
      fire({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  /* ================= MUSIC (Happy Birthday, synthesised) ================= */
  const F = { F2: 87.31, G2: 98.0, C3: 130.81, G3: 196.0, A3: 220.0, C4: 261.63, E4: 329.63,
    G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const SONG = [
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 1],
    ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]
  ];
  const BASS = ['C3', 'G2', 'G2', 'C3', 'C3', 'F2', 'G2', 'C3'];
  let actx, master, playing = false, loopTimer;
  const musicBtn = $('#musicBtn');

  function initAudio() {
    if (actx) return;
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain(); master.gain.value = 0;
    const delay = actx.createDelay(); delay.delayTime.value = 0.24;
    const fb = actx.createGain(); fb.gain.value = 0.3;
    const wet = actx.createGain(); wet.gain.value = 0.3;
    master.connect(actx.destination);
    master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(actx.destination);
  }
  function tone(freq, start, dur, vol, type) {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0005, start + dur * 1.6 + 0.3);
    o.connect(g); g.connect(master);
    o.start(start); o.stop(start + dur * 1.6 + 0.35);
  }
  function playSong() {
    const beat = 0.46;
    const t0 = actx.currentTime + 0.1;
    let t = t0;
    for (const [n, d] of SONG) {
      tone(F[n], t, d * beat, 0.16, 'triangle');
      tone(F[n] * 2, t, d * beat * 0.5, 0.035, 'sine');
      t += d * beat;
    }
    BASS.forEach((n, i) => {
      const s = t0 + beat * (1 + i * 3);
      tone(F[n], s, beat * 2.6, 0.09, 'sine');
      tone(F[n] * 1.5, s, beat * 2.6, 0.04, 'sine');
    });
    loopTimer = setTimeout(() => { if (playing) playSong(); }, (t - actx.currentTime + 1.6) * 1000);
  }
  function startMusic() {
    initAudio();
    if (actx.state === 'suspended') actx.resume();
    if (playing) return;
    playing = true;
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.linearRampToValueAtTime(0.9, actx.currentTime + 0.4);
    playSong();
    musicBtn.classList.add('playing');
  }
  function stopMusic() {
    if (!actx) return;
    playing = false;
    clearTimeout(loopTimer);
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.linearRampToValueAtTime(0, actx.currentTime + 0.3);
    musicBtn.classList.remove('playing');
  }
  musicBtn.addEventListener('click', () => (playing ? stopMusic() : startMusic()));

  /* ================= INTRO ================= */
  const intro = $('#intro'), gift = $('#giftStage');
  let opened = false;
  function openGift() {
    if (opened) return;
    opened = true;
    if (window.gift3d) window.gift3d.open();
    startMusic();
    setTimeout(() => { bigBurst(1500); window.bgBoost && window.bgBoost(); }, 650);
    setTimeout(() => {
      intro.classList.add('hide');
      document.body.classList.remove('locked');
      $$('#hero .reveal').forEach((el, i) => setTimeout(() => el.classList.add('in'), 200 + i * 220));
    }, 1700);
  }
  gift.addEventListener('click', openGift);
  gift.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(); } });
  $('#openBtn').addEventListener('click', openGift);

  /* ================= TOPBAR ================= */
  const topbar = $('.topbar');
  window.addEventListener('scroll', () => topbar.classList.toggle('scrolled', window.scrollY > 40), { passive: true });

  /* ================= REVEAL ON SCROLL ================= */
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
      setTimeout(() => { e.target.style.transitionDelay = ''; }, 1400);
    });
  }, { threshold: 0.15 });
  $$('.reveal').filter((el) => !el.closest('#hero')).forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 0.08 + 's';
    io.observe(el);
  });

  /* ================= HERO 3D PARALLAX ================= */
  const hero = $('#heroContent');
  let hx = 0, hy = 0, htx = 0, hty = 0;
  window.addEventListener('pointermove', (e) => {
    htx = (e.clientX / window.innerWidth - 0.5) * 2;
    hty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
  window.addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    htx = Math.max(-1, Math.min(1, e.gamma / 30));
    hty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  });
  (function heroLoop() {
    hx += (htx - hx) * 0.06; hy += (hty - hy) * 0.06;
    hero.style.transform = `rotateY(${hx * 10}deg) rotateX(${-hy * 8}deg)`;
    requestAnimationFrame(heroLoop);
  })();

  /* ================= LIVE STATS ================= */
  const DOB = new Date(1997, 10, 28, 0, 0, 0); // 28 Nov 1997
  const fmt = (n) => n.toLocaleString('en-IN');
  const pad = (n) => String(n).padStart(2, '0');
  const el = { y: $('#sYears'), mo: $('#sMonths'), d: $('#sDays'), h: $('#sHours'), mi: $('#sMins'), s: $('#sSecs'), cd: $('#countdown') };

  function updateStats() {
    const now = new Date();
    const ms = now - DOB;
    const hadBday = now.getMonth() > 10 || (now.getMonth() === 10 && now.getDate() >= 28);
    const years = now.getFullYear() - DOB.getFullYear() - (hadBday ? 0 : 1);
    const months = (now.getFullYear() - DOB.getFullYear()) * 12 + (now.getMonth() - 10) - (now.getDate() < 28 ? 1 : 0);
    el.y.textContent = years;
    el.mo.textContent = fmt(months);
    el.d.textContent = fmt(Math.floor(ms / 864e5));
    el.h.textContent = fmt(Math.floor(ms / 36e5));
    el.mi.textContent = fmt(Math.floor(ms / 6e4));
    el.s.textContent = fmt(Math.floor(ms / 1e3));

    const isToday = now.getMonth() === 10 && now.getDate() === 28;
    if (isToday) {
      el.cd.innerHTML = `🎉 <strong>It's today!</strong> Happy ${years}th birthday, Richa. The whole day belongs to you.`;
    } else {
      let next = new Date(now.getFullYear(), 10, 28);
      if (next <= now) next = new Date(now.getFullYear() + 1, 10, 28);
      const diff = next - now;
      const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
      el.cd.innerHTML = `Countdown to birthday #${years + 1}: <span class="cd">${d}d ${pad(h)}:${pad(m)}:${pad(s)}</span>`;
    }
  }
  updateStats();
  setInterval(updateStats, 1000);

  /* ================= 3D CAROUSEL ================= */
  const scene = $('#carouselScene'), car = $('#carousel');
  const figs = [...car.children], N = figs.length;
  let R = 0, ang = 0, v = 0.15, drag = false, lx = 0, moved = 0;
  function layout() {
    const w = figs[0].offsetWidth;
    R = Math.round(w / 2 / Math.tan(Math.PI / N)) + 28;
    figs.forEach((f, i) => { f.style.transform = `rotateY(${(i * 360) / N}deg) translateZ(${R}px)`; });
  }
  layout();
  window.addEventListener('resize', layout);
  scene.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; moved = 0; });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - lx; lx = e.clientX;
    moved += Math.abs(dx);
    v = dx * 0.3; ang += v;
  });
  window.addEventListener('pointerup', () => { drag = false; });
  window.addEventListener('pointercancel', () => { drag = false; });
  (function carLoop() {
    if (!drag) { v += (0.15 - v) * 0.025; ang += v; }
    car.style.transform = `translateZ(${-R}px) rotateY(${ang}deg)`;
    requestAnimationFrame(carLoop);
  })();

  // Lightbox
  const lb = $('#lightbox'), lbImg = $('img', lb);
  figs.forEach((f) => f.addEventListener('click', () => {
    if (moved > 8) return;
    const img = $('img', f);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lb.classList.add('show'); lb.setAttribute('aria-hidden', 'false');
  }));
  lb.addEventListener('click', () => { lb.classList.remove('show'); lb.setAttribute('aria-hidden', 'true'); });

  /* ================= TILT CARDS ================= */
  if (canHover) {
    $$('.tilt').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-py * 14}deg) rotateY(${px * 16}deg) translateZ(12px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ================= LETTER FLIP ================= */
  const flip = $('#flipCard');
  function toggleFlip() {
    const open = flip.classList.toggle('open');
    flip.setAttribute('aria-label', open ? 'Close the letter' : 'Open the letter');
    if (open) {
      const r = flip.getBoundingClientRect();
      fire({ particleCount: 60, spread: 70, shapes: ['circle'], scalar: 0.9,
        origin: { x: (r.left + r.width / 2) / window.innerWidth, y: Math.min(0.9, (r.top + 60) / window.innerHeight) } });
    }
  }
  flip.addEventListener('click', toggleFlip);
  flip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFlip(); } });

  /* ================= CAKE ================= */
  const blowBtn = $('#blowBtn'), wishMsg = $('#wishMsg');
  blowBtn.addEventListener('click', () => {
    if (!window.cake3d) return;
    if (window.cake3d.lit) {
      window.cake3d.blow();
      blowBtn.disabled = true;
      setTimeout(() => {
        bigBurst(2200);
        window.bgBoost && window.bgBoost();
        wishMsg.classList.add('show');
        blowBtn.textContent = 'Light them again 🕯️';
        blowBtn.disabled = false;
      }, 700);
    } else {
      window.cake3d.relight();
      wishMsg.classList.remove('show');
      blowBtn.textContent = 'Blow the candles 🌬️';
    }
  });

  /* ================= FINALE ================= */
  $('#celebrateBtn').addEventListener('click', () => { bigBurst(2500); window.bgBoost && window.bgBoost(); startMusic(); });
})();
