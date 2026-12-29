/**
 * StarWarp: Multiples Run — Three.js 3D Space Runner Engine
 * Optimized for iPad Safari (WebGL 1+2, capped pixelRatio, zero shadow maps,
 * pooled particles, smooth swipe/tap/button/keyboard controls).
 */
(function () {
  const cfg = window.STARWARP_CONFIG;
  const shipsApi = window.STARWARP_SHIPS;
  const audio = window.STARWARP_AUDIO;

  const LANE_W = cfg.LANE_WIDTH;
  const LANE_X = [-LANE_W, 0, LANE_W];
  const SPAWN_Z = cfg.GATE_SPAWN_Z;

  function makeVortexTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const cx = 128;
    const cy = 128;

    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 126);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.22, 'rgba(56, 189, 248, 0.92)');
    grad.addColorStop(0.55, 'rgba(14, 116, 144, 0.85)');
    grad.addColorStop(0.82, 'rgba(12, 74, 110, 0.55)');
    grad.addColorStop(1, 'rgba(4, 8, 26, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.save();
    ctx.translate(cx, cy);
    for (let arm = 0; arm < 5; arm++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      for (let t = 0; t < 40; t++) {
        const angle = t * 0.14;
        const r = 10 + t * 2.75;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(224, 242, 254, 0.72)' : 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeNumberTexture(value, stateColor) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    // High-contrast circular core badge so numbers pop cleanly against swirling vortex
    const bg = ctx.createRadialGradient(128, 128, 18, 128, 128, 96);
    bg.addColorStop(0, 'rgba(4, 10, 28, 0.94)');
    bg.addColorStop(0.75, 'rgba(8, 24, 54, 0.88)');
    bg.addColorStop(1, 'rgba(8, 24, 54, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 96, 0, Math.PI * 2);
    ctx.fill();

    const text = String(value);
    const fontSize = text.length >= 3 ? 98 : 124;
    ctx.font = `900 ${fontSize}px "Arial Rounded MT Bold", "SF Pro Rounded", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = 14;
    ctx.strokeStyle = stateColor || '#083344';
    ctx.strokeText(text, 128, 134);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 128, 134);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makePlanetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#0f3d5e');
    grad.addColorStop(0.22, '#1d6f8a');
    grad.addColorStop(0.38, '#e2b07e');
    grad.addColorStop(0.5, '#0e7490');
    grad.addColorStop(0.68, '#fb923c');
    grad.addColorStop(0.84, '#1e3a5f');
    grad.addColorStop(1, '#091529');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);

    // Subtle banded clouds
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.12)';
      ctx.fillRect(0, i * 8, 256, 3 + (i % 3));
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeNebulaSkyTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#030714';
    ctx.fillRect(0, 0, 512, 256);

    const clouds = [
      { x: 110, y: 110, r: 150, col: 'rgba(14, 116, 144, 0.34)' },
      { x: 370, y: 80, r: 140, col: 'rgba(37, 99, 235, 0.28)' },
      { x: 260, y: 155, r: 170, col: 'rgba(2, 132, 199, 0.22)' },
      { x: 430, y: 150, r: 120, col: 'rgba(234, 88, 12, 0.16)' },
      { x: 60, y: 175, r: 110, col: 'rgba(20, 184, 166, 0.2)' },
    ];
    clouds.forEach((cl) => {
      const g = ctx.createRadialGradient(cl.x, cl.y, 10, cl.x, cl.y, cl.r);
      g.addColorStop(0, cl.col);
      g.addColorStop(1, 'rgba(3, 7, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeChevronTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(22, 92);
    ctx.lineTo(64, 38);
    ctx.lineTo(106, 92);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  class StarWarpEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.cb = callbacks || {};
      this.mode = 'hangar'; // 'hangar' | 'playing' | 'gameover'
      this.selectedShipNum = 2;
      this.lane = 1; // 0 left, 1 center, 2 right
      this.shipX = 0;
      this.shipBank = 0;
      this.shipPitch = 0;
      this.lives = cfg.MAX_LIVES;
      this.score = 0;
      this.step = 1;
      this.correctCount = 0;
      this.attempts = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.speed = cfg.BASE_SPEED;
      this.tier = 1;
      this.startTimeMs = 0;
      this.lastCorrectLane = -1;
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.shieldFlash = 0;
      this.shieldFlashColor = 0x22d3ee;
      this.hitFlash = 0;
      this.fovPunch = 0;
      this.elapsed = 0;
      this.lastFrame = performance.now();
      this.activeWave = null;
      this.waveDelay = 0;
      this.rafId = null;
      this.burstParticles = [];
      this.shockwaves = [];

      this._initRenderer();
      this._initScene();
      this._bindResize();
      this.setShip(this.selectedShipNum);
      this._startLoop();
    }

    _initRenderer() {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.MAX_PIXEL_RATIO));
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      this.renderer.setClearColor(0x030714, 1);

      this.canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }

    _initScene() {
      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x04091b, 0.0085);

      this.camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        260
      );

      // Lighting tailored for vibrant, readable ships without heavy shadow maps
      const hemi = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 1.15);
      this.scene.add(hemi);

      const key = new THREE.DirectionalLight(0xfff7ed, 1.45);
      key.position.set(10, 18, 12);
      this.scene.add(key);

      const rim = new THREE.DirectionalLight(0x38bdf8, 0.95);
      rim.position.set(-14, 6, -18);
      this.scene.add(rim);

      // Shared procedural textures
      this.vortexTex = makeVortexTexture();
      this.chevronTex = makeChevronTexture();

      // Nebula sky backdrop dome
      const skyGeo = new THREE.SphereGeometry(185, 20, 14);
      const skyMat = new THREE.MeshBasicMaterial({
        map: makeNebulaSkyTexture(),
        side: THREE.BackSide,
        fog: false,
      });
      this.skyDome = new THREE.Mesh(skyGeo, skyMat);
      this.scene.add(this.skyDome);

      // Distant ringed gas giant
      const planetGroup = new THREE.Group();
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(14, 22, 16),
        new THREE.MeshPhongMaterial({
          map: makePlanetTexture(),
          shininess: 18,
          fog: false,
        })
      );
      planetGroup.add(planet);

      const planetRing = new THREE.Mesh(
        new THREE.RingGeometry(18, 28, 40),
        new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.32,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      planetRing.rotation.x = Math.PI / 2.4;
      planetRing.rotation.y = 0.25;
      planetGroup.add(planetRing);
      planetGroup.position.set(42, 26, -142);
      this.planetGroup = planetGroup;
      this.scene.add(planetGroup);

      // Small ice moon on upper left
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(6.5, 16, 12),
        new THREE.MeshPhongMaterial({
          color: 0xe2e8f0,
          emissive: 0x0c4a6e,
          emissiveIntensity: 0.35,
          fog: false,
        })
      );
      moon.position.set(-46, 22, -135);
      this.scene.add(moon);

      // Twinkling starfield points
      const starCount = 420;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 140;
        starPos[i * 3 + 1] = Math.random() * 68 - 16;
        starPos[i * 3 + 2] = -Math.random() * 165 + 15;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      this.stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          color: 0xe0f2fe,
          size: 0.55,
          transparent: true,
          opacity: 0.9,
          fog: false,
        })
      );
      this.scene.add(this.stars);

      // Warp speed streaks (lines)
      const streakCount = 48;
      this.streaks = [];
      const streakGeo = new THREE.BoxGeometry(0.06, 0.06, 4.5);
      const streakMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.52,
      });
      for (let i = 0; i < streakCount; i++) {
        const m = new THREE.Mesh(streakGeo, streakMat);
        const side = i % 2 === 0 ? -1 : 1;
        m.position.set(
          side * (8 + Math.random() * 22),
          (Math.random() - 0.25) * 20,
          -Math.random() * 140 + 10
        );
        this.scene.add(m);
        this.streaks.push(m);
      }

      // 3-Lane energy highway rails + scrolling chevron floor markers
      this.trackGroup = new THREE.Group();
      const railGeo = new THREE.BoxGeometry(0.11, 0.08, 160);
      const railMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.48,
      });
      const outerRailMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.42,
      });

      [-LANE_W * 1.5, -LANE_W * 0.5, LANE_W * 0.5, LANE_W * 1.5].forEach((rx, idx) => {
        const isOuter = idx === 0 || idx === 3;
        const rail = new THREE.Mesh(railGeo, isOuter ? outerRailMat : railMat);
        rail.position.set(rx, -1.65, -62);
        this.trackGroup.add(rail);
      });

      // Floor plane with dark translucent depth so lanes pop cleanly
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(LANE_W * 3.15, 160),
        new THREE.MeshBasicMaterial({
          color: 0x06142e,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, -1.7, -62);
      this.trackGroup.add(floor);

      this.chevrons = [];
      const chevGeo = new THREE.PlaneGeometry(2.1, 2.1);
      const chevMat = new THREE.MeshBasicMaterial({
        map: this.chevronTex,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      });
      for (let z = -125; z <= 12; z += 13) {
        const row = new THREE.Group();
        LANE_X.forEach((lx) => {
          const ch = new THREE.Mesh(chevGeo, chevMat);
          ch.rotation.x = -Math.PI / 2;
          ch.position.set(lx, -1.62, 0);
          row.add(ch);
        });
        row.position.z = z;
        this.trackGroup.add(row);
        this.chevrons.push(row);
      }
      this.scene.add(this.trackGroup);

      // Decorative drifting low-poly asteroids well outside playable lanes
      this.asteroids = [];
      const astGeo = new THREE.DodecahedronGeometry(1.1, 0);
      const astMat = new THREE.MeshPhongMaterial({
        color: 0x475569,
        flatShading: true,
        shininess: 12,
      });
      for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(astGeo, astMat);
        const s = 0.7 + Math.random() * 1.9;
        m.scale.set(s, s * 0.85, s);
        const side = i % 2 === 0 ? -1 : 1;
        m.position.set(
          side * (11 + Math.random() * 19),
          (Math.random() - 0.35) * 14,
          -Math.random() * 135 - 5
        );
        m.userData = {
          rx: (Math.random() - 0.5) * 0.9,
          ry: (Math.random() - 0.5) * 0.9,
        };
        this.scene.add(m);
        this.asteroids.push(m);
      }

      // Hangar turntable ring shown on menu/ship select screen
      this.hangarRing = new THREE.Group();
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(3.25, 0.08, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
      );
      ringA.rotation.x = Math.PI / 2;
      this.hangarRing.add(ringA);
      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(2.65, 0.05, 8, 36),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.55 })
      );
      ringB.rotation.x = Math.PI / 2;
      this.hangarRing.add(ringB);
      this.hangarRing.position.set(0, -1.25, 0);
      this.scene.add(this.hangarRing);

      // Ship container
      this.shipContainer = new THREE.Group();
      this.scene.add(this.shipContainer);

      // Wormhole wave container
      this.waveGroup = new THREE.Group();
      this.scene.add(this.waveGroup);

      // Particle burst pool
      const pGeo = new THREE.OctahedronGeometry(0.22, 0);
      for (let i = 0; i < 42; i++) {
        const p = new THREE.Mesh(
          pGeo,
          new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0 })
        );
        p.visible = false;
        this.scene.add(p);
        this.burstParticles.push({
          mesh: p,
          vx: 0,
          vy: 0,
          vz: 0,
          life: 0,
          maxLife: 0.7,
        });
      }

      // Expanding shockwave rings
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.4, 0.14, 8, 28),
          new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0 })
        );
        ring.visible = false;
        this.scene.add(ring);
        this.shockwaves.push({ mesh: ring, life: 0, maxLife: 0.55 });
      }
    }

    _bindResize() {
      this._onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        this.camera.aspect = w / h;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.MAX_PIXEL_RATIO));
        this.renderer.setSize(w, h, false);
        this.camera.updateProjectionMatrix();
      };
      window.addEventListener('resize', this._onResize);
      window.addEventListener('orientationchange', () => setTimeout(this._onResize, 120));
    }

    setShip(shipNum) {
      this.selectedShipNum = shipNum;
      if (this.shipData) {
        this.shipContainer.remove(this.shipData.root);
      }
      this.shipData = shipsApi.buildShipMesh(shipNum);
      this.shipContainer.add(this.shipData.root);
      if (this.hangarRing && this.hangarRing.children[0]) {
        this.hangarRing.children[0].material.color.set(this.shipData.def.glow);
      }
    }

    setMode(mode) {
      this.mode = mode;
      if (mode === 'hangar') {
        this._clearWave();
        this.shipContainer.position.set(0, 0.25, 0);
        this.shipContainer.rotation.set(0.08, 0.35, 0);
        this.hangarRing.visible = true;
        this.trackGroup.visible = false;
      } else {
        this.hangarRing.visible = false;
        this.trackGroup.visible = true;
      }
    }

    startGame() {
      this.lane = 1;
      this.shipX = 0;
      this.shipBank = 0;
      this.shipPitch = 0;
      this.lives = cfg.MAX_LIVES;
      this.score = 0;
      this.step = 1;
      this.correctCount = 0;
      this.attempts = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.speed = cfg.BASE_SPEED;
      this.tier = 1;
      this.lastCorrectLane = -1;
      this.waveDelay = 0.45;
      this.startTimeMs = performance.now();
      this.setMode('playing');
      this._clearWave();
      this._spawnWave();
      this._emitHud();
    }

    moveLane(dir) {
      if (this.mode !== 'playing') return;
      const next = Math.max(0, Math.min(2, this.lane + dir));
      if (next !== this.lane) {
        this.lane = next;
        this.shipBank += dir * -0.22;
        audio.playShift(dir);
      }
    }

    setLaneDirect(laneIdx) {
      if (this.mode !== 'playing') return;
      const clamped = Math.max(0, Math.min(2, laneIdx));
      if (clamped !== this.lane) {
        const dir = clamped > this.lane ? 1 : -1;
        this.lane = clamped;
        this.shipBank += dir * -0.2;
        audio.playShift(dir);
      }
    }

    _clearWave() {
      if (!this.activeWave) return;
      this.activeWave.portals.forEach((p) => {
        if (p.labelTex) p.labelTex.dispose();
        if (p.labelMat) p.labelMat.dispose();
      });
      while (this.waveGroup.children.length > 0) {
        this.waveGroup.remove(this.waveGroup.children[0]);
      }
      this.activeWave = null;
    }

    _generateChoices(base, target) {
      const wrongs = new Set();
      const candidates = [
        target + base,
        target - base,
        target + 1,
        target - 1,
        target + 2,
        target - 2,
        target + 10,
        target - 10,
        target + Math.max(2, Math.floor(base / 2)),
        target - Math.max(2, Math.floor(base / 2)),
      ];

      // Digit swap distractor for 2-digit numbers (classic multiplication mix-up)
      if (target >= 12 && target <= 98) {
        const d1 = Math.floor(target / 10);
        const d2 = target % 10;
        if (d1 !== d2 && d2 > 0) candidates.push(d2 * 10 + d1);
      }

      // Shuffle candidates
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = candidates[i];
        candidates[i] = candidates[j];
        candidates[j] = tmp;
      }

      for (const c of candidates) {
        if (wrongs.size >= 2) break;
        if (c > 0 && c !== target && c % 1 === 0) {
          wrongs.add(c);
        }
      }
      // Safety fallback
      let offset = 3;
      while (wrongs.size < 2) {
        const val = target + offset;
        if (val !== target) wrongs.add(val);
        offset += 2;
      }

      // Choose lane avoiding repeating the exact same lane 3+ times straight
      let correctLane = Math.floor(Math.random() * 3);
      if (correctLane === this.lastCorrectLane && Math.random() < 0.7) {
        correctLane = (correctLane + 1 + Math.floor(Math.random() * 2)) % 3;
      }
      this.lastCorrectLane = correctLane;

      const wrongArr = Array.from(wrongs);
      const values = [0, 0, 0];
      let wi = 0;
      for (let i = 0; i < 3; i++) {
        values[i] = i === correctLane ? target : wrongArr[wi++];
      }
      return { values, correctLane };
    }

    _spawnWave() {
      this._clearWave();
      const base = this.selectedShipNum;
      const target = base * this.step;
      const { values, correctLane } = this._generateChoices(base, target);

      const waveHolder = new THREE.Group();
      waveHolder.position.set(0, 0.35, SPAWN_Z);

      const portals = [];
      for (let i = 0; i < 3; i++) {
        const pGroup = new THREE.Group();
        pGroup.position.set(LANE_X[i], 0, 0);

        // Swirling inner vortex
        const vortex = new THREE.Mesh(
          new THREE.PlaneGeometry(3.05, 3.05),
          new THREE.MeshBasicMaterial({
            map: this.vortexTex,
            transparent: true,
            opacity: 0.94,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        vortex.rotation.z = Math.random() * Math.PI * 2;
        pGroup.add(vortex);

        // Outer glowing energy frame torus
        const outerRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.32, 0.14, 10, 28),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        pGroup.add(outerRing);

        // Counter-rotating dashed accent ring
        const accentRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.52, 0.055, 6, 12),
          new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 })
        );
        accentRing.rotation.z = i * 0.9;
        pGroup.add(accentRing);

        // Huge floating high-contrast number sprite
        const labelTex = makeNumberTexture(values[i]);
        const labelMat = new THREE.MeshBasicMaterial({
          map: labelTex,
          transparent: true,
          depthTest: false,
        });
        const label = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), labelMat);
        label.position.set(0, 0, 0.25);
        label.renderOrder = 10;
        pGroup.add(label);

        waveHolder.add(pGroup);
        portals.push({
          group: pGroup,
          vortex,
          outerRing,
          accentRing,
          labelTex,
          labelMat,
          value: values[i],
          isCorrect: i === correctLane,
        });
      }

      this.waveGroup.add(waveHolder);
      this.activeWave = {
        holder: waveHolder,
        portals,
        target,
        correctLane,
        resolved: false,
      };
    }

    _spawnBurst(x, y, z, colorHex) {
      let used = 0;
      for (const p of this.burstParticles) {
        if (p.life <= 0 && used < 22) {
          p.life = p.maxLife;
          p.mesh.visible = true;
          p.mesh.position.set(x, y, z);
          p.mesh.material.color.setHex(colorHex);
          p.mesh.material.opacity = 1;
          const a = Math.random() * Math.PI * 2;
          const spd = 4 + Math.random() * 10;
          p.vx = Math.cos(a) * spd;
          p.vy = (Math.random() - 0.35) * 9;
          p.vz = (Math.random() - 0.5) * 8;
          used++;
        }
      }
      for (const sw of this.shockwaves) {
        if (sw.life <= 0) {
          sw.life = sw.maxLife;
          sw.mesh.visible = true;
          sw.mesh.position.set(x, y, z);
          sw.mesh.scale.set(0.4, 0.4, 0.4);
          sw.mesh.material.color.setHex(colorHex);
          sw.mesh.material.opacity = 0.95;
          break;
        }
      }
    }

    _resolveWave() {
      const wave = this.activeWave;
      if (!wave || wave.resolved) return;
      wave.resolved = true;

      const chosen = wave.portals[this.lane];
      const base = this.selectedShipNum;
      const target = wave.target;
      this.attempts += 1;

      if (chosen.isCorrect) {
        this.correctCount += 1;
        this.streak += 1;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;

        const gained = 100 + Math.min(this.streak - 1, 10) * 20 + (this.tier - 1) * 25;
        this.score += gained;
        this.step += 1;
        this.speed = Math.min(cfg.MAX_SPEED, cfg.BASE_SPEED + this.correctCount * cfg.SPEED_STEP);
        const newTier = Math.min(8, 1 + Math.floor(this.correctCount / 5));
        const leveledUp = newTier > this.tier;
        this.tier = newTier;

        this.shieldFlash = 0.45;
        this.shieldFlashColor = 0x34d399;
        this.fovPunch = 7.5;
        this._spawnBurst(this.shipX, 0.3, 0, 0x34d399);

        if (leveledUp) {
          audio.playTierUp();
        } else {
          audio.playCorrect(this.streak);
        }

        if (this.cb.onFeedback) {
          this.cb.onFeedback({
            type: leveledUp ? 'tier' : 'correct',
            text: leveledUp
              ? `WARP ${this.tier}! +${gained}`
              : `+${gained}  ${base} × ${this.step - 1} = ${target}`,
          });
        }
        this.waveDelay = 0.22;
      } else {
        this.lives = Math.max(0, this.lives - 1);
        this.streak = 0;
        this.shakeTime = 0.42;
        this.shakeMag = 0.45;
        this.shieldFlash = 0.6;
        this.shieldFlashColor = 0xf43f5e;
        this.hitFlash = 0.5;
        this._spawnBurst(this.shipX, 0.3, 0, 0xf43f5e);
        audio.playWrong();

        if (this.cb.onFeedback) {
          this.cb.onFeedback({
            type: 'wrong',
            text: `Answer: ${target}  (${base} × ${this.step})`,
          });
        }

        if (this.lives <= 0) {
          this._clearWave();
          this.mode = 'gameover';
          audio.playGameOver();
          const durationSec = Math.max(1, Math.round((performance.now() - this.startTimeMs) / 1000));
          const accuracy =
            this.attempts > 0 ? Math.round((this.correctCount / this.attempts) * 100) : 0;
          const summary = {
            ship: base,
            score: this.score,
            maxMultiple:
              this.correctCount > 0 ? `${base} × ${this.step - 1} = ${base * (this.step - 1)}` : `${base} × 0`,
            correctCount: this.correctCount,
            bestStreak: this.bestStreak,
            accuracy,
            durationSec,
          };
          this._emitHud();
          if (this.cb.onGameOver) this.cb.onGameOver(summary);
          return;
        }
        this.waveDelay = 0.52;
      }

      this._clearWave();
      this._emitHud();
    }

    _emitHud() {
      if (!this.cb.onHudUpdate) return;
      this.cb.onHudUpdate({
        base: this.selectedShipNum,
        step: this.step,
        prevMultiple: this.step > 1 ? this.selectedShipNum * (this.step - 1) : 0,
        score: this.score,
        lives: this.lives,
        maxLives: cfg.MAX_LIVES,
        streak: this.streak,
        tier: this.tier,
        speedKmh: Math.round(this.speed * 42),
      });
    }

    _updateCamera(dt) {
      const aspect = this.camera.aspect || 1.3;
      if (this.mode === 'hangar') {
        const isNarrow = aspect < 1.05;
        const dist = isNarrow ? 9.6 : 7.6;
        const targetPos = new THREE.Vector3(
          Math.sin(this.elapsed * 0.25) * 0.7,
          isNarrow ? 3.2 : 2.35,
          dist
        );
        this.camera.position.lerp(targetPos, Math.min(1, dt * 4));
        this.camera.lookAt(0, -0.35, 0);
        this.camera.fov += (50 - this.camera.fov) * Math.min(1, dt * 5);
        this.camera.updateProjectionMatrix();
        return;
      }

      // Playing / Gameover chase view optimized for both iPad landscape & portrait
      const isNarrow = aspect < 1.05;
      const baseFov = isNarrow ? 72 : 58;
      this.fovPunch = Math.max(0, this.fovPunch - dt * 16);
      const speedFovBoost = ((this.speed - cfg.BASE_SPEED) / (cfg.MAX_SPEED - cfg.BASE_SPEED)) * 7;
      const targetFov = baseFov + speedFovBoost + this.fovPunch;
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();

      let sx = 0;
      let sy = 0;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        sx = (Math.random() - 0.5) * this.shakeMag;
        sy = (Math.random() - 0.5) * this.shakeMag;
      }

      const camZ = isNarrow ? 12.8 : 9.6;
      const camY = isNarrow ? 5.8 : 4.45;
      this.camera.position.x += (this.shipX * 0.58 - this.camera.position.x) * Math.min(1, dt * 7);
      this.camera.position.y += (camY - this.camera.position.y) * Math.min(1, dt * 6);
      this.camera.position.z += (camZ - this.camera.position.z) * Math.min(1, dt * 6);
      this.camera.position.x += sx;
      this.camera.position.y += sy;
      this.camera.lookAt(this.shipX * 0.42, -0.45, -22);
    }

    _updateShip(dt) {
      if (!this.shipData) return;
      const speedNorm = (this.speed - cfg.BASE_SPEED) / (cfg.MAX_SPEED - cfg.BASE_SPEED);

      if (this.mode === 'hangar') {
        this.shipContainer.position.y = 0.25 + Math.sin(this.elapsed * 2.2) * 0.18;
        this.shipContainer.rotation.y += dt * 0.55;
        this.shipContainer.rotation.z = Math.sin(this.elapsed * 1.4) * 0.06;
        this.hangarRing.rotation.z -= dt * 0.35;
      } else {
        const targetX = LANE_X[this.lane];
        const dx = targetX - this.shipX;
        this.shipX += dx * Math.min(1, dt * 11.5);
        this.shipBank += (Math.max(-0.55, Math.min(0.55, -dx * 0.2)) - this.shipBank) * Math.min(1, dt * 9);
        this.shipPitch = Math.sin(this.elapsed * 3.4) * 0.035 + speedNorm * -0.05;

        this.shipContainer.position.set(
          this.shipX,
          0.12 + Math.sin(this.elapsed * 3.8) * 0.11,
          0
        );
        this.shipContainer.rotation.set(this.shipPitch, -dx * 0.045, this.shipBank);
      }

      // Thruster flicker
      const flicker = 0.85 + Math.sin(this.elapsed * 38) * 0.18;
      const lengthBoost = this.mode === 'playing' ? 1 + speedNorm * 0.85 : 0.72;
      this.shipData.flames.forEach((f) => {
        const sc = flicker * lengthBoost;
        f.outer.scale.set(1, sc, 1);
        f.core.scale.set(1, sc, 1);
      });

      // Ship-specific animated rings
      this.shipData.spinners.forEach((sp) => {
        sp.mesh.rotation[sp.axis] += dt * sp.speed * (1 + speedNorm);
      });

      // Shield dome pulse
      if (this.shieldFlash > 0) {
        this.shieldFlash = Math.max(0, this.shieldFlash - dt * 1.4);
        this.shipData.shield.material.color.setHex(this.shieldFlashColor);
        this.shipData.shield.material.opacity = this.shieldFlash * 0.85;
        this.shipData.shield.rotation.y += dt * 4;
      } else {
        this.shipData.shield.material.opacity = 0;
      }
    }

    _updateEnvironment(dt) {
      const moveSpeed = this.mode === 'playing' ? this.speed : 8;

      // Gently rotate planet
      this.planetGroup.rotation.y += dt * 0.04;

      // Scrolling lane chevrons
      if (this.trackGroup.visible) {
        for (const row of this.chevrons) {
          row.position.z += moveSpeed * dt;
          if (row.position.z > 16) row.position.z -= 143;
        }
      }

      // Warp streaks accelerate & elongate with game speed
      const streakScale =
        this.mode === 'playing' ? 0.85 + ((this.speed - cfg.BASE_SPEED) / 14) * 1.2 : 0.45;
      for (const s of this.streaks) {
        s.position.z += moveSpeed * 1.6 * dt;
        s.scale.z = streakScale;
        if (s.position.z > 20) {
          s.position.z = -130 - Math.random() * 25;
        }
      }

      // Drifting asteroids
      for (const a of this.asteroids) {
        a.position.z += moveSpeed * 0.55 * dt;
        a.rotation.x += a.userData.rx * dt;
        a.rotation.y += a.userData.ry * dt;
        if (a.position.z > 20) {
          a.position.z = -135 - Math.random() * 20;
        }
      }

      // Particles
      for (const p of this.burstParticles) {
        if (p.life > 0) {
          p.life -= dt;
          if (p.life <= 0) {
            p.mesh.visible = false;
          } else {
            p.mesh.position.x += p.vx * dt;
            p.mesh.position.y += p.vy * dt;
            p.mesh.position.z += p.vz * dt;
            p.mesh.rotation.x += dt * 5;
            p.mesh.rotation.y += dt * 4;
            p.mesh.material.opacity = p.life / p.maxLife;
          }
        }
      }

      // Shockwaves
      for (const sw of this.shockwaves) {
        if (sw.life > 0) {
          sw.life -= dt;
          if (sw.life <= 0) {
            sw.mesh.visible = false;
          } else {
            const t = 1 - sw.life / sw.maxLife;
            const sc = 0.4 + t * 3.8;
            sw.mesh.scale.set(sc, sc, sc);
            sw.mesh.material.opacity = (1 - t) * 0.9;
          }
        }
      }
    }

    _updateWave(dt) {
      if (this.mode !== 'playing') return;

      if (!this.activeWave) {
        this.waveDelay -= dt;
        if (this.waveDelay <= 0) {
          this._spawnWave();
        }
        return;
      }

      const w = this.activeWave;
      w.holder.position.z += this.speed * dt;

      // Animate swirling wormholes
      for (const p of w.portals) {
        p.vortex.rotation.z += dt * 1.9;
        p.accentRing.rotation.z -= dt * 1.3;
      }

      if (w.holder.position.z >= -0.6) {
        this._resolveWave();
      }
    }

    _startLoop() {
      const tick = (now) => {
        this.rafId = requestAnimationFrame(tick);
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
        this.lastFrame = now;
        this.elapsed += dt;

        this._updateShip(dt);
        this._updateEnvironment(dt);
        this._updateWave(dt);
        this._updateCamera(dt);

        this.renderer.render(this.scene, this.camera);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      window.removeEventListener('resize', this._onResize);
      this.renderer.dispose();
    }
  }

  window.StarWarpEngine = StarWarpEngine;
})();
