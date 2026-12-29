/**
 * StarWarp: Multiples Run — Three.js 3D Space Runner Engine (v3)
 * Features:
 * - Realistic dual-layer swirling vortex wormholes (assets/wormhole.jpg)
 * - 3 distinct Galaxy Sectors with COMPLETELY DIFFERENT planets & dynamic orbits
 * - More meteors: 1-10 -> 1-2 meteors | 11-20 -> 1-4 meteors | 21+ -> 2-4 + fireproof comets
 * - Fireproof shooting meteors (undestructible, laser ricochet sparks, must dodge!)
 * - Clean horizontal hangar turntable & hidden track on homepage
 * - Grade speed scaling (P1-P3: 20% slower, P4-P6: normal) + Sector scaling (+10%, +21%)
 */
(function () {
  const cfg = window.STARWARP_CONFIG;
  const shipsApi = window.STARWARP_SHIPS;
  const audio = window.STARWARP_AUDIO;

  const LANE_W = cfg.LANE_WIDTH;
  const LANE_X = [-LANE_W, 0, LANE_W];
  const SPAWN_Z = cfg.GATE_SPAWN_Z;

  const SECTORS = [
    {
      id: 1,
      name: 'Azure Nebula',
      fog: 0x04091b,
      skyBg: '#030714',
      clouds: [
        { x: 110, y: 110, r: 155, col: 'rgba(14, 116, 144, 0.38)' },
        { x: 370, y: 80, r: 145, col: 'rgba(37, 99, 235, 0.30)' },
        { x: 260, y: 155, r: 170, col: 'rgba(2, 132, 199, 0.25)' },
        { x: 430, y: 150, r: 120, col: 'rgba(234, 88, 12, 0.14)' },
        { x: 60, y: 175, r: 110, col: 'rgba(20, 184, 166, 0.22)' },
      ],
      railColor: 0x38bdf8,
      outerRailColor: 0xf59e0b,
      chevronColor: 'rgba(56, 189, 248, 0.62)',
      streakColor: 0x7dd3fc,
      starColor: 0xe0f2fe,
      floorColor: 0x06142e,
      astColor: 0x64748b,
      vortexOuterTint: 0x7dd3fc,
    },
    {
      id: 2,
      name: 'Solar Frontier',
      fog: 0x1a0714,
      skyBg: '#12040d',
      clouds: [
        { x: 120, y: 95, r: 165, col: 'rgba(225, 29, 72, 0.34)' },
        { x: 365, y: 115, r: 160, col: 'rgba(234, 88, 12, 0.38)' },
        { x: 245, y: 155, r: 185, col: 'rgba(245, 158, 11, 0.26)' },
        { x: 440, y: 65, r: 130, col: 'rgba(190, 18, 60, 0.28)' },
        { x: 60, y: 175, r: 120, col: 'rgba(251, 146, 60, 0.25)' },
      ],
      railColor: 0xf97316,
      outerRailColor: 0xfde047,
      chevronColor: 'rgba(251, 191, 36, 0.65)',
      streakColor: 0xfdba74,
      starColor: 0xffedd5,
      floorColor: 0x210812,
      astColor: 0x7c5a52,
      vortexOuterTint: 0xfdba74,
    },
    {
      id: 3,
      name: 'Aurora Core',
      fog: 0x031719,
      skyBg: '#020e12',
      clouds: [
        { x: 100, y: 105, r: 170, col: 'rgba(16, 185, 129, 0.38)' },
        { x: 380, y: 95, r: 155, col: 'rgba(6, 182, 212, 0.36)' },
        { x: 255, y: 145, r: 180, col: 'rgba(52, 211, 153, 0.25)' },
        { x: 430, y: 160, r: 130, col: 'rgba(250, 204, 21, 0.16)' },
        { x: 75, y: 175, r: 125, col: 'rgba(13, 148, 136, 0.32)' },
      ],
      railColor: 0x34d399,
      outerRailColor: 0x22d3ee,
      chevronColor: 'rgba(52, 211, 153, 0.68)',
      streakColor: 0x99f6e4,
      starColor: 0xecfdf5,
      floorColor: 0x031c1b,
      astColor: 0x527572,
      vortexOuterTint: 0x6ee7b7,
    },
  ];

  function makeNebulaSkyTexture(sector) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = sector.skyBg;
    ctx.fillRect(0, 0, 512, 256);

    sector.clouds.forEach((cl) => {
      const g = ctx.createRadialGradient(cl.x, cl.y, 10, cl.x, cl.y, cl.r);
      g.addColorStop(0, cl.col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    });
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.55})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 256, 1.5, 1.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeBandedPlanetTexture(stops) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    stops.forEach((col, i) => grad.addColorStop(i / (stops.length - 1), col));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(0, i * 7.2, 256, 3 + (i % 3));
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeLavaPlanetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 64, 15, 128, 64, 150);
    g.addColorStop(0, '#7c2d12');
    g.addColorStop(0.55, '#450a0a');
    g.addColorStop(1, '#1c050a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);

    // Glowing molten magma rivers
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      let x = Math.random() * 256;
      let y = Math.random() * 128;
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += (Math.random() - 0.5) * 44;
        y += (Math.random() - 0.5) * 24;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.85)' : 'rgba(254, 240, 138, 0.75)';
      ctx.lineWidth = 2 + (i % 3);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeCrystalPlanetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 256, 128);
    g.addColorStop(0, '#022c22');
    g.addColorStop(0.35, '#0d9488');
    g.addColorStop(0.55, '#34d399');
    g.addColorStop(0.8, '#0891b2');
    g.addColorStop(1, '#082f49');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);

    // Luminous aurora latitude ribbons
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      const baseY = 12 + i * 13;
      for (let x = 0; x <= 256; x += 16) {
        const y = baseY + Math.sin(x * 0.05 + i) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(167, 243, 208, 0.45)' : 'rgba(103, 232, 249, 0.4)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeChevronTexture(rgba) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = rgba;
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

  function makeFallbackVortexTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 256, 256);
    const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 122);
    g.addColorStop(0, '#000000');
    g.addColorStop(0.1, '#ffffff');
    g.addColorStop(0.35, '#38bdf8');
    g.addColorStop(0.7, '#0c4a6e');
    g.addColorStop(1, '#000000');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeGlowHaloTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    g.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
    g.addColorStop(0.32, 'rgba(56, 189, 248, 0.42)');
    g.addColorStop(0.65, 'rgba(14, 116, 144, 0.16)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeNumberTexture(value) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    // Subtle dark eye halo so white digits pop over the luminous vortex
    const bg = ctx.createRadialGradient(128, 128, 14, 128, 128, 78);
    bg.addColorStop(0, 'rgba(2, 8, 22, 0.9)');
    bg.addColorStop(0.62, 'rgba(4, 18, 42, 0.6)');
    bg.addColorStop(1, 'rgba(4, 18, 42, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 78, 0, Math.PI * 2);
    ctx.fill();

    const text = String(value);
    const fontSize = text.length >= 3 ? 98 : 124;
    ctx.font = `900 ${fontSize}px "Arial Rounded MT Bold", "SF Pro Rounded", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = 14;
    ctx.strokeStyle = 'rgba(2, 24, 48, 0.95)';
    ctx.strokeText(text, 128, 134);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 128, 134);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createMeteorMesh(hp, isFireproof) {
    const group = new THREE.Group();
    const isArmored = hp >= 2 && !isFireproof;

    if (isFireproof) {
      // Unmistakable FIREPROOF shooting comet: metallic dark obsidian-violet + glowing magenta shield + blazing tail!
      const coreGeo = new THREE.OctahedronGeometry(0.96, 0);
      const rockMat = new THREE.MeshPhongMaterial({
        color: 0x3b0764,
        emissive: 0xe11d48,
        emissiveIntensity: 0.68,
        flatShading: true,
        shininess: 90,
        specular: 0xf0abfc,
      });
      const rock = new THREE.Mesh(coreGeo, rockMat);
      group.add(rock);

      // Rotating armored hazard cage ring
      const warnRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.22, 0.085, 6, 6),
        new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.92,
        })
      );
      group.add(warnRing);

      const shieldAura = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.16, 0),
        new THREE.MeshBasicMaterial({
          color: 0xe879f9,
          wireframe: true,
          transparent: true,
          opacity: 0.45,
        })
      );
      group.add(shieldAura);

      // Blazing comet plasma tail trailing behind (-Z)
      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.85, 4.6, 8),
        new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.52,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      tail.rotation.x = -Math.PI / 2;
      tail.position.z = -2.5;
      group.add(tail);

      return { group, rock, rockMat, warnRing, shieldAura, isFireproof: true };
    }

    // Standard blastable rocky meteor
    const geo = new THREE.DodecahedronGeometry(isArmored ? 1.02 : 0.86, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const f = 0.84 + ((i * 17) % 11) * 0.032;
      pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f, pos.getZ(i) * f);
    }
    geo.computeVertexNormals();

    const rockMat = new THREE.MeshPhongMaterial({
      color: isArmored ? 0x7c2d12 : 0x57534e,
      emissive: isArmored ? 0xd97706 : 0x9a3412,
      emissiveIntensity: isArmored ? 0.45 : 0.3,
      flatShading: true,
      shininess: 22,
    });
    const rock = new THREE.Mesh(geo, rockMat);
    group.add(rock);

    const warnRing = new THREE.Mesh(
      new THREE.TorusGeometry(isArmored ? 1.24 : 1.08, 0.055, 6, 18),
      new THREE.MeshBasicMaterial({
        color: isArmored ? 0xfbbf24 : 0xfb923c,
        transparent: true,
        opacity: 0.72,
      })
    );
    group.add(warnRing);

    return { group, rock, rockMat, warnRing, isFireproof: false };
  }

  class StarWarpEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.cb = callbacks || {};
      this.mode = 'hangar';
      this.selectedShipNum = 2;
      this.gradeMode = 'beginner';
      this.gradeLabel = 'P1–P3';
      this.sector = 1;
      this.lane = 1;
      this.shipX = 0;
      this.shipBank = 0;
      this.shipPitch = 0;
      this.lives = cfg.MAX_LIVES;
      this.score = 0;
      this.step = 1;
      this.correctCount = 0;
      this.meteorsBlasted = 0;
      this.attempts = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.speed = cfg.BASE_SPEED || 20;
      this.tier = 1;
      this.startTimeMs = 0;
      this.lastCorrectLane = -1;
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.shieldFlash = 0;
      this.shieldFlashColor = 0x22d3ee;
      this.muzzleFlash = 0;
      this.fovPunch = 0;
      this.warpSurge = 0;
      this.lastFireTime = 0;
      this.elapsed = 0;
      this.lastFrame = performance.now();
      this.activeWave = null;
      this.waveDelay = 0;
      this.lasers = [];
      this.meteors = [];
      this.burstParticles = [];
      this.shockwaves = [];
      this.tunnelRings = [];
      this.rafId = null;

      this._initRenderer();
      this._initScene();
      this._bindResize();
      this.applySectorTheme(1, false);
      this.setShip(this.selectedShipNum);
      this.setMode('hangar');
      this._startLoop();
    }

    _initRenderer() {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.MAX_PIXEL_RATIO || 1.5));
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      this.renderer.setClearColor(0x030714, 1);
      this.canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    }

    _initScene() {
      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x04091b, 0.0082);

      this.camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        260
      );

      this.scene.add(new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 1.15));
      const key = new THREE.DirectionalLight(0xfff7ed, 1.4);
      key.position.set(10, 18, 12);
      this.scene.add(key);
      const rim = new THREE.DirectionalLight(0x38bdf8, 0.95);
      rim.position.set(-14, 6, -18);
      this.scene.add(rim);

      this.sectorTextures = SECTORS.map((s) => ({
        sky: makeNebulaSkyTexture(s),
        chevron: makeChevronTexture(s.chevronColor),
      }));

      // Load user's gorgeous realistic vortex wormhole image (19 KB JPEG!) with safe fallback
      this.vortexTex = makeFallbackVortexTexture();
      const loader = new THREE.TextureLoader();
      loader.load(
        './assets/wormhole.jpg?v=3.1',
        (tex) => {
          this.vortexTex = tex;
          if (this.activeWave) {
            this.activeWave.portals.forEach((p) => {
              p.vortex.material.map = tex;
              p.vortex.material.needsUpdate = true;
              p.vortexOuter.material.map = tex;
              p.vortexOuter.material.needsUpdate = true;
            });
          }
        },
        undefined,
        () => {}
      );

      this.glowHaloTex = makeGlowHaloTexture();

      // Sky dome
      this.skyMat = new THREE.MeshBasicMaterial({
        map: this.sectorTextures[0].sky,
        side: THREE.BackSide,
        fog: false,
      });
      this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(185, 20, 14), this.skyMat);
      this.scene.add(this.skyDome);

      // Build 3 COMPLETELY DIFFERENT planetary backdrops (one per Galaxy Sector!)
      this.planetSets = [];

      // --- Sector 1: Ringed blue-amber Gas Giant (upper-right) + icy moon (upper-left) ---
      const pSet1 = new THREE.Group();
      const s1Giant = new THREE.Group();
      const s1Body = new THREE.Mesh(
        new THREE.SphereGeometry(13.5, 22, 16),
        new THREE.MeshPhongMaterial({
          map: makeBandedPlanetTexture([
            '#0f3d5e', '#1d6f8a', '#e2b07e', '#0e7490', '#fb923c', '#1e3a5f', '#091529',
          ]),
          shininess: 18,
          fog: false,
        })
      );
      s1Giant.add(s1Body);
      const s1Ring = new THREE.Mesh(
        new THREE.RingGeometry(17.5, 27, 42),
        new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.36,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      s1Ring.rotation.x = Math.PI / 2.4;
      s1Ring.rotation.y = 0.25;
      s1Giant.add(s1Ring);
      s1Giant.position.set(42, 26, -142);
      pSet1.add(s1Giant);

      const s1Moon = new THREE.Mesh(
        new THREE.SphereGeometry(6.2, 16, 12),
        new THREE.MeshPhongMaterial({
          color: 0xe2e8f0,
          emissive: 0x0c4a6e,
          emissiveIntensity: 0.35,
          fog: false,
        })
      );
      s1Moon.position.set(-46, 22, -134);
      pSet1.add(s1Moon);
      pSet1.userData = { bodyA: s1Giant, bodyB: s1Moon, baseAx: 42, baseAy: 26, baseBx: -46, baseBy: 22 };
      this.scene.add(pSet1);
      this.planetSets.push(pSet1);

      // --- Sector 2: Ringless Blazing Lava Planet (lower-left) + Golden Binary Sun (upper-right) ---
      const pSet2 = new THREE.Group();
      const s2Lava = new THREE.Mesh(
        new THREE.SphereGeometry(20, 24, 18),
        new THREE.MeshPhongMaterial({
          map: makeLavaPlanetTexture(),
          emissive: 0x9a3412,
          emissiveIntensity: 0.45,
          shininess: 10,
          fog: false,
        })
      );
      s2Lava.position.set(-44, 10, -132);
      pSet2.add(s2Lava);

      const s2SunGroup = new THREE.Group();
      const s2Sun = new THREE.Mesh(
        new THREE.SphereGeometry(10.5, 20, 16),
        new THREE.MeshBasicMaterial({ color: 0xfde047, fog: false })
      );
      s2SunGroup.add(s2Sun);
      const s2Corona = new THREE.Mesh(
        new THREE.PlaneGeometry(52, 52),
        new THREE.MeshBasicMaterial({
          map: this.glowHaloTex,
          color: 0xf97316,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      s2SunGroup.add(s2Corona);
      const s2OrbitMoon = new THREE.Mesh(
        new THREE.SphereGeometry(3.8, 14, 12),
        new THREE.MeshPhongMaterial({
          color: 0xfdba74,
          emissive: 0x7c2d12,
          emissiveIntensity: 0.3,
          fog: false,
        })
      );
      s2OrbitMoon.position.set(-18, -5, 10);
      s2SunGroup.add(s2OrbitMoon);
      s2SunGroup.position.set(48, 34, -148);
      pSet2.add(s2SunGroup);
      pSet2.visible = false;
      pSet2.userData = { bodyA: s2Lava, bodyB: s2SunGroup, baseAx: -44, baseAy: 10, baseBx: 48, baseBy: 34 };
      this.scene.add(pSet2);
      this.planetSets.push(pSet2);

      // --- Sector 3: Vertical Split-Ring Emerald Exoplanet (upper-left) + Cyan Crystal Moon (right) ---
      const pSet3 = new THREE.Group();
      const s3Exo = new THREE.Group();
      const s3Core = new THREE.Mesh(
        new THREE.SphereGeometry(15, 24, 18),
        new THREE.MeshPhongMaterial({
          map: makeCrystalPlanetTexture(),
          emissive: 0x065f46,
          emissiveIntensity: 0.38,
          shininess: 35,
          fog: false,
        })
      );
      s3Exo.add(s3Core);
      const s3Ring1 = new THREE.Mesh(
        new THREE.RingGeometry(19, 23.5, 42),
        new THREE.MeshBasicMaterial({
          color: 0x6ee7b7,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      s3Ring1.rotation.x = Math.PI / 3.2;
      s3Ring1.rotation.y = -0.65;
      s3Exo.add(s3Ring1);
      const s3Ring2 = new THREE.Mesh(
        new THREE.RingGeometry(25.5, 29, 42),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      s3Ring2.rotation.x = Math.PI / 3.2;
      s3Ring2.rotation.y = -0.65;
      s3Exo.add(s3Ring2);
      s3Exo.position.set(-40, 29, -142);
      pSet3.add(s3Exo);

      const s3MoonGroup = new THREE.Group();
      const s3Moon = new THREE.Mesh(
        new THREE.OctahedronGeometry(7.2, 1),
        new THREE.MeshPhongMaterial({
          color: 0xa7f3d0,
          emissive: 0x0891b2,
          emissiveIntensity: 0.55,
          flatShading: true,
          fog: false,
        })
      );
      s3MoonGroup.add(s3Moon);
      const s3Aura = new THREE.Mesh(
        new THREE.PlaneGeometry(26, 26),
        new THREE.MeshBasicMaterial({
          map: this.glowHaloTex,
          color: 0x34d399,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      s3MoonGroup.add(s3Aura);
      s3MoonGroup.position.set(52, 18, -135);
      pSet3.add(s3MoonGroup);
      pSet3.visible = false;
      pSet3.userData = { bodyA: s3Exo, bodyB: s3MoonGroup, baseAx: -40, baseAy: 29, baseBx: 52, baseBy: 18 };
      this.scene.add(pSet3);
      this.planetSets.push(pSet3);

      // Stars
      const starCount = 460;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 145;
        starPos[i * 3 + 1] = Math.random() * 72 - 16;
        starPos[i * 3 + 2] = -Math.random() * 170 + 15;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      this.starMat = new THREE.PointsMaterial({
        color: 0xe0f2fe,
        size: 0.58,
        transparent: true,
        opacity: 0.92,
        fog: false,
      });
      this.stars = new THREE.Points(starGeo, this.starMat);
      this.scene.add(this.stars);

      // Warp speed streaks
      this.streaks = [];
      const streakGeo = new THREE.BoxGeometry(0.065, 0.065, 4.8);
      this.streakMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.55,
      });
      for (let i = 0; i < 52; i++) {
        const m = new THREE.Mesh(streakGeo, this.streakMat);
        const side = i % 2 === 0 ? -1 : 1;
        m.position.set(
          side * (8 + Math.random() * 22),
          (Math.random() - 0.25) * 20,
          -Math.random() * 140 + 10
        );
        this.scene.add(m);
        this.streaks.push(m);
      }

      // 3-Lane highway
      this.trackGroup = new THREE.Group();
      const railGeo = new THREE.BoxGeometry(0.11, 0.08, 160);
      this.railMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.52,
      });
      this.outerRailMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.45,
      });
      [-LANE_W * 1.5, -LANE_W * 0.5, LANE_W * 0.5, LANE_W * 1.5].forEach((rx, idx) => {
        const isOuter = idx === 0 || idx === 3;
        const rail = new THREE.Mesh(railGeo, isOuter ? this.outerRailMat : this.railMat);
        rail.position.set(rx, -1.65, -62);
        this.trackGroup.add(rail);
      });

      this.floorMat = new THREE.MeshBasicMaterial({
        color: 0x06142e,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(LANE_W * 3.15, 160), this.floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, -1.7, -62);
      this.trackGroup.add(floor);

      this.chevrons = [];
      const chevGeo = new THREE.PlaneGeometry(2.1, 2.1);
      this.chevMat = new THREE.MeshBasicMaterial({
        map: this.sectorTextures[0].chevron,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      for (let z = -125; z <= 12; z += 13) {
        const row = new THREE.Group();
        LANE_X.forEach((lx) => {
          const ch = new THREE.Mesh(chevGeo, this.chevMat);
          ch.rotation.x = -Math.PI / 2;
          ch.position.set(lx, -1.62, 0);
          row.add(ch);
        });
        row.position.z = z;
        this.trackGroup.add(row);
        this.chevrons.push(row);
      }
      this.scene.add(this.trackGroup);

      // Decorative drifting asteroids
      this.asteroids = [];
      const astGeo = new THREE.DodecahedronGeometry(1.1, 0);
      this.astMat = new THREE.MeshPhongMaterial({
        color: 0x64748b,
        flatShading: true,
        shininess: 14,
      });
      for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(astGeo, this.astMat);
        const s = 0.7 + Math.random() * 1.9;
        m.scale.set(s, s * 0.85, s);
        const side = i % 2 === 0 ? -1 : 1;
        m.position.set(
          side * (11.5 + Math.random() * 19),
          (Math.random() - 0.35) * 14,
          -Math.random() * 135 - 5
        );
        m.userData = { rx: (Math.random() - 0.5) * 0.9, ry: (Math.random() - 0.5) * 0.9 };
        this.scene.add(m);
        this.asteroids.push(m);
      }

      // Horizontal Hangar turntable ring
      this.hangarRing = new THREE.Group();
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(3.25, 0.08, 8, 48),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
      );
      ringA.rotation.x = Math.PI / 2;
      this.hangarRing.add(ringA);
      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(2.65, 0.05, 8, 36),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.58 })
      );
      ringB.rotation.x = Math.PI / 2;
      this.hangarRing.add(ringB);
      this.hangarRing.position.set(0, -1.25, 0);
      this.scene.add(this.hangarRing);

      // Ship container & muzzle flash
      this.shipContainer = new THREE.Group();
      this.muzzleSprite = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 1.9),
        new THREE.MeshBasicMaterial({
          map: this.glowHaloTex,
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.muzzleSprite.position.set(0, 0.1, -2.5);
      this.shipContainer.add(this.muzzleSprite);
      this.scene.add(this.shipContainer);

      this.waveGroup = new THREE.Group();
      this.scene.add(this.waveGroup);
      this.meteorGroup = new THREE.Group();
      this.scene.add(this.meteorGroup);
      this.laserGroup = new THREE.Group();
      this.scene.add(this.laserGroup);

      // Particle burst pool
      const pGeo = new THREE.OctahedronGeometry(0.24, 0);
      for (let i = 0; i < 68; i++) {
        const p = new THREE.Mesh(
          pGeo,
          new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0 })
        );
        p.visible = false;
        this.scene.add(p);
        this.burstParticles.push({ mesh: p, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.72 });
      }

      // Shockwaves
      for (let i = 0; i < 6; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.4, 0.15, 8, 28),
          new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0 })
        );
        ring.visible = false;
        this.scene.add(ring);
        this.shockwaves.push({ mesh: ring, life: 0, maxLife: 0.55 });
      }

      // Hyperspace wormhole entry tunnel rings
      for (let i = 0; i < 4; i++) {
        const tr = new THREE.Mesh(
          new THREE.TorusGeometry(3.2, 0.18, 10, 36),
          new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        tr.visible = false;
        this.scene.add(tr);
        this.tunnelRings.push({ mesh: tr, life: 0, maxLife: 0.6, delay: 0 });
      }
    }

    _bindResize() {
      this._onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        this.camera.aspect = w / h;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.MAX_PIXEL_RATIO || 1.5));
        this.renderer.setSize(w, h, false);
        this.camera.updateProjectionMatrix();
      };
      window.addEventListener('resize', this._onResize);
      window.addEventListener('orientationchange', () => setTimeout(this._onResize, 120));
    }

    setGradeMode(mode, label) {
      this.gradeMode = mode === 'standard' ? 'standard' : 'beginner';
      this.gradeLabel = label || (this.gradeMode === 'beginner' ? 'P1–P3' : 'P4–P6');
      this._recalcSpeed();
    }

    _recalcSpeed() {
      const maxBase = cfg.MAX_BASE_SPEED || cfg.MAX_SPEED || 38;
      const base = cfg.BASE_SPEED || 20;
      const step = cfg.SPEED_STEP || 0.75;
      const raw = Math.min(maxBase, base + this.correctCount * step);
      const gradeFactor =
        this.gradeMode === 'beginner'
          ? cfg.BEGINNER_SPEED_FACTOR || 0.8
          : cfg.STANDARD_SPEED_FACTOR || 1.0;
      const sectorFactors = cfg.SECTOR_SPEED_FACTORS || [1.0, 1.1, 1.21];
      const sectorFactor = sectorFactors[this.sector - 1] || 1.0;
      this.speed = raw * gradeFactor * sectorFactor;
    }

    applySectorTheme(sectorNum, announce) {
      const idx = Math.max(0, Math.min(2, sectorNum - 1));
      const s = SECTORS[idx];
      const tex = this.sectorTextures[idx];
      this.sector = s.id;

      this.scene.fog.color.setHex(s.fog);
      this.renderer.setClearColor(s.fog, 1);
      this.skyMat.map = tex.sky;
      this.skyMat.needsUpdate = true;

      // Switch ENTIRE planetary backdrop!
      this.planetSets.forEach((ps, i) => {
        ps.visible = i === idx;
      });

      this.railMat.color.setHex(s.railColor);
      this.outerRailMat.color.setHex(s.outerRailColor);
      this.chevMat.map = tex.chevron;
      this.chevMat.needsUpdate = true;
      this.streakMat.color.setHex(s.streakColor);
      this.starMat.color.setHex(s.starColor);
      this.floorMat.color.setHex(s.floorColor);
      this.astMat.color.setHex(s.astColor);

      audio.setSector(s.id);
      if (announce) {
        audio.playSectorWarp();
        this._triggerWormholeTunnel(s.railColor);
        if (this.cb.onFeedback) {
          const msg =
            s.id === 2
              ? `NEW GALAXY · ${s.name.toUpperCase()} (+10% SPEED)`
              : `NEW GALAXY · ${s.name.toUpperCase()} · DODGE FIREPROOF COMETS!`;
          this.cb.onFeedback({ type: 'sector', text: msg });
        }
      }
    }

    setShip(shipNum) {
      this.selectedShipNum = shipNum;
      if (this.shipData) this.shipContainer.remove(this.shipData.root);
      this.shipData = shipsApi.buildShipMesh(shipNum);
      this.shipContainer.add(this.shipData.root);
      if (this.hangarRing && this.hangarRing.children[0]) {
        this.hangarRing.children[0].material.color.set(this.shipData.def.glow);
      }
      if (this.muzzleSprite) {
        this.muzzleSprite.material.color.set(this.shipData.def.glow);
      }
    }

    setMode(mode) {
      this.mode = mode;
      if (mode === 'hangar') {
        this._clearWave();
        this._clearMeteors();
        this._clearLasers();
        this.shipContainer.position.set(0, 0.25, 0);
        this.shipContainer.rotation.set(0.08, 0.35, 0);
        this.hangarRing.visible = true;
        this.trackGroup.visible = false;
        this.applySectorTheme(1, false);
        audio.stopBgm();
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
      this.lives = cfg.MAX_LIVES || 3;
      this.score = 0;
      this.step = 1;
      this.correctCount = 0;
      this.meteorsBlasted = 0;
      this.attempts = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.tier = 1;
      this.sector = 1;
      this.lastCorrectLane = -1;
      this.warpSurge = 0;
      this.startTimeMs = performance.now();
      this.applySectorTheme(1, false);
      this._recalcSpeed();
      this.setMode('playing');
      this._clearWave();
      this._clearMeteors();
      this._clearLasers();
      this._spawnWave();
      audio.startBgm();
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

    fireLaser() {
      if (this.mode !== 'playing') return;
      const now = performance.now();
      if (now - this.lastFireTime < 155) return;
      this.lastFireTime = now;

      audio.playLaser();
      this.muzzleFlash = 0.2;
      this.shipPitch += 0.04;

      const color = this.shipData ? this.shipData.def.glow : 0x38bdf8;
      const boltGeo = new THREE.BoxGeometry(0.16, 0.16, 2.3);
      const boltMat = new THREE.MeshBasicMaterial({ color });
      const boltPair = new THREE.Group();
      [-0.58, 0.58].forEach((offset) => {
        const bolt = new THREE.Mesh(boltGeo, boltMat);
        bolt.position.set(offset, 0.1, 0);
        boltPair.add(bolt);
      });
      boltPair.position.set(this.shipX, 0.12, -2.0);
      this.laserGroup.add(boltPair);
      this.lasers.push({ mesh: boltPair, lane: this.lane, speed: 98 });
    }

    _clearLasers() {
      while (this.laserGroup.children.length > 0) this.laserGroup.remove(this.laserGroup.children[0]);
      this.lasers = [];
    }

    _clearMeteors() {
      while (this.meteorGroup.children.length > 0) this.meteorGroup.remove(this.meteorGroup.children[0]);
      this.meteors = [];
    }

    _clearWave() {
      if (!this.activeWave) return;
      this.activeWave.portals.forEach((p) => {
        if (p.labelTex) p.labelTex.dispose();
        if (p.labelMat) p.labelMat.dispose();
      });
      while (this.waveGroup.children.length > 0) this.waveGroup.remove(this.waveGroup.children[0]);
      this.activeWave = null;
    }

    _generateChoices(base, target) {
      const wrongs = new Set();
      const candidates = [
        target + base, target - base, target + 1, target - 1,
        target + 2, target - 2, target + 10, target - 10,
        target + Math.max(2, Math.floor(base / 2)),
        target - Math.max(2, Math.floor(base / 2)),
      ];
      if (target >= 12 && target <= 98) {
        const d1 = Math.floor(target / 10);
        const d2 = target % 10;
        if (d1 !== d2 && d2 > 0) candidates.push(d2 * 10 + d1);
      }
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = candidates[i];
        candidates[i] = candidates[j];
        candidates[j] = tmp;
      }
      for (const c of candidates) {
        if (wrongs.size >= 2) break;
        if (c > 0 && c !== target && c % 1 === 0) wrongs.add(c);
      }
      let offset = 3;
      while (wrongs.size < 2) {
        const val = target + offset;
        if (val !== target) wrongs.add(val);
        offset += 2;
      }
      let correctLane = Math.floor(Math.random() * 3);
      if (correctLane === this.lastCorrectLane && Math.random() < 0.7) {
        correctLane = (correctLane + 1 + Math.floor(Math.random() * 2)) % 3;
      }
      this.lastCorrectLane = correctLane;
      const wrongArr = Array.from(wrongs);
      const values = [0, 0, 0];
      let wi = 0;
      for (let i = 0; i < 3; i++) values[i] = i === correctLane ? target : wrongArr[wi++];
      return { values, correctLane };
    }

    _spawnMeteorsForWave(correctLane) {
      // Multiples 1-10: 1 to 2 meteors (wave 1 stays friendly with 1 meteor)
      // Multiples 11-20: 1 to 4 meteors
      // Multiples 21+: 2 to 4 meteors + fireproof shooting comets that must be dodged!
      let normalCount = 1;
      let fireproofCount = 0;

      if (this.step <= 10) {
        normalCount = this.step === 1 ? 1 : 1 + Math.floor(Math.random() * 2); // 1-2
      } else if (this.step <= 20) {
        normalCount = 1 + Math.floor(Math.random() * 4); // 1-4
      } else {
        normalCount = 2 + Math.floor(Math.random() * 3); // 2-4
        fireproofCount = this.step >= 31 && Math.random() < 0.45 ? 2 : 1;
      }

      // Spawn blastable rocky meteors staggered cleanly in front of the wormholes
      const poolLanes = [0, 1, 2];
      for (let i = 0; i < normalCount; i++) {
        let laneIdx;
        if (i === 0 && Math.random() < 0.55) {
          laneIdx = correctLane;
        } else {
          laneIdx = poolLanes[Math.floor(Math.random() * poolLanes.length)];
        }
        const hp =
          this.gradeMode === 'standard' && this.step >= 11 && Math.random() < 0.35 ? 2 : 1;
        const m = createMeteorMesh(hp, false);
        const mz = -52 - i * 11 - Math.random() * 5;
        m.group.position.set(LANE_X[laneIdx], 0.35, mz);
        this.meteorGroup.add(m.group);
        this.meteors.push({
          ...m,
          lane: laneIdx,
          hp,
          maxHp: hp,
          speedMult: 1.0,
          hitFlash: 0,
          rx: 1.4 + Math.random() * 1.4,
          ry: 1.1 + Math.random() * 1.3,
        });
      }

      // Spawn fireproof shooting comets (MUST dodge — NEVER blocks all 3 lanes at the same depth!)
      const usedFireLanes = [];
      for (let f = 0; f < fireproofCount; f++) {
        const available = [0, 1, 2].filter((l) => !usedFireLanes.includes(l));
        if (!available.length) break;
        const fLane = available[Math.floor(Math.random() * available.length)];
        usedFireLanes.push(fLane);
        const fm = createMeteorMesh(999, true);
        const fz = -92 - f * 20;
        fm.group.position.set(LANE_X[fLane], 0.35, fz);
        this.meteorGroup.add(fm.group);
        this.meteors.push({
          ...fm,
          lane: fLane,
          hp: 999,
          maxHp: 999,
          speedMult: 1.35, // Shoots faster toward the player!
          hitFlash: 0,
          rx: 3.1,
          ry: 2.2,
        });
      }
    }

    _spawnWave() {
      this._clearWave();
      const base = this.selectedShipNum;
      const target = base * this.step;
      const { values, correctLane } = this._generateChoices(base, target);

      const sectorObj = SECTORS[this.sector - 1] || SECTORS[0];
      const waveHolder = new THREE.Group();
      waveHolder.position.set(0, 0.35, SPAWN_Z);

      const portals = [];
      for (let i = 0; i < 3; i++) {
        const pGroup = new THREE.Group();
        pGroup.position.set(LANE_X[i], 0, 0);

        // Soft glowing backdrop aura (subtle depth)
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(4.45, 4.45),
          new THREE.MeshBasicMaterial({
            map: this.glowHaloTex,
            color: sectorObj.vortexOuterTint,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        halo.position.z = -0.2;
        pGroup.add(halo);

        // Secondary outer counter-rotating vortex layer (creates deep hypnotic motion!)
        const vortexOuter = new THREE.Mesh(
          new THREE.PlaneGeometry(3.85, 3.85),
          new THREE.MeshBasicMaterial({
            map: this.vortexTex,
            color: sectorObj.vortexOuterTint,
            transparent: true,
            opacity: 0.65,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        vortexOuter.rotation.z = i * 1.1;
        vortexOuter.position.z = -0.08;
        pGroup.add(vortexOuter);

        // Primary realistic blue-white swirling vortex portal
        const vortex = new THREE.Mesh(
          new THREE.PlaneGeometry(3.45, 3.45),
          new THREE.MeshBasicMaterial({
            map: this.vortexTex,
            transparent: true,
            opacity: 1.0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        vortex.rotation.z = Math.random() * Math.PI * 2;
        pGroup.add(vortex);

        // Crisp readable floating number right over the dark singularity eye
        const labelTex = makeNumberTexture(values[i]);
        const labelMat = new THREE.MeshBasicMaterial({
          map: labelTex,
          transparent: true,
          depthTest: false,
        });
        const label = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 2.55), labelMat);
        label.position.set(0, 0, 0.28);
        label.renderOrder = 10;
        pGroup.add(label);

        waveHolder.add(pGroup);
        portals.push({
          group: pGroup,
          vortex,
          vortexOuter,
          halo,
          labelTex,
          labelMat,
          value: values[i],
          isCorrect: i === correctLane,
        });
      }

      this.waveGroup.add(waveHolder);
      this.activeWave = { holder: waveHolder, portals, target, correctLane, resolved: false };
      this._spawnMeteorsForWave(correctLane);
    }

    _spawnBurst(x, y, z, colorHex, count) {
      let used = 0;
      const maxUse = count || 22;
      for (const p of this.burstParticles) {
        if (p.life <= 0 && used < maxUse) {
          p.life = p.maxLife;
          p.mesh.visible = true;
          p.mesh.position.set(x, y, z);
          p.mesh.material.color.setHex(colorHex);
          p.mesh.material.opacity = 1;
          const a = Math.random() * Math.PI * 2;
          const spd = 4.5 + Math.random() * 12;
          p.vx = Math.cos(a) * spd;
          p.vy = (Math.random() - 0.35) * 10;
          p.vz = (Math.random() - 0.5) * 10;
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

    _triggerWormholeTunnel(colorHex) {
      this.warpSurge = 0.65;
      this.fovPunch = 11.5;
      this.tunnelRings.forEach((tr, i) => {
        tr.life = tr.maxLife;
        tr.delay = i * 0.085;
        tr.mesh.visible = false;
        tr.mesh.material.color.setHex(colorHex);
        tr.mesh.position.set(this.shipX * 0.65, 0.25, -4 - i * 3.5);
        tr.mesh.scale.set(0.6, 0.6, 1);
      });
      if (this.cb.onWarpFlash) this.cb.onWarpFlash(colorHex);
    }

    _handleShieldLoss(reasonText) {
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.shakeTime = 0.45;
      this.shakeMag = 0.5;
      this.shieldFlash = 0.65;
      this.shieldFlashColor = 0xf43f5e;
      this._spawnBurst(this.shipX, 0.3, 0, 0xf43f5e, 26);
      audio.playWrong();

      if (this.cb.onFeedback) {
        this.cb.onFeedback({ type: 'wrong', text: reasonText });
      }

      if (this.lives <= 0) {
        this._clearWave();
        this._clearMeteors();
        this._clearLasers();
        this.mode = 'gameover';
        audio.stopBgm();
        audio.playGameOver();
        const durationSec = Math.max(1, Math.round((performance.now() - this.startTimeMs) / 1000));
        const accuracy =
          this.attempts > 0 ? Math.round((this.correctCount / this.attempts) * 100) : 0;
        const summary = {
          ship: this.selectedShipNum,
          score: this.score,
          maxMultiple:
            this.correctCount > 0
              ? `${this.selectedShipNum} × ${this.step - 1} = ${this.selectedShipNum * (this.step - 1)}`
              : `${this.selectedShipNum} × 0`,
          correctCount: this.correctCount,
          meteorsBlasted: this.meteorsBlasted,
          bestStreak: this.bestStreak,
          accuracy,
          durationSec,
          sectorReached: this.sector,
          gradeMode: this.gradeMode,
        };
        this._emitHud();
        if (this.cb.onGameOver) this.cb.onGameOver(summary);
        return true;
      }
      this._emitHud();
      return false;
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

        const gained = 100 + Math.min(this.streak - 1, 10) * 20 + (this.sector - 1) * 30;
        this.score += gained;
        this.step += 1;

        const newSector = this.step >= 21 ? 3 : this.step >= 11 ? 2 : 1;
        const sectorChanged = newSector !== this.sector;
        this.sector = newSector;
        this.tier = Math.min(8, 1 + Math.floor(this.correctCount / 5));
        this._recalcSpeed();

        this.shieldFlash = 0.55;
        this.shieldFlashColor = 0x34d399;
        this._spawnBurst(this.shipX, 0.3, 0, 0x34d399, 34);
        this._triggerWormholeTunnel(0x34d399);

        if (sectorChanged) {
          this.applySectorTheme(newSector, true);
        } else {
          audio.playWormholeCorrect(this.streak);
          if (this.cb.onFeedback) {
            this.cb.onFeedback({
              type: 'correct',
              scoreText: `+${gained}`,
              subText:
                this.gradeMode === 'beginner'
                  ? `${base} × ${this.step - 1} = ${target}`
                  : `Multiple ${target}!`,
            });
          }
        }
        this.waveDelay = 0.25;
      } else {
        const msg =
          this.gradeMode === 'beginner'
            ? `Answer: ${target}  (${base} × ${this.step})`
            : `Next multiple was ${target}`;
        if (this._handleShieldLoss(msg)) return;
        this.waveDelay = 0.55;
      }

      this._clearWave();
      this._emitHud();
    }

    _emitHud() {
      if (!this.cb.onHudUpdate) return;
      const sObj = SECTORS[this.sector - 1] || SECTORS[0];
      this.cb.onHudUpdate({
        base: this.selectedShipNum,
        step: this.step,
        prevMultiple: this.step > 1 ? this.selectedShipNum * (this.step - 1) : 0,
        score: this.score,
        lives: this.lives,
        maxLives: cfg.MAX_LIVES || 3,
        streak: this.streak,
        tier: this.tier,
        sector: this.sector,
        sectorName: sObj.name,
        gradeMode: this.gradeMode,
        gradeLabel: this.gradeLabel,
      });
    }

    _updateCamera(dt) {
      const aspect = this.camera.aspect || 1.3;
      if (this.mode === 'hangar') {
        const isNarrow = aspect < 1.05;
        const dist = isNarrow ? 9.8 : 7.8;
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

      const isNarrow = aspect < 1.05;
      const baseFov = isNarrow ? 72 : 58;
      this.fovPunch = Math.max(0, this.fovPunch - dt * 16);
      const speedBoost = Math.max(0, (this.speed - (cfg.BASE_SPEED || 20)) / 20) * 6;
      const targetFov = baseFov + speedBoost + this.fovPunch;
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
      this.camera.lookAt(this.shipX * 0.42, -0.95, -22);
    }

    _updateShip(dt) {
      if (!this.shipData) return;
      const speedNorm = Math.max(0, (this.speed - (cfg.BASE_SPEED || 20)) / 24);

      if (this.mode === 'hangar') {
        this.shipContainer.position.y = 0.25 + Math.sin(this.elapsed * 2.2) * 0.18;
        this.shipContainer.rotation.y += dt * 0.55;
        this.shipContainer.rotation.z = Math.sin(this.elapsed * 1.4) * 0.06;
        this.hangarRing.rotation.y -= dt * 0.35;
      } else {
        const targetX = LANE_X[this.lane];
        const dx = targetX - this.shipX;
        this.shipX += dx * Math.min(1, dt * 11.5);
        this.shipBank += (Math.max(-0.55, Math.min(0.55, -dx * 0.2)) - this.shipBank) * Math.min(1, dt * 9);
        this.shipPitch += (Math.sin(this.elapsed * 3.8) * 0.035 - this.shipPitch) * Math.min(1, dt * 8);
        this.shipContainer.position.set(
          this.shipX,
          0.12 + Math.sin(this.elapsed * 3.8) * 0.11,
          0
        );
        this.shipContainer.rotation.set(this.shipPitch, -dx * 0.045, this.shipBank);
      }

      const flicker = 0.85 + Math.sin(this.elapsed * 38) * 0.18;
      const lengthBoost = this.mode === 'playing' ? 1 + speedNorm * 0.9 + this.warpSurge * 0.8 : 0.72;
      this.shipData.flames.forEach((f) => {
        const sc = flicker * lengthBoost;
        f.outer.scale.set(1, sc, 1);
        f.core.scale.set(1, sc, 1);
      });

      this.shipData.spinners.forEach((sp) => {
        sp.mesh.rotation[sp.axis] += dt * sp.speed * (1 + speedNorm);
      });

      if (this.muzzleFlash > 0) {
        this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 1.8);
        this.muzzleSprite.material.opacity = this.muzzleFlash * 4;
        const sc = 0.8 + (0.2 - this.muzzleFlash) * 4;
        this.muzzleSprite.scale.set(sc, sc, 1);
      } else {
        this.muzzleSprite.material.opacity = 0;
      }

      if (this.shieldFlash > 0) {
        this.shieldFlash = Math.max(0, this.shieldFlash - dt * 1.4);
        this.shipData.shield.material.color.setHex(this.shieldFlashColor);
        this.shipData.shield.material.opacity = this.shieldFlash * 0.85;
        this.shipData.shield.rotation.y += dt * 4;
      } else {
        this.shipData.shield.material.opacity = 0;
      }
    }

    _updateLasersAndMeteors(dt) {
      if (this.mode !== 'playing') return;

      for (let i = this.lasers.length - 1; i >= 0; i--) {
        const l = this.lasers[i];
        l.mesh.position.z -= l.speed * dt;
        let hit = false;

        for (let j = this.meteors.length - 1; j >= 0; j--) {
          const m = this.meteors[j];
          const dz = Math.abs(l.mesh.position.z - m.group.position.z);
          const dx = Math.abs(l.mesh.position.x - m.group.position.x);
          if (dz < 2.25 && dx < 1.55) {
            hit = true;
            if (m.isFireproof) {
              // Fireproof comet! Deflect laser with sparks & metallic ping!
              m.hitFlash = 0.25;
              this._spawnBurst(m.group.position.x, m.group.position.y, m.group.position.z + 0.9, 0xf0abfc, 10);
              audio.playRicochet();
              if (this.cb.onFeedback) {
                this.cb.onFeedback({ type: 'immune', text: 'FIREPROOF! DODGE!' });
              }
              break;
            }

            m.hp -= 1;
            m.hitFlash = 0.25;
            if (m.hp <= 0) {
              this.meteorsBlasted += 1;
              this.score += 25;
              this._spawnBurst(m.group.position.x, m.group.position.y, m.group.position.z, 0xfb923c, 22);
              audio.playMeteorBoom(m.maxHp >= 2);
              this.meteorGroup.remove(m.group);
              this.meteors.splice(j, 1);
              this._emitHud();
              if (this.cb.onFeedback) {
                this.cb.onFeedback({
                  type: 'blast',
                  scoreText: '+25',
                  subText: 'METEOR BLAST!',
                });
              }
            } else {
              this._spawnBurst(m.group.position.x, m.group.position.y, m.group.position.z, 0xfef08a, 8);
              audio.playTap();
            }
            break;
          }
        }

        if (hit || l.mesh.position.z < -128) {
          this.laserGroup.remove(l.mesh);
          this.lasers.splice(i, 1);
        }
      }

      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        m.group.position.z += this.speed * (m.speedMult || 1.0) * dt;
        m.rock.rotation.x += m.rx * dt;
        m.rock.rotation.y += m.ry * dt;
        m.warnRing.rotation.z += dt * (m.isFireproof ? 3.5 : 2.2);
        if (m.shieldAura) m.shieldAura.rotation.y -= dt * 2.5;

        if (m.hitFlash > 0) {
          m.hitFlash = Math.max(0, m.hitFlash - dt);
          m.rockMat.emissive.setHex(m.isFireproof ? 0xf0abfc : 0xffffff);
          m.rockMat.emissiveIntensity = 0.95;
        } else if (m.isFireproof) {
          m.rockMat.emissive.setHex(0xe11d48);
          m.rockMat.emissiveIntensity = 0.68;
        } else {
          m.rockMat.emissive.setHex(m.maxHp >= 2 ? 0xd97706 : 0x9a3412);
          m.rockMat.emissiveIntensity = m.maxHp >= 2 ? 0.45 : 0.3;
        }

        if (m.group.position.z >= -1.2 && m.group.position.z <= 1.2) {
          if (Math.abs(m.group.position.x - this.shipX) < 1.65) {
            const wasFireproof = m.isFireproof;
            this.meteorGroup.remove(m.group);
            this.meteors.splice(i, 1);
            audio.playMeteorBoom(true);
            const msg = wasFireproof
              ? 'Fireproof Comet! Dodge left or right!'
              : 'Meteor Hit! Tap screen to blast!';
            if (this._handleShieldLoss(msg)) return;
            continue;
          }
        }

        if (m.group.position.z > 6) {
          this.meteorGroup.remove(m.group);
          this.meteors.splice(i, 1);
        }
      }
    }

    _updateEnvironment(dt) {
      this.warpSurge = Math.max(0, this.warpSurge - dt * 1.15);
      const moveSpeed = (this.mode === 'playing' ? this.speed : 8) * (1 + this.warpSurge * 1.25);

      // Dynamic rotating & gently drifting planetary backdrop per sector
      const ps = this.planetSets[this.sector - 1];
      if (ps) {
        const ud = ps.userData;
        ud.bodyA.rotation.y += dt * 0.055;
        ud.bodyA.position.x = ud.baseAx + Math.sin(this.elapsed * 0.14) * 3.8;
        ud.bodyA.position.y = ud.baseAy + Math.cos(this.elapsed * 0.19) * 2.1;
        ud.bodyB.rotation.y -= dt * 0.08;
        ud.bodyB.position.x = ud.baseBx + Math.cos(this.elapsed * 0.16) * 4.5;
        ud.bodyB.position.y = ud.baseBy + Math.sin(this.elapsed * 0.22) * 2.4;
      }

      if (this.trackGroup.visible) {
        for (const row of this.chevrons) {
          row.position.z += moveSpeed * dt;
          if (row.position.z > 16) row.position.z -= 143;
        }
      }

      const streakScale =
        this.mode === 'playing'
          ? 0.9 + Math.max(0, (this.speed - (cfg.BASE_SPEED || 20)) / 14) * 1.1 + this.warpSurge * 2.4
          : 0.45;
      for (const s of this.streaks) {
        s.position.z += moveSpeed * 1.65 * dt;
        s.scale.z = streakScale;
        if (s.position.z > 20) s.position.z = -130 - Math.random() * 25;
      }

      for (const a of this.asteroids) {
        a.position.z += moveSpeed * 0.55 * dt;
        a.rotation.x += a.userData.rx * dt;
        a.rotation.y += a.userData.ry * dt;
        if (a.position.z > 20) a.position.z = -135 - Math.random() * 20;
      }

      for (const p of this.burstParticles) {
        if (p.life > 0) {
          p.life -= dt;
          if (p.life <= 0) p.mesh.visible = false;
          else {
            p.mesh.position.x += p.vx * dt;
            p.mesh.position.y += p.vy * dt;
            p.mesh.position.z += p.vz * dt;
            p.mesh.rotation.x += dt * 5;
            p.mesh.rotation.y += dt * 4;
            p.mesh.material.opacity = p.life / p.maxLife;
          }
        }
      }

      for (const sw of this.shockwaves) {
        if (sw.life > 0) {
          sw.life -= dt;
          if (sw.life <= 0) sw.mesh.visible = false;
          else {
            const t = 1 - sw.life / sw.maxLife;
            const sc = 0.4 + t * 4.2;
            sw.mesh.scale.set(sc, sc, sc);
            sw.mesh.material.opacity = (1 - t) * 0.92;
          }
        }
      }

      for (const tr of this.tunnelRings) {
        if (tr.life > 0) {
          if (tr.delay > 0) {
            tr.delay -= dt;
            continue;
          }
          tr.mesh.visible = true;
          tr.life -= dt;
          if (tr.life <= 0) tr.mesh.visible = false;
          else {
            const t = 1 - tr.life / tr.maxLife;
            tr.mesh.position.z += 28 * dt;
            const sc = 0.65 + t * 4.2;
            tr.mesh.scale.set(sc, sc, 1);
            tr.mesh.material.opacity = (1 - t) * 0.85;
          }
        }
      }
    }

    _updateWave(dt) {
      if (this.mode !== 'playing') return;

      if (!this.activeWave) {
        this.waveDelay -= dt;
        if (this.waveDelay <= 0) this._spawnWave();
        return;
      }

      const w = this.activeWave;
      w.holder.position.z += this.speed * dt;

      const pulse = 0.94 + Math.sin(this.elapsed * 5.2) * 0.08;
      for (const p of w.portals) {
        p.vortex.rotation.z += dt * 1.9;
        p.vortexOuter.rotation.z -= dt * 1.05;
        p.halo.scale.set(pulse, pulse, 1);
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
        this._updateLasersAndMeteors(dt);
        this._updateEnvironment(dt);
        this._updateWave(dt);
        this._updateCamera(dt);

        this.renderer.render(this.scene, this.camera);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    destroy() {
      audio.stopBgm();
      if (this.rafId) cancelAnimationFrame(this.rafId);
      window.removeEventListener('resize', this._onResize);
      this.renderer.dispose();
    }
  }

  window.StarWarpEngine = StarWarpEngine;
})();
