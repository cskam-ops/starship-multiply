/**
 * StarWarp: Multiples Run — Three.js 3D Space Runner Engine (v4)
 * Features:
 * - Realistic dual-layer swirling vortex wormholes (assets/wormhole.jpg)
 * - 4 distinct Galaxy Sectors with unique planets & dynamic orbits:
 *     G1 (1-10):  Azure Nebula    | 3 lanes | 1.0x speed | 1-2 meteors
 *     G2 (11-20): Solar Frontier  | 3 lanes | 1.1x speed | 1-4 meteors
 *     G3 (21-30): Aurora Core     | 4 LANES | 1.21x spd  | 2-4 meteors + 1 Bulletproof Fireball
 *     G4 (31+):   Hypernova Abyss | 5 LANES | 1.28x spd  | 5-6 meteors + 3-4 Bulletproof Fireballs
 * - Challenge Mode (Purple Void S1-S4, unlocked after passing #2-#9 G1):
 *     S1 (1-10):  Violet Drift    | 3 lanes | 1.1x speed | (2-9)x(2-9)   | 1-3 meteors (no ice)
 *     S2 (11-20): Nebula Rift     | 4 lanes | 1.15x spd  | (2-9)x(4-12)  | 2-4 meteors (w/ ice)
 *     S3 (21-30): Pulsar Vortex   | 5 lanes | 1.2x speed | (4-9)x(11-20) | 3-5 meteors + 1-2 Fireballs
 *     S4 (31+):   Singularity     | 6 LANES | 1.25x spd  | (11-20)x(11-20) | 3-5 meteors + 2-4 Fireballs
 * - Blazing Fireball Bulletproof Meteors (1.3x stable speed; never share lane with normal/2-HP meteors)
 * - Correct popup: "Correct!" (row 1) / "2 × 2 = 4" (row 2)
 */
(function () {
  const cfg = window.STARWARP_CONFIG;
  const shipsApi = window.STARWARP_SHIPS;
  const audio = window.STARWARP_AUDIO;

  const LANE_W = cfg.LANE_WIDTH || 3.3;
  const LANE_X_3 = [-LANE_W, 0, LANE_W];
  const LANE_X_4 = [-LANE_W * 1.5, -LANE_W * 0.5, LANE_W * 0.5, LANE_W * 1.5];
  const LANE_X_5 = [-LANE_W * 2, -LANE_W, 0, LANE_W, LANE_W * 2];
  const LANE_X_6 = [-LANE_W * 2.5, -LANE_W * 1.5, -LANE_W * 0.5, LANE_W * 0.5, LANE_W * 1.5, LANE_W * 2.5];
  const LANE_W_7 = 2.75;
  const LANE_X_7 = [-LANE_W_7 * 3, -LANE_W_7 * 2, -LANE_W_7, 0, LANE_W_7, LANE_W_7 * 2, LANE_W_7 * 3];
  const SPAWN_Z = cfg.GATE_SPAWN_Z || -118;

  const SECTORS = [
    {
      id: 1,
      name: 'Azure Nebula',
      lanes: 3,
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
      lanes: 3,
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
      lanes: 4,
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
    {
      id: 4,
      name: 'Hypernova Abyss',
      lanes: 5,
      fog: 0x180620,
      skyBg: '#0d0314',
      clouds: [
        { x: 256, y: 95, r: 190, col: 'rgba(245, 158, 11, 0.30)' },
        { x: 110, y: 145, r: 165, col: 'rgba(225, 29, 72, 0.32)' },
        { x: 400, y: 135, r: 165, col: 'rgba(234, 88, 12, 0.30)' },
        { x: 256, y: 185, r: 150, col: 'rgba(251, 191, 36, 0.18)' },
        { x: 70, y: 75, r: 125, col: 'rgba(190, 24, 93, 0.25)' },
      ],
      railColor: 0xfbbf24,
      outerRailColor: 0xf43f5e,
      chevronColor: 'rgba(253, 224, 71, 0.66)',
      streakColor: 0xfde68a,
      starColor: 0xfffbeb,
      floorColor: 0x1a071b,
      astColor: 0x705868,
      vortexOuterTint: 0xfde047,
    },
  ];

  // Purple Challenge Mode Sectors (S1–S4): progressively richer violet-magenta skies + 3/4/5/6 lanes
  const CHALLENGE_SECTORS = [
    {
      id: 1,
      name: 'Violet Drift',
      lanes: 3,
      fog: 0x16062e,
      skyBg: '#0c021c',
      clouds: [
        { x: 120, y: 95, r: 175, col: 'rgba(147, 51, 234, 0.42)' },
        { x: 375, y: 110, r: 165, col: 'rgba(192, 38, 211, 0.34)' },
        { x: 256, y: 150, r: 195, col: 'rgba(109, 40, 217, 0.32)' },
        { x: 430, y: 65, r: 135, col: 'rgba(56, 189, 248, 0.22)' },
        { x: 65, y: 175, r: 130, col: 'rgba(232, 121, 249, 0.26)' },
      ],
      railColor: 0xc084fc,
      outerRailColor: 0xf0abfc,
      chevronColor: 'rgba(192, 132, 252, 0.68)',
      streakColor: 0xd8b4fe,
      starColor: 0xf5f3ff,
      floorColor: 0x14042c,
      astColor: 0x6b4f8c,
      vortexOuterTint: 0xd8b4fe,
    },
    {
      id: 2,
      name: 'Nebula Rift',
      lanes: 4,
      fog: 0x1c0538,
      skyBg: '#110224',
      clouds: [
        { x: 105, y: 85, r: 185, col: 'rgba(168, 85, 247, 0.45)' },
        { x: 390, y: 100, r: 180, col: 'rgba(217, 70, 239, 0.38)' },
        { x: 256, y: 135, r: 200, col: 'rgba(126, 34, 206, 0.36)' },
        { x: 435, y: 155, r: 145, col: 'rgba(236, 72, 153, 0.28)' },
        { x: 75, y: 165, r: 140, col: 'rgba(34, 211, 238, 0.24)' },
      ],
      railColor: 0xe879f9,
      outerRailColor: 0x818cf8,
      chevronColor: 'rgba(232, 121, 249, 0.72)',
      streakColor: 0xf0abfc,
      starColor: 0xfdf4ff,
      floorColor: 0x1b0436,
      astColor: 0x764c9e,
      vortexOuterTint: 0xf0abfc,
    },
    {
      id: 3,
      name: 'Pulsar Vortex',
      lanes: 5,
      fog: 0x22043f,
      skyBg: '#140129',
      clouds: [
        { x: 256, y: 95, r: 205, col: 'rgba(192, 38, 211, 0.44)' },
        { x: 100, y: 135, r: 185, col: 'rgba(139, 92, 246, 0.44)' },
        { x: 410, y: 120, r: 180, col: 'rgba(236, 72, 153, 0.38)' },
        { x: 256, y: 180, r: 165, col: 'rgba(56, 189, 248, 0.26)' },
        { x: 65, y: 65, r: 145, col: 'rgba(250, 204, 21, 0.22)' },
      ],
      railColor: 0xf472b6,
      outerRailColor: 0xc084fc,
      chevronColor: 'rgba(244, 114, 182, 0.74)',
      streakColor: 0xf9a8d4,
      starColor: 0xfff1f2,
      floorColor: 0x21043d,
      astColor: 0x824b9c,
      vortexOuterTint: 0xf9a8d4,
    },
    {
      id: 4,
      name: 'Singularity',
      lanes: 6,
      fog: 0x290444,
      skyBg: '#18012e',
      clouds: [
        { x: 256, y: 90, r: 220, col: 'rgba(217, 70, 239, 0.48)' },
        { x: 95, y: 130, r: 195, col: 'rgba(124, 58, 237, 0.48)' },
        { x: 415, y: 130, r: 195, col: 'rgba(244, 63, 94, 0.40)' },
        { x: 256, y: 175, r: 180, col: 'rgba(251, 191, 36, 0.26)' },
        { x: 160, y: 55, r: 140, col: 'rgba(34, 211, 238, 0.28)' },
        { x: 355, y: 55, r: 140, col: 'rgba(232, 121, 249, 0.34)' },
      ],
      railColor: 0xf0abfc,
      outerRailColor: 0xfbbf24,
      chevronColor: 'rgba(240, 171, 252, 0.76)',
      streakColor: 0xfde68a,
      starColor: 0xfdf4ff,
      floorColor: 0x240440,
      astColor: 0x8a4ca6,
      vortexOuterTint: 0xf5d0fe,
    },
  ];

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function pickChallengeQuestion(step) {
    let aMin = 2, aMax = 9, bMin = 2, bMax = 9;
    if (step >= 31) {
      aMin = 11; aMax = 20; bMin = 11; bMax = 20;
    } else if (step >= 21) {
      aMin = 4; aMax = 9; bMin = 11; bMax = 20;
    } else if (step >= 11) {
      aMin = 2; aMax = 9; bMin = 4; bMax = 12;
    }
    const a = randInt(aMin, aMax);
    const b = randInt(bMin, bMax);
    return { a, b, target: a * b };
  }

  function makeNebulaSkyTexture(sector) {
    const c = document.createElement('canvas');
    c.width = 1536;
    c.height = 768;
    const ctx = c.getContext('2d');
    ctx.fillStyle = sector.skyBg;
    ctx.fillRect(0, 0, 1536, 768);

    // Rich layered nebula clouds (scaled cleanly for 1536x768 sky dome)
    sector.clouds.forEach((cl) => {
      const cx = cl.x * 3;
      const cy = cl.y * 3;
      const cr = cl.r * 3;
      const g = ctx.createRadialGradient(cx, cy, 24, cx, cy, cr);
      g.addColorStop(0, cl.col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1536, 768);
    });

    // Subtle diagonal Milky Way cosmic ribbon
    const mw = ctx.createLinearGradient(0, 150, 1536, 620);
    mw.addColorStop(0, 'rgba(255,255,255,0)');
    mw.addColorStop(0.45, 'rgba(186,230,253,0.075)');
    mw.addColorStop(0.6, 'rgba(167,243,208,0.045)');
    mw.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mw;
    ctx.fillRect(0, 0, 1536, 768);

    // 1100 razor-sharp round pinpoint stars
    const tints = ['#ffffff', '#e0f2fe', '#fef3c7', '#bae6fd', '#fce7f3'];
    for (let i = 0; i < 1100; i++) {
      const x = Math.random() * 1536;
      const y = Math.random() * 768;
      const r = 0.45 + Math.pow(Math.random(), 2.8) * 1.1;
      ctx.globalAlpha = 0.35 + Math.random() * 0.65;
      ctx.fillStyle = tints[i % tints.length];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 42 delicate crisp hero stars (tight radial glow, never blurry boxes!)
    for (let i = 0; i < 42; i++) {
      const x = Math.random() * 1536;
      const y = Math.random() * 768;
      const hr = 2.4 + Math.random() * 2.4;
      const hg = ctx.createRadialGradient(x, y, 0.2, x, y, hr);
      hg.addColorStop(0, 'rgba(255,255,255,1)');
      hg.addColorStop(0.28, 'rgba(224,242,254,0.62)');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(x, y, hr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(c);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  function makeBandedPlanetTexture(stops) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    stops.forEach((col, i) => grad.addColorStop(i / (stops.length - 1), col));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Turbulent wavy gas-giant cloud bands
    for (let i = 0; i < 28; i++) {
      const y0 = i * 9.2;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      for (let x = 0; x <= 512; x += 24) {
        ctx.lineTo(x, y0 + Math.sin(x * 0.025 + i * 0.9) * (2.5 + (i % 3) * 1.4));
      }
      ctx.lineWidth = 4 + (i % 4) * 2.2;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(6,16,34,0.18)';
      ctx.stroke();
    }

    // Iconic swirling vortex storm spot
    const sx = 310;
    const sy = 148;
    const sg = ctx.createRadialGradient(sx, sy, 3, sx, sy, 34);
    sg.addColorStop(0, 'rgba(254, 215, 170, 0.72)');
    sg.addColorStop(0.55, 'rgba(234, 88, 12, 0.5)');
    sg.addColorStop(1, 'rgba(15, 61, 94, 0)');
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(1.8, 0.85);
    ctx.translate(-sx, -sy);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makePlanetRingTexture(primaryRgba, secondaryRgba) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 16;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 16);
    for (let x = 0; x < 256; x++) {
      const t = x / 255;
      // Realistic Cassini-style ring gaps & translucent dust ringlets
      const edgeFade = Math.sin(t * Math.PI);
      const gap = t > 0.56 && t < 0.65 ? 0.08 : t > 0.8 && t < 0.84 ? 0.2 : 1.0;
      const band = 0.55 + 0.45 * Math.sin(t * 62) * Math.cos(t * 17);
      const a = Math.max(0, Math.min(1, edgeFade * gap * band));
      ctx.fillStyle = x % 3 === 0 ? secondaryRgba : primaryRgba;
      ctx.globalAlpha = a;
      ctx.fillRect(x, 0, 1, 16);
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // Lightweight GLSL Fresnel atmospheric rim halo (instant movie-grade planet glow!)
  function makeAtmosphereMaterial(colorHex, power, intensity) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(colorHex) },
        uPower: { value: power || 3.2 },
        uIntensity: { value: intensity || 0.85 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uPower;
        uniform float uIntensity;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float rim = 1.0 - max(0.0, dot(normalize(vNormal), normalize(vViewPos)));
          float glow = pow(rim, uPower) * uIntensity;
          gl_FragColor = vec4(uColor, glow);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      depthWrite: false,
      fog: false,
    });
  }

  function makeLavaPlanetTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(256, 128, 20, 256, 128, 290);
    g.addColorStop(0, '#7c2d12');
    g.addColorStop(0.5, '#450a0a');
    g.addColorStop(1, '#140407');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    // Dark obsidian crust plates
    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 256, 14 + Math.random() * 28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(12, 10, 12, 0.35)';
      ctx.fill();
    }

    // Branching molten lava rivers (glow outer + white-gold core)
    for (let i = 0; i < 28; i++) {
      const pts = [];
      let x = Math.random() * 512;
      let y = Math.random() * 256;
      pts.push([x, y]);
      for (let s = 0; s < 7; s++) {
        x += (Math.random() - 0.5) * 78;
        y += (Math.random() - 0.5) * 44;
        pts.push([x, y]);
      }
      ctx.beginPath();
      pts.forEach(([px, py], k) => (k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.72)';
      ctx.lineWidth = 6 + (i % 4) * 2;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.92)' : 'rgba(253, 186, 116, 0.85)';
      ctx.lineWidth = 2 + (i % 2);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeAsteroidTexture(isArmored) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isArmored ? '#334155' : '#57534e';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 64; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = 8 + Math.random() * 24;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 2 === 0
          ? isArmored
            ? 'rgba(56, 189, 248, 0.18)'
            : 'rgba(168, 162, 158, 0.24)'
          : 'rgba(15, 23, 42, 0.26)';
      ctx.fill();
    }

    // Defined impact craters with sunlit rims & crystal veins
    for (let i = 0; i < 16; i++) {
      const x = 18 + Math.random() * 220;
      const y = 18 + Math.random() * 220;
      const r = 7 + Math.random() * 16;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = isArmored ? 'rgba(125, 211, 252, 0.65)' : 'rgba(214, 211, 209, 0.42)';
      ctx.stroke();
    }

    if (isArmored) {
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        let vx = Math.random() * 256;
        let vy = Math.random() * 256;
        ctx.moveTo(vx, vy);
        for (let k = 0; k < 4; k++) {
          vx += (Math.random() - 0.5) * 48;
          vy += (Math.random() - 0.5) * 48;
          ctx.lineTo(vx, vy);
        }
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeRockBumpTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * 128;
      const y = Math.random() * 128;
      const r = 4 + Math.random() * 11;
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, '#2a2a2a');
      g.addColorStop(0.75, '#555555');
      g.addColorStop(1, '#cfcfcf');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeCrystalPlanetTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 512, 256);
    g.addColorStop(0, '#022c22');
    g.addColorStop(0.32, '#0d9488');
    g.addColorStop(0.55, '#34d399');
    g.addColorStop(0.8, '#0891b2');
    g.addColorStop(1, '#082f49');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    // Shimmering polar ice caps
    const topCap = ctx.createLinearGradient(0, 0, 0, 44);
    topCap.addColorStop(0, 'rgba(236, 253, 245, 0.72)');
    topCap.addColorStop(1, 'rgba(236, 253, 245, 0)');
    ctx.fillStyle = topCap;
    ctx.fillRect(0, 0, 512, 44);

    // Flowing emerald-cyan aurora ribbons
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      const baseY = 18 + i * 14;
      for (let x = 0; x <= 512; x += 18) {
        const y = baseY + Math.sin(x * 0.032 + i * 0.8) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(167, 243, 208, 0.48)' : 'rgba(103, 232, 249, 0.45)';
      ctx.lineWidth = 4 + (i % 3) * 2;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeAccretionDiskTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 16;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.12, 'rgba(254,249,195,0.98)');
    g.addColorStop(0.32, 'rgba(251,191,36,0.9)');
    g.addColorStop(0.6, 'rgba(244,63,94,0.68)');
    g.addColorStop(0.85, 'rgba(126,34,206,0.3)');
    g.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 16);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeChallengeAccretionTexture(variant) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const cx = 128;
    const cy = 128;
    ctx.clearRect(0, 0, 256, 256);

    const g = ctx.createRadialGradient(cx, cy, 34, cx, cy, 126);
    if (variant === 'white') {
      g.addColorStop(0.0, 'rgba(255,255,255,0)');
      g.addColorStop(0.18, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.36, 'rgba(186,230,253,0.72)');
      g.addColorStop(0.58, 'rgba(192,132,252,0.42)');
      g.addColorStop(0.82, 'rgba(126,34,206,0.16)');
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
    } else {
      g.addColorStop(0.0, 'rgba(0,0,0,0)');
      g.addColorStop(0.14, 'rgba(253,230,138,0.92)');
      g.addColorStop(0.28, 'rgba(232,121,249,0.78)');
      g.addColorStop(0.5, 'rgba(147,51,234,0.48)');
      g.addColorStop(0.76, 'rgba(88,28,135,0.2)');
      g.addColorStop(1.0, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 126, 0, Math.PI * 2);
    ctx.fill();

    // Subtle concentric plasma filaments swirling around the horizon
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 10; i++) {
      const r = 46 + i * 7.2;
      const start = i * 0.9;
      ctx.beginPath();
      ctx.arc(0, 0, r, start, start + Math.PI * 1.15);
      ctx.strokeStyle =
        variant === 'white'
          ? i % 2 === 0
            ? 'rgba(224,242,254,0.48)'
            : 'rgba(216,180,254,0.34)'
          : i % 2 === 0
            ? 'rgba(240,171,252,0.46)'
            : 'rgba(253,230,138,0.3)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeSpiralGalaxyCloudTexture(primary, secondary, coreColor) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const cx = 128;
    const cy = 128;
    ctx.clearRect(0, 0, 256, 256);

    // Soft outer luminous halo
    const base = ctx.createRadialGradient(cx, cy, 4, cx, cy, 122);
    base.addColorStop(0, coreColor);
    base.addColorStop(0.28, primary);
    base.addColorStop(0.62, secondary);
    base.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(cx, cy, 122, 0, Math.PI * 2);
    ctx.fill();

    // Swirling multi-arm spiral nebula wisps
    ctx.save();
    ctx.translate(cx, cy);
    for (let arm = 0; arm < 3; arm++) {
      const a0 = (arm * Math.PI * 2) / 3;
      for (let i = 0; i < 48; i++) {
        const t = i / 48;
        const r = 10 + t * 102;
        const ang = a0 + t * 4.2;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        const rad = 10 + t * 22;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, arm % 2 === 0 ? primary : secondary);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.globalAlpha = (1 - t * 0.72) * 0.55;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // Bright galactic nucleus
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
    core.addColorStop(0, 'rgba(255,255,255,0.95)');
    core.addColorStop(0.4, coreColor);
    core.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();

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
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Glowing outer chevron + crisp inner leading chevron
    ctx.strokeStyle = rgba;
    ctx.shadowColor = rgba;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(20, 96);
    ctx.lineTo(64, 48);
    ctx.lineTo(108, 96);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(32, 62);
    ctx.lineTo(64, 28);
    ctx.lineTo(96, 62);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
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

  function makeFireballGlowTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
    g.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.26, 'rgba(254, 240, 138, 0.92)');
    g.addColorStop(0.52, 'rgba(251, 146, 60, 0.65)');
    g.addColorStop(0.76, 'rgba(244, 114, 182, 0.28)');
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

    const bg = ctx.createRadialGradient(128, 128, 14, 128, 128, 68);
    bg.addColorStop(0, 'rgba(2, 8, 22, 0.94)');
    bg.addColorStop(0.62, 'rgba(4, 18, 42, 0.56)');
    bg.addColorStop(1, 'rgba(4, 18, 42, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(128, 128, 68, 0, Math.PI * 2);
    ctx.fill();

    const text = String(value);
    const fontSize = text.length >= 3 ? 116 : text.length === 2 ? 148 : 164;
    ctx.font = `900 ${fontSize}px "Arial Rounded MT Bold", "SF Pro Rounded", "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = 16;
    ctx.strokeStyle = 'rgba(2, 20, 44, 0.98)';
    ctx.strokeText(text, 128, 134);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 128, 134);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  class StarWarpEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.cb = callbacks || {};
      this.mode = 'hangar';
      this.selectedShipNum = 2;
      this.classicShipNum = 2;
      this.armoryBays = [];
      this.armoryBayMap = {};
      this.hangarCamYaw = 0;
      this.hangarTargetYaw = 0;
      this.hangarOverview = true;
      this.customLabMode = false;
      this.customLabYaw = 2.48;
      this.customLabPitch = 0.24;
      this.customLabZoom = 6.2;
      this.customLabDimPlane = null;
      this.customStudioLight = null;
      this.challengeLocked = true;
      this.gameMode = 'classic'; // 'classic' | 'challenge'
      this.challengeA = 2;
      this.challengeB = 2;
      this.lastSolvedEquation = '';
      this.gradeMode = 'beginner';
      this.gradeLabel = 'P1–P3';
      this.sector = 1;
      this.laneCount = 3;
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
      this.speed = cfg.BASE_SPEED || 20;
      this.tier = 1;
      this.startTimeMs = 0;
      this.lastCorrectLane = -1;
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.shieldFlash = 0;
      this.shieldFlashColor = 0x22d3ee;
      this.invulnTimer = 0;
      this.useCustomAppearance = false;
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
      this.explosionFlashes = [];
      this.debrisChunks = [];
      this.embers = [];
      this.emberTimer = 0;
      this.boomLightLife = 0;
      this.tunnelRings = [];
      this.lightspeedBeams = [];
      this.ufos = [];
      this.ufoSpawnTimer = 4.0;
      this.challengeSets = [];
      this.challengeTextures = [];
      this.divePortal = null;
      this.diveState = { active: false, timer: 0, duration: 0.62 };
      this.miniWarp = 0;
      this.intro = { active: false, timer: 0, duration: 2.25, launched: false };
      this.lightspeed = {
        active: false,
        timer: 0,
        duration: 2.55,
        swapped: false,
        targetSector: 1,
      };
      this.rafId = null;

      this._initRenderer();
      this._initScene();
      this._bindResize();
      this._bindHangarTap();
      this.applySectorTheme(1, false);
      this.setShip(this.selectedShipNum);
      this.setMode('hangar');
      this._startLoop();
    }

    _bindHangarTap() {
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downX = 0;
      let downY = 0;
      let downOk = false;

      this.canvas.addEventListener('pointerdown', (e) => {
        if (e.target !== this.canvas || this.mode !== 'hangar') {
          downOk = false;
          return;
        }
        downOk = true;
        downX = e.clientX;
        downY = e.clientY;
      });

      this.canvas.addEventListener('pointerup', (e) => {
        if (!downOk || e.target !== this.canvas || this.mode !== 'hangar') {
          downOk = false;
          return;
        }
        downOk = false;
        if (this.takeoff && this.takeoff.active) return;
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        if (Math.hypot(dx, dy) > 14) return;
        if (!this.bayHitTargets || !this.bayHitTargets.length) return;

        const rect = this.canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, this.camera);
        const hits = raycaster.intersectObjects(this.bayHitTargets, false);
        if (hits && hits.length > 0) {
          const shipNum = hits[0].object.userData && hits[0].object.userData.bayShipNum;
          if (shipNum && this.cb.onSelectShip) {
            this.cb.onSelectShip(shipNum);
          }
        }
      });
    }

    _getLaneXs() {
      if (this.laneCount === 7) return LANE_X_7;
      if (this.laneCount === 6) return LANE_X_6;
      if (this.laneCount === 5) return LANE_X_5;
      if (this.laneCount === 4) return LANE_X_4;
      return LANE_X_3;
    }

    _initRenderer() {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.MAX_PIXEL_RATIO || 1.75));
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      this.renderer.setClearColor(0x030714, 1);
      this.canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    }

    _createMeteorMesh(hp, isBulletproof) {
      const group = new THREE.Group();

      if (isBulletproof) {
        // Blazing FIREBALL Bulletproof Meteor with molten lava texture & fiery plume!
        const geo = new THREE.DodecahedronGeometry(0.95, 1);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const f = 0.82 + ((i * 23) % 13) * 0.028;
          pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f, pos.getZ(i) * f);
        }
        geo.computeVertexNormals();

        const rockMat = new THREE.MeshPhongMaterial({
          map: this.magmaTex,
          bumpMap: this.rockBumpTex,
          bumpScale: 0.09,
          color: 0xffb703,
          emissive: 0xff5a1f,
          emissiveIntensity: 0.9,
          flatShading: true,
          shininess: 38,
          specular: 0xfef08a,
        });
        const rock = new THREE.Mesh(geo, rockMat);
        group.add(rock);

        const bowGlow = new THREE.Mesh(
          new THREE.PlaneGeometry(4.1, 4.1),
          new THREE.MeshBasicMaterial({
            map: this.fireballGlowTex,
            transparent: true,
            opacity: 0.96,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        bowGlow.position.set(0, 0, 0.72);
        group.add(bowGlow);

        const tailOuter = new THREE.Mesh(
          new THREE.ConeGeometry(1.24, 6.8, 12, 1, true),
          new THREE.MeshBasicMaterial({
            color: 0xfb7185,
            transparent: true,
            opacity: 0.44,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        tailOuter.rotation.x = -Math.PI / 2;
        tailOuter.position.set(0, 0, -3.4);
        group.add(tailOuter);

        const tailMid = new THREE.Mesh(
          new THREE.ConeGeometry(0.92, 5.4, 12),
          new THREE.MeshBasicMaterial({
            color: 0xfb923c,
            transparent: true,
            opacity: 0.62,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        tailMid.rotation.x = -Math.PI / 2;
        tailMid.position.set(0, 0, -2.7);
        group.add(tailMid);

        const tailCore = new THREE.Mesh(
          new THREE.ConeGeometry(0.5, 3.8, 10),
          new THREE.MeshBasicMaterial({
            color: 0xfef9c3,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        tailCore.rotation.x = -Math.PI / 2;
        tailCore.position.set(0, 0, -1.9);
        group.add(tailCore);

        return {
          group,
          rock,
          rockMat,
          bowGlow,
          tailOuter,
          tailMid,
          tailCore,
          isBulletproof: true,
        };
      }

      // Blastable cratered asteroid (exact clean look of background asteroids + ice-crystal armored variant!)
      const isArmored = hp >= 2;
      const geo = new THREE.DodecahedronGeometry(isArmored ? 1.06 : 0.96, 1);

      const rockMat = new THREE.MeshPhongMaterial({
        map: isArmored ? this.armoredAstTex : this.rockAstTex,
        bumpMap: this.rockBumpTex,
        bumpScale: isArmored ? 0.09 : 0.08,
        color: isArmored ? 0x7dd3fc : 0xa8a29e,
        emissive: isArmored ? 0x0369a1 : 0x292524,
        emissiveIntensity: isArmored ? 0.45 : 0.14,
        flatShading: true,
        shininess: isArmored ? 64 : 14,
        specular: isArmored ? 0xe0f2fe : 0x78716c,
      });
      const rock = new THREE.Mesh(geo, rockMat);
      group.add(rock);

      const warnRingMat = new THREE.MeshBasicMaterial({
        color: isArmored ? 0x38bdf8 : 0xd6d3d1,
        transparent: true,
        opacity: isArmored ? 0.72 : 0.36,
        depthWrite: false,
      });
      const warnRing = new THREE.Mesh(
        new THREE.TorusGeometry(isArmored ? 1.32 : 1.18, 0.045, 6, 28),
        warnRingMat
      );
      group.add(warnRing);

      let armorRing = null;
      if (isArmored) {
        // Frosty ice-crystal aura + tilted crystalline ring + 4 glowing ice shards
        const aura = new THREE.Mesh(
          new THREE.PlaneGeometry(3.8, 3.8),
          new THREE.MeshBasicMaterial({
            map: this.glowHaloTex,
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.52,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        aura.position.z = 0.22;

        armorRing = new THREE.Group();
        armorRing.add(aura);
        const r2 = new THREE.Mesh(
          new THREE.TorusGeometry(1.4, 0.06, 8, 28),
          new THREE.MeshBasicMaterial({
            color: 0xbae6fd,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        r2.rotation.x = Math.PI / 2.6;
        armorRing.add(r2);
        [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((ang) => {
          const gem = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.24, 0),
            new THREE.MeshPhongMaterial({
              color: 0xe0f2fe,
              emissive: 0x38bdf8,
              emissiveIntensity: 0.75,
              shininess: 90,
            })
          );
          gem.scale.set(0.75, 1.35, 0.75);
          gem.position.set(
            Math.cos(ang) * 1.4,
            Math.sin(ang) * 0.49,
            Math.sin(ang) * 1.29
          );
          armorRing.add(gem);
        });
        group.add(armorRing);
      }

      return { group, rock, rockMat, warnRing, warnRingMat, armorRing, isIce: isArmored, isBulletproof: false };
    }

    _buildTrackGroup(laneXs) {
      // Pure open deep space! Only ultra-thin, faint translucent lane filaments
      // so kids clearly read the 3/5 lanes without any solid highway ramp or pylons.
      const group = new THREE.Group();
      const count = laneXs.length;
      const halfSpan = (count * LANE_W) / 2;
      const railGeo = new THREE.BoxGeometry(0.035, 0.02, 160);

      for (let i = 0; i <= count; i++) {
        const rx = -halfSpan + i * LANE_W;
        const isOuter = i === 0 || i === count;
        const rail = new THREE.Mesh(railGeo, isOuter ? this.outerRailMat : this.railMat);
        rail.position.set(rx, -1.65, -62);
        group.add(rail);
      }

      group.userData = { chevrons: [], pylons: [] };
      return group;
    }

    _initScene() {
      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x04091b, 0.0068);

      this.camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        260
      );

      // Balanced matte-friendly lighting (shows every panel seam & 3D detail without glare!)
      this.scene.add(new THREE.HemisphereLight(0xb8dcff, 0x162033, 0.56));
      const key = new THREE.DirectionalLight(0xfff4e6, 0.72);
      key.position.set(10, 18, 12);
      this.scene.add(key);
      const rim = new THREE.DirectionalLight(0x38bdf8, 0.58);
      rim.position.set(-14, 7, -18);
      this.scene.add(rim);

      // Dynamic engine PointLight (subtle ship glow wash) + explosion/vortex flash PointLight
      this.engineLight = new THREE.PointLight(0x22d3ee, 0.72, 11, 2.0);
      this.engineLight.position.set(0, -0.35, 1.8);
      this.scene.add(this.engineLight);

      this.boomLight = new THREE.PointLight(0xfb923c, 0, 28, 1.5);
      this.scene.add(this.boomLight);

      this.sectorTextures = SECTORS.map((s) => ({
        sky: makeNebulaSkyTexture(s),
        chevron: makeChevronTexture(s.chevronColor),
      }));
      this.challengeTextures = CHALLENGE_SECTORS.map((s) => ({
        sky: makeNebulaSkyTexture(s),
        chevron: makeChevronTexture(s.chevronColor),
      }));

      this.vortexTex = makeFallbackVortexTexture();
      const applyVortexTex = (tex) => {
        tex.needsUpdate = true;
        this.vortexTex = tex;
        if (this.activeWave) {
          this.activeWave.portals.forEach((p) => {
            p.vortex.material.map = tex;
            p.vortex.material.needsUpdate = true;
            p.vortexOuter.material.map = tex;
            p.vortexOuter.material.needsUpdate = true;
          });
        }
        if (this.divePortal) {
          this.divePortal.vortex.material.map = tex;
          this.divePortal.vortex.material.needsUpdate = true;
          this.divePortal.outer.material.map = tex;
          this.divePortal.outer.material.needsUpdate = true;
        }
      };
      // Embedded JPEG data URL + true luminance-alpha cutout eliminates black backgrounds on ALL galaxies (G1-G4) & iPad Safari!
      const wormholeImg = new Image();
      wormholeImg.onload = () => {
        const w = 320;
        const h = 320;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.drawImage(wormholeImg, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxR = w * 0.49;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4;
            const r = d[idx];
            const g = d[idx + 1];
            const b = d[idx + 2];
            const lum = Math.max(r, g, b);
            // Distance fade keeps outer border 100% transparent
            const dist = Math.hypot(x - cx, y - cy) / maxR;
            const edgeFade = dist >= 1.0 ? 0 : dist > 0.72 ? Math.max(0, (1.0 - dist) / 0.28) : 1;
            // Remove dark background pixels cleanly while keeping electric blue spiral arms bright
            const lumAlpha = lum <= 18 ? 0 : Math.min(1, Math.pow((lum - 18) / 145, 0.85));
            d[idx + 3] = Math.round(255 * lumAlpha * edgeFade);
          }
        }
        ctx.putImageData(imgData, 0, 0);
        const t = new THREE.CanvasTexture(c);
        t.generateMipmaps = false;
        t.minFilter = THREE.LinearFilter;
        t.magFilter = THREE.LinearFilter;
        applyVortexTex(t);
      };
      wormholeImg.src = 'data:image/jpeg;base64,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';

      this.glowHaloTex = makeGlowHaloTexture();
      this.fireballGlowTex = makeFireballGlowTexture();
      this.magmaTex = makeLavaPlanetTexture();
      this.rockAstTex = makeAsteroidTexture(false);
      this.armoredAstTex = makeAsteroidTexture(true);
      this.rockBumpTex = makeRockBumpTexture();

      // Sky dome
      this.skyMat = new THREE.MeshBasicMaterial({
        map: this.sectorTextures[0].sky,
        side: THREE.BackSide,
        fog: false,
      });
      this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), this.skyMat);
      this.skyDome.renderOrder = -10;
      this.scene.add(this.skyDome);

      // 4 Distinct planetary backdrops with refined GLSL Fresnel atmospheric halos & Cassini rings
      this.planetSets = [];

      // Sector 1: Ringed blue-amber Gas Giant + soft icy moon
      const pSet1 = new THREE.Group();
      const s1Giant = new THREE.Group();
      s1Giant.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(13.5, 32, 22),
          new THREE.MeshPhongMaterial({
            map: makeBandedPlanetTexture([
              '#0b2e49', '#1d6f8a', '#e2b07e', '#0e7490', '#fb923c', '#1e3a5f', '#071224',
            ]),
            shininess: 14,
            specular: 0x334155,
            fog: false,
          })
        )
      );
      s1Giant.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(14.35, 28, 20),
          makeAtmosphereMaterial(0x38bdf8, 3.8, 0.72)
        )
      );
      const s1RingTex = makePlanetRingTexture('rgba(186,230,253,0.9)', 'rgba(253,230,138,0.85)');
      const s1Ring = new THREE.Mesh(
        new THREE.RingGeometry(17.2, 28.5, 56),
        new THREE.MeshBasicMaterial({
          map: s1RingTex,
          transparent: true,
          opacity: 0.68,
          side: THREE.DoubleSide,
          depthWrite: false,
          fog: false,
        })
      );
      s1Ring.rotation.x = Math.PI / 2.4;
      s1Ring.rotation.y = 0.25;
      s1Giant.add(s1Ring);
      s1Giant.position.set(42, 26, -142);
      pSet1.add(s1Giant);
      const s1Moon = new THREE.Group();
      s1Moon.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(6.2, 24, 16),
          new THREE.MeshPhongMaterial({
            color: 0xbec8d6,
            map: this.rockAstTex,
            bumpMap: this.rockBumpTex,
            bumpScale: 0.1,
            emissive: 0x0c4a6e,
            emissiveIntensity: 0.2,
            shininess: 12,
            specular: 0x475569,
            fog: false,
          })
        )
      );
      s1Moon.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(6.62, 20, 14),
          makeAtmosphereMaterial(0x7dd3fc, 4.0, 0.45)
        )
      );
      s1Moon.position.set(-46, 22, -134);
      pSet1.add(s1Moon);
      pSet1.userData = { bodyA: s1Giant, bodyB: s1Moon, baseAx: 42, baseAy: 26, baseBx: -46, baseBy: 22 };
      this.scene.add(pSet1);
      this.planetSets.push(pSet1);

      // Sector 2: Ringless Blazing Lava Planet (Fresnel fire rim) + Binary Golden Sun
      const pSet2 = new THREE.Group();
      const s2Lava = new THREE.Group();
      s2Lava.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(20, 32, 22),
          new THREE.MeshPhongMaterial({
            map: this.magmaTex,
            bumpMap: this.rockBumpTex,
            bumpScale: 0.18,
            emissive: 0x9a3412,
            emissiveIntensity: 0.55,
            shininess: 14,
            fog: false,
          })
        )
      );
      s2Lava.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(21.4, 28, 20),
          makeAtmosphereMaterial(0xf97316, 2.7, 1.05)
        )
      );
      s2Lava.position.set(-44, 10, -132);
      pSet2.add(s2Lava);
      const s2SunGroup = new THREE.Group();
      s2SunGroup.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(10.5, 26, 18),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
        )
      );
      s2SunGroup.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(11.8, 24, 16),
          makeAtmosphereMaterial(0xf59e0b, 2.2, 1.15)
        )
      );
      s2SunGroup.add(
        new THREE.Mesh(
          new THREE.PlaneGeometry(58, 58),
          new THREE.MeshBasicMaterial({
            map: this.glowHaloTex,
            color: 0xf97316,
            transparent: true,
            opacity: 0.82,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          })
        )
      );
      const s2Sat = new THREE.Mesh(
        new THREE.SphereGeometry(3.8, 18, 14),
        new THREE.MeshPhongMaterial({ color: 0xfdba74, emissive: 0x7c2d12, emissiveIntensity: 0.35, fog: false })
      );
      s2Sat.position.set(-18, -5, 10);
      s2SunGroup.add(s2Sat);
      s2SunGroup.position.set(48, 34, -148);
      pSet2.add(s2SunGroup);
      pSet2.visible = false;
      pSet2.userData = { bodyA: s2Lava, bodyB: s2SunGroup, baseAx: -44, baseAy: 10, baseBx: 48, baseBy: 34 };
      this.scene.add(pSet2);
      this.planetSets.push(pSet2);

      // Sector 3: Vertical Split-Ring Emerald Exoplanet (aurora + Fresnel halo) + Cyan Crystal Moon
      const pSet3 = new THREE.Group();
      const s3Exo = new THREE.Group();
      s3Exo.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(15, 32, 22),
          new THREE.MeshPhongMaterial({
            map: makeCrystalPlanetTexture(),
            emissive: 0x065f46,
            emissiveIntensity: 0.42,
            shininess: 42,
            fog: false,
          })
        )
      );
      s3Exo.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(16.2, 28, 20),
          makeAtmosphereMaterial(0x34d399, 2.9, 0.96)
        )
      );
      const s3RingTex = makePlanetRingTexture('rgba(110,231,183,0.9)', 'rgba(34,211,238,0.85)');
      const s3R1 = new THREE.Mesh(
        new THREE.RingGeometry(19, 29.5, 56),
        new THREE.MeshBasicMaterial({
          map: s3RingTex,
          transparent: true,
          opacity: 0.68,
          side: THREE.DoubleSide,
          depthWrite: false,
          fog: false,
        })
      );
      s3R1.rotation.x = Math.PI / 3.2;
      s3R1.rotation.y = -0.65;
      s3Exo.add(s3R1);
      s3Exo.position.set(-40, 29, -142);
      pSet3.add(s3Exo);
      const s3MoonGroup = new THREE.Group();
      s3MoonGroup.add(
        new THREE.Mesh(
          new THREE.OctahedronGeometry(7.2, 1),
          new THREE.MeshPhongMaterial({ color: 0xa7f3d0, emissive: 0x0891b2, emissiveIntensity: 0.62, flatShading: true, fog: false })
        )
      );
      s3MoonGroup.add(
        new THREE.Mesh(
          new THREE.PlaneGeometry(30, 30),
          new THREE.MeshBasicMaterial({
            map: this.glowHaloTex,
            color: 0x34d399,
            transparent: true,
            opacity: 0.56,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          })
        )
      );
      s3MoonGroup.position.set(52, 18, -135);
      pSet3.add(s3MoonGroup);
      pSet3.visible = false;
      pSet3.userData = { bodyA: s3Exo, bodyB: s3MoonGroup, baseAx: -40, baseAy: 29, baseBx: 52, baseBy: 18 };
      this.scene.add(pSet3);
      this.planetSets.push(pSet3);

      // Sector 4 (31+ · 5 Lanes!): Supermassive Black Hole Accretion Pulsar + Relativistic Jets!
      const pSet4 = new THREE.Group();
      const bhGroup = new THREE.Group();
      bhGroup.add(new THREE.Mesh(new THREE.SphereGeometry(12.2, 32, 22), new THREE.MeshBasicMaterial({ color: 0x010104, fog: false })));
      bhGroup.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(13.8, 28, 20),
          makeAtmosphereMaterial(0xfbbf24, 2.3, 1.25)
        )
      );
      const bhDisk = new THREE.Mesh(
        new THREE.RingGeometry(13.4, 38, 64),
        new THREE.MeshBasicMaterial({
          map: makeAccretionDiskTexture(),
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      bhDisk.rotation.x = Math.PI / 2.25;
      bhGroup.add(bhDisk);
      // Dual vertical relativistic plasma jets shooting from the black hole poles
      const jetMat = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      [1, -1].forEach((dir) => {
        const jet = new THREE.Mesh(new THREE.ConeGeometry(4.8, 62, 16, 1, true), jetMat);
        jet.position.y = dir * 32;
        jet.rotation.x = dir > 0 ? 0 : Math.PI;
        bhGroup.add(jet);
      });
      const bhHalo = new THREE.Mesh(
        new THREE.PlaneGeometry(86, 86),
        new THREE.MeshBasicMaterial({
          map: this.fireballGlowTex,
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      bhGroup.add(bhHalo);
      bhGroup.position.set(0, 32, -155);
      pSet4.add(bhGroup);
      const s4Twin = new THREE.Group();
      const sm1 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(6.5, 1),
        new THREE.MeshPhongMaterial({ color: 0xfca5a5, bumpMap: this.rockBumpTex, bumpScale: 0.14, emissive: 0xbe123c, emissiveIntensity: 0.55, flatShading: true, fog: false })
      );
      sm1.position.set(-56, 16, -135);
      s4Twin.add(sm1);
      const sm2 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(5.5, 1),
        new THREE.MeshPhongMaterial({ color: 0xfde68a, bumpMap: this.rockBumpTex, bumpScale: 0.14, emissive: 0xb45309, emissiveIntensity: 0.55, flatShading: true, fog: false })
      );
      sm2.position.set(56, 20, -135);
      s4Twin.add(sm2);
      pSet4.add(s4Twin);
      pSet4.visible = false;
      pSet4.userData = { bodyA: bhGroup, bodyB: s4Twin, baseAx: 0, baseAy: 32, baseBx: 0, baseBy: 0 };
      this.scene.add(pSet4);
      this.planetSets.push(pSet4);

      // ================= CHALLENGE MODE (S1–S4): PURPLE VOID, BLACK/WHITE HOLES, SPINNING GALAXY CLOUDS & UFOs =================
      const bhAccTex = makeChallengeAccretionTexture('black');
      const whAccTex = makeChallengeAccretionTexture('white');
      const makeVoidHole = (radius, isWhite, hasJets) => {
        const g = new THREE.Group();
        const coreColor = isWhite ? 0xf8fafc : 0x02000a;
        const rimColor = isWhite ? 0x93c5fd : 0xc084fc;
        const haloColor = isWhite ? 0xe0f2fe : 0xd946ef;
        g.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(radius, 28, 20),
            new THREE.MeshBasicMaterial({ color: coreColor, fog: false })
          )
        );
        g.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(radius * (isWhite ? 1.24 : 1.16), 24, 18),
            makeAtmosphereMaterial(rimColor, isWhite ? 1.6 : 2.1, isWhite ? 1.45 : 1.2)
          )
        );
        const disk = new THREE.Mesh(
          new THREE.PlaneGeometry(radius * 6.2, radius * 6.2),
          new THREE.MeshBasicMaterial({
            map: isWhite ? whAccTex : bhAccTex,
            transparent: true,
            opacity: isWhite ? 0.86 : 0.84,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          })
        );
        disk.rotation.x = Math.PI / (isWhite ? 2.65 : 2.3);
        disk.rotation.y = (Math.random() - 0.5) * 0.35;
        g.add(disk);
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(radius * 5.6, radius * 5.6),
          new THREE.MeshBasicMaterial({
            map: this.fireballGlowTex,
            color: haloColor,
            transparent: true,
            opacity: isWhite ? 0.42 : 0.34,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          })
        );
        halo.position.z = -radius * 0.9;
        g.add(halo);
        if (hasJets) {
          const jetMat = new THREE.MeshBasicMaterial({
            color: isWhite ? 0xbae6fd : 0xf0abfc,
            transparent: true,
            opacity: 0.28,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          });
          const jetLen = radius * 4.4;
          [1, -1].forEach((dir) => {
            const jet = new THREE.Mesh(
              new THREE.ConeGeometry(radius * 0.32, jetLen, 14, 1, true),
              jetMat
            );
            // Start strictly outside the event horizon sphere so no cone clips inside the core!
            jet.position.y = dir * (radius * 1.05 + jetLen * 0.5);
            jet.rotation.x = dir > 0 ? 0 : Math.PI;
            g.add(jet);
          });
        }
        g.userData = { disk, halo, isWhite, rotSpeed: (isWhite ? -0.58 : 0.46) * (0.85 + Math.random() * 0.35) };
        return g;
      };

      const cloudPalettes = [
        ['rgba(192,38,211,0.68)', 'rgba(56,189,248,0.44)', 'rgba(253,230,138,0.75)'],
        ['rgba(147,51,234,0.72)', 'rgba(244,114,182,0.46)', 'rgba(255,255,255,0.72)'],
        ['rgba(236,72,153,0.64)', 'rgba(129,140,248,0.46)', 'rgba(224,242,254,0.72)'],
        ['rgba(34,211,238,0.58)', 'rgba(168,85,247,0.56)', 'rgba(254,240,138,0.72)'],
        ['rgba(251,191,36,0.54)', 'rgba(217,70,239,0.54)', 'rgba(255,255,255,0.74)'],
      ];
      const cloudTexes = cloudPalettes.map((p) => makeSpiralGalaxyCloudTexture(p[0], p[1], p[2]));

      const chSpecs = [
        {
          // S1: Giant black hole cleanly on left outer edge + right WH cleanly on right edge
          bhRadius: 11.0,
          bhJets: false,
          holes: [
            { x: -94, y: 15, z: -124, r: 4.0, white: false },
            { x: 66, y: 26, z: -134, r: 4.4, white: true },
          ],
          clouds: [
            { x: -64, y: 36, z: -152, size: 50, tex: 0, spd: 0.14 },
            { x: 60, y: 18, z: -156, size: 46, tex: 1, spd: -0.11 },
          ],
        },
        {
          // S2: Giant black hole cleanly on left outer edge + balanced right WH/BH
          bhRadius: 11.6,
          bhJets: true,
          holes: [
            { x: -96, y: 14, z: -124, r: 4.4, white: false },
            { x: 68, y: 24, z: -128, r: 4.6, white: true },
            { x: 56, y: 42, z: -144, r: 3.4, white: false },
          ],
          clouds: [
            { x: -66, y: 34, z: -152, size: 54, tex: 0, spd: 0.18 },
            { x: 64, y: 22, z: -150, size: 52, tex: 2, spd: -0.15 },
            { x: 52, y: 48, z: -164, size: 46, tex: 3, spd: 0.12 },
          ],
        },
        {
          // S3: Giant black hole left flank + outer balanced BH/WH + 4 spinning galaxy clouds
          bhRadius: 12.2,
          bhJets: true,
          holes: [
            { x: -98, y: 15, z: -124, r: 4.6, white: false },
            { x: 72, y: 24, z: -124, r: 4.8, white: true },
            { x: -64, y: 48, z: -140, r: 3.8, white: true },
            { x: 62, y: 44, z: -142, r: 4.0, white: false },
          ],
          clouds: [
            { x: -68, y: 32, z: -152, size: 56, tex: 1, spd: 0.22 },
            { x: 66, y: 28, z: -150, size: 56, tex: 3, spd: -0.2 },
            { x: -50, y: 50, z: -162, size: 46, tex: 2, spd: 0.16 },
            { x: 48, y: 12, z: -158, size: 44, tex: 4, spd: -0.14 },
          ],
        },
        {
          // S4: Massive black hole left flank + outer BH/WH + 5 spinning galaxy clouds
          bhRadius: 13.0,
          bhJets: true,
          holes: [
            { x: -102, y: 15, z: -122, r: 4.8, white: false },
            { x: 76, y: 24, z: -122, r: 5.0, white: true },
            { x: -68, y: 48, z: -138, r: 4.0, white: true },
            { x: 64, y: 46, z: -138, r: 4.2, white: false },
            { x: -50, y: 12, z: -148, r: 3.0, white: false },
            { x: 50, y: 14, z: -148, r: 3.0, white: true },
          ],
          clouds: [
            { x: -72, y: 32, z: -152, size: 60, tex: 0, spd: 0.26 },
            { x: 72, y: 32, z: -152, size: 60, tex: 2, spd: -0.24 },
            { x: -54, y: 50, z: -162, size: 48, tex: 3, spd: 0.22 },
            { x: 54, y: 48, z: -162, size: 48, tex: 4, spd: -0.2 },
            { x: 64, y: 18, z: -176, size: 66, tex: 1, spd: 0.15 },
          ],
        },
      ];

      this.challengeSets = chSpecs.map((spec) => {
        const set = new THREE.Group();
        const giantBH = makeVoidHole(spec.bhRadius, false, spec.bhJets);
        giantBH.position.set(-72, 28, -158);
        set.add(giantBH);

        const animatedHoles = [giantBH];
        spec.holes.forEach((h) => {
          const mesh = makeVoidHole(h.r, h.white, false);
          mesh.position.set(h.x, h.y, h.z);
          set.add(mesh);
          animatedHoles.push(mesh);
        });

        const animatedClouds = [];
        spec.clouds.forEach((cl) => {
          const disc = new THREE.Mesh(
            new THREE.PlaneGeometry(cl.size, cl.size),
            new THREE.MeshBasicMaterial({
              map: cloudTexes[cl.tex % cloudTexes.length],
              transparent: true,
              opacity: 0.36,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide,
              fog: false,
            })
          );
          disc.position.set(cl.x, cl.y, cl.z);
          disc.rotation.z = Math.random() * Math.PI * 2;
          set.add(disc);
          animatedClouds.push({ mesh: disc, spd: cl.spd });
        });

        set.visible = false;
        set.userData = { giantBH, holes: animatedHoles, clouds: animatedClouds, baseBy: 31 };
        this.scene.add(set);
        return set;
      });

      // Random atmospheric UFO fleet (visible only in Challenge Mode!)
      this.ufos = [];
      const ufoHullMat = new THREE.MeshPhongMaterial({
        color: 0xcbd5e1,
        specular: 0xf0abfc,
        shininess: 95,
        emissive: 0x3b0764,
        emissiveIntensity: 0.35,
        fog: false,
      });
      const ufoDomeMat = new THREE.MeshPhongMaterial({
        color: 0x67e8f9,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.72,
        shininess: 120,
        transparent: true,
        opacity: 0.88,
        fog: false,
      });
      const ufoRimMat = new THREE.MeshBasicMaterial({
        color: 0xf0abfc,
        blending: THREE.AdditiveBlending,
        fog: false,
      });
      for (let u = 0; u < 3; u++) {
        const ug = new THREE.Group();
        const saucer = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 2.25, 0.55, 20), ufoHullMat);
        ug.add(saucer);
        const belly = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 0.9, 0.38, 20), ufoHullMat);
        belly.position.y = -0.44;
        ug.add(belly);
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
          ufoDomeMat
        );
        dome.position.y = 0.2;
        ug.add(dome);
        const rimRing = new THREE.Group();
        for (let b = 0; b < 8; b++) {
          const ang = (b * Math.PI * 2) / 8;
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), ufoRimMat);
          bulb.position.set(Math.cos(ang) * 2.0, -0.18, Math.sin(ang) * 2.0);
          rimRing.add(bulb);
        }
        ug.add(rimRing);
        ug.visible = false;
        this.scene.add(ug);
        this.ufos.push({
          group: ug,
          rimRing,
          active: false,
          vx: 0,
          vy: 0,
          vz: 0,
          baseY: 10,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Deep-space stars are rendered as crisp round circles inside the 1024x512 skyDome

      // Warp speed streaks
      this.streaks = [];
      const streakGeo = new THREE.BoxGeometry(0.055, 0.055, 5.2);
      this.streakMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < 64; i++) {
        const m = new THREE.Mesh(streakGeo, this.streakMat);
        const side = i % 2 === 0 ? -1 : 1;
        m.position.set(side * (12.5 + Math.random() * 24), (Math.random() - 0.25) * 20, -Math.random() * 140 + 6);
        this.scene.add(m);
        this.streaks.push(m);
      }

      // Shared highway materials & both 3-lane and 5-lane tracks!
      // Ultra-subtle floating lane guide filaments (open space, NO solid track!)
      this.railMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.outerRailMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.railGlowMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.outerRailGlowMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.floorMat = new THREE.MeshPhongMaterial({
        color: 0x06142e,
        emissive: 0x040b1e,
        emissiveIntensity: 0.5,
        shininess: 85,
        specular: 0x38bdf8,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      });
      this.chevMat = new THREE.MeshBasicMaterial({
        map: this.sectorTextures[0].chevron,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      this.track3 = this._buildTrackGroup(LANE_X_3);
      this.track4 = this._buildTrackGroup(LANE_X_4);
      this.track5 = this._buildTrackGroup(LANE_X_5);
      this.track6 = this._buildTrackGroup(LANE_X_6);
      this.track7 = this._buildTrackGroup(LANE_X_7);
      this.track4.visible = false;
      this.track5.visible = false;
      this.track6.visible = false;
      this.track7.visible = false;
      this.scene.add(this.track3);
      this.scene.add(this.track4);
      this.scene.add(this.track5);
      this.scene.add(this.track6);
      this.scene.add(this.track7);

      // Multiplayer fleet groups:
      //  - mpSolidFleetGroup (inside main scene) -> Teacher macro view shows all student ships solidly!
      //  - ghostScene + ghostRT (offscreen render target) -> Student view renders ALL peers solid into
      //    ghostRT and composites ONE flat fullscreen quad at opacity 0.30 (70% transparent) so overlapping
      //    ships NEVER stack opacity or turn opaque!
      this.mpActive = false;
      this.mpMode = 'coop'; // 'coop' | 'survive'
      this.mpRole = null; // 'teacher' | 'student'
      this.mpLocalId = '';
      this.mpStage = 1;
      this.mpPaused = false;
      this.mpIsDrone = false;
      this.droneLives = 1;
      this.droneFreezeTimer = 0;
      this.mpInitialPlayers = 1;
      this.mpBoss = null;
      this.bossGroup = new THREE.Group();
      this.bossGroup.visible = false;
      this.scene.add(this.bossGroup);
      this.mpEliminated = false;
      this.mpQuestions = null;
      this.mpMeteorHits = {};
      this.mpPeerCount = 1;
      this.mpPeers = {}; // id -> { group, shipData, targetX, x, targetZ, z, house, name, shipNum, drone, alive, lane, lastFireTs }
      this.mpPeerLasers = [];
      this._shipThumbCache = {};
      this.mpSolidFleetGroup = new THREE.Group();
      this.mpSolidFleetGroup.visible = false;
      this.scene.add(this.mpSolidFleetGroup);

      this.ghostScene = new THREE.Scene();
      const gAmb = new THREE.HemisphereLight(0xe0f2fe, 0x1e1b4b, 0.72);
      this.ghostScene.add(gAmb);
      const gKey = new THREE.DirectionalLight(0xffffff, 0.68);
      gKey.position.set(10, 18, 12);
      this.ghostScene.add(gKey);
      this.ghostFleetGroup = new THREE.Group();
      this.ghostScene.add(this.ghostFleetGroup);

      const gw = Math.max(128, Math.floor(window.innerWidth * 0.75));
      const gh = Math.max(128, Math.floor(window.innerHeight * 0.75));
      this.ghostRT = new THREE.WebGLRenderTarget(gw, gh, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false,
      });
      this.ghostOrthoScene = new THREE.Scene();
      this.ghostOrthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.ghostQuadMat = new THREE.MeshBasicMaterial({
        map: this.ghostRT.texture,
        transparent: true,
        opacity: 0.30, // Exact uniform 70% transparent regardless of how many ships overlap!
        depthTest: false,
        depthWrite: false,
      });
      this.ghostQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.ghostQuadMat);
      this.ghostOrthoScene.add(this.ghostQuad);
      // v29.0: Street Fighter Super-style dim scrim + isolated beam pass during Boss laser firing!
      this.bossBeamDim = 0;
      this.beamDimScene = new THREE.Scene();
      this.beamDimMat = new THREE.MeshBasicMaterial({
        color: 0x02030c,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
      });
      this.beamDimQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.beamDimMat);
      this.beamDimScene.add(this.beamDimQuad);
      this.beamSoloScene = new THREE.Scene();
      this.renderer.autoClear = false;

      // Decorative drifting asteroids outside 5-lane margins (now with cratered bumpMap!)
      this.asteroids = [];
      const astGeo = new THREE.DodecahedronGeometry(1.1, 1);
      this.astMat = new THREE.MeshPhongMaterial({
        color: 0x64748b,
        map: this.rockAstTex,
        bumpMap: this.rockBumpTex,
        bumpScale: 0.08,
        flatShading: true,
        shininess: 18,
      });
      for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(astGeo, this.astMat);
        const s = 0.7 + Math.random() * 1.9;
        m.scale.set(s, s * 0.85, s);
        const side = i % 2 === 0 ? -1 : 1;
        m.position.set(side * (14.5 + Math.random() * 19), (Math.random() - 0.35) * 14, -Math.random() * 135 - 5);
        m.userData = { rx: (Math.random() - 0.5) * 0.9, ry: (Math.random() - 0.5) * 0.9 };
        this.scene.add(m);
        this.asteroids.push(m);
      }

      // Upgraded Holographic Hangar Launchpad (metallic ring + tick marks + soft glow beam)
      this.hangarRing = new THREE.Group();
      const padDeck = new THREE.Mesh(
        new THREE.CylinderGeometry(3.45, 3.85, 0.24, 24),
        new THREE.MeshPhongMaterial({ color: 0x0f172a, emissive: 0x071326, shininess: 80, specular: 0x64748b })
      );
      padDeck.position.y = -0.18;
      this.hangarRing.add(padDeck);

      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(3.25, 0.085, 10, 56),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
      );
      ringA.rotation.x = Math.PI / 2;
      this.hangarRing.add(ringA);

      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(2.62, 0.055, 8, 42),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 })
      );
      ringB.rotation.x = Math.PI / 2;
      this.hangarRing.add(ringB);

      // Rotating segmented holographic compass ticks
      const tickGeo = new THREE.BoxGeometry(0.1, 0.05, 0.36);
      const tickMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.65 });
      for (let t = 0; t < 16; t++) {
        const ang = (t / 16) * Math.PI * 2;
        const tk = new THREE.Mesh(tickGeo, tickMat);
        tk.position.set(Math.sin(ang) * 2.95, 0.02, Math.cos(ang) * 2.95);
        tk.rotation.y = ang;
        this.hangarRing.add(tk);
      }

      // Soft vertical holographic rim glow curtain
      const holoBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(3.15, 3.22, 1.35, 36, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      holoBeam.position.y = 0.62;
      this.hangarRing.add(holoBeam);

      this.hangarRing.position.set(0, -1.25, 0);
      this.scene.add(this.hangarRing);

      // 3D Iron Man Hall of Armor Semi-Circular Armory (visible on login/hangar, hidden during gameplay!)
      this.mothershipGroup = new THREE.Group();
      this.armoryBays = [];
      this.armoryBayMap = {};
      this.hangarBeacons = [];

      const ARMORY_SLOTS = [2, 3, 4, 5, 10, 11, 6, 7, 8, 9]; // 10 = Unit X, 11 = Custom Bay!
      const ARMORY_CENTER_IDX = (ARMORY_SLOTS.length - 1) / 2; // 4.5
      const ARMORY_RADIUS = 17.8;
      const ARMORY_STEP_RAD = (17.5 * Math.PI) / 180; // symmetric curve around center

      // Reflective glossy curved floor (live-tinted by House Color / Teacher Purple!)
      const makeArmoryFloorTex = () => {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(256, 256, 18, 256, 256, 256);
        g.addColorStop(0, '#c8d6ea');
        g.addColorStop(0.45, '#91a7c4');
        g.addColorStop(0.82, '#5c6f89');
        g.addColorStop(1, '#364458');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
        // Subtle radial brushed metallic panel rings
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.lineWidth = 2;
        [70, 128, 178, 224].forEach((rr) => {
          ctx.beginPath();
          ctx.arc(256, 256, rr, 0, Math.PI * 2);
          ctx.stroke();
        });
        for (let s = 0; s < 18; s++) {
          const ang = (s / 18) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(256 + Math.cos(ang) * 44, 256 + Math.sin(ang) * 44);
          ctx.lineTo(256 + Math.cos(ang) * 252, 256 + Math.sin(ang) * 252);
          ctx.stroke();
        }
        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
      };

      const floorMat = new THREE.MeshPhongMaterial({
        color: 0x1a3058,
        map: makeArmoryFloorTex(),
        specular: 0x93c5fd,
        shininess: 110,
        emissive: 0x050f24,
      });
      const floorDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(24.5, 25.0, 0.42, 64),
        floorMat
      );
      floorDisc.position.set(0, -1.86, 0);
      this.mothershipGroup.add(floorDisc);

      const arcMats = [];
      const makeArcStrip = (rad, width, colorHex, op) => {
        const m = new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: op,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        arcMats.push(m);
        const arc = new THREE.Mesh(
          new THREE.RingGeometry(rad - width * 0.5, rad + width * 0.5, 64, 1, Math.PI * 0.04, Math.PI * 0.92),
          m
        );
        arc.rotation.x = -Math.PI / 2;
        arc.rotation.z = Math.PI;
        arc.position.y = -1.62;
        return arc;
      };
      this.mothershipGroup.add(makeArcStrip(12.3, 0.12, 0x38bdf8, 0.52));
      this.mothershipGroup.add(makeArcStrip(13.65, 0.08, 0xe0f2fe, 0.4));
      this.mothershipGroup.add(makeArcStrip(5.6, 0.1, 0x38bdf8, 0.3));

      // Shared high-detail brushed titanium alcove materials (dynamically tinted by House/Teacher color!)
      const armorMat = new THREE.MeshPhongMaterial({
        color: 0x1a263b,
        emissive: 0x060d1c,
        shininess: 72,
        specular: 0x94a3b8,
      });
      const armorDark = new THREE.MeshPhongMaterial({
        color: 0x0b1220,
        emissive: 0x020612,
        shininess: 48,
        specular: 0x475569,
      });
      const pillarSteel = new THREE.MeshPhongMaterial({
        color: 0x26354d,
        emissive: 0x071224,
        shininess: 90,
        specular: 0xcbd5e1,
      });
      const whiteLedMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff });
      const purpleLedMat = new THREE.MeshBasicMaterial({ color: 0xf0abfc });
      const goldLedMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
      const railBarMats = [];
      const pillarStreakMats = [];

      // Center holographic floor compass emblem directly under the camera hub
      const hubBase = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 3.1, 0.16, 36),
        armorMat
      );
      hubBase.position.set(0, -1.58, 0);
      this.mothershipGroup.add(hubBase);

      // Dedicated ambient/fill lights illuminating the sleek metal alcoves & glossy floor
      const armoryFillL = new THREE.PointLight(0x7dd3fc, 0.95, 36, 1.35);
      armoryFillL.position.set(-9, 3.8, -5);
      this.mothershipGroup.add(armoryFillL);
      const armoryFillR = new THREE.PointLight(0x7dd3fc, 0.95, 36, 1.35);
      armoryFillR.position.set(9, 3.8, -5);
      this.mothershipGroup.add(armoryFillR);
      const centerVaultLight = new THREE.PointLight(0xe879f9, 1.1, 24, 1.3);
      centerVaultLight.position.set(0, 3.2, -12.5);
      this.mothershipGroup.add(centerVaultLight);

      const makePlaqueTex = (topLabel, bigGlyph, isUlt, themeColors) => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 120;
        const ctx = c.getContext('2d');
        const bg = (themeColors && themeColors.plaqueBg) || (isUlt ? 'rgba(32, 8, 58, 0.94)' : 'rgba(8, 16, 32, 0.94)');
        const border = (themeColors && themeColors.plaqueBorder) || (isUlt ? '#fde047' : '#bae6fd');
        const topCol = (themeColors && themeColors.plaqueTop) || (isUlt ? '#fde047' : '#93c5fd');
        const numCol = (themeColors && themeColors.plaqueNum) || (isUlt ? '#fef9c3' : '#f8fafc');
        const glowCol = (themeColors && themeColors.plaqueGlow) || border;

        ctx.clearRect(0, 0, 256, 120);
        // Rounded dark glass backing with House-Color metallic rim
        ctx.fillStyle = bg;
        ctx.fillRect(6, 6, 244, 108);
        ctx.strokeStyle = border;
        ctx.lineWidth = 4;
        ctx.strokeRect(8, 8, 240, 104);
        // Subtle inner corner accents
        ctx.fillStyle = border;
        ctx.fillRect(14, 14, 18, 3);
        ctx.fillRect(224, 14, 18, 3);
        ctx.fillRect(14, 103, 18, 3);
        ctx.fillRect(224, 103, 18, 3);

        // Top row: MULTIPLE (or CHALLENGE for X)
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 22px "Arial", "Helvetica Neue", sans-serif';
        ctx.fillStyle = topCol;
        ctx.fillText(topLabel, 128, 31);

        // Thin divider glow line between label and number
        ctx.fillStyle = border;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(46, 48, 164, 2);
        ctx.globalAlpha = 1;

        // Bottom row: Huge bold number / X
        ctx.save();
        ctx.font = '900 56px "Arial Black", "Helvetica Neue", Arial, sans-serif';
        ctx.shadowColor = glowCol;
        ctx.shadowBlur = 14;
        ctx.fillStyle = numCol;
        ctx.fillText(String(bigGlyph), 128, 82);
        ctx.restore();

        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
      };

      // Backlit slatted tech rear panel with HUGE glowing bay number (2..9) or X painted straight behind each ship!
      // Passed bays blaze brightly in House Color; unpassed open bays stay calm silver-white; locked bays dim behind the 3D silhouette.
      const makeBayBackTex = (glyph, isUlt, tintHex, frameHex, passedCfg) => {
        const isPassed = Boolean(passedCfg && passedCfg.passed);
        const isLocked = Boolean(passedCfg && passedCfg.locked);
        const passColor = (passedCfg && passedCfg.color) || frameHex || '#38bdf8';
        const passBright = (passedCfg && passedCfg.bright) || '#ffffff';
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 320;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, 320);
        if (isPassed) {
          g.addColorStop(0, tintHex || '#173054');
          g.addColorStop(0.5, passColor);
          g.addColorStop(1, '#08101c');
        } else {
          g.addColorStop(0, tintHex || (isUlt ? '#260c47' : '#182b47'));
          g.addColorStop(0.55, isUlt ? '#140529' : '#0d182b');
          g.addColorStop(1, '#060a14');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 320);
        // Horizontal brushed steel louver slats
        for (let y = 26; y < 292; y += 14) {
          ctx.fillStyle = y % 28 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.28)';
          ctx.fillRect(28, y, 200, 5);
        }
        // Soft radial luminous bloom behind huge number on PASSED bays
        if (isPassed) {
          const halo = ctx.createRadialGradient(128, 154, 10, 128, 154, 124);
          halo.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
          halo.addColorStop(0.45, 'rgba(255, 255, 255, 0.12)');
          halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.fillRect(0, 0, 256, 320);
        }
        // Iconic backlit vertical rectangular frame strip behind every ship
        ctx.save();
        if (isPassed) {
          ctx.shadowColor = passBright;
          ctx.shadowBlur = 18;
          ctx.strokeStyle = passBright;
          ctx.lineWidth = 8;
        } else {
          ctx.strokeStyle = frameHex || (isUlt ? 'rgba(240,171,252,0.7)' : 'rgba(224,242,254,0.45)');
          ctx.lineWidth = isLocked ? 4 : 5;
        }
        ctx.strokeRect(52, 28, 152, 254);
        ctx.restore();

        // MASSIVE luminous number / X so students instantly recognize every bay at a glance!
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 198px "Arial Black", "Helvetica Neue", Arial, sans-serif';
        if (isPassed) {
          ctx.shadowColor = passBright;
          ctx.shadowBlur = 34;
          ctx.fillStyle = passBright;
          ctx.fillText(String(glyph), 128, 154);
          ctx.shadowBlur = 14;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(String(glyph), 128, 154);
          ctx.shadowBlur = 0;
          ctx.lineWidth = 5;
          ctx.strokeStyle = passBright;
          ctx.strokeText(String(glyph), 128, 154);
        } else if (isLocked) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
          ctx.fillText(String(glyph), 128, 154);
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.30)';
          ctx.strokeText(String(glyph), 128, 154);
        } else {
          ctx.shadowColor = 'rgba(226, 232, 240, 0.35)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = 'rgba(241, 245, 249, 0.30)';
          ctx.fillText(String(glyph), 128, 154);
          ctx.shadowBlur = 0;
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.56)';
          ctx.strokeText(String(glyph), 128, 154);
        }
        ctx.restore();

        // Vertical LED dot columns flanking the frame
        ctx.fillStyle = isPassed ? '#ffffff' : isUlt ? '#fde047' : 'rgba(226,232,240,0.65)';
        for (let d = 0; d < 9; d++) {
          ctx.fillRect(32, 48 + d * 26, 6, 6);
          ctx.fillRect(218, 48 + d * 26, 6, 6);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
      };

      // Compact translucent house-accent LOCKED badge for the bottom of laser-sealed bays
      const makeLockedBadgeTex = (glyph, borderCss, textCss) => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 72;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, 256, 72);
        // Rounded dark glass pill
        const r = 18;
        ctx.beginPath();
        ctx.moveTo(8 + r, 8);
        ctx.lineTo(248 - r, 8);
        ctx.quadraticCurveTo(248, 8, 248, 8 + r);
        ctx.lineTo(248, 64 - r);
        ctx.quadraticCurveTo(248, 64, 248 - r, 64);
        ctx.lineTo(8 + r, 64);
        ctx.quadraticCurveTo(8, 64, 8, 64 - r);
        ctx.lineTo(8, 8 + r);
        ctx.quadraticCurveTo(8, 8, 8 + r, 8);
        ctx.closePath();
        ctx.fillStyle = 'rgba(8, 12, 20, 0.86)';
        ctx.fill();
        ctx.strokeStyle = borderCss || 'rgba(255, 56, 92, 0.92)';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 26px "Arial", sans-serif';
        ctx.fillStyle = textCss || '#ffe4e6';
        ctx.fillText(`🔒 LOCKED · ${String(glyph)}`, 128, 37);

        const tex = new THREE.CanvasTexture(c);
        tex.needsUpdate = true;
        return tex;
      };

      // Shared brushed-silver metal frame + laser materials for locked containment barriers
      const laserFrameMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
      const laserEmitterMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
      const laserCoreMat = new THREE.MeshBasicMaterial({
        color: 0xfff1f2,
        transparent: true,
        opacity: 0.98,
        depthWrite: false,
      });
      const laserHaloMat = new THREE.MeshBasicMaterial({
        color: 0xff1744,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const laserBloomMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const laserVeilMat = new THREE.MeshBasicMaterial({
        color: 0xff1e42,
        transparent: true,
        opacity: 0.055,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const laserFlareMat = new THREE.MeshBasicMaterial({
        map: this.glowHaloTex,
        color: 0xff2a55,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      this.laserBarrierMats = { laserCoreMat, laserHaloMat, laserBloomMat, laserVeilMat, laserFlareMat };
      // Sleek dark obsidian 3D silhouette material with a whisper of House-Color rim sheen
      this.silhouetteMat = new THREE.MeshPhongMaterial({
        color: 0x05070e,
        emissive: 0x081326,
        specular: 0x60a5fa,
        shininess: 30,
      });

      const floorGlowTex = this.glowHaloTex;

      // Save helper reference so applyArmoryTheme() can repaint floor, metal, LEDs, lasers & backwalls live!
      this.armoryMats = {
        floorMat,
        armorMat,
        armorDark,
        pillarSteel,
        whiteLedMat,
        purpleLedMat,
        goldLedMat,
        arcMats,
        railBarMats,
        pillarStreakMats,
        armoryFillL,
        armoryFillR,
        centerVaultLight,
        makeBayBackTex,
        makeLockedBadgeTex,
        makePlaqueTex,
        runwayMats: [],
      };
      this.bayHitTargets = [];

      // Build all side-by-side armored garage bays curving in a smooth semi-circle!
      ARMORY_SLOTS.forEach((shipNum, slotIdx) => {
        const isUlt = shipNum === 10;
        const isCustom = shipNum === 11;
        const isSpecial = isUlt || isCustom;
        const glyph = isUlt ? 'X' : isCustom ? 'C' : String(shipNum);
        const yaw = (slotIdx - ARMORY_CENTER_IDX) * ARMORY_STEP_RAD;
        const bx = Math.sin(yaw) * ARMORY_RADIUS;
        const bz = -Math.cos(yaw) * ARMORY_RADIUS;

        const bay = new THREE.Group();
        bay.position.set(bx, 0, bz);
        bay.rotation.y = -yaw;

        const innerW = isSpecial ? 5.15 : 4.5;
        const bayH = isSpecial ? 6.15 : 5.45;
        const bayD = isSpecial ? 4.35 : 3.9;

        // Back wall with HUGE luminous bay number / X inside iconic Hall of Armor frame!
        const backMat = new THREE.MeshBasicMaterial({
          map: makeBayBackTex(glyph, isUlt, null, null),
        });
        const backWall = new THREE.Mesh(
          new THREE.PlaneGeometry(innerW, bayH),
          backMat
        );
        backWall.position.set(0, -1.6 + bayH * 0.5, -bayD * 0.45);
        bay.add(backWall);

        // Side partition armor walls
        [-1, 1].forEach((side) => {
          const sw = new THREE.Mesh(new THREE.BoxGeometry(0.28, bayH, bayD), armorMat);
          sw.position.set(side * (innerW * 0.5 + 0.1), -1.6 + bayH * 0.5, 0);
          bay.add(sw);
        });

        // Angled beveled roof canopy + glowing overhead downlight bar
        const roof = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.65, 0.52, bayD + 0.45), armorDark);
        roof.position.set(0, -1.6 + bayH + 0.22, 0.08);
        bay.add(roof);

        const downLightMat = new THREE.MeshBasicMaterial({
          color: isUlt ? 0xf0abfc : 0xe0f7ff,
          transparent: true,
          opacity: 0.92,
        });
        const downLight = new THREE.Mesh(new THREE.BoxGeometry(innerW * 0.72, 0.08, 0.34), downLightMat);
        downLight.position.set(0, -1.6 + bayH - 0.08, 0.55);
        bay.add(downLight);

        // Illuminated bay header plaque (`MULTIPLE / 2`..`9` or `CHALLENGE / X`) — pushed strictly IN FRONT of roof canopy!
        const plaqueMat = new THREE.MeshBasicMaterial({
          map: makePlaqueTex(isUlt ? 'CHALLENGE' : 'MULTIPLE', glyph, isUlt, null),
          transparent: true,
        });
        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(isUlt ? 3.15 : 2.55, isUlt ? 1.32 : 1.12),
          plaqueMat
        );
        plaque.position.set(0, -1.6 + bayH + 0.86, 2.72);
        bay.add(plaque);

        // Elevated circular glowing bay plinth turntable
        const plinth = new THREE.Group();
        plinth.position.set(0, -1.5, 0.2);
        const pDeck = new THREE.Mesh(
          new THREE.CylinderGeometry(isUlt ? 2.08 : 1.78, isUlt ? 2.3 : 1.98, 0.22, 32),
          armorDark
        );
        plinth.add(pDeck);
        const pRingMat = new THREE.MeshBasicMaterial({
          color: isUlt ? 0xe879f9 : 0x38bdf8,
          transparent: true,
          opacity: 0.9,
        });
        const pRing = new THREE.Mesh(
          new THREE.TorusGeometry(isUlt ? 1.98 : 1.68, 0.07, 8, 42),
          pRingMat
        );
        pRing.rotation.x = Math.PI / 2;
        pRing.position.y = 0.12;
        plinth.add(pRing);
        bay.add(plinth);

        // Soft glossy floor reflection sheen pool right under each bay opening (House-Color tinted!)
        const sheenMat = new THREE.MeshBasicMaterial({
          map: floorGlowTex,
          color: isUlt ? 0xd946ef : 0x38bdf8,
          transparent: true,
          opacity: isUlt ? 0.26 : 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sheen = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.6), sheenMat);
        sheen.rotation.x = -Math.PI / 2;
        sheen.position.set(0, -1.635, 1.9);
        bay.add(sheen);

        // Docked 3D ship displayed proudly inside this bay!
        const shipHolder = new THREE.Group();
        const shipScale = isSpecial ? 0.72 : 0.66;
        shipHolder.scale.set(shipScale, shipScale, shipScale);
        shipHolder.position.set(0, 0.55, 0.25);
        shipHolder.rotation.set(0.14, 0.28, 0);
        const dockedShipData = isCustom && window.STARWARP_CUSTOM
          ? window.STARWARP_CUSTOM.buildCustomShipMesh(this.customEquipped, this.houseTheme)
          : shipsApi.buildShipMesh(shipNum, this.houseTheme);
        shipHolder.add(dockedShipData.root);
        bay.add(shipHolder);

        // 3D Vertical Red Laser Security Barrier (shows the dark 3D ship silhouette right behind the glowing beams!)
        const closedGateY = -1.6 + bayH * 0.5;
        const openGateY = closedGateY + bayH + 0.65;
        const ironGate = new THREE.Group();
        ironGate.position.set(0, closedGateY, bayD * 0.54);

        const beamCount = isUlt ? 6 : 5;
        const frameW = innerW + 0.08;
        const frameH = bayH - 0.06;
        const barThick = 0.14;

        // Sleek brushed-silver perimeter frame (inspired by the metallic portal rim)
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.1, barThick, 0.2), laserFrameMat);
        topBar.position.y = frameH * 0.5;
        ironGate.add(topBar);
        const botBar = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.1, barThick, 0.2), laserFrameMat);
        botBar.position.y = -frameH * 0.5;
        ironGate.add(botBar);
        [-1, 1].forEach((side) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(barThick, frameH + 0.08, 0.2), laserFrameMat);
          post.position.x = side * (frameW * 0.5);
          ironGate.add(post);
        });

        // Subtle translucent crimson energy veil (keeps 3D silhouette super crisp!)
        const veil = new THREE.Mesh(new THREE.PlaneGeometry(frameW - barThick, frameH - barThick), laserVeilMat);
        veil.position.z = -0.02;
        ironGate.add(veil);

        // Glowing vertical red laser beams with white-hot cores + top/bottom emitters & flares
        const spanW = frameW - 0.95;
        const beamH = frameH - barThick * 0.8;
        const coreGeo = new THREE.CylinderGeometry(0.022, 0.022, beamH, 8);
        const haloGeo = new THREE.CylinderGeometry(0.072, 0.072, beamH, 10);
        const bloomGeo = new THREE.CylinderGeometry(0.16, 0.16, beamH, 10);
        const emitterGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.18, 10);
        const flareGeo = new THREE.PlaneGeometry(0.68, 0.42);
        const laserBeams = [];

        for (let bi = 0; bi < beamCount; bi++) {
          const t = beamCount === 1 ? 0.5 : bi / (beamCount - 1);
          const lx = -spanW * 0.5 + t * spanW;

          const core = new THREE.Mesh(coreGeo, laserCoreMat);
          core.position.x = lx;
          ironGate.add(core);

          const halo = new THREE.Mesh(haloGeo, laserHaloMat);
          halo.position.x = lx;
          ironGate.add(halo);

          const bloom = new THREE.Mesh(bloomGeo, laserBloomMat);
          bloom.position.x = lx;
          ironGate.add(bloom);

          // Top & bottom laser emitter/receiver nozzles + hot crimson flares
          [1, -1].forEach((ey) => {
            const cap = new THREE.Mesh(emitterGeo, laserEmitterMat);
            cap.position.set(lx, ey * (frameH * 0.5 - 0.09), 0);
            if (ey < 0) cap.rotation.x = Math.PI;
            ironGate.add(cap);

            const flare = new THREE.Mesh(flareGeo, laserFlareMat);
            flare.position.set(lx, ey * (frameH * 0.5 - 0.14), 0.06);
            ironGate.add(flare);
          });
          laserBeams.push({ halo, bloom });
        }

        // Compact floating LOCKED pill badge near the bottom (leaves the entire ship silhouette clear!)
        const lockPillMat = new THREE.MeshBasicMaterial({
          map: makeLockedBadgeTex(glyph),
          transparent: true,
          depthWrite: false,
        });
        const lockPill = new THREE.Mesh(
          new THREE.PlaneGeometry(isUlt ? 2.15 : 1.95, 0.56),
          lockPillMat
        );
        lockPill.position.set(0, -frameH * 0.5 + 1.04, 0.14);
        ironGate.add(lockPill);

        ironGate.visible = false; // managed dynamically by setShipUnlocks()
        bay.add(ironGate);

        // Seated status beacon on top roof corner (House-Color tinted; no floating blue dot!)
        const bMat = new THREE.MeshBasicMaterial({
          color: isUlt ? 0xfbbf24 : 0x38bdf8,
          transparent: true,
          opacity: 0.9,
        });
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), bMat);
        beacon.position.set(innerW * 0.42, -1.6 + bayH + 0.49, bayD * 0.46);
        bay.add(beacon);
        this.hangarBeacons.push({ mat: bMat, phase: slotIdx * 0.85, isUlt });

        // Invisible generous tap target box so players can tap any 3D plane/bay right on the ramp!
        const hitBox = new THREE.Mesh(
          new THREE.BoxGeometry(innerW + 0.25, bayH + 1.25, bayD + 0.9),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hitBox.position.set(0, -1.6 + bayH * 0.54, 0.35);
        hitBox.userData = { bayShipNum: shipNum };
        bay.add(hitBox);
        this.bayHitTargets.push(hitBox);

        this.mothershipGroup.add(bay);
        const bayObj = {
          shipNum,
          glyph,
          slotIdx,
          yaw,
          isUlt,
          isCustom,
          group: bay,
          backMat,
          plaqueMat,
          beaconMat: bMat,
          lockPillMat,
          shipHolder,
          shipData: dockedShipData,
          plinth,
          pRingMat,
          downLightMat,
          sheenMat,
          ironGate,
          closedGateY,
          openGateY,
          gateY: openGateY,
          locked: false,
          lockReason: '',
          baseY: 0.55,
          baseZ: 0.25,
          baseScale: shipScale,
        };
        this.armoryBays.push(bayObj);
        this.armoryBayMap[shipNum] = bayObj;
      });

      // Tall double-bar glowing vertical LED pillars BETWEEN every bay (iconic Iron Man look!)
      for (let p = 0; p <= ARMORY_SLOTS.length; p++) {
        const pyaw = (p - (ARMORY_CENTER_IDX + 0.5)) * ARMORY_STEP_RAD;
        const px = Math.sin(pyaw) * (ARMORY_RADIUS - 0.85);
        const pz = -Math.cos(pyaw) * (ARMORY_RADIUS - 0.85);
        const isCenterPair = p === 4 || p === 5 || p === 6;

        const pilGroup = new THREE.Group();
        pilGroup.position.set(px, 1.35, pz);
        pilGroup.rotation.y = -pyaw;

        const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 6.2, 1.55), pillarSteel);
        pilGroup.add(body);

        // Armored horizontal pillar collar bands & top/base flange plates
        [-2.85, -1.0, 1.0, 2.85].forEach((cy) => {
          const collar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.22, 1.72), armorDark);
          collar.position.y = cy;
          pilGroup.add(collar);
        });
        // Flanking steel conduit ribs for extra sci-fi depth
        [-0.36, 0.36].forEach((rx) => {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5.4, 0.22), armorMat);
          rib.position.set(rx, 0, 0.62);
          pilGroup.add(rib);
        });

        [-0.22, 0.22].forEach((ox, bi) => {
          const lMat = isCenterPair ? (bi === 0 ? purpleLedMat : goldLedMat) : whiteLedMat;
          const led = new THREE.Mesh(new THREE.BoxGeometry(0.11, 5.75, 0.14), lMat);
          led.position.set(ox, 0, 0.8);
          pilGroup.add(led);
        });

        const sMat = new THREE.MeshBasicMaterial({
          map: floorGlowTex,
          color: isCenterPair ? 0xe879f9 : 0xbae6fd,
          transparent: true,
          opacity: isCenterPair ? 0.22 : 0.12,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        pillarStreakMats.push({ mat: sMat, isCenterPair });
        const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 4.4), sMat);
        streak.rotation.x = -Math.PI / 2;
        streak.position.set(0, -2.97, 2.6);
        pilGroup.add(streak);

        this.mothershipGroup.add(pilGroup);
      }

      // Inlaid radial floor runway guide strips leading from the center hub out to every bay!
      ARMORY_SLOTS.forEach((shipNum, slotIdx) => {
        const yaw = (slotIdx - ARMORY_CENTER_IDX) * ARMORY_STEP_RAD;
        const isCenter = shipNum === 10 || shipNum === 11;
        const stripGroup = new THREE.Group();
        stripGroup.rotation.y = -yaw;
        const baseTrack = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.03, 9.6),
          armorDark
        );
        baseTrack.position.set(0, -1.64, -8.2);
        stripGroup.add(baseTrack);
        const glowMat = new THREE.MeshBasicMaterial({
          color: isCenter ? 0xfde047 : 0x38bdf8,
          transparent: true,
          opacity: isCenter ? 0.42 : 0.24,
        });
        this.armoryMats.runwayMats.push({ mat: glowMat, isCenter });
        [-0.14, 0.14].forEach((ox) => {
          const line = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 9.2), glowMat);
          line.position.set(ox, -1.635, -8.2);
          stripGroup.add(line);
        });
        this.mothershipGroup.add(stripGroup);
      });

      // Glowing House-Color compass ring inset on the center hub turntable
      const hubRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
      });
      this.armoryMats.runwayMats.push({ mat: hubRingMat, isCenter: false });
      const hubRing = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.055, 8, 42), hubRingMat);
      hubRing.rotation.x = Math.PI / 2;
      hubRing.position.set(0, -1.49, 0);
      this.mothershipGroup.add(hubRing);

      // Curved steel stanchion bollards & thin glowing museum barrier rail in front of bays
      const bollardGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.45, 10);
      const bollardCapGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 10);
      const bollardMat = new THREE.MeshPhongMaterial({ color: 0x1e293b, shininess: 48, specular: 0x64748b });
      const railPoints = [];
      for (let b = 0; b <= ARMORY_SLOTS.length; b++) {
        const byaw = (b - (ARMORY_CENTER_IDX + 0.5)) * ARMORY_STEP_RAD;
        const rx = Math.sin(byaw) * 12.6;
        const rz = -Math.cos(byaw) * 12.6;
        const bol = new THREE.Mesh(bollardGeo, bollardMat);
        bol.position.set(rx, -0.92, rz);
        this.mothershipGroup.add(bol);
        const cap = new THREE.Mesh(bollardCapGeo, whiteLedMat);
        cap.position.set(rx, -0.19, rz);
        this.mothershipGroup.add(cap);
        railPoints.push(new THREE.Vector3(rx, -0.35, rz));
      }
      for (let i = 0; i < railPoints.length - 1; i++) {
        const p1 = railPoints[i];
        const p2 = railPoints[i + 1];
        const len = p1.distanceTo(p2);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        const bMat = new THREE.MeshBasicMaterial({ color: i === 4 ? 0xf0abfc : 0x7dd3fc, transparent: true, opacity: 0.72 });
        railBarMats.push({ mat: bMat, isCenter: i === 4 });
        const bar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, 0.04), bMat);
        bar.position.copy(mid);
        bar.lookAt(p2);
        bar.rotateY(Math.PI / 2);
        this.mothershipGroup.add(bar);
      }

      // Sweeping curved structural ceiling ring beam & radial roof trusses (strictly behind/above plaques!)
      const ceilRing = new THREE.Mesh(
        new THREE.TorusGeometry(ARMORY_RADIUS - 0.8, 0.42, 8, 56, Math.PI * 0.96),
        armorMat
      );
      ceilRing.rotation.x = Math.PI / 2;
      ceilRing.rotation.z = Math.PI + Math.PI * 0.02;
      ceilRing.position.y = 4.68;
      this.mothershipGroup.add(ceilRing);

      const innerCeilRing = new THREE.Mesh(
        new THREE.TorusGeometry(11.6, 0.28, 8, 48, Math.PI * 0.96),
        armorDark
      );
      innerCeilRing.rotation.x = Math.PI / 2;
      innerCeilRing.rotation.z = Math.PI + Math.PI * 0.02;
      innerCeilRing.position.y = 5.45;
      this.mothershipGroup.add(innerCeilRing);

      for (let t = 0; t <= 4; t++) {
        const tyaw = (t - 2) * (38 * Math.PI) / 180;
        const truss = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 16.5), armorMat);
        truss.position.set(Math.sin(tyaw) * 8.2, 6.35, -Math.cos(tyaw) * 8.2);
        truss.rotation.y = -tyaw;
        this.mothershipGroup.add(truss);
        const finLight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 12.0), whiteLedMat);
        finLight.position.set(Math.sin(tyaw) * 8.2, 6.14, -Math.cos(tyaw) * 8.2);
        finLight.rotation.y = -tyaw;
        this.mothershipGroup.add(finLight);
      }

      // Outer deep enclosure dome behind bays so no gaps leak empty space behind the semi-circle
      const backCanopy = new THREE.Mesh(
        new THREE.CylinderGeometry(20.5, 20.5, 11, 40, 1, true, Math.PI * 0.46, Math.PI * 1.08),
        armorDark
      );
      backCanopy.material.side = THREE.BackSide;
      backCanopy.position.set(0, 3.2, 0);
      this.mothershipGroup.add(backCanopy);

      this.mothershipGroup.visible = true;
      this.scene.add(this.mothershipGroup);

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

      // Twin sleek wingtip ion contrail ribbons (brighten & elongate with speed!)
      this.wingTrailGroup = new THREE.Group();
      this.wingTrailMat = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const trailGeo = new THREE.PlaneGeometry(0.11, 3.8);
      trailGeo.rotateX(-Math.PI / 2);
      trailGeo.translate(0, 0, 1.9);
      [-1.72, 1.72].forEach((tx) => {
        const tr = new THREE.Mesh(trailGeo, this.wingTrailMat);
        tr.position.set(tx, 0.0, 0.85);
        this.wingTrailGroup.add(tr);
      });
      this.shipContainer.add(this.wingTrailGroup);
      this.scene.add(this.shipContainer);

      this.waveGroup = new THREE.Group();
      this.scene.add(this.waveGroup);
      this.meteorGroup = new THREE.Group();
      this.scene.add(this.meteorGroup);
      this.laserGroup = new THREE.Group();
      this.scene.add(this.laserGroup);

      // Particle pool (spark bursts)
      const pGeo = new THREE.OctahedronGeometry(0.22, 0);
      for (let i = 0; i < 108; i++) {
        const p = new THREE.Mesh(
          pGeo,
          new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        p.visible = false;
        this.scene.add(p);
        this.burstParticles.push({ mesh: p, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.72 });
      }

      // Shockwaves (dual tilted expansion rings)
      for (let i = 0; i < 10; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.4, 0.14, 8, 28),
          new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        ring.visible = false;
        this.scene.add(ring);
        this.shockwaves.push({ mesh: ring, life: 0, maxLife: 0.52, maxScale: 4.4 });
      }

      // Explosion flash spheres (bright blinding core blast)
      const flashGeo = new THREE.SphereGeometry(1.1, 10, 8);
      for (let i = 0; i < 8; i++) {
        const f = new THREE.Mesh(
          flashGeo,
          new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        f.visible = false;
        this.scene.add(f);
        this.explosionFlashes.push({ mesh: f, life: 0, maxLife: 0.28, maxScale: 3.6 });
      }

      // Tumbling molten rock debris chunks
      const debrisGeo = new THREE.DodecahedronGeometry(0.32, 0);
      for (let i = 0; i < 42; i++) {
        const d = new THREE.Mesh(
          debrisGeo,
          new THREE.MeshPhongMaterial({
            color: 0xb45309,
            emissive: 0xff5a1f,
            emissiveIntensity: 0.48,
            flatShading: true,
            transparent: true,
            opacity: 0,
          })
        );
        d.visible = false;
        this.scene.add(d);
        this.debrisChunks.push({
          mesh: d,
          vx: 0,
          vy: 0,
          vz: 0,
          rx: 0,
          ry: 0,
          life: 0,
          maxLife: 0.78,
        });
      }

      // Fireball trailing embers pool
      const emberGeo = new THREE.OctahedronGeometry(0.16, 0);
      for (let i = 0; i < 36; i++) {
        const e = new THREE.Mesh(
          emberGeo,
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xfb923c : 0xfef08a,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        e.visible = false;
        this.scene.add(e);
        this.embers.push({ mesh: e, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.48 });
      }

      // Hyperspace tunnel rings (8 concentric glowing rings on correct vortex entry)
      for (let i = 0; i < 8; i++) {
        const tr = new THREE.Mesh(
          new THREE.TorusGeometry(3.4, 0.24, 10, 42),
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
        this.tunnelRings.push({ mesh: tr, life: 0, maxLife: 0.78, delay: 0 });
      }

      // Reusable giant dive-through vortex portal (scales up & spins past camera on every correct answer!)
      const diveGroup = new THREE.Group();
      const diveOuter = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 4.4),
        new THREE.MeshBasicMaterial({
          map: this.vortexTex,
          color: 0x34d399,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      diveOuter.position.z = -0.08;
      diveGroup.add(diveOuter);
      const diveVortex = new THREE.Mesh(
        new THREE.PlaneGeometry(4.0, 4.0),
        new THREE.MeshBasicMaterial({
          map: this.vortexTex,
          color: 0x67e8f9,
          transparent: true,
          opacity: 0.96,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      diveGroup.add(diveVortex);
      const diveHalo = new THREE.Mesh(
        new THREE.PlaneGeometry(5.2, 5.2),
        new THREE.MeshBasicMaterial({
          map: this.glowHaloTex,
          color: 0x34d399,
          transparent: true,
          opacity: 0.4,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      diveHalo.position.z = -0.15;
      diveGroup.add(diveHalo);
      diveGroup.visible = false;
      this.scene.add(diveGroup);
      this.divePortal = { group: diveGroup, vortex: diveVortex, outer: diveOuter, halo: diveHalo };

      // Star Wars Lightspeed radial long straight beams (shown on galaxy level-up 10->11, 20->21, 30->31)
      this.lightspeedGroup = new THREE.Group();
      this.lightspeedGroup.visible = false;
      const beamGeo = new THREE.BoxGeometry(0.06, 0.06, 1.0);
      const beamColors = [0xffffff, 0xe0f2fe, 0x7dd3fc, 0x38bdf8, 0xfef08a];
      const beamMats = beamColors.map(
        (col) =>
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          })
      );
      for (let i = 0; i < 190; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 3.8 + Math.random() * 28;
        const bm = new THREE.Mesh(beamGeo, beamMats[i % beamMats.length]);
        const z = -Math.random() * 190 + 18;
        bm.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius + 1.8, z);
        this.lightspeedGroup.add(bm);
        this.lightspeedBeams.push({
          mesh: bm,
          angle,
          radius,
          speed: 145 + Math.random() * 120,
          lenFactor: 0.7 + Math.random() * 0.9,
        });
      }
      this.scene.add(this.lightspeedGroup);
    }

    _bindResize() {
      this._onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        this.camera.aspect = w / h;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.MAX_PIXEL_RATIO || 1.5));
        this.renderer.setSize(w, h, false);
        if (this.ghostRT) {
          this.ghostRT.setSize(Math.max(128, Math.floor(w * 0.75)), Math.max(128, Math.floor(h * 0.75)));
        }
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
      const maxBase = cfg.MAX_BASE_SPEED || 38;
      const base = cfg.BASE_SPEED || 20;
      const step = cfg.SPEED_STEP || 0.75;
      const raw = Math.min(maxBase, base + this.correctCount * step);
      if (this.mpActive) {
        const mpApi = window.STARWARP_MP;
        const mpQ = this.mpQuestions && this.mpQuestions[this.step - 1];
        const st = mpApi ? mpApi.getStageForQuestion(this.step) : { speedMult: 1.0 };
        const fallbackMult = (st.speedMult || 1.0) * (this.mpMode === 'survive' ? 0.84 : 0.68);
        const modeMult =
          this.mpMode === 'coop'
            ? (st.speedMult || 1.0) * 0.68
            : mpQ && typeof mpQ.speedMult === 'number'
              ? mpQ.speedMult
              : fallbackMult;
        this.speed = Math.min(maxBase, base + Math.max(0, this.step - 1) * 0.44) * modeMult;
        return;
      }
      const gradeFactor =
        this.gradeMode === 'beginner'
          ? cfg.BEGINNER_SPEED_FACTOR || 0.8
          : cfg.STANDARD_SPEED_FACTOR || 1.0;
      const sectorFactors =
        this.gameMode === 'challenge'
          ? cfg.CHALLENGE_SPEED_FACTORS || [1.1, 1.15, 1.2, 1.25]
          : cfg.SECTOR_SPEED_FACTORS || [1.0, 1.1, 1.21, 1.28];
      const sectorFactor = sectorFactors[this.sector - 1] || 1.0;
      this.speed = raw * gradeFactor * sectorFactor;
    }

    _getActiveSectorDef(sectorNum) {
      const idx = Math.max(0, Math.min(3, sectorNum - 1));
      return this.gameMode === 'challenge' ? CHALLENGE_SECTORS[idx] : SECTORS[idx];
    }

    applySectorTheme(sectorNum, announce) {
      const idx = Math.max(0, Math.min(3, sectorNum - 1));
      const isChallenge = this.gameMode === 'challenge';
      const s = isChallenge ? CHALLENGE_SECTORS[idx] : SECTORS[idx];
      const tex = isChallenge ? this.challengeTextures[idx] : this.sectorTextures[idx];
      const prevLanes = this.laneCount;
      this.sector = s.id;
      if (this.mpActive) {
        const mpApi = window.STARWARP_MP;
        const st = mpApi ? mpApi.getStageForQuestion(this.step) : { lanes: 6 };
        this.laneCount = st.lanes || 6;
      } else {
        this.laneCount = s.lanes;
      }

      // Smoothly preserve physical lane position when switching between 3, 4, 5, 6, and 7 lanes!
      if (this.laneCount !== prevLanes) {
        const newLaneXs = this._getLaneXs();
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < newLaneXs.length; i++) {
          const d = Math.abs(newLaneXs[i] - this.shipX);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        this.lane = bestIdx;
      }

      if (this.mode === 'playing') {
        this.track3.visible = this.laneCount === 3;
        if (this.track4) this.track4.visible = this.laneCount === 4;
        this.track5.visible = this.laneCount === 5;
        if (this.track6) this.track6.visible = this.laneCount === 6;
        if (this.track7) this.track7.visible = this.laneCount === 7;
      }

      this.scene.fog.color.setHex(s.fog);
      this.renderer.setClearColor(s.fog, 1);
      this.skyMat.map = tex.sky;
      this.skyMat.needsUpdate = true;

      this.planetSets.forEach((ps, i) => {
        ps.visible = !isChallenge && i === idx;
      });
      if (this.challengeSets) {
        this.challengeSets.forEach((cs, i) => {
          cs.visible = isChallenge && i === idx;
        });
      }
      if (!isChallenge && this.ufos) {
        this.ufos.forEach((u) => {
          u.active = false;
          u.group.visible = false;
        });
      }

      this.railMat.color.setHex(s.railColor);
      this.outerRailMat.color.setHex(s.outerRailColor);
      if (this.railGlowMat) this.railGlowMat.color.setHex(s.railColor);
      if (this.outerRailGlowMat) this.outerRailGlowMat.color.setHex(s.outerRailColor);
      this.chevMat.map = tex.chevron;
      this.chevMat.needsUpdate = true;
      this.streakMat.color.setHex(s.streakColor);
      this.floorMat.color.setHex(s.floorColor);
      this.astMat.color.setHex(s.astColor);

      audio.setSector(s.id);
      if (announce) {
        audio.playSectorWarp();
        this._triggerWormholeTunnel(s.railColor);
        if (this.cb.onFeedback) {
          let sub = '+10% SPEED';
          let title = `GALAXY ${s.id}: ${s.name.toUpperCase()}`;
          if (isChallenge) {
            title = `CHALLENGE S${s.id}: ${s.name.toUpperCase()}`;
            if (s.id === 2) sub = '4 LANES · 2-HP ICE METEORS!';
            if (s.id === 3) sub = '5 LANES · BULLETPROOF FIREBALLS!';
            if (s.id === 4) sub = '6 LANES · SINGULARITY SURGE!';
          } else {
            if (s.id === 3) sub = '4 LANES OPEN · BULLETPROOF METEORS!';
            if (s.id === 4) sub = '5 LANES OPEN · 1.28× SPEED!';
          }
          this.cb.onFeedback({
            type: 'sector',
            scoreText: title,
            subText: sub,
          });
        }
      }
    }

    applyArmoryTheme(houseTheme) {
      if (!this.armoryMats) return;
      const key = houseTheme && houseTheme.key ? String(houseTheme.key).toLowerCase() : 'blue';
      const THEMES = {
        blue: {
          floor: 0x1a3058, floorSpec: 0x93c5fd, floorEm: 0x050f24,
          armor: 0x1a2a44, armorDark: 0x0b1426, pillar: 0x263b5a,
          armorEm: 0x060f20, armorSpec: 0x93c5fd,
          led: 0xe0f7ff, accent: 0x38bdf8, fill: 0x7dd3fc,
          backTint: '#173054', frameHex: '#bae6fd',
          passColor: '#1d4ed8', passBright: '#60a5fa',
          laserCore: 0xeff6ff, laserHalo: 0x3b82f6, laserBloom: 0x2563eb, laserVeil: 0x38bdf8, laserFlare: 0x60a5fa,
          silEm: 0x06142c, silSpec: 0x60a5fa, lockBorder: '#60a5fa', lockText: '#dbeafe',
        },
        red: {
          floor: 0x45141c, floorSpec: 0xfca5a5, floorEm: 0x1a0408,
          armor: 0x461920, armorDark: 0x1c080c, pillar: 0x5c222a,
          armorEm: 0x190509, armorSpec: 0xfca5a5,
          led: 0xffe4e6, accent: 0xf87171, fill: 0xfda4af,
          backTint: '#4f1821', frameHex: '#fecaca',
          passColor: '#b91c1c', passBright: '#f87171',
          laserCore: 0xfff1f2, laserHalo: 0xff1744, laserBloom: 0xef4444, laserVeil: 0xff1e42, laserFlare: 0xff4d6d,
          silEm: 0x1a060c, silSpec: 0xf87171, lockBorder: '#f87171', lockText: '#ffe4e6',
        },
        green: {
          floor: 0x103824, floorSpec: 0x86efac, floorEm: 0x03140b,
          armor: 0x153b27, armorDark: 0x07170e, pillar: 0x1e4d34,
          armorEm: 0x04170c, armorSpec: 0x86efac,
          led: 0xecfdf5, accent: 0x4ade80, fill: 0x6ee7b7,
          backTint: '#14472c', frameHex: '#bbf7d0',
          passColor: '#15803d', passBright: '#4ade80',
          laserCore: 0xecfdf5, laserHalo: 0x22c55e, laserBloom: 0x16a34a, laserVeil: 0x4ade80, laserFlare: 0x4ade80,
          silEm: 0x041a0e, silSpec: 0x4ade80, lockBorder: '#4ade80', lockText: '#dcfce7',
        },
        yellow: {
          floor: 0x42320d, floorSpec: 0xfde047, floorEm: 0x171002,
          armor: 0x4a3812, armorDark: 0x1c1404, pillar: 0x634b19,
          armorEm: 0x1a1202, armorSpec: 0xfde047,
          led: 0xfefce8, accent: 0xfacc15, fill: 0xfde047,
          backTint: '#523d11', frameHex: '#fef08a',
          passColor: '#a16207', passBright: '#fde047',
          laserCore: 0xfefce8, laserHalo: 0xfacc15, laserBloom: 0xeab308, laserVeil: 0xfde047, laserFlare: 0xfde047,
          silEm: 0x1a1302, silSpec: 0xfacc15, lockBorder: '#fde047', lockText: '#fef9c3',
        },
        purple: {
          floor: 0x2c1147, floorSpec: 0xe879f9, floorEm: 0x120421,
          armor: 0x331652, armorDark: 0x140624, pillar: 0x482170,
          armorEm: 0x140524, armorSpec: 0xe879f9,
          led: 0xf5d0fe, accent: 0xc084fc, fill: 0xd8b4fe,
          backTint: '#3e1863', frameHex: '#f0abfc',
          passColor: '#7e22ce', passBright: '#e879f9',
          laserCore: 0xfdf4ff, laserHalo: 0xd946ef, laserBloom: 0xa855f7, laserVeil: 0xe879f9, laserFlare: 0xe879f9,
          silEm: 0x170629, silSpec: 0xe879f9, lockBorder: '#e879f9', lockText: '#fae8ff',
        },
      };
      const t = THEMES[key] || THEMES.blue;
      this.armoryThemeObj = t;
      const m = this.armoryMats;

      m.floorMat.color.setHex(t.floor);
      m.floorMat.specular.setHex(t.floorSpec);
      m.floorMat.emissive.setHex(t.floorEm);
      m.armorMat.color.setHex(t.armor);
      m.armorMat.emissive.setHex(t.armorEm);
      m.armorMat.specular.setHex(t.armorSpec);
      m.armorDark.color.setHex(t.armorDark);
      m.pillarSteel.color.setHex(t.pillar);
      m.pillarSteel.specular.setHex(t.armorSpec);
      m.whiteLedMat.color.setHex(t.led);
      m.armoryFillL.color.setHex(t.fill);
      m.armoryFillR.color.setHex(t.fill);
      m.centerVaultLight.color.setHex(key === 'purple' ? 0xfbbf24 : t.accent);
      m.arcMats.forEach((am, i) => am.color.setHex(i === 1 ? t.led : t.accent));
      m.railBarMats.forEach((rb) => rb.mat.color.setHex(rb.isCenter ? 0xfde047 : t.accent));
      m.pillarStreakMats.forEach((ps) => ps.mat.color.setHex(ps.isCenterPair ? 0xfde047 : t.fill));
      if (m.runwayMats) {
        m.runwayMats.forEach((rm) => rm.mat.color.setHex(rm.isCenter ? 0xfde047 : t.accent));
      }

      // Recolor vertical laser security barriers & 3D ship silhouette rim light to match House Color!
      if (this.laserBarrierMats) {
        if (this.laserBarrierMats.laserCoreMat) this.laserBarrierMats.laserCoreMat.color.setHex(t.laserCore);
        this.laserBarrierMats.laserHaloMat.color.setHex(t.laserHalo);
        this.laserBarrierMats.laserBloomMat.color.setHex(t.laserBloom);
        this.laserBarrierMats.laserVeilMat.color.setHex(t.laserVeil);
        this.laserBarrierMats.laserFlareMat.color.setHex(t.laserFlare);
      }
      if (this.silhouetteMat) {
        this.silhouetteMat.emissive.setHex(t.silEm);
        this.silhouetteMat.specular.setHex(t.silSpec);
      }

      // Repaint every bay's huge backlit number wall, MULTIPLE/N plaque, beacon, floor sheen & LOCKED badge to match House Color!
      if (this.armoryBays) {
        this.armoryBays.forEach((b) => {
          this._refreshBayBackwall(b);
          if (b.plaqueMat && m.makePlaqueTex) {
            if (b.plaqueMat.map) b.plaqueMat.map.dispose();
            b.plaqueMat.map = m.makePlaqueTex(
              b.isUlt ? 'CHALLENGE' : b.isCustom ? 'CUSTOM BAY' : 'MULTIPLE',
              b.glyph,
              b.isUlt || b.isCustom,
              {
                plaqueBg: b.isUlt ? 'rgba(32, 8, 58, 0.94)' : b.isCustom ? 'rgba(8, 36, 52, 0.94)' : 'rgba(6, 12, 22, 0.94)',
                plaqueBorder: b.isUlt ? '#fde047' : b.isCustom ? '#22d3ee' : t.frameHex,
                plaqueTop: b.isUlt ? '#fde047' : b.isCustom ? '#67e8f9' : t.passBright,
                plaqueNum: b.isUlt ? '#fef9c3' : b.isCustom ? '#e0f2fe' : '#f8fafc',
                plaqueGlow: b.isUlt ? '#e879f9' : b.isCustom ? '#38bdf8' : t.passBright,
              }
            );
            b.plaqueMat.needsUpdate = true;
          }
          if (b.beaconMat) b.beaconMat.color.setHex(b.isUlt ? 0xfbbf24 : t.accent);
          if (b.sheenMat) b.sheenMat.color.setHex(b.isUlt ? 0xd946ef : t.accent);
          if (b.lockPillMat && m.makeLockedBadgeTex) {
            if (b.lockPillMat.map) b.lockPillMat.map.dispose();
            b.lockPillMat.map = m.makeLockedBadgeTex(b.glyph, t.lockBorder, t.lockText);
            b.lockPillMat.needsUpdate = true;
          }
          if (b.downLightMat) b.downLightMat.color.setHex(b.isUlt ? 0xfde047 : t.led);
        });
      }
    }

    _refreshBayBackwall(b) {
      if (!b || !b.backMat || !this.armoryMats || !this.armoryMats.makeBayBackTex) return;
      const t = this.armoryThemeObj;
      const isPassed = Boolean(
        !b.locked && this.passedMap && this.passedMap[b.shipNum]
      );
      if (b.backMat.map) b.backMat.map.dispose();
      b.backMat.map = this.armoryMats.makeBayBackTex(
        b.glyph,
        b.isUlt,
        t ? t.backTint : null,
        b.isUlt ? '#fde047' : t ? t.frameHex : null,
        {
          passed: isPassed,
          locked: Boolean(b.locked),
          color: t ? t.passColor : '#1d4ed8',
          bright: b.isUlt && isPassed ? '#fef08a' : t ? t.passBright : '#60a5fa',
        }
      );
      b.backMat.color.setHex(0xffffff);
      b.backMat.needsUpdate = true;
    }

    _applyBaySilhouette(b) {
      if (!b || !b.shipData || !b.shipData.root || !this.silhouetteMat) return;
      if (b.shipNum === 11) b.locked = false; // Bay C is ALWAYS unlocked!
      const locked = Boolean(b.locked);
      b.shipData.root.traverse((obj) => {
        if (!obj.isMesh) return;
        if (locked) {
          if (obj.userData.__origMat === undefined) obj.userData.__origMat = obj.material;
          if (obj.userData.__origVis === undefined) obj.userData.__origVis = obj.visible;
          const origMat = obj.userData.__origMat;
          // Hide additive glow sprites/cones/rings so locked ship is a crisp dark 3D silhouette
          if (origMat && origMat.blending === THREE.AdditiveBlending) {
            obj.visible = false;
          } else {
            obj.material = this.silhouetteMat;
          }
        } else {
          if (obj.userData.__origMat !== undefined) {
            obj.material = obj.userData.__origMat;
          }
          if (obj.userData.__origVis !== undefined) {
            obj.visible = obj.userData.__origVis;
          }
        }
      });
      if (b.shipData.flames) {
        b.shipData.flames.forEach((f) => {
          if (f.outer) f.outer.visible = !locked;
          if (f.core) f.core.visible = !locked;
          if (f.aura) f.aura.visible = !locked;
          if (f.ribbon) f.ribbon.visible = !locked;
        });
      }
      this._refreshBayBackwall(b);
      if (b.pRingMat) {
        const t = this.armoryThemeObj;
        b.pRingMat.color.set(locked && t ? t.laserHalo : b.shipData.def.glow);
      }
    }

    setHouseColor(houseTheme) {
      this.houseTheme = houseTheme || null;
      this.applyArmoryTheme(this.houseTheme);
      // Live-recolor ALL 10 ships docked in the Iron Man armory (INCLUDING Omega-X & Custom Bay C!)
      if (this.armoryBays) {
        const t = this.armoryThemeObj;
        this.armoryBays.forEach((b) => {
          if (b.shipData && b.shipData.root) b.shipHolder.remove(b.shipData.root);
          b.shipData =
            b.shipNum === 11 && window.STARWARP_CUSTOM
              ? window.STARWARP_CUSTOM.buildCustomShipMesh(this.customEquipped, this.houseTheme)
              : shipsApi.buildShipMesh(b.shipNum, this.houseTheme);
          b.shipHolder.add(b.shipData.root);
          const g = b.shipData.def.glow;
          b.pRingMat.color.set(g);
          if (b.sheenMat) b.sheenMat.color.setHex(t ? (b.isUlt ? 0xd946ef : t.accent) : 0x38bdf8);
          this._applyBaySilhouette(b);
        });
      }
      this.setShip(this.selectedShipNum);
    }

    setShipUnlocks(unlockedMap, reasonMap, passedMap) {
      const u = unlockedMap || {};
      const r = reasonMap || {};
      if (passedMap !== undefined) this.passedMap = passedMap || {};
      this.challengeLocked = !u[10];
      if (this.armoryBays) {
        this.armoryBays.forEach((b) => {
          const isUnlocked =
            b.shipNum === 11
              ? true
              : u[b.shipNum] !== undefined
                ? Boolean(u[b.shipNum])
                : b.shipNum === 2 || b.shipNum === 5;
          b.locked = !isUnlocked;
          b.lockReason = r[b.shipNum] || '';
          if (b.ironGate) {
            b.ironGate.visible = b.locked;
            b.ironGate.position.y = b.closedGateY;
          }
          this._applyBaySilhouette(b);
        });
      }
    }

    /** Temporarily close laser jail & silhouette a bay right before playing its unlock reveal animation. */
    previewUnlockReveal(shipNum) {
      const b = this.armoryBayMap && this.armoryBayMap[shipNum];
      if (!b || b.shipNum === 11) return;
      b.unlockAnim = null;
      b.locked = true;
      if (b.ironGate) {
        b.ironGate.position.y = b.closedGateY;
        b.ironGate.visible = true;
      }
      this._applyBaySilhouette(b);
      this.hangarTargetYaw = b.yaw;
      this.hangarOverview = false;
    }

    /** Shut down the laser jail (sliding upward) and revive full vibrant colors on the newly unlocked ship! */
    releaseUnlockReveal(shipNum) {
      const b = this.armoryBayMap && this.armoryBayMap[shipNum];
      if (!b) return;
      b.locked = false;
      b.unlockAnim = { elapsed: 0, duration: 0.72 };
      this._applyBaySilhouette(b);
      if (b.ironGate) b.ironGate.visible = true;
      if (this.hangarRing && this.hangarRing.children[1]) {
        this.hangarRing.children[1].material.color.setHex(0xfde047);
      }
    }

    setChallengeUnlocked(unlocked) {
      this.challengeLocked = !unlocked;
      const b = this.armoryBayMap && this.armoryBayMap[10];
      if (b) {
        b.locked = !unlocked;
        if (b.ironGate) b.ironGate.visible = b.locked;
        this._applyBaySilhouette(b);
      }
    }

    setHangarOverview(isOverview) {
      this.hangarOverview = Boolean(isOverview);
    }

    setTutorialPaused(paused) {
      this.tutorialPaused = Boolean(paused);
      if (this.tutorialPaused) this.muzzleFlash = 0;
    }

    getActiveMeteorCount() {
      if (!this.meteors) return 0;
      return this.meteors.filter(
        (m) => m && m.group && !m.isBulletproof && m.group.position.z < -8 && m.group.position.z > -98
      ).length;
    }

    getFirstMeteorScreenRect() {
      if (!this.meteors || !this.camera) return null;
      let best = null;
      let bestScore = Infinity;
      for (const m of this.meteors) {
        if (!m || !m.group || m.isBulletproof) continue;
        const z = m.group.position.z;
        if (z > -12 || z < -62) continue;
        const sameLaneBonus = m.lane === this.lane ? 0 : 120;
        const score = sameLaneBonus + Math.abs(z + 40);
        if (score < bestScore) {
          bestScore = score;
          best = m;
        }
      }
      if (!best) return null;
      this.camera.updateMatrixWorld();
      const wp = new THREE.Vector3();
      best.group.getWorldPosition(wp);
      wp.project(this.camera);
      if (wp.z < -1 || wp.z > 1) return null;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const sx = (wp.x * 0.5 + 0.5) * vw;
      const sy = (-wp.y * 0.5 + 0.5) * vh;
      const dist = Math.max(12, Math.abs(best.group.position.z - this.camera.position.z));
      const half = Math.max(44, Math.min(82, (2350 / dist) * (vw / 1024)));
      return { left: sx - half, right: sx + half, top: sy - half, bottom: sy + half };
    }

    isIntroActive() {
      return Boolean(this.intro && this.intro.active);
    }

    clearHazardsForIntermission() {
      this._clearMeteors();
      this._clearLasers();
      this._clearWave();
      this.waveDelay = Math.max(this.waveDelay || 0, 99);
      this.bossBeamDim = 0;
      this.invulnTimer = Math.max(this.invulnTimer || 0, 3.0);
    }

    getActiveWaveInfo() {
      if (!this.activeWave) return null;
      return {
        z: this.activeWave.holder ? this.activeWave.holder.position.z : -999,
        correctLane: this.activeWave.correctLane,
        lane: this.lane,
        target: this.activeWave.target,
        base: this.selectedShipNum,
        step: this.step,
      };
    }

    getCorrectPortalScreenRect() {
      if (!this.activeWave || !this.activeWave.portals || !this.camera) return null;
      const p = this.activeWave.portals[this.activeWave.correctLane];
      if (!p || !p.group) return null;
      this.camera.updateMatrixWorld();
      const wp = new THREE.Vector3();
      p.group.getWorldPosition(wp);
      wp.project(this.camera);
      if (wp.z < -1 || wp.z > 1) return null;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const sx = (wp.x * 0.5 + 0.5) * vw;
      const sy = (-wp.y * 0.5 + 0.5) * vh;
      const dist = Math.max(12, Math.abs(this.activeWave.holder.position.z - this.camera.position.z));
      const half = Math.max(28, Math.min(68, (2200 / dist) * (vw / 1024)));
      return { left: sx - half, right: sx + half, top: sy - half, bottom: sy + half };
    }

    syncTeacherCatchUp(room) {
      if (!this.mpActive || this.mpRole !== 'teacher' || !room) return;
      // Finish entry intro immediately if real wall-clock duration has already elapsed!
      if (this.intro && this.intro.active) {
        const refStart = this.intro.startWallMs || Number(room.startTime) || 0;
        if (refStart && (Date.now() - refStart) >= (this.intro.duration || 3.6) * 1000) {
          this.intro.active = false;
          this.intro.launched = true;
          this.intro.timer = this.intro.duration || 3.6;
        }
      }
      // If students moved on to intermission while Teacher tab was backgrounded, snap cleanly!
      if (room.hostCmd && room.hostCmd.type === 'intermission') {
        this.mpPaused = true;
        this.clearHazardsForIntermission();
        return;
      }
      // If a boss is active in the room and Teacher window hasn't spawned it yet, spawn & sync!
      if (room.boss && room.boss.active && (!this.mpBoss || !this.mpBoss.active)) {
        const bStage = Number(room.boss.stage) || 1;
        this.mpStage = bStage;
        this.step = bStage * 10;
        this._clearWave();
        this._clearMeteors();
        this._clearLasers();
        this.startMpBoss(bStage, room.boss);
        if (room.bossHits !== undefined) this.syncRemoteBossHits(room.bossHits);
        return;
      }
      // If students advanced waves while Teacher tab was throttled, fast-forward wave step!
      if (room.waveNum && Number(room.waveNum) > this.step && (!room.boss || !room.boss.active)) {
        const targetStep = Math.min(30, Number(room.waveNum));
        this.step = targetStep;
        this.mpStage = targetStep >= 21 ? 3 : targetStep >= 11 ? 2 : 1;
        this._recalcSpeed();
        this._clearWave();
        this._clearMeteors();
        this._spawnWave();
        this._emitHud();
      }
    }

    setCustomLabMode(enabled) {
      this.customLabMode = Boolean(enabled);
      if (this.customLabMode) {
        const b11 = this.armoryBayMap && this.armoryBayMap[11];
        if (b11) {
          this.selectedShipNum = 11;
          this.hangarOverview = false;
          this.hangarTargetYaw = b11.yaw;
        }
        // Start at a heroic 3/4 front-top angle showing hull, wings, cockpit, and side thruster lines!
        this.customLabYaw = 2.48;
        this.customLabPitch = 0.24;
        this.customLabZoom = 7.8;
      }
    }

    adjustCustomLabView(opts) {
      if (!opts) return;
      if (opts.reset) {
        this.customLabYaw = 2.48;
        this.customLabPitch = 0.24;
        this.customLabZoom = 7.8;
        return;
      }
      if (Number.isFinite(opts.dYaw)) {
        this.customLabYaw += opts.dYaw;
      }
      if (Number.isFinite(opts.dPitch)) {
        this.customLabPitch = Math.max(-0.75, Math.min(0.85, this.customLabPitch + opts.dPitch));
      }
      if (Number.isFinite(opts.dZoom)) {
        this.customLabZoom = Math.max(4.6, Math.min(11.4, this.customLabZoom + opts.dZoom));
      }
    }

    /**
     * Play cinematic Hall of Armor takeoff sequence:
     * Ship turns straight toward camera, rises slightly, ignites full thrusters,
     * and rockets straight past the camera lens before entering gameplay!
     */
    triggerTakeoff(shipNum, onDone) {
      if (this.takeoff && this.takeoff.active) return;
      const bay = this.armoryBayMap && this.armoryBayMap[shipNum];
      if (!bay || bay.locked) {
        if (onDone) onDone();
        return;
      }
      this.selectedShipNum = shipNum;
      this.hangarOverview = false;
      this.hangarTargetYaw = bay.yaw;
      this.takeoff = {
        active: true,
        bay,
        timer: 0,
        duration: 1.38,
        onDone: onDone || null,
      };
      audio.playLaunch();
    }

    setCustomEquipped(eq) {
      if (eq) {
        this.customEquipped = Object.assign({}, eq);
        if (eq.colors) this.customEquipped.colors = Object.assign({}, eq.colors);
      } else {
        this.customEquipped = null;
      }
      const b11 = this.armoryBayMap && this.armoryBayMap[11];
      if (b11 && b11.shipHolder && window.STARWARP_CUSTOM) {
        if (b11.shipData && b11.shipData.root) b11.shipHolder.remove(b11.shipData.root);
        b11.shipData = window.STARWARP_CUSTOM.buildCustomShipMesh(this.customEquipped, this.houseTheme);
        b11.shipHolder.add(b11.shipData.root);
        this._applyBaySilhouette(b11);
      }
      if (this.selectedShipNum === 11 && window.STARWARP_CUSTOM) {
        if (this.shipData) this.shipContainer.remove(this.shipData.root);
        this.shipData = window.STARWARP_CUSTOM.buildCustomShipMesh(this.customEquipped, this.houseTheme);
        this.shipContainer.add(this.shipData.root);
      }
    }

    setShip(shipNum, useCustomVisual) {
      this.selectedShipNum = shipNum;
      if (shipNum >= 2 && shipNum <= 9) this.classicShipNum = shipNum;

      if (this.shipData) this.shipContainer.remove(this.shipData.root);
      if ((shipNum === 11 || useCustomVisual) && window.STARWARP_CUSTOM) {
        this.shipData = window.STARWARP_CUSTOM.buildCustomShipMesh(this.customEquipped, this.houseTheme);
      } else {
        this.shipData = shipsApi.buildShipMesh(shipNum, this.houseTheme);
      }
      this.shipContainer.add(this.shipData.root);

      const bay = this.armoryBayMap && this.armoryBayMap[shipNum];
      if (bay) {
        this.hangarTargetYaw = bay.yaw;
      }

      const glow = this.shipData.def.glow;
      if (this.hangarRing && this.hangarRing.children[1]) {
        this.hangarRing.children[1].material.color.set(glow);
      }
      if (this.hangarRing && this.hangarRing.children.length > 0) {
        const holo = this.hangarRing.children[this.hangarRing.children.length - 1];
        if (holo && holo.material) holo.material.color.set(glow);
      }
      if (this.muzzleSprite) {
        this.muzzleSprite.material.color.set(glow);
      }
      if (this.engineLight) {
        this.engineLight.color.set(glow);
      }
      if (this.wingTrailMat) {
        this.wingTrailMat.color.set(glow);
      }
      if (this._laserSheathMat) {
        this._laserSheathMat.color.set(glow);
      }
    }

    setMode(mode) {
      this.mode = mode;
      if (mode === 'hangar') {
        this.takeoff = null;
        this._clearWave();
        this._clearMeteors();
        this._clearLasers();
        if (this.lightspeed) this.lightspeed.active = false;
        if (this.lightspeedGroup) this.lightspeedGroup.visible = false;
        if (this.intro) this.intro.active = false;
        if (this.diveState) this.diveState.active = false;
        if (this.divePortal) this.divePortal.group.visible = false;
        if (this.ufos) {
          this.ufos.forEach((u) => {
            u.active = false;
            u.group.visible = false;
          });
        }
        // Reset any bay ship position after a prior takeoff launch!
        if (this.armoryBays) {
          this.armoryBays.forEach((b) => {
            b.shipHolder.position.set(0, b.baseY, b.baseZ);
            b.shipHolder.rotation.set(0.14, 0.28, 0);
            b.shipHolder.scale.set(b.baseScale, b.baseScale, b.baseScale);
            b.shipHolder.visible = true;
          });
        }
        // Hide drifting background asteroids & speed streaks so NONE ever clip into the armory!
        if (this.asteroids) this.asteroids.forEach((a) => (a.visible = false));
        if (this.streaks) this.streaks.forEach((s) => (s.visible = false));

        this.miniWarp = 0;
        this.gameMode = 'classic';
        this.shipContainer.visible = false;
        this.hangarRing.visible = false;
        if (this.mothershipGroup) this.mothershipGroup.visible = true;
        this.track3.visible = false;
        if (this.track4) this.track4.visible = false;
        this.track5.visible = false;
        if (this.track6) this.track6.visible = false;
        if (this.track7) this.track7.visible = false;
        if (this.mpSolidFleetGroup) this.mpSolidFleetGroup.visible = false;
        if (this.ghostFleetGroup) this.ghostFleetGroup.visible = false;
        this.applySectorTheme(1, false);
        audio.startHangarBgm();
        if (this.cb.onLightspeedEnd) this.cb.onLightspeedEnd();
      } else {
        this.takeoff = null;
        if (this.asteroids) this.asteroids.forEach((a) => (a.visible = true));
        if (this.streaks) this.streaks.forEach((s) => (s.visible = true));
        // Hide local pilot ship ONLY on Teacher big-screen macro view!
        this.shipContainer.visible = !(this.mpActive && this.mpRole === 'teacher');
        this.hangarRing.visible = false;
        if (this.mothershipGroup) this.mothershipGroup.visible = false;
        this.track3.visible = this.laneCount === 3;
        if (this.track4) this.track4.visible = this.laneCount === 4;
        this.track5.visible = this.laneCount === 5;
        if (this.track6) this.track6.visible = this.laneCount === 6;
        if (this.track7) this.track7.visible = this.laneCount === 7;
        if (this.mpSolidFleetGroup) this.mpSolidFleetGroup.visible = Boolean(this.mpActive && this.mpRole === 'teacher');
        if (this.ghostFleetGroup) this.ghostFleetGroup.visible = Boolean(this.mpActive && this.mpRole === 'student');
      }
    }

    _makeHpBarTex(hp, maxHp) {
      const c = document.createElement('canvas');
      c.width = 180;
      c.height = 38;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 180, 38);
      const frac = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
      ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
      ctx.fillRect(6, 7, 168, 24);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 2;
      ctx.strokeRect(6, 7, 168, 24);
      ctx.fillStyle = frac > 0.5 ? '#22c55e' : frac > 0.25 ? '#facc15' : '#ef4444';
      ctx.fillRect(9, 10, Math.round(162 * frac), 18);
      ctx.font = '900 14px "Arial", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      const safeHp = Math.max(0, Math.round(hp * 100) / 100);
      const hpStr = Number.isInteger(safeHp) ? String(safeHp) : safeHp.toFixed(safeHp * 2 === Math.round(safeHp * 2) ? 1 : 2);
      ctx.fillText(`${hpStr} / ${maxHp}`, 90, 19);
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    _updateMeteorHpBar(m) {
      if (!m || !m.hpBarMat) return;
      if (m.hpBarMat.map) m.hpBarMat.map.dispose();
      m.hpBarMat.map = this._makeHpBarTex(m.hp, m.maxHp);
      m.hpBarMat.needsUpdate = true;
    }

    _clearMpPeers() {
      Object.values(this.mpPeers || {}).forEach((p) => {
        if (p.group && p.group.parent) p.group.parent.remove(p.group);
      });
      this.mpPeers = {};
    }

    _houseThemeForName(houseName) {
      const sheetApi = window.STARWARP_SHEET;
      if (sheetApi && sheetApi.resolveHouse) return sheetApi.resolveHouse(houseName || '');
      return null;
    }

    /** Renders a crisp transparent 128x96 PNG snapshot of any House-colored 3D ship (ZERO extra WebGL contexts!) */
    getShipThumbDataUrl(shipNum, houseName, customParts) {
      const sNum = Number(shipNum) === 0 ? 0 : Number(shipNum) === 11 ? 11 : Number(shipNum) === 10 ? 10 : Math.max(2, Math.min(9, Number(shipNum) || 2));
      const hKey = String(houseName || 'Blue').trim().toLowerCase();
      const partsHash = sNum === 11 && window.STARWARP_CUSTOM
        ? window.STARWARP_CUSTOM.hashEquipped(customParts || this.customEquipped)
        : '';
      const cacheKey = `${sNum}_${hKey}_${partsHash}`;
      if (this._shipThumbCache && this._shipThumbCache[cacheKey]) {
        return this._shipThumbCache[cacheKey];
      }
      if (!this.renderer || !shipsApi) return '';
      try {
        if (!this._thumbRT) {
          this._thumbRT = new THREE.WebGLRenderTarget(128, 96, {
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            format: THREE.RGBAFormat,
            type: THREE.UnsignedByteType,
            depthBuffer: true,
          });
          this._thumbScene = new THREE.Scene();
          this._thumbScene.add(new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 0.56));
          const key = new THREE.DirectionalLight(0xffffff, 0.72);
          key.position.set(4, 6, -5);
          this._thumbScene.add(key);
          const rim = new THREE.DirectionalLight(0x7dd3fc, 0.42);
          rim.position.set(-4, 2, 5);
          this._thumbScene.add(rim);
          this._thumbCam = new THREE.PerspectiveCamera(34, 128 / 96, 0.1, 40);
          this._thumbCam.position.set(3.2, 2.35, -4.1);
          this._thumbCam.lookAt(0, 0.05, 0.1);
          this._thumbBuf = new Uint8Array(128 * 96 * 4);
          this._thumbCanvas = document.createElement('canvas');
          this._thumbCanvas.width = 128;
          this._thumbCanvas.height = 96;
          this._thumbCtx = this._thumbCanvas.getContext('2d');
        }
        const hTheme = this._houseThemeForName(houseName);
        const built = sNum === 0 && shipsApi.buildSupportDroneMesh
          ? shipsApi.buildSupportDroneMesh()
          : sNum === 11 && window.STARWARP_CUSTOM
            ? window.STARWARP_CUSTOM.buildCustomShipMesh(customParts || this.customEquipped, hTheme)
            : shipsApi.buildShipMesh(sNum, hTheme);
        if (built.flames) {
          built.flames.forEach((f) => {
            if (f.outer) f.outer.visible = false;
            if (f.core) f.core.visible = false;
            if (f.aura) f.aura.visible = false;
            if (f.ribbon) f.ribbon.visible = false;
          });
        }
        if (built.shield) built.shield.visible = false;
        const holder = new THREE.Group();
        holder.add(built.root);
        const normScale = sNum === 0 ? 1.15 : sNum === 10 ? 0.78 : 0.88;
        holder.scale.set(normScale, normScale, normScale);
        holder.rotation.y = 0.25;
        this._thumbScene.add(holder);

        const prevTarget = this.renderer.getRenderTarget();
        const prevColor = new THREE.Color();
        this.renderer.getClearColor(prevColor);
        const prevAlpha = this.renderer.getClearAlpha();

        this.renderer.setRenderTarget(this._thumbRT);
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.clear(true, true, true);
        this.renderer.render(this._thumbScene, this._thumbCam);
        this.renderer.readRenderTargetPixels(this._thumbRT, 0, 0, 128, 96, this._thumbBuf);

        this.renderer.setRenderTarget(prevTarget);
        this.renderer.setClearColor(prevColor, prevAlpha);
        this._thumbScene.remove(holder);

        // Flip WebGL buffer bottom-to-top onto 2D canvas
        const img = this._thumbCtx.createImageData(128, 96);
        const w4 = 128 * 4;
        for (let y = 0; y < 96; y++) {
          const srcOff = (95 - y) * w4;
          const dstOff = y * w4;
          img.data.set(this._thumbBuf.subarray(srcOff, srcOff + w4), dstOff);
        }
        this._thumbCtx.putImageData(img, 0, 0);
        const url = this._thumbCanvas.toDataURL('image/png');
        if (!this._shipThumbCache) this._shipThumbCache = {};
        this._shipThumbCache[cacheKey] = url;
        return url;
      } catch (e) {
        return '';
      }
    }

    /** Renders a crisp cached 128x96 transparent PNG preview of a SINGLE isolated custom part (ZERO extra WebGL contexts!) */
    getCustomPartThumbDataUrl(partId, houseName, customColors) {
      const hKey = String(houseName || 'Blue').trim().toLowerCase();
      const partObj = window.STARWARP_CUSTOM && window.STARWARP_CUSTOM.PART_MAP && window.STARWARP_CUSTOM.PART_MAP[partId];
      const partSlot = partObj ? partObj.slot : 'hull';
      const cMap = window.STARWARP_CUSTOM && window.STARWARP_CUSTOM.normalizeColors
        ? window.STARWARP_CUSTOM.normalizeColors(customColors)
        : null;
      const cKey = cMap ? (cMap[partSlot] || cMap.all || 'house') : 'house';
      const cacheKey = `${partId}_${hKey}_${cKey}`;
      if (this._partThumbCache && this._partThumbCache[cacheKey]) {
        return this._partThumbCache[cacheKey];
      }
      if (!this.renderer || !window.STARWARP_CUSTOM || !window.STARWARP_CUSTOM.buildIsolatedPartMesh) return '';
      try {
        // Ensure shared offscreen RT & studio scene exist
        if (!this._thumbRT) {
          this.getShipThumbDataUrl(2, houseName);
        }
        if (!this._thumbRT || !this._thumbScene || !this._thumbCam) return '';
        const hTheme = this._houseThemeForName(houseName);
        const built = window.STARWARP_CUSTOM.buildIsolatedPartMesh(partId, hTheme, cMap);
        const holder = new THREE.Group();
        holder.add(built.root);
        const slot = built.part ? built.part.slot : 'hull';
        // Heroic angle tailored to each slot!
        const prevPos = this._thumbCam.position.clone();
        if (slot === 'wings') {
          holder.scale.set(0.72, 0.72, 0.72);
          this._thumbCam.position.set(1.6, 5.2, -3.6);
        } else if (slot === 'engine') {
          holder.scale.set(1.05, 1.05, 1.05);
          this._thumbCam.position.set(2.8, 1.8, 4.0);
        } else if (slot === 'aura') {
          holder.scale.set(0.84, 0.84, 0.84);
          this._thumbCam.position.set(2.9, 2.3, -3.9);
        } else {
          holder.scale.set(0.92, 0.92, 0.92);
          this._thumbCam.position.set(3.0, 2.1, -3.9);
        }
        this._thumbCam.lookAt(0, 0.1, 0);
        this._thumbScene.add(holder);

        const prevTarget = this.renderer.getRenderTarget();
        const prevColor = new THREE.Color();
        this.renderer.getClearColor(prevColor);
        const prevAlpha = this.renderer.getClearAlpha();

        this.renderer.setRenderTarget(this._thumbRT);
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.clear(true, true, true);
        this.renderer.render(this._thumbScene, this._thumbCam);
        this.renderer.readRenderTargetPixels(this._thumbRT, 0, 0, 128, 96, this._thumbBuf);

        this.renderer.setRenderTarget(prevTarget);
        this.renderer.setClearColor(prevColor, prevAlpha);
        this._thumbCam.position.copy(prevPos);
        this._thumbCam.lookAt(0, 0.05, 0.1);
        this._thumbScene.remove(holder);

        const img = this._thumbCtx.createImageData(128, 96);
        const w4 = 128 * 4;
        for (let y = 0; y < 96; y++) {
          const srcOff = (95 - y) * w4;
          const dstOff = y * w4;
          img.data.set(this._thumbBuf.subarray(srcOff, srcOff + w4), dstOff);
        }
        this._thumbCtx.putImageData(img, 0, 0);
        const url = this._thumbCanvas.toDataURL('image/png');
        if (!this._partThumbCache) this._partThumbCache = {};
        this._partThumbCache[cacheKey] = url;
        return url;
      } catch (e) {
        return '';
      }
    }

    _spawnPeerLaser(x, y, z, colorHex, isDrone) {
      if (!this.laserGroup) return;
      if (this.mpPeerLasers.length > 48) return; // Cap visual bolts for rock-solid 60 FPS on 50-iPad matches
      if (!this._peerBoltGeo) {
        this._peerBoltGeo = new THREE.CylinderGeometry(isDrone ? 0.05 : 0.08, isDrone ? 0.05 : 0.08, 2.5, 6);
        this._peerBoltGeo.rotateX(Math.PI / 2);
      }
      if (!this._peerCoreMat) {
        this._peerCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      }
      const sheathMat = new THREE.MeshBasicMaterial({
        color: isDrone ? 0x67e8f9 : colorHex || 0x38bdf8,
        transparent: true,
        opacity: isDrone ? 0.72 : 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const boltGroup = new THREE.Group();
      const offsets = isDrone ? [0] : [-0.46, 0.46];
      offsets.forEach((ox) => {
        const sheath = new THREE.Mesh(this._peerBoltGeo, sheathMat);
        sheath.position.set(ox, 0, 0);
        sheath.scale.set(isDrone ? 0.85 : 1.3, isDrone ? 0.85 : 1.3, 1.0);
        const core = new THREE.Mesh(this._peerBoltGeo, this._peerCoreMat);
        core.position.set(ox, 0, 0);
        core.scale.set(0.45, 0.45, 0.9);
        boltGroup.add(sheath);
        boltGroup.add(core);
      });
      boltGroup.position.set(x, y, z);
      this.laserGroup.add(boltGroup);
      this.mpPeerLasers.push({ mesh: boltGroup, mat: sheathMat, speed: 96, isDrone: Boolean(isDrone) });
    }

    _clearPeerLasers() {
      (this.mpPeerLasers || []).forEach((pl) => {
        if (pl.mesh && pl.mesh.parent) pl.mesh.parent.remove(pl.mesh);
        if (pl.mat) pl.mat.dispose();
      });
      this.mpPeerLasers = [];
    }

    updateMpPeers(playersArray) {
      if (!this.mpActive) return;
      const list = Array.isArray(playersArray) ? playersArray : [];
      this.mpPeerCount = Math.max(1, list.length);
      const targetParent = this.mpRole === 'teacher' ? this.mpSolidFleetGroup : this.ghostFleetGroup;
      if (!targetParent) return;
      const laneXs = this._getLaneXs();
      const aliveIds = new Set();

      list.forEach((p, idx) => {
        if (!p || !p.id) return;
        if (this.mpRole === 'student' && p.id === this.mpLocalId) return; // Never duplicate self as ghost!
        aliveIds.add(p.id);
        const wantDrone = Boolean(p.drone) && this.mpMode === 'coop';
        const isElim = Boolean(p.eliminated) || (this.mpMode === 'survive' && p.alive === false);
        let peer = this.mpPeers[p.id];
        if (!peer) {
          const shipNum = Number(p.shipNum) || 2;
          const hTheme = this._houseThemeForName(p.house);
          const built = wantDrone && shipsApi.buildSupportDroneMesh
            ? shipsApi.buildSupportDroneMesh()
            : shipNum === 11 && window.STARWARP_CUSTOM
              ? window.STARWARP_CUSTOM.buildCustomShipMesh(p.customParts, hTheme)
              : shipsApi.buildShipMesh(shipNum, hTheme);
          const holder = new THREE.Group();
          holder.add(built.root);
          const sc = wantDrone ? 0.72 : shipNum === 10 ? 0.72 : 0.78;
          holder.scale.set(sc, sc, sc);
          holder.visible = !isElim;
          targetParent.add(holder);
          const laneIdx = Math.max(0, Math.min(laneXs.length - 1, Number(p.lane) || (idx % laneXs.length)));
          const sx = laneXs[laneIdx];
          const sz = (idx % 3) * 1.15 - 0.6;
          holder.position.set(sx, 0.3, sz);
          peer = {
            id: p.id,
            group: holder,
            shipData: built,
            x: sx,
            targetX: sx,
            z: sz,
            targetZ: sz,
            name: p.name || p.id,
            house: p.house || 'Blue',
            shipNum,
            drone: wantDrone,
            eliminated: isElim,
            alive: p.alive !== false && !wantDrone && !isElim,
            lane: laneIdx,
            lastFireTs: Number(p.fireTs) || 0,
            jitter: ((idx * 37) % 10 - 5) * 0.14,
          };
          this.mpPeers[p.id] = peer;
        } else if (wantDrone && !peer.drone && shipsApi.buildSupportDroneMesh) {
          // Swap destroyed Co-op teammate into the pure white 3D Assisting Drone!
          if (peer.shipData && peer.shipData.root) peer.group.remove(peer.shipData.root);
          peer.shipData = shipsApi.buildSupportDroneMesh();
          peer.group.add(peer.shipData.root);
        }
        const laneIdx = Math.max(0, Math.min(laneXs.length - 1, Number(p.lane) || 0));
        peer.lane = laneIdx;
        peer.drone = wantDrone;
        peer.eliminated = isElim;
        peer.alive = p.alive !== false && !wantDrone && !isElim;
        peer.name = p.name || peer.name;
        peer.group.visible = !isElim;
        peer.targetX = laneXs[laneIdx] + (this.mpRole === 'teacher' ? peer.jitter : 0);
        peer.targetZ = peer.drone
          ? -5.6 - (idx % 3) * 1.4
          : this.mpRole === 'teacher'
            ? -4.6 + (idx % 4) * 2.55
            : (idx % 4) * 1.05 - 1.0;
        const wantScale = peer.drone ? 0.72 : peer.shipNum === 10 ? 0.72 : 0.78;
        peer.group.scale.lerp(new THREE.Vector3(wantScale, wantScale, wantScale), 0.35);

        // v16.0: Spawn visible peer blast bullet whenever teammate's fireTs advances!
        const fTs = Number(p.fireTs) || 0;
        if (fTs > (peer.lastFireTs || 0)) {
          peer.lastFireTs = fTs;
          if (!isElim && !(this.intro && this.intro.active)) {
            const pGlow = peer.shipData && peer.shipData.def ? peer.shipData.def.glow : 0x38bdf8;
            this._spawnPeerLaser(peer.x, peer.drone ? 0.95 : 0.35, peer.z - 1.2, pGlow, peer.drone);
          }
        }
      });

      // Remove disconnected peers
      Object.keys(this.mpPeers).forEach((id) => {
        if (!aliveIds.has(id)) {
          const old = this.mpPeers[id];
          if (old.group && old.group.parent) old.group.parent.remove(old.group);
          delete this.mpPeers[id];
        }
      });
    }

    syncMpMeteorHits(hitsMap) {
      if (!this.mpActive || !hitsMap) return;
      this.mpMeteorHits = hitsMap;
      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        if (!m || m.isBulletproof || m.indestructible || m.mpIdx === undefined) continue;
        const key = `${this.step}_${m.mpIdx}`;
        const totalHits = Number(hitsMap[key]) || 0;
        const newHp = Math.max(0, m.maxHp - totalHits);
        if (newHp < m.hp) {
          m.hp = newHp;
          if (m.hp <= 0) {
            this._spawnMeteorExplosion(m.group.position.x, m.group.position.y, m.group.position.z, m.maxHp >= 6);
            audio.playMeteorBoom(true);
            this.meteorGroup.remove(m.group);
            this.meteors.splice(i, 1);
          } else {
            m.hitFlash = 0.25;
            this._updateMeteorHpBar(m);
          }
        }
      }
    }

    startMultiplayerGame(opts) {
      this._clearMpPeers();
      this.mpActive = true;
      this.mpMode = opts.mpMode === 'survive' ? 'survive' : 'coop';
      this.mpRole = opts.role === 'teacher' ? 'teacher' : 'student';
      this.mpLocalId = opts.localPlayerId || '';
      this.mpRoomPin = String(opts.roomPin || '');
      this.mpQuestions = Array.isArray(opts.questions) ? opts.questions : [];
      this.mpStage = 1;
      this.mpPaused = false;
      this.mpIsDrone = false;
      this.droneLives = 1;
      this.droneFreezeTimer = 0;
      this.mpInitialPlayers = Math.max(
        1,
        Number(opts.initialPlayerCount) || (Array.isArray(opts.players) && opts.players.length) || 1
      );
      this._clearMpBoss();
      this.mpEliminated = false;
      this.mpMeteorHits = {};
      this.gameMode = 'challenge'; // Purple Void aesthetic!
      this.shipContainer.scale.set(1, 1, 1);

      if (opts.customParts) {
        this.setCustomEquipped(opts.customParts);
      }
      if (opts.shipNum) {
        this.classicShipNum = opts.shipNum === 10 || opts.shipNum === 11 ? this.classicShipNum : opts.shipNum;
        this.setShip(opts.shipNum);
      }

      if (this.lightspeed) this.lightspeed.active = false;
      if (this.lightspeedGroup) this.lightspeedGroup.visible = false;
      if (this.divePortal) this.divePortal.group.visible = false;
      this.diveState = { active: false, timer: 0, duration: 0.62 };
      this.miniWarp = 0;
      this.ufoSpawnTimer = 18 + Math.random() * 14;
      this.pendingChallengeQ = null;
      if (this.cb.onLightspeedEnd) this.cb.onLightspeedEnd();

      this.lives = cfg.MAX_LIVES || 3;
      this.invulnTimer = 0;
      this.useCustomAppearance = false;
      this.score = 0;
      this.step = 1;
      this.correctCount = 0;
      this.meteorsBlasted = 0;
      this.attempts = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.lastSolvedEquation = '';
      this.tier = 1;
      this.warpSurge = 0;
      this.startTimeMs = performance.now();

      this.applySectorTheme(1, false);
      const startXs = this._getLaneXs();
      this.lane = Math.floor((this.laneCount - 1) / 2);
      this.shipX = startXs[this.lane] || 0;
      this.shipBank = 0;
      this.shipPitch = 0;
      this._recalcSpeed();
      this.setMode('playing');
      this.updateMpPeers(opts.players || []);
      this._clearWave();
      this._clearMeteors();
      this._clearLasers();
      this._localRaidQCache = {};
      this._spawnWave();

      // Cinematic fleet entry animation showcasing ALL real players' chosen ships!
      this.intro = { active: true, timer: 0, duration: 3.6, launched: false, startWallMs: Date.now() };
      this.shipContainer.position.set(this.shipX, 0.25, 22);
      this.camera.position.set(0, this.mpRole === 'teacher' ? 6.8 : 2.8, this.mpRole === 'teacher' ? 19.0 : -11.5);
      this.camera.lookAt(0, 0.25, this.mpRole === 'teacher' ? -10 : 18);
      this.camera.fov = this.mpRole === 'teacher' ? 64 : 52;
      this.camera.updateProjectionMatrix();

      if (audio.startChallengeBgm) audio.startChallengeBgm();
      else audio.startBgm();
      this._emitHud();
    }

    resumeMpStage(nextStage) {
      if (!this.mpActive) return;
      this.mpStage = nextStage;
      this.mpPaused = false;
      this.step = nextStage === 2 ? 11 : nextStage === 3 ? 21 : this.step;
      this._clearWave();
      this._clearMeteors();
      this._clearLasers();
      this._triggerLightspeedJump(Math.min(4, nextStage));
      this._recalcSpeed();
      this.waveDelay = 2.6;
      this._emitHud();
    }

    stopMultiplayerGame() {
      this.tutorialRun = false;
      const wasDrone = Boolean(this.mpIsDrone);
      this._clearMpPeers();
      this.mpActive = false;
      this.mpMode = 'coop';
      this.mpRole = null;
      this.mpRoomPin = '';
      this.mpPaused = false;
      this.mpIsDrone = false;
      this.droneLives = 1;
      this.droneFreezeTimer = 0;
      this._clearMpBoss();
      this.mpEliminated = false;
      this.mpQuestions = null;
      this.mpMeteorHits = {};
      this.shipContainer.scale.set(1, 1, 1);
      if (wasDrone && this.selectedShipNum) {
        this.setShip(this.selectedShipNum);
      }
      if (this.mpSolidFleetGroup) this.mpSolidFleetGroup.visible = false;
      if (this.ghostFleetGroup) this.ghostFleetGroup.visible = false;
      if (this.cb.onMpNameTags) this.cb.onMpNameTags([]);
    }

    startGame(startStepOverride, gameMode, useCustomAppearance, tutorialRun) {
      this.stopMultiplayerGame();
      this.tutorialRun = Boolean(tutorialRun);
      this.gameMode = gameMode === 'challenge' ? 'challenge' : 'classic';
      this.useCustomAppearance = Boolean(useCustomAppearance);
      // Always pilot Omega-X (10) in Challenge Mode unless player chose their own Custom Ship (11)!
      if (this.gameMode === 'challenge') {
        if (this.useCustomAppearance || this.selectedShipNum === 11) {
          this.setShip(11, true);
        } else {
          this.setShip(10, false);
        }
      } else {
        const missionShip =
          this.selectedShipNum >= 2 && this.selectedShipNum <= 9
            ? this.selectedShipNum
            : this.classicShipNum || 2;
        this.setShip(missionShip, this.useCustomAppearance);
      }
      const startStep = Math.max(1, Number(startStepOverride) || 1);
      const startSector =
        startStep >= 31 ? 4 : startStep >= 21 ? 3 : startStep >= 11 ? 2 : 1;

      if (this.lightspeed) this.lightspeed.active = false;
      if (this.lightspeedGroup) this.lightspeedGroup.visible = false;
      if (this.divePortal) this.divePortal.group.visible = false;
      this.diveState = { active: false, timer: 0, duration: 0.62 };
      this.miniWarp = 0;
      this.ufoSpawnTimer = 14 + Math.random() * 12;
      this.pendingChallengeQ = null;
      if (this.cb.onLightspeedEnd) this.cb.onLightspeedEnd();

      this.lives = cfg.MAX_LIVES || 3;
      this.invulnTimer = 0;
      this.score = 0;
      this.step = startStep;
      this.correctCount = startStep - 1;
      this.meteorsBlasted = 0;
      this.attempts = startStep - 1;
      this.streak = 0;
      this.bestStreak = 0;
      this.lastSolvedEquation = '';
      this.tier = 1 + Math.floor(this.correctCount / 5);
      this.lastCorrectLane = -1;
      this.warpSurge = 0;
      this.startTimeMs = performance.now();

      this.applySectorTheme(startSector, false);
      const startXs = this._getLaneXs();
      this.lane = Math.floor((this.laneCount - 1) / 2);
      this.shipX = this.laneCount % 2 === 0 ? startXs[this.lane] : 0;
      this.shipBank = 0;
      this.shipPitch = 0;
      this._recalcSpeed();
      this.setMode('playing');
      this._clearWave();
      this._clearMeteors();
      this._clearLasers();
      this._spawnWave();

      // Single unbroken one-shot cinematic launch intro (4.0s, zero hard cuts!)
      this.intro = { active: true, timer: 0, duration: 4.0, launched: false };
      this.shipContainer.position.set(this.shipX, 0.25, 24);
      this.camera.position.set(this.shipX + 2.6, 2.3, -12.5);
      this.camera.lookAt(this.shipX, 0.25, 18);
      this.camera.fov = 50;
      this.camera.updateProjectionMatrix();

      if (this.gameMode === 'challenge' && audio.startChallengeBgm) {
        audio.startChallengeBgm();
      } else {
        audio.startBgm();
      }
      this._emitHud();
    }

    moveLane(dir) {
      if (this.mode !== 'playing' || (this.intro && this.intro.active) || this.tutorialPaused) return;
      if (this.mpActive && (this.mpRole === 'teacher' || this.mpEliminated)) return;
      if (this.mpActive && this.mpIsDrone && this.droneFreezeTimer > 0) return;
      const maxIdx = this.laneCount - 1;
      const next = Math.max(0, Math.min(maxIdx, this.lane + dir));
      if (next !== this.lane) {
        this.lane = next;
        this.shipBank += dir * -0.22;
        audio.playShift(dir);
        if (this.mpActive && this.mpRole === 'student' && this.cb.onMpPlayerSync) {
          this.cb.onMpPlayerSync({ lane: this.lane });
        }
      }
    }

    fireLaser() {
      if (this.mode !== 'playing' || (this.intro && this.intro.active) || this.tutorialPaused) return;
      if (this.mpActive && (this.mpRole === 'teacher' || this.mpEliminated)) return;
      if (this.mpActive && this.mpIsDrone && this.droneFreezeTimer > 0) return;
      const now = performance.now();
      if (now - this.lastFireTime < 155) return;
      this.lastFireTime = now;

      audio.playLaser();
      this.muzzleFlash = 0.22;
      this.shipPitch += 0.04;

      // Broadcast lightweight shot pulse so teammates & teacher see our blast bullets!
      if (this.mpActive && this.mpRole === 'student' && this.cb.onMpPlayerSync) {
        this.cb.onMpPlayerSync({ fireTs: Date.now(), lane: this.lane });
      }

      const color = this.shipData ? this.shipData.def.glow : 0x38bdf8;
      if (!this._laserCoreGeo) {
        this._laserCoreGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.0, 8);
        this._laserCoreGeo.rotateX(Math.PI / 2);
        this._laserSheathGeo = new THREE.CylinderGeometry(0.18, 0.18, 3.6, 8);
        this._laserSheathGeo.rotateX(Math.PI / 2);
        this._laserFlareGeo = new THREE.PlaneGeometry(1.15, 1.15);
        this._laserCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this._laserSheathMat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.62,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        this._laserFlareMat = new THREE.MeshBasicMaterial({
          map: this.glowHaloTex,
          color,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
      }
      if (this._laserCachedColor !== color) {
        this._laserCachedColor = color;
        this._laserSheathMat.color.set(color);
        this._laserFlareMat.color.set(color);
      }

      const boltPair = new THREE.Group();
      [-0.64, 0.64].forEach((offset) => {
        const bolt = new THREE.Group();
        bolt.position.set(offset, 0.1, 0);

        const core = new THREE.Mesh(this._laserCoreGeo, this._laserCoreMat);
        const sheath = new THREE.Mesh(this._laserSheathGeo, this._laserSheathMat);
        const flare = new THREE.Mesh(this._laserFlareGeo, this._laserFlareMat);
        flare.position.z = -1.65;

        bolt.add(sheath);
        bolt.add(core);
        bolt.add(flare);
        boltPair.add(bolt);
      });
      boltPair.position.set(this.shipX, 0.12, -2.0);
      this.laserGroup.add(boltPair);
      this.lasers.push({ mesh: boltPair, lane: this.lane, speed: 106 });
    }

    _clearLasers() {
      this._clearPeerLasers();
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

    _generateChoices(base, target, count) {
      const wrongs = new Set();
      const candidates = [
        target + base, target - base, target + 1, target - 1,
        target + 2, target - 2, target + 10, target - 10,
        target + base * 2, target - base * 2,
        target + 3, target - 3, target + 5, target - 5,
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
        if (wrongs.size >= count - 1) break;
        if (c > 0 && c !== target && c % 1 === 0) wrongs.add(c);
      }
      let offset = 4;
      while (wrongs.size < count - 1) {
        const val = target + offset;
        if (val !== target) wrongs.add(val);
        offset += 2;
      }
      let correctLane = Math.floor(Math.random() * count);
      if (correctLane === this.lastCorrectLane && Math.random() < 0.7) {
        correctLane = (correctLane + 1 + Math.floor(Math.random() * (count - 1))) % count;
      }
      this.lastCorrectLane = correctLane;
      const wrongArr = Array.from(wrongs);
      const values = new Array(count);
      let wi = 0;
      for (let i = 0; i < count; i++) values[i] = i === correctLane ? target : wrongArr[wi++];
      return { values, correctLane };
    }

    _spawnMeteorsForWave(correctLane) {
      const laneXs = this._getLaneXs();
      const numLanes = laneXs.length;
      const isChallenge = this.gameMode === 'challenge';

      // v38.0: Deterministic invisible Multiple-of-2 Tutorial Run (Waves 1–10)
      if (this.tutorialRun && !isChallenge && this.step <= 10) {
        if (this.step === 1) {
          // Wave 1: Zero meteors so the wormhole lesson is crystal clear!
          return;
        }
        if (this.step === 2) {
          // Wave 2: 1 guaranteed 1-HP meteor directly in the player's current lane!
          const tLane = Math.max(0, Math.min(numLanes - 1, this.lane));
          const m = this._createMeteorMesh(1, false);
          m.group.position.set(laneXs[tLane], 0.35, -58);
          this.meteorGroup.add(m.group);
          this.meteors.push({
            ...m,
            lane: tLane,
            hp: 1,
            maxHp: 1,
            speedMult: 1.0,
            hitFlash: 0,
            rx: 1.5,
            ry: 1.2,
          });
          return;
        }
        // Waves 3–10: Gentle deterministic normal meteors inside the comfort zone
        const tutPlan = {
          3: [1],
          4: [0],
          5: [2],
          6: [1],
          7: [0, 2],
          8: [1],
          9: [2, 0],
          10: [1],
        };
        const lanesToSpawn = tutPlan[this.step] || [correctLane];
        lanesToSpawn.forEach((ln, idx) => {
          const safeLn = Math.max(0, Math.min(numLanes - 1, ln));
          const m = this._createMeteorMesh(1, false);
          m.group.position.set(laneXs[safeLn], 0.35, -76 - idx * 14);
          this.meteorGroup.add(m.group);
          this.meteors.push({
            ...m,
            lane: safeLn,
            hp: 1,
            maxHp: 1,
            speedMult: 1.0,
            hitFlash: 0,
            rx: 1.45,
            ry: 1.15,
          });
        });
        return;
      }

      let normalCount = 1;
      let bulletproofCount = 0;
      let allowIce = false;

      if (isChallenge) {
        if (this.step <= 10) {
          normalCount = 1 + Math.floor(Math.random() * 3); // S1: 1-3 (no ice)
          allowIce = false;
        } else if (this.step <= 20) {
          normalCount = 2 + Math.floor(Math.random() * 3); // S2: 2-4 (w/ ice)
          allowIce = true;
        } else if (this.step <= 30) {
          normalCount = 3 + Math.floor(Math.random() * 3); // S3: 3-5 (w/ ice)
          bulletproofCount = 1 + Math.floor(Math.random() * 2); // 1-2 fireballs
          allowIce = true;
        } else {
          normalCount = 3 + Math.floor(Math.random() * 3); // S4: 3-5 (w/ ice)
          bulletproofCount = 2 + Math.floor(Math.random() * 3); // 2-4 fireballs
          allowIce = true;
        }
      } else {
        if (this.step <= 10) {
          normalCount = this.step === 1 ? 1 : 1 + Math.floor(Math.random() * 2); // G1: 1-2
          allowIce = false;
        } else if (this.step <= 20) {
          normalCount = 1 + Math.floor(Math.random() * 4); // G2: 1-4
          allowIce = true;
        } else if (this.step <= 30) {
          normalCount = 2 + Math.floor(Math.random() * 3); // G3: 2-4
          bulletproofCount = 1; // 1 fireball on 21-30
          allowIce = true;
        } else {
          normalCount = 5 + Math.floor(Math.random() * 2); // G4: 5-6 on 31+!
          bulletproofCount = 3 + Math.floor(Math.random() * 2); // 3-4 bulletproof fireballs on 31+!
          allowIce = true;
        }
      }

      // 1) Spawn Bulletproof Fireball Meteors FIRST so their lanes are strictly reserved.
      //    Comfort zone: fireballs always spawn far ahead (-96 to -114).
      const fireballLanes = new Set();
      const laneFireCount = new Array(numLanes).fill(0);
      const maxUniqueFireLanes =
        bulletproofCount <= 1 ? Math.max(1, numLanes - 1) : Math.max(1, numLanes - 2);
      for (let f = 0; f < bulletproofCount; f++) {
        let candidates = [];
        if (fireballLanes.size < maxUniqueFireLanes) {
          for (let l = 0; l < numLanes; l++) {
            if (!fireballLanes.has(l)) candidates.push(l);
          }
          if (fireballLanes.size > 0 && Math.random() < 0.3) {
            const paired = Array.from(fireballLanes).filter((l) => laneFireCount[l] < 2);
            if (paired.length > 0) candidates = paired;
          }
        } else {
          candidates = Array.from(fireballLanes).filter((l) => laneFireCount[l] < 2);
          if (candidates.length === 0) candidates = Array.from(fireballLanes);
        }
        const fLane = candidates[Math.floor(Math.random() * candidates.length)];
        const stackIdx = laneFireCount[fLane];
        fireballLanes.add(fLane);
        laneFireCount[fLane] += 1;

        const fm = this._createMeteorMesh(999, true);
        const fz = Math.max(-114, -96 - f * 6 - stackIdx * 6);
        fm.group.position.set(laneXs[fLane], 0.35, fz);
        this.meteorGroup.add(fm.group);
        this.meteors.push({
          ...fm,
          lane: fLane,
          hp: 999,
          maxHp: 999,
          speedMult: 1.3, // Stable 1.3x speed across all modes & levels!
          hitFlash: 0,
          rx: 3.4,
          ry: 2.5,
        });
      }

      // 2) Spawn blastable Normal / 2-HP Ice Meteors STRICTLY in lanes WITHOUT fireballs!
      //    Strict comfort zone: every meteor starts in [-106, -72], never popping up in the player's face!
      const nonFireLanes = [];
      for (let l = 0; l < numLanes; l++) {
        if (!fireballLanes.has(l)) nonFireLanes.push(l);
      }
      if (nonFireLanes.length === 0) {
        nonFireLanes.push(0);
      }

      const zSpan = 32;
      const zStep = normalCount > 1 ? zSpan / (normalCount - 1) : 0;
      for (let i = 0; i < normalCount; i++) {
        const laneIdx =
          i === 0 && nonFireLanes.includes(correctLane) && Math.random() < 0.55
            ? correctLane
            : nonFireLanes[Math.floor(Math.random() * nonFireLanes.length)];

        const hp = allowIce && (i === 0 || Math.random() < 0.4) ? 2 : 1;
        const m = this._createMeteorMesh(hp, false);
        const mz = Math.max(-108, Math.min(-72, -72 - i * zStep - Math.random() * 2.5));
        m.group.position.set(laneXs[laneIdx], 0.35, mz);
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
    }

    _spawnMpMeteors(mpQ) {
      const laneXs = this._getLaneXs();
      const mpApi = window.STARWARP_MP;
      const list = mpQ && Array.isArray(mpQ.meteors) ? mpQ.meteors : [];
      const playerCount = Math.max(1, this.mpInitialPlayers || this.mpPeerCount || 1);
      const laneSpacing = laneXs.length >= 2 ? Math.abs(laneXs[1] - laneXs[0]) : 3.2;

      list.forEach((def, idx) => {
        const laneIdx = Math.max(0, Math.min(laneXs.length - 1, Number(def.lane) || 0));
        if (def.kind === 'fireball') {
          const fm = this._createMeteorMesh(999, true);
          const fz = Math.max(-116, -96 - Math.min(18, (def.depth || idx * 5) * 0.6));
          fm.group.position.set(laneXs[laneIdx], 0.35, fz);
          this.meteorGroup.add(fm.group);
          this.meteors.push({
            ...fm,
            mpIdx: def.idx !== undefined ? def.idx : idx,
            lane: laneIdx,
            laneSpan: 1,
            hitHalfW: 1.55,
            hp: 999,
            maxHp: 999,
            speedMult: 1.3,
            hitFlash: 0,
            rx: 1.6,
            ry: 1.4,
          });
          return;
        }
        const isIce = def.kind === 'ice';
        const isSurviveRock = this.mpMode === 'survive' || Boolean(def.indestructible);
        const span = Number(def.laneSpan) === 2 && laneIdx + 1 < laneXs.length ? 2 : 1;
        const mx = span === 2
          ? (laneXs[laneIdx] + laneXs[laneIdx + 1]) * 0.5
          : laneXs[laneIdx];
        const hitHalfW = span === 2 ? laneSpacing * 0.88 : 1.55;

        if (isSurviveRock) {
          const m = this._createMeteorMesh(isIce ? 2 : 1, false);
          const sz = Math.max(-108, Math.min(-74, -74 - (def.depth || idx * 6)));
          m.group.position.set(mx, 0.35, sz);
          if (m.warnRingMat) m.warnRingMat.color.setHex(0xf43f5e);
          this.meteorGroup.add(m.group);
          this.meteors.push({
            ...m,
            mpIdx: def.idx !== undefined ? def.idx : idx,
            lane: laneIdx,
            laneSpan: span,
            indestructible: true,
            hitHalfW,
            hp: 999,
            maxHp: 999,
            speedMult: 1.0,
            hitFlash: 0,
            rx: 1.35 + Math.random() * 1.1,
            ry: 1.05 + Math.random() * 1.1,
          });
          return;
        }

        const maxHp = mpApi ? mpApi.scaleMeteorHp(isIce, playerCount) : isIce ? 4 : 2;
        const hitsAlready = Number((this.mpMeteorHits || {})[`${this.step}_${def.idx !== undefined ? def.idx : idx}`]) || 0;
        const hp = Math.max(0, maxHp - hitsAlready);
        if (hp <= 0) return;
        const m = this._createMeteorMesh(isIce ? 2 : 1, false);
        if (span === 2) {
          m.rock.scale.set(1.92, 1.38, 1.42);
          if (m.warnRing) m.warnRing.scale.set(1.82, 1.32, 1.0);
          if (m.armorRing) m.armorRing.scale.set(1.78, 1.34, 1.42);
        }
        const hpBarMat = new THREE.MeshBasicMaterial({
          map: this._makeHpBarTex(hp, maxHp),
          transparent: true,
          depthTest: false,
        });
        const hpBar = new THREE.Mesh(
          new THREE.PlaneGeometry(span === 2 ? 3.85 : 2.5, span === 2 ? 0.66 : 0.56),
          hpBarMat
        );
        hpBar.position.set(0, span === 2 ? 2.45 : 1.95, 0.5);
        hpBar.renderOrder = 14;
        m.group.add(hpBar);
        const mz = Math.max(-108, Math.min(-74, -74 - (def.depth || idx * 8)));
        m.group.position.set(mx, 0.35, mz);
        this.meteorGroup.add(m.group);
        this.meteors.push({
          ...m,
          isIce,
          hpBar,
          hpBarMat,
          mpIdx: def.idx !== undefined ? def.idx : idx,
          lane: laneIdx,
          laneSpan: span,
          indestructible: false,
          hitHalfW,
          hp,
          maxHp,
          speedMult: 1.0,
          hitFlash: 0,
          rx: 1.1 + Math.random() * 0.9,
          ry: 0.9 + Math.random() * 0.9,
        });
      });
    }

    _getLocalRaidQuestion(stepNum, mpQ) {
      if (!mpQ) return null;
      if (!this._localRaidQCache) this._localRaidQCache = {};
      if (this._localRaidQCache[stepNum]) return this._localRaidQCache[stepNum];
      const lanes = mpQ.lanes || 6;
      const sharedLane = Math.max(0, Math.min(lanes - 1, Number(mpQ.correctLane) || 0));
      const aMin = stepNum <= 10 ? 2 : 6;
      const aMax = 9;
      const bMin = 2;
      const bMax = stepNum <= 10 ? 9 : 12;
      const a = aMin + Math.floor(Math.random() * (aMax - aMin + 1));
      const b = bMin + Math.floor(Math.random() * (bMax - bMin + 1));
      const target = a * b;
      const used = new Set([target]);
      const wrongs = [];
      let tries = 0;
      while (wrongs.length < lanes - 1 && tries < 80) {
        tries++;
        let cand;
        if (tries < 40) {
          const off = (Math.floor(Math.random() * 5) + 1) * (Math.random() < 0.5 ? -1 : 1);
          cand = a * Math.max(1, b + off);
        } else {
          cand = Math.max(2, target + (Math.floor(Math.random() * 14) + 1) * (Math.random() < 0.5 ? -1 : 1));
        }
        if (cand > 0 && !used.has(cand)) {
          used.add(cand);
          wrongs.push(cand);
        }
      }
      let fallback = target + 1;
      while (wrongs.length < lanes - 1) {
        if (!used.has(fallback)) { used.add(fallback); wrongs.push(fallback); }
        fallback++;
      }
      const choices = [];
      let wi = 0;
      for (let i = 0; i < lanes; i++) choices.push(i === sharedLane ? target : wrongs[wi++]);
      const q = {
        a,
        b,
        target,
        lanes,
        choices,
        correctLane: sharedLane,
        meteors: mpQ.meteors,
        speedMult: mpQ.speedMult,
      };
      this._localRaidQCache[stepNum] = q;
      return q;
    }

    _spawnWave() {
      this._clearWave();
      let base = this.selectedShipNum;
      let target = base * this.step;
      let mpQ = null;
      if (this.mpActive && this.mpQuestions && this.mpQuestions[this.step - 1]) {
        const rawMpQ = this.mpQuestions[this.step - 1];
        mpQ = this.mpMode === 'coop' ? this._getLocalRaidQuestion(this.step, rawMpQ) : rawMpQ;
        this.challengeA = mpQ.a;
        this.challengeB = mpQ.b;
        base = mpQ.a;
        target = mpQ.target;
        this.laneCount = mpQ.lanes || 6;
        if (this.track3) this.track3.visible = this.laneCount === 3;
        if (this.track4) this.track4.visible = this.laneCount === 4;
        if (this.track5) this.track5.visible = this.laneCount === 5;
        if (this.track6) this.track6.visible = this.laneCount === 6;
        if (this.track7) this.track7.visible = this.laneCount === 7;
      } else if (this.gameMode === 'challenge') {
        const q = this.pendingChallengeQ || pickChallengeQuestion(this.step);
        this.pendingChallengeQ = null;
        this.challengeA = q.a;
        this.challengeB = q.b;
        base = q.a;
        target = q.target;
      }

      const laneXs = this._getLaneXs();
      const count = laneXs.length;
      const TUT_WAVES = {
        1: { values: [4, 2, 6], correctLane: 1 },
        2: { values: [6, 4, 8], correctLane: 1 },
        3: { values: [6, 8, 4], correctLane: 0 },
        4: { values: [10, 6, 8], correctLane: 2 },
        5: { values: [8, 10, 12], correctLane: 1 },
        6: { values: [12, 14, 10], correctLane: 0 },
        7: { values: [16, 12, 14], correctLane: 2 },
        8: { values: [14, 16, 18], correctLane: 1 },
        9: { values: [18, 20, 16], correctLane: 0 },
        10: { values: [18, 22, 20], correctLane: 2 },
      };
      const choicePack = mpQ
        ? { values: mpQ.choices, correctLane: mpQ.correctLane }
        : this.tutorialRun && this.gameMode !== 'challenge' && count === 3 && TUT_WAVES[this.step]
          ? TUT_WAVES[this.step]
          : this._generateChoices(base, target, count);
      const { values, correctLane } = choicePack;

      const sectorObj = this._getActiveSectorDef(this.sector);
      const waveHolder = new THREE.Group();
      waveHolder.position.set(0, 0.35, SPAWN_Z);

      const portals = [];
      const portalScale = count === 7 ? 0.74 : count === 6 ? 0.84 : count === 5 ? 0.92 : count === 4 ? 0.96 : 1.0;

      for (let i = 0; i < count; i++) {
        const pGroup = new THREE.Group();
        pGroup.position.set(laneXs[i], 0, 0);
        pGroup.scale.set(portalScale, portalScale, portalScale);

        // No dark coreBack disc! True alpha-cutout vortex spirals float transparently over every galaxy sky.
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(4.85, 4.85),
          new THREE.MeshBasicMaterial({
            map: this.glowHaloTex,
            color: sectorObj.vortexOuterTint,
            transparent: true,
            opacity: 0.28,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        halo.position.z = -0.22;
        pGroup.add(halo);

        const vortexOuter = new THREE.Mesh(
          new THREE.PlaneGeometry(4.3, 4.3),
          new THREE.MeshBasicMaterial({
            map: this.vortexTex,
            color: sectorObj.vortexOuterTint,
            transparent: true,
            opacity: 0.36,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        vortexOuter.rotation.z = i * 1.1;
        vortexOuter.position.z = -0.09;
        pGroup.add(vortexOuter);

        const vortex = new THREE.Mesh(
          new THREE.PlaneGeometry(3.95, 3.95),
          new THREE.MeshBasicMaterial({
            map: this.vortexTex,
            transparent: true,
            opacity: 0.96,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        vortex.rotation.z = Math.random() * Math.PI * 2;
        pGroup.add(vortex);

        const labelTex = makeNumberTexture(values[i]);
        const labelMat = new THREE.MeshBasicMaterial({
          map: labelTex,
          transparent: true,
          depthTest: false,
        });
        const label = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 3.05), labelMat);
        label.position.set(0, 0, 0.28);
        label.renderOrder = 10;
        pGroup.add(label);

        waveHolder.add(pGroup);
        portals.push({ group: pGroup, vortex, vortexOuter, halo, labelTex, labelMat, value: values[i], isCorrect: i === correctLane });
      }

      this.waveGroup.add(waveHolder);
      this.activeWave = { holder: waveHolder, portals, target, correctLane, resolved: false };
      if (mpQ) this._spawnMpMeteors(mpQ);
      else this._spawnMeteorsForWave(correctLane);
      this._emitHud();
    }

    _spawnBurst(x, y, z, colorHex, count, skipShockwave) {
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
      if (skipShockwave) return;
      for (const sw of this.shockwaves) {
        if (sw.life <= 0) {
          sw.life = sw.maxLife;
          sw.maxScale = 4.4;
          sw.mesh.visible = true;
          sw.mesh.position.set(x, y, z);
          sw.mesh.rotation.set(0, 0, 0);
          sw.mesh.scale.set(0.4, 0.4, 0.4);
          sw.mesh.material.color.setHex(colorHex);
          sw.mesh.material.opacity = 0.95;
          break;
        }
      }
    }

    _spawnMeteorExplosion(x, y, z, big) {
      // 1. Bright expanding core flash sphere
      for (const fl of this.explosionFlashes) {
        if (fl.life <= 0) {
          fl.life = fl.maxLife;
          fl.maxScale = big ? 4.6 : 3.6;
          fl.mesh.visible = true;
          fl.mesh.position.set(x, y, z);
          fl.mesh.scale.set(0.4, 0.4, 0.4);
          fl.mesh.material.color.setHex(big ? 0xe0f2fe : 0xfef08a);
          fl.mesh.material.opacity = 0.95;
          break;
        }
      }

      // 2. Dual tilted expanding shockwave rings
      let ringsUsed = 0;
      for (const sw of this.shockwaves) {
        if (sw.life <= 0 && ringsUsed < 2) {
          sw.life = sw.maxLife;
          sw.mesh.visible = true;
          sw.mesh.position.set(x, y, z);
          sw.mesh.scale.set(0.38, 0.38, 0.38);
          if (ringsUsed === 0) {
            sw.maxScale = big ? 4.6 : 3.8;
            sw.mesh.rotation.set(0.2, 0.1, 0);
            sw.mesh.material.color.setHex(0xfb923c);
            sw.mesh.material.opacity = 0.95;
          } else {
            sw.maxScale = big ? 5.8 : 4.8;
            sw.mesh.rotation.set(Math.PI / 2.2, 0.35, 0.25);
            sw.mesh.material.color.setHex(big ? 0x38bdf8 : 0xfef08a);
            sw.mesh.material.opacity = 0.85;
          }
          ringsUsed++;
        }
      }

      // 3. Tumbling molten rock debris chunks flying radially
      const debrisTarget = big ? 16 : 11;
      let debrisUsed = 0;
      for (const d of this.debrisChunks) {
        if (d.life <= 0 && debrisUsed < debrisTarget) {
          d.life = d.maxLife * (0.75 + Math.random() * 0.45);
          d.mesh.visible = true;
          d.mesh.position.set(x, y, z);
          const sc = (big ? 0.9 : 0.72) + Math.random() * 0.85;
          d.mesh.scale.set(sc, sc * 0.82, sc * 0.9);
          d.mesh.material.color.setHex(big && debrisUsed % 3 === 0 ? 0x38bdf8 : 0xb45309);
          d.mesh.material.emissive.setHex(big && debrisUsed % 3 === 0 ? 0x0284c7 : 0xff5a1f);
          d.mesh.material.opacity = 1;
          const a = Math.random() * Math.PI * 2;
          const elev = (Math.random() - 0.35) * 1.1;
          const spd = 7 + Math.random() * 14;
          d.vx = Math.cos(a) * spd;
          d.vy = Math.sin(elev) * spd * 0.85 + 2.5;
          d.vz = (Math.random() - 0.5) * 13;
          d.rx = (Math.random() - 0.5) * 14;
          d.ry = (Math.random() - 0.5) * 14;
          debrisUsed++;
        }
      }

      // 4. Layered orange + white-hot spark bursts
      this._spawnBurst(x, y, z, 0xfb923c, big ? 30 : 22, true);
      this._spawnBurst(x, y, z, 0xfef08a, 10, true);

      // 5. Dynamic explosion flash light + micro camera punch
      if (this.boomLight) {
        this.boomLight.position.set(x, y + 0.8, z);
        this.boomLight.color.setHex(big ? 0x38bdf8 : 0xfb923c);
        this.boomLight.intensity = big ? 7.5 : 5.5;
        this.boomLightLife = 0.28;
      }
      this.shakeTime = Math.max(this.shakeTime, 0.14);
      this.shakeMag = Math.max(this.shakeMag, big ? 0.28 : 0.18);
    }

    _triggerWormholeTunnel(colorHex) {
      this.warpSurge = 1.15;
      this.fovPunch = 18.5;
      this.miniWarp = 0.58;
      const palette = [colorHex, 0x67e8f9, 0xe0f2fe, 0xfef08a, 0x34d399, 0x22d3ee, 0xffffff, colorHex];
      this.tunnelRings.forEach((tr, i) => {
        tr.life = tr.maxLife;
        tr.delay = i * 0.048;
        tr.mesh.visible = false;
        tr.mesh.material.color.setHex(palette[i % palette.length]);
        tr.mesh.position.set(this.shipX * 0.55, 0.25, -4.5 - i * 2.4);
        tr.mesh.scale.set(0.5, 0.5, 1);
      });

      // Launch giant swirling dive-through vortex portal right past the camera!
      if (this.divePortal) {
        this.diveState = { active: true, timer: 0, duration: 0.62 };
        this.divePortal.group.visible = true;
        this.divePortal.group.position.set(this.shipX, 0.3, -1.6);
        this.divePortal.group.scale.set(1.0, 1.0, 1.0);
        this.divePortal.vortex.material.color.setHex(0x67e8f9);
        this.divePortal.vortex.material.opacity = 0.96;
        this.divePortal.outer.material.color.setHex(colorHex);
        this.divePortal.outer.material.opacity = 0.52;
        this.divePortal.halo.material.color.setHex(colorHex);
        this.divePortal.halo.material.opacity = 0.48;
      }

      // Brief bright core portal flash sphere
      for (const fl of this.explosionFlashes) {
        if (fl.life <= 0) {
          fl.life = 0.34;
          fl.maxScale = 5.2;
          fl.mesh.visible = true;
          fl.mesh.position.set(this.shipX, 0.3, -1.2);
          fl.mesh.scale.set(0.5, 0.5, 0.5);
          fl.mesh.material.color.setHex(0xe0f2fe);
          fl.mesh.material.opacity = 0.9;
          break;
        }
      }

      if (this.boomLight) {
        this.boomLight.position.set(this.shipX, 0.6, -1.6);
        this.boomLight.color.setHex(colorHex);
        this.boomLight.intensity = 9.5;
        this.boomLightLife = 0.48;
      }
      if (this.cb.onWarpFlash) this.cb.onWarpFlash(colorHex);
    }

    _handleShieldLoss(reasonText, damageAmount = 1) {
      if (this.mpActive && (this.mpRole === 'teacher' || this.mpEliminated || this.mpPaused || (this.mpBoss && this.mpBoss.defeating))) {
        return false;
      }
      if (this.invulnTimer > 0) {
        // Player is temporarily immune after recent damage (3.0s shield guard across all modes!)
        return false;
      }
      const dmg = Math.max(1, Math.round(Number(damageAmount) || 1));
      // v21.0: Interactive Assisting Drone — 1 shield; losing it freezes the Drone for 7 seconds!
      if (this.mpActive && this.mpIsDrone) {
        if (this.droneFreezeTimer > 0) return false;
        this.droneLives = 0;
        this.droneFreezeTimer = 7.0;
        this.shakeTime = 0.45;
        this.shakeMag = 0.55;
        this.shieldFlash = 0.95;
        this.shieldFlashColor = 0x38bdf8;
        this._spawnBurst(this.shipX, 0.3, 0, 0x38bdf8, 28, false);
        this._spawnBurst(this.shipX, 0.3, 0, 0xe0f2fe, 14, false);
        audio.playWrong();
        if (this.cb.onFeedback) {
          this.cb.onFeedback({ type: 'wrong', text: `REDEPLOYING DRONE · 7s! (${reasonText})` });
        }
        if (this.cb.onMpDroneFreeze) this.cb.onMpDroneFreeze(7.0);
        if (this.cb.onMpPlayerSync) {
          this.cb.onMpPlayerSync({ droneFrozen: true, force: true });
        }
        this._emitHud();
        return false;
      }
      this.lives = Math.max(0, this.lives - dmg);
      if (this.lives > 0) {
        this.invulnTimer = 3.0;
      }
      this.streak = 0;
      this.shakeTime = dmg >= 2 ? 0.85 : 0.58;
      this.shakeMag = dmg >= 2 ? 1.05 : 0.72;
      this.fovPunch = dmg >= 2 ? -10.2 : -6.8; // tactile knockback punch!
      this.shipBank += (Math.random() < 0.5 ? -1 : 1) * (dmg >= 2 ? 0.95 : 0.65);
      this.shipPitch -= dmg >= 2 ? 0.38 : 0.26;
      this.shieldFlash = 1.0;
      this.shieldFlashColor = dmg >= 2 ? 0xf97316 : 0xf43f5e;
      if (this.boomLight) {
        this.boomLight.position.set(this.shipX, 0.5, 0.4);
        this.boomLight.color.setHex(dmg >= 2 ? 0xf97316 : 0xf43f5e);
        this.boomLight.intensity = dmg >= 2 ? 14.0 : 10.0;
        this.boomLightLife = dmg >= 2 ? 0.52 : 0.38;
      }
      // Dual crimson impact shockwave rings + shattering energy shield shards
      this._spawnBurst(this.shipX, 0.3, 0, 0xf43f5e, dmg >= 2 ? 42 : 28, false);
      this._spawnBurst(this.shipX, 0.3, 0, 0xfef08a, dmg >= 2 ? 22 : 14, false);
      audio.playWrong();

      if (this.cb.onFeedback) {
        const dmgTag = dmg >= 2 ? `-${dmg} SHIELDS! ` : '';
        const shieldHint = this.lives > 0 ? `${dmgTag}${reasonText} · 3s Shield!` : `${dmgTag}${reasonText}`;
        this.cb.onFeedback({ type: 'wrong', text: shieldHint });
      }

      if (this.lives <= 0) {
        if (this.mpActive && this.mpRole === 'student') {
          if (this.mpMode === 'survive') {
            this.mpEliminated = true;
            this.shipContainer.visible = false;
            if (this.cb.onFeedback) {
              this.cb.onFeedback({ type: 'sector', scoreText: 'ELIMINATED', subText: `OUT AT Q${this.step} · SPECTATING` });
            }
            if (this.cb.onMpPlayerSync) {
              this.cb.onMpPlayerSync({
                lives: 0,
                drone: false,
                eliminated: true,
                survivedWave: Math.max(0, this.step - 1),
                alive: false,
                score: this.score,
                correct: this.correctCount,
                force: true,
              });
            }
            if (this.cb.onMpEliminated) this.cb.onMpEliminated(this.step);
            this._emitHud();
            return false;
          }
          // Co-op Mode v23.0: transform into white 3D Assisting Drone (1 shield, hit = 7s redeploy, 1/4 damage!)
          this.mpIsDrone = true;
          this.droneLives = 1;
          this.droneFreezeTimer = 0;
          this.invulnTimer = 2.0;
          if (shipsApi.buildSupportDroneMesh) {
            if (this.shipData && this.shipData.root) this.shipContainer.remove(this.shipData.root);
            this.shipData = shipsApi.buildSupportDroneMesh();
            this.shipContainer.add(this.shipData.root);
          }
          this.shipContainer.scale.set(0.84, 0.84, 0.84);
          if (this.cb.onFeedback) {
            this.cb.onFeedback({ type: 'sector', scoreText: 'ASSISTING DRONE', subText: '1 SHIELD · HIT = 7s REDEPLOY · ¼ DMG!' });
          }
          if (this.cb.onMpPlayerSync) {
            this.cb.onMpPlayerSync({ lives: 0, drone: true, droneFrozen: false, eliminated: false, alive: false, score: this.score, correct: this.correctCount, force: true });
          }
          if (this.cb.onMpDroneEnter) this.cb.onMpDroneEnter();
          this._emitHud();
          return false;
        }
        this.invulnTimer = 0;
        if (this.shipData && this.shipData.root) this.shipData.root.visible = true;
        this._clearWave();
        this._clearMeteors();
        this._clearLasers();
        this.mode = 'gameover';
        audio.stopBgm();
        audio.playGameOver();
        const durationSec = Math.max(1, Math.round((performance.now() - this.startTimeMs) / 1000));
        const accuracy =
          this.attempts > 0 ? Math.round((this.correctCount / this.attempts) * 100) : 0;
        const isChallenge = this.gameMode === 'challenge';
        const summary = {
          ship: isChallenge ? 10 : this.selectedShipNum,
          shipModel: this.selectedShipNum,
          visualShip: this.useCustomAppearance ? 11 : isChallenge ? 10 : this.selectedShipNum,
          gameMode: this.gameMode,
          score: this.score,
          maxMultiple: isChallenge
            ? this.lastSolvedEquation
              ? `S${this.sector} Q${this.correctCount} (${this.lastSolvedEquation})`
              : `S${this.sector} Q0`
            : this.correctCount > 0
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
      if (this.mpActive && this.mpRole === 'student' && this.cb.onMpPlayerSync) {
        this.cb.onMpPlayerSync({ lives: this.lives, score: this.score, drone: false, alive: true, force: true });
      }
      this._emitHud();
      return false;
    }

    _resolveWave() {
      const wave = this.activeWave;
      if (!wave || wave.resolved) return;
      wave.resolved = true;

      const isChallenge = this.gameMode === 'challenge';
      const chosen = wave.portals[this.lane];
      const base = isChallenge ? this.challengeA : this.selectedShipNum;
      const multB = isChallenge ? this.challengeB : this.step;
      const target = wave.target;
      this.attempts += 1;

      const isMpTeacher = this.mpActive && this.mpRole === 'teacher';
      const isMpDrone = this.mpActive && this.mpIsDrone;
      const isMpElim = this.mpActive && this.mpEliminated;

      if (this.mpActive && (isMpTeacher || isMpDrone || isMpElim || (chosen && chosen.isCorrect))) {
        if (!isMpTeacher && !isMpDrone && !isMpElim && chosen && chosen.isCorrect) {
          this.correctCount += 1;
          this.streak += 1;
          if (this.streak > this.bestStreak) this.bestStreak = this.streak;
          this.lastSolvedEquation = `${base} × ${multB} = ${target}`;
          const gained = 100 + Math.min(this.streak - 1, 10) * 20 + (this.mpStage - 1) * 30;
          this.score += gained;
          audio.playWormholeCorrect(this.streak);
          if (this.cb.onFeedback) {
            this.cb.onFeedback({ type: 'correct', scoreText: 'Correct!', subText: `${base} × ${multB} = ${target}` });
          }
        }
        const completedStep = this.step;
        this.step += 1;
        if (this.cb.onMpPlayerSync && !isMpTeacher && !isMpElim) {
          this.cb.onMpPlayerSync({
            score: this.score,
            correct: this.correctCount,
            lives: this.lives,
            drone: this.mpIsDrone,
            eliminated: false,
            survivedWave: completedStep,
            alive: !this.mpIsDrone,
            force: true,
          });
        }
        if (isMpTeacher && this.cb.onMpHostWave) {
          this.cb.onMpHostWave(Math.min(30, this.step));
        }

        // Check M1 -> M2 (after Q10), M2 -> M3 (after Q20), and Match Finish (after Q30)
        if (completedStep === 10 || completedStep === 20 || completedStep >= 30) {
          this._clearWave();
          this._clearMeteors();
          this._clearLasers();
          const finishedStage = completedStep >= 30 ? 3 : completedStep >= 20 ? 2 : 1;
          if (this.mpMode === 'coop') {
            this.startMpBoss(finishedStage);
            this._emitHud();
            return;
          }
          this.mpPaused = true;
          if (completedStep >= 30) {
            if (this.cb.onMpMatchComplete) this.cb.onMpMatchComplete();
          } else {
            if (this.cb.onMpStageComplete) this.cb.onMpStageComplete(finishedStage);
          }
          this._emitHud();
          return;
        }
        this._recalcSpeed();
        this.waveDelay = 0.65;
      } else if (chosen && chosen.isCorrect) {
        this.correctCount += 1;
        this.streak += 1;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        this.lastSolvedEquation = `${base} × ${multB} = ${target}`;

        const gained = 100 + Math.min(this.streak - 1, 10) * 20 + (this.sector - 1) * 30;
        this.score += gained;
        this.step += 1;

        const newSector =
          this.step >= 31 ? 4 : this.step >= 21 ? 3 : this.step >= 11 ? 2 : 1;
        const sectorChanged = newSector !== this.sector;
        this.sector = newSector;
        this.tier = Math.min(10, 1 + Math.floor(this.correctCount / 5));
        this._recalcSpeed();

        this.shieldFlash = 0.72;
        this.shieldFlashColor = isChallenge ? 0xd946ef : 0x34d399;
        // Multi-hue starlight surge on entering correct vortex
        this._spawnBurst(this.shipX, 0.3, -0.5, isChallenge ? 0xc084fc : 0x34d399, 24, false);
        this._spawnBurst(this.shipX, 0.3, -0.5, isChallenge ? 0xf0abfc : 0x67e8f9, 16, true);
        this._spawnBurst(this.shipX, 0.3, -0.5, 0xfef08a, 10, true);
        this._triggerWormholeTunnel(isChallenge ? 0xc084fc : 0x34d399);

        if (sectorChanged) {
          this._clearMeteors();
          this._clearLasers();
          this._triggerLightspeedJump(newSector);
          this.waveDelay = 3.35;
        } else {
          audio.playWormholeCorrect(this.streak);
          if (this.cb.onFeedback) {
            this.cb.onFeedback({
              type: 'correct',
              scoreText: 'Correct!',
              subText:
                isChallenge || this.gradeMode === 'beginner'
                  ? `${base} × ${multB} = ${target}`
                  : `Multiple ${target}!`,
            });
          }
          this.waveDelay = 0.55;
        }
      } else {
        const msg =
          isChallenge || this.gradeMode === 'beginner'
            ? `Answer: ${target}  (${base} × ${multB})`
            : `Next multiple was ${target}`;
        if (this._handleShieldLoss(msg)) return;
        if (this.mpActive) {
          const completedStep = this.step;
          this.step += 1;
          if (completedStep === 10 || completedStep === 20 || completedStep >= 30) {
            this._clearWave();
            this._clearMeteors();
            this._clearLasers();
            const finishedStage = completedStep >= 30 ? 3 : completedStep >= 20 ? 2 : 1;
            if (this.mpMode === 'coop') {
              this.startMpBoss(finishedStage);
              this._emitHud();
              return;
            }
            this.mpPaused = true;
            if (completedStep >= 30) {
              if (this.cb.onMpMatchComplete) this.cb.onMpMatchComplete();
            } else {
              if (this.cb.onMpStageComplete) this.cb.onMpStageComplete(finishedStage);
            }
            this._emitHud();
            return;
          }
        }
        this.waveDelay = 0.75;
      }

      if (this.mpActive && this.mpQuestions && this.mpQuestions[this.step - 1]) {
        const rawNext = this.mpQuestions[this.step - 1];
        const nextQ = this.mpMode === 'coop' ? this._getLocalRaidQuestion(this.step, rawNext) : rawNext;
        this.challengeA = nextQ.a;
        this.challengeB = nextQ.b;
      } else if (isChallenge) {
        const nextQ = pickChallengeQuestion(this.step);
        this.pendingChallengeQ = nextQ;
        this.challengeA = nextQ.a;
        this.challengeB = nextQ.b;
      }

      this._clearWave();
      this._emitHud();
    }

    _emitHud() {
      if (!this.cb.onHudUpdate) return;
      const isChallenge = this.gameMode === 'challenge';
      const sObj = this._getActiveSectorDef(this.sector);
      this.cb.onHudUpdate({
        mpActive: Boolean(this.mpActive),
        mpMode: this.mpMode || 'coop',
        mpRole: this.mpRole,
        mpStage: this.mpStage,
        mpIsDrone: Boolean(this.mpIsDrone),
        mpEliminated: Boolean(this.mpEliminated),
        gameMode: this.gameMode,
        sectorPrefix: this.mpActive ? 'M' : isChallenge ? 'S' : 'G',
        qA: isChallenge ? this.challengeA : this.selectedShipNum,
        qB: isChallenge ? this.challengeB : this.step,
        base: this.selectedShipNum,
        step: this.step,
        prevMultiple: this.step > 1 ? this.selectedShipNum * (this.step - 1) : 0,
        score: this.score,
        lives: this.lives,
        maxLives: cfg.MAX_LIVES || 3,
        streak: this.streak,
        tier: this.tier,
        sector: this.mpActive ? this.mpStage : this.sector,
        sectorName: this.mpActive ? (this.mpStage === 3 ? 'Singularity' : this.mpStage === 2 ? 'Crystal' : 'Vanguard') : sObj.name,
        laneCount: this.laneCount,
        gradeMode: this.gradeMode,
        gradeLabel: this.gradeLabel,
      });
    }

    _updateCamera(dt) {
      const aspect = this.camera.aspect || 1.3;
      if (this.mode === 'hangar') {
        const isNarrow = aspect < 1.05;
        const b11 = this.armoryBayMap && this.armoryBayMap[11];
        if (this.customLabMode && b11 && b11.shipHolder) {
          this.hangarCamYaw += (b11.yaw - this.hangarCamYaw) * Math.min(1, dt * 7);
          const shipWorld = new THREE.Vector3();
          b11.shipHolder.getWorldPosition(shipWorld);

          // Local forward of Bay C points from bay straight toward hangar center (0,0,0)
          const toCenter = new THREE.Vector3(-Math.sin(b11.yaw), 0, Math.cos(b11.yaw)).normalize();
          const rightVec = new THREE.Vector3(toCenter.z, 0, -toCenter.x).normalize();

          const dist = Math.max(4.6, Math.min(11.4, this.customLabZoom || 7.8));
          const targetFov = isNarrow ? 54 : 44;
          const vRad = (targetFov * Math.PI) / 180;
          const halfW = Math.tan(vRad * 0.5) * aspect * dist;
          // Shift camera & lookAt right on landscape so Bay C ship sits dead-center of LEFT 2/3!
          const shiftRight = isNarrow ? 0 : halfW * 0.34;
          const shiftUp = isNarrow ? -0.65 : 0.08;

          const targetPos = shipWorld
            .clone()
            .addScaledVector(toCenter, dist)
            .addScaledVector(rightVec, shiftRight)
            .add(new THREE.Vector3(0, 0.72 + shiftUp, 0));
          const lookTarget = shipWorld
            .clone()
            .addScaledVector(rightVec, shiftRight)
            .add(new THREE.Vector3(0, shiftUp * 0.65, 0));

          this.camera.position.lerp(targetPos, Math.min(1, dt * 7.5));
          this.camera.lookAt(lookTarget);
          this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 7.5);
          this.camera.updateProjectionMatrix();

          // Dark studio backdrop placed just behind the custom ship -> dims hangar walls & neighbors cleanly!
          if (!this.customLabDimPlane) {
            this.customLabDimPlane = new THREE.Mesh(
              new THREE.PlaneGeometry(36, 24),
              new THREE.MeshBasicMaterial({
                color: 0x02050f,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                side: THREE.DoubleSide,
              })
            );
            this.scene.add(this.customLabDimPlane);
          }
          const camDir = new THREE.Vector3().subVectors(shipWorld, this.camera.position).normalize();
          this.customLabDimPlane.position.copy(shipWorld).addScaledVector(camDir, 3.6);
          this.customLabDimPlane.lookAt(this.camera.position);
          this.customLabDimPlane.visible = true;
          this.customLabDimPlane.material.opacity += (0.82 - this.customLabDimPlane.material.opacity) * Math.min(1, dt * 6);

          if (!this.customStudioLight) {
            this.customStudioLight = new THREE.PointLight(0xffffff, 0, 26);
            this.scene.add(this.customStudioLight);
          }
          this.customStudioLight.position.copy(this.camera.position).add(new THREE.Vector3(0, 1.4, 0));
          this.customStudioLight.intensity += (0.85 - this.customStudioLight.intensity) * Math.min(1, dt * 6);
          return;
        }

        if (this.customLabDimPlane && this.customLabDimPlane.visible) {
          this.customLabDimPlane.material.opacity += (0 - this.customLabDimPlane.material.opacity) * Math.min(1, dt * 8);
          if (this.customLabDimPlane.material.opacity < 0.02) this.customLabDimPlane.visible = false;
        }
        if (this.customStudioLight && this.customStudioLight.intensity > 0.01) {
          this.customStudioLight.intensity *= Math.max(0, 1 - dt * 8);
        }

        // On Login overview screen, gently pan across the glowing semi-circular Iron Man Hall of Armor!
        const desiredYaw = this.hangarOverview
          ? Math.sin(this.elapsed * 0.22) * 0.56
          : this.hangarTargetYaw;
        this.hangarCamYaw += (desiredYaw - this.hangarCamYaw) * Math.min(1, dt * (this.hangarOverview ? 2.0 : 5.2));

        // Camera sits at the semi-circle center (pulled slightly back opposite the target bay)
        // so the chosen bay fills hero center with curved neighboring bays visible on both sides!
        const camBack = this.hangarOverview ? (isNarrow ? 3.2 : 1.8) : isNarrow ? 0.6 : -0.6;
        const camY = this.hangarOverview ? (isNarrow ? 2.8 : 2.15) : isNarrow ? 2.15 : 1.7;
        const targetPos = new THREE.Vector3(
          -Math.sin(this.hangarCamYaw) * camBack,
          camY,
          Math.cos(this.hangarCamYaw) * camBack
        );
        this.camera.position.lerp(targetPos, Math.min(1, dt * 6));
        const lookDist = 16.5;
        const lookX = Math.sin(this.hangarCamYaw) * lookDist;
        const lookZ = -Math.cos(this.hangarCamYaw) * lookDist;
        this.camera.lookAt(lookX, this.hangarOverview ? 1.15 : 0.72, lookZ);
        const takeoffBonusFov =
          this.takeoff && this.takeoff.active
            ? Math.min(1, Math.max(0, (this.takeoff.timer - 0.5) / 0.85)) * 18
            : 0;
        const targetFov = (this.hangarOverview ? (isNarrow ? 68 : 60) : isNarrow ? 60 : 50) + takeoffBonusFov;
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
        this.camera.updateProjectionMatrix();
        return;
      }
      if (this.customLabDimPlane) this.customLabDimPlane.visible = false;
      if (this.customStudioLight) this.customStudioLight.intensity = 0;

      const isNarrow = aspect < 1.05;
      const isTeacherMacro = this.mpActive && this.mpRole === 'teacher' && !(this.intro && this.intro.active);
      const isSeven = this.laneCount === 7;
      const isSix = this.laneCount === 6;
      const isFive = this.laneCount === 5;
      const isFour = this.laneCount === 4;
      const baseFov = isTeacherMacro
        ? isSeven ? 72 : 66
        : isSeven ? (isNarrow ? 86 : 74) : isSix ? (isNarrow ? 84 : 70) : isFive ? (isNarrow ? 80 : 66) : isFour ? (isNarrow ? 76 : 62) : isNarrow ? 72 : 58;
      const camZ = isTeacherMacro
        ? isSeven ? 20.5 : 18.6
        : isSeven ? (isNarrow ? 18.6 : 14.6) : isSix ? (isNarrow ? 17.8 : 13.6) : isFive ? (isNarrow ? 16.0 : 12.2) : isFour ? (isNarrow ? 14.4 : 10.9) : isNarrow ? 12.8 : 9.6;
      const camY = isTeacherMacro
        ? isSeven ? 8.8 : 7.8
        : isSeven ? (isNarrow ? 8.6 : 6.4) : isSix ? (isNarrow ? 8.0 : 6.0) : isFive ? (isNarrow ? 7.2 : 5.4) : isFour ? (isNarrow ? 6.5 : 4.95) : isNarrow ? 5.8 : 4.45;
      const trackMult = isTeacherMacro ? 0 : isSeven ? 0.3 : isSix ? 0.36 : isFive ? 0.42 : isFour ? 0.5 : 0.58;
      const lookMult = isTeacherMacro ? 0 : isSeven ? 0.2 : isSix ? 0.26 : isFive ? 0.3 : isFour ? 0.36 : 0.42;
      const finalCamX = this.shipX * trackMult;
      const finalLookX = this.shipX * lookMult;

      // Single unbroken one-shot cinematic launch intro (4.0s, zero hard cuts or snaps!)
      if (this.intro && this.intro.active) {
        if (this.mpActive && this.intro.startWallMs) {
          this.intro.timer = Math.max(this.intro.timer + dt, (Date.now() - this.intro.startWallMs) / 1000);
        } else {
          this.intro.timer += dt;
        }
        const ti = this.intro.timer;
        const dur = this.intro.duration;
        const u = Math.min(1, ti / dur);
        const smooth = (t) => {
          const c = Math.max(0, Math.min(1, t));
          return c * c * c * (c * (c * 6 - 15) + 10);
        };

        // Ship glides in from +24 -> 0 during first 52% of shot with silky deceleration
        const flyP = Math.min(1, u / 0.52);
        const shipZ = 24 * Math.pow(1 - flyP, 3);

        // One continuous sweeping polar arc: starts at front-right (theta0) and orbits cleanly to rear chase view (PI)
        const s = Math.min(1, u / 0.92);
        const angE = smooth(Math.max(0, (s - 0.16) / 0.84));
        const theta0 = Math.atan2(2.6, 12.5);
        const theta = theta0 + (Math.PI - theta0) * angE;

        // Quadratic Bezier radius pulls in gently as the ship glides past, then settles smoothly at camZ
        const rStart = Math.hypot(2.6, 12.5);
        const rMid = 6.2;
        const r = rStart * Math.pow(1 - s, 2) + 2 * (1 - s) * s * rMid + camZ * s * s;

        const baseArcX = this.shipX * (1 - angE) + finalCamX * angE;
        const cx = baseArcX + Math.sin(theta) * r;
        const cz = -Math.cos(theta) * r;
        const cy = 2.3 * (1 - angE) + camY * angE + Math.sin(angE * Math.PI) * 0.55;

        // Look target smoothly transitions from tracking the incoming ship to gazing far down the galaxy lanes
        const lookE = smooth(Math.max(0, (u - 0.34) / 0.58));
        const lookX = this.shipX * (1 - lookE) + finalLookX * lookE;
        const lookY = 0.25 * (1 - lookE) + -0.95 * lookE;
        const lookZ = shipZ * (1 - lookE) + -22 * lookE;

        this.camera.position.set(cx, cy, cz);
        this.camera.lookAt(lookX, lookY, lookZ);

        // Smooth FOV swell into launch surge
        const launchBoost = u > 0.86 ? Math.sin(((u - 0.86) / 0.14) * Math.PI) * 6 : 0;
        this.camera.fov = 50 + (baseFov - 50) * angE + Math.sin(angE * Math.PI) * 5 + launchBoost;
        this.camera.updateProjectionMatrix();

        if (u >= 0.86 && !this.intro.launched) {
          this.intro.launched = true;
          this.warpSurge = 0.68;
          this.fovPunch = 9.5;
          audio.playTierUp();
          if (this.cb.onFeedback) {
            this.cb.onFeedback({ type: 'correct', scoreText: 'LAUNCH!', subText: 'ENGINES ONLINE!' });
          }
        }
        if (u >= 1) {
          this.intro.active = false;
        }
        return;
      }

      this.fovPunch *= Math.pow(0.08, dt);
      if (Math.abs(this.fovPunch) < 0.05) this.fovPunch = 0;
      const speedBoost = Math.max(0, (this.speed - (cfg.BASE_SPEED || 20)) / 20) * 5;
      const ls = this.lightspeed;
      let lsFovBoost = 0;
      if (ls && ls.active) {
        const t = ls.timer / ls.duration;
        // Exaggerated hyperspace FOV warp up to peak flash (~0.39), then dramatic deceleration back
        lsFovBoost = t < 0.39 ? (t / 0.39) * 38 : Math.max(0, (1 - (t - 0.39) / 0.61) * 38);
      }

      const targetFov = baseFov + speedBoost + this.fovPunch + lsFovBoost;
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();

      let sx = 0;
      let sy = 0;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        sx = (Math.random() - 0.5) * this.shakeMag;
        sy = (Math.random() - 0.5) * this.shakeMag;
      } else if (ls && ls.active) {
        const t = ls.timer / ls.duration;
        const vibe = t < 0.48 ? 0.28 : t < 0.78 ? 0.14 : 0.05;
        sx = (Math.random() - 0.5) * vibe;
        sy = (Math.random() - 0.5) * vibe;
      }

      this.camera.position.x += (finalCamX - this.camera.position.x) * Math.min(1, dt * 7);
      this.camera.position.y += (camY - this.camera.position.y) * Math.min(1, dt * 6);
      this.camera.position.z += (camZ - this.camera.position.z) * Math.min(1, dt * 6);
      this.camera.position.x += sx;
      this.camera.position.y += sy;
      this.camera.lookAt(finalLookX, -0.95, -22);
      if (ls && ls.active) {
        const t = ls.timer / ls.duration;
        this.camera.rotation.z += Math.sin(this.elapsed * 18) * (t < 0.6 ? 0.032 : 0.012);
      }
    }

    _updateShip(dt) {
      if (!this.shipData) return;
      const speedNorm = Math.max(0, (this.speed - (cfg.BASE_SPEED || 20)) / 24);
      const laneXs = this._getLaneXs();
      const inLs = this.lightspeed && this.lightspeed.active;
      const inIntro = this.intro && this.intro.active;
      const flyP = inIntro ? Math.min(1, this.intro.timer / (this.intro.duration * 0.52)) : 1;
      const inFlyIn = inIntro && flyP < 1;

      if (this.mode === 'hangar') {
        if (this.takeoff && this.takeoff.active) {
          this.takeoff.timer += dt;
          const tk = this.takeoff;
          const u = Math.min(1, tk.timer / tk.duration);
          const b = tk.bay;

          // Ensure laser barrier is deactivated while launching and ship is visible
          if (b.shipHolder) b.shipHolder.visible = true;
          if (b.ironGate) b.ironGate.visible = false;

          // Phase 1 (0 -> 0.42): Ship rotates nose STRAIGHT AT THE CAMERA (rotation.y = PI), rises & revs engines!
          const pTurn = Math.min(1, u / 0.42);
          const easeTurn = 1 - Math.pow(1 - pTurn, 3);
          // Shortest-angle turn toward Math.PI so ship pivots crisply to face us!
          const curY = b.shipHolder.rotation.y % (Math.PI * 2);
          b.shipHolder.rotation.y = curY + (Math.PI - curY) * Math.min(1, dt * 9.5);
          b.shipHolder.rotation.z *= Math.max(0, 1 - dt * 8);
          b.shipHolder.rotation.x = 0.08 * easeTurn;

          // Phase 2 (0.38 -> 1.0): Ignites roaring thrusters and ROCKETS straight forward past the camera lens!
          const pFly = Math.max(0, (u - 0.38) / 0.62);
          const easeFly = pFly * pFly * pFly;
          b.shipHolder.position.y = b.baseY + easeTurn * 0.72 + easeFly * 0.9;
          b.shipHolder.position.z = b.baseZ + easeFly * 19.5;
          const sc = b.baseScale * (1.14 + easeFly * 0.35);
          b.shipHolder.scale.set(sc, sc, sc);

          if (b.shipData && b.shipData.spinners) {
            b.shipData.spinners.forEach((sp) => {
              sp.mesh.rotation[sp.axis] += dt * sp.speed * (1 + easeFly * 4);
            });
          }
          if (b.shipData && b.shipData.flames) {
            b.shipData.flames.forEach((f) => {
              const boost = 0.8 + pTurn * 0.9 + easeFly * 1.9;
              f.outer.scale.set(0.95, boost, 0.95);
              f.core.scale.set(0.85, boost * 0.9, 0.85);
              if (f.aura) f.aura.scale.set(1.05, boost * 1.05, 1.05);
              if (f.ribbon) f.ribbon.scale.set(0.95, 0.95, boost);
            });
          }

          if (u >= 1) {
            const doneCb = tk.onDone;
            this.takeoff = null;
            if (doneCb) doneCb();
          }
          return;
        }

        if (this.engineLight) this.engineLight.intensity = 0;
        if (this.boomLight) this.boomLight.intensity = 0;

        // Subtle breathing energy pulse for all vertical laser security barriers
        if (this.laserBarrierMats) {
          const lp = 0.5 + 0.5 * Math.sin(this.elapsed * 5.2);
          this.laserBarrierMats.laserHaloMat.opacity = 0.66 + lp * 0.24;
          this.laserBarrierMats.laserBloomMat.opacity = 0.18 + lp * 0.12;
          this.laserBarrierMats.laserVeilMat.opacity = 0.04 + lp * 0.03;
          this.laserBarrierMats.laserFlareMat.opacity = 0.78 + lp * 0.2;
        }

        if (this.armoryBays) {
          this.armoryBays.forEach((b) => {
            const isActive = b.shipNum === this.selectedShipNum;
            // Animate laser barrier retraction on unlock celebration; keep Bay C permanently open!
            if (b.ironGate) {
              if (b.shipNum === 11) {
                b.ironGate.visible = false;
              } else if (b.unlockAnim) {
                b.unlockAnim.elapsed += dt;
                const p = Math.min(1, b.unlockAnim.elapsed / b.unlockAnim.duration);
                const ease = p * p * (3 - 2 * p);
                b.ironGate.position.y = b.closedGateY + ease * 8.5;
                b.ironGate.visible = p < 1;
                if (p >= 1) b.unlockAnim = null;
              } else {
                b.ironGate.position.y = b.closedGateY;
                b.ironGate.visible = Boolean(b.locked);
              }
            }
            // Show locked ship as a dark 3D silhouette tucked safely behind the laser beams!
            b.shipHolder.visible = true;
            const hover = b.locked
              ? Math.sin(this.elapsed * 1.1 + b.slotIdx * 0.9) * 0.05
              : Math.sin(this.elapsed * (isActive ? 2.6 : 1.7) + b.slotIdx * 0.9) * (isActive ? 0.16 : 0.08);
            const targetY = b.baseY + (isActive && !b.locked ? 0.28 : 0) + hover;
            const targetZ = b.locked ? b.baseZ - 0.52 : b.baseZ;
            if (this.customLabMode && b.shipNum === 11) {
              const labHover = Math.sin(this.elapsed * 1.45) * 0.045;
              const labTargetY = b.baseY + 0.16 + labHover;
              b.shipHolder.position.y += (labTargetY - b.shipHolder.position.y) * Math.min(1, dt * 8);
              b.shipHolder.position.z += ((b.baseZ + 0.35) - b.shipHolder.position.z) * Math.min(1, dt * 8);
              b.shipHolder.rotation.y += (this.customLabYaw - b.shipHolder.rotation.y) * Math.min(1, dt * 10);
              b.shipHolder.rotation.x += (this.customLabPitch - b.shipHolder.rotation.x) * Math.min(1, dt * 10);
              b.shipHolder.rotation.z *= Math.max(0, 1 - dt * 10);
            } else {
              b.shipHolder.position.y += (targetY - b.shipHolder.position.y) * Math.min(1, dt * 6);
              b.shipHolder.position.z += (targetZ - b.shipHolder.position.z) * Math.min(1, dt * 6);
              if (b.locked) {
                const targetYaw = 0.52 + Math.sin(this.elapsed * 0.55 + b.slotIdx) * 0.18;
                b.shipHolder.rotation.y += (targetYaw - b.shipHolder.rotation.y) * Math.min(1, dt * 4);
                b.shipHolder.rotation.z *= Math.max(0, 1 - dt * 5);
              } else {
                b.shipHolder.rotation.y += dt * (isActive ? 0.85 : 0.22);
                b.shipHolder.rotation.x += (0.14 - b.shipHolder.rotation.x) * Math.min(1, dt * 6);
                b.shipHolder.rotation.z = Math.sin(this.elapsed * 1.4 + b.slotIdx) * 0.05;
              }
            }
            const targetScale = b.baseScale * (b.locked ? 0.85 : isActive ? 1.12 : 0.96);
            b.shipHolder.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 6));
            if (!b.locked) b.plinth.rotation.y += dt * (isActive ? 0.75 : 0.18);
            if (b.sheenMat) {
              b.sheenMat.opacity = b.locked ? 0 : isActive ? (b.isUlt ? 0.34 : 0.24) : (b.isUlt ? 0.18 : 0.1);
            }
            if (b.downLightMat) {
              b.downLightMat.opacity = b.locked ? 0.16 : isActive ? 1.0 : 0.55;
            }
            if (!b.locked && b.shipData && b.shipData.spinners) {
              b.shipData.spinners.forEach((sp) => {
                sp.mesh.rotation[sp.axis] += dt * sp.speed;
              });
            }
            if (!b.locked && b.shipData && b.shipData.flames) {
              b.shipData.flames.forEach((f) => {
                const idleF = isActive ? 0.55 : 0.28;
                const flk = idleF + Math.sin(this.elapsed * 12 + f.phase) * 0.06;
                f.outer.scale.set(0.75, flk, 0.75);
                f.core.scale.set(0.65, flk * 0.85, 0.65);
                if (f.aura) f.aura.scale.set(0.72, flk * 0.9, 0.72);
                if (f.ribbon) f.ribbon.scale.set(0.72, 0.72, flk);
              });
            }
          });
        }
        if (this.hangarBeacons) {
          this.hangarBeacons.forEach((b) => {
            b.mat.opacity = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(this.elapsed * 4.2 + b.phase));
          });
        }
        if (this.wingTrailGroup) this.wingTrailGroup.visible = false;
      } else {
        const targetX = inLs ? 0 : laneXs[Math.max(0, Math.min(laneXs.length - 1, this.lane))];
        const dx = targetX - this.shipX;
        this.shipX += dx * Math.min(1, dt * (inLs ? 6.5 : 11.5));
        this.shipBank += (Math.max(-0.55, Math.min(0.55, -dx * 0.2)) - this.shipBank) * Math.min(1, dt * 9);
        this.shipPitch += (Math.sin(this.elapsed * 3.8) * 0.035 - this.shipPitch) * Math.min(1, dt * 8);
        const shipZ = inFlyIn ? 24 * Math.pow(1 - flyP, 3) : 0;
        const flyRoll = inFlyIn ? Math.sin(flyP * Math.PI) * 0.12 : 0;
        this.shipContainer.position.set(this.shipX, 0.12 + Math.sin(this.elapsed * 3.8) * 0.11, shipZ);
        this.shipContainer.rotation.set(this.shipPitch, -dx * 0.045, this.shipBank + flyRoll);
        if (this.wingTrailGroup) {
          this.wingTrailGroup.visible = true;
          this.wingTrailGroup.scale.set(
            1,
            1,
            0.9 + speedNorm * 1.3 + this.warpSurge * 1.6 + (inLs ? 3.2 : 0) + (inFlyIn ? 1.5 : 0)
          );
          this.wingTrailMat.opacity = Math.min(
            0.88,
            0.3 + speedNorm * 0.28 + this.warpSurge * 0.3 + (inLs ? 0.42 : 0) + (inFlyIn ? 0.28 : 0)
          );
        }
        if (this.engineLight) {
          this.engineLight.position.set(this.shipX, -0.45, shipZ + 1.9);
          this.engineLight.intensity = 2.4 + speedNorm * 1.1 + this.warpSurge * 2.0 + (inLs ? 1.8 : 0);
        }
      }

      const lsBoost = inLs ? 2.1 : 0;
      const flyBoost = inFlyIn ? 0.65 * (1 - flyP * 0.6) : 0;
      const lengthBoost =
        this.mode === 'playing' ? 1 + speedNorm * 0.9 + this.warpSurge * 0.8 + lsBoost + flyBoost : 0.78;
      this.shipData.flames.forEach((f) => {
        const ph = f.phase || 0;
        const flicker = 0.88 + Math.sin(this.elapsed * 42 + ph) * 0.14 + Math.cos(this.elapsed * 67 + ph) * 0.06;
        const scLen = flicker * lengthBoost;
        const scWid = 0.92 + Math.sin(this.elapsed * 33 + ph) * 0.09;
        // LatheGeometry is anchored at nozzle (y=0) rotated onto +Z, so scale.y stretches ONLY backward!
        f.outer.scale.set(scWid, scLen, scWid);
        f.core.scale.set(0.95 + Math.sin(this.elapsed * 55 + ph) * 0.06, scLen * 0.98, 0.95);
        if (f.aura) f.aura.scale.set(scWid * 1.04, scLen * 1.08, scWid * 1.04);
        if (f.ribbon) {
          // Natural longitudinal flame flicker WITHOUT spinning counter-clockwise around the engine!
          const ribW = scWid * (0.94 + Math.sin(this.elapsed * 48 + ph) * 0.08);
          f.ribbon.scale.set(ribW, ribW, scLen * (0.96 + Math.cos(this.elapsed * 52 + ph) * 0.06));
        }
        if (f.diamonds) {
          f.diamonds.forEach((dm) => {
            const pulse = 0.78 + 0.34 * Math.sin(this.elapsed * 36 + dm.phase + ph);
            dm.mesh.position.z = dm.nozzleZ + dm.offset * scLen;
            dm.mesh.scale.set(dm.baseScale * pulse, dm.baseScale * pulse, dm.baseScale * (0.9 + scLen * 0.25));
          });
        }
      });

      this.shipData.spinners.forEach((sp) => {
        sp.mesh.rotation[sp.axis] += dt * sp.speed * (1 + speedNorm + lsBoost);
      });

      if (this.shipData.navLights) {
        this.shipData.navLights.forEach((nl) => {
          nl.mat.opacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.elapsed * 6.5 + nl.phase));
        });
      }

      if (this.muzzleFlash > 0) {
        this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 1.8);
        this.muzzleSprite.material.opacity = this.muzzleFlash * 4;
        const sc = 0.8 + (0.2 - this.muzzleFlash) * 4;
        this.muzzleSprite.scale.set(sc, sc, 1);
      } else {
        this.muzzleSprite.material.opacity = 0;
      }

      if (this.mpActive && this.mpIsDrone && this.droneFreezeTimer > 0) {
        this.droneFreezeTimer = Math.max(0, this.droneFreezeTimer - dt);
        if (this.cb.onMpDroneFreezeTick) this.cb.onMpDroneFreezeTick(this.droneFreezeTimer);
        if (this.droneFreezeTimer <= 0) {
          this.droneLives = 1;
          this.invulnTimer = 3.0;
          audio.playTierUp();
          if (this.cb.onFeedback) {
            this.cb.onFeedback({ type: 'sector', scoreText: 'DRONE ONLINE!', subText: '1 SHIELD · 3s GUARD!' });
          }
          if (this.cb.onMpDroneFreeze) this.cb.onMpDroneFreeze(0);
          if (this.cb.onMpPlayerSync) {
            this.cb.onMpPlayerSync({ droneFrozen: false, force: true });
          }
        }
      }

      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
        // Gentle arcade i-frame blink (stays mostly visible so kids never lose track of their ship!)
        const blinkOn = Math.sin(this.elapsed * 24) > -0.45;
        if (this.shipData && this.shipData.root) {
          this.shipData.root.visible = blinkOn;
        }
      } else if (this.shipData && this.shipData.root && !this.mpEliminated) {
        this.shipData.root.visible = true;
      }

      if (this.mpActive && this.mpIsDrone && this.droneFreezeTimer > 0) {
        this.shipData.shield.visible = true;
        this.shipData.shield.material.color.setHex(0x67e8f9);
        this.shipData.shield.material.opacity = 0.62 + 0.14 * Math.sin(this.elapsed * 18);
        this.shipData.shield.rotation.y += dt * 0.6;
      } else if (this.shieldFlash > 0) {
        this.shieldFlash = Math.max(0, this.shieldFlash - dt * 1.4);
        this.shipData.shield.visible = true;
        this.shipData.shield.material.color.setHex(this.shieldFlashColor);
        this.shipData.shield.material.opacity = this.shieldFlash * 0.85;
        this.shipData.shield.rotation.y += dt * 4;
      } else if (this.invulnTimer > 0) {
        // Persistent shimmering cyan guard bubble during remaining 3s immunity!
        const pulse = 0.34 + 0.18 * Math.sin(this.elapsed * 16);
        this.shipData.shield.visible = true;
        this.shipData.shield.material.color.setHex(0x38bdf8);
        this.shipData.shield.material.opacity = pulse;
        this.shipData.shield.rotation.y += dt * 3.2;
      } else {
        this.shipData.shield.material.opacity = 0;
        this.shipData.shield.visible = false;
      }
    }

    _updateLasersAndMeteors(dt) {
      if (this.mode !== 'playing' || (this.intro && this.intro.active)) return;
      if (this.mpActive && (this.mpPaused || (this.mpBoss && this.mpBoss.defeating))) return;

      for (let i = this.lasers.length - 1; i >= 0; i--) {
        const l = this.lasers[i];
        l.mesh.position.z -= l.speed * dt;
        let hit = false;

        for (let j = this.meteors.length - 1; j >= 0; j--) {
          const m = this.meteors[j];
          const dz = Math.abs(l.mesh.position.z - m.group.position.z);
          const dx = Math.abs(l.mesh.position.x - m.group.position.x);
          const halfW = m.hitHalfW || 1.55;
          if (dz < 2.4 && dx < halfW) {
            hit = true;
            if (m.isBulletproof || m.indestructible) {
              m.hitFlash = 0.25;
              this._spawnBurst(m.group.position.x, m.group.position.y, m.group.position.z + 0.9, 0xfef08a, 10);
              audio.playRicochet();
              if (this.cb.onFeedback) {
                this.cb.onFeedback({ type: 'immune', text: m.isBulletproof ? 'BULLETPROOF! DODGE!' : 'INDESTRUCTIBLE! DODGE!' });
              }
              break;
            }

            const dmg = this.mpActive && this.mpIsDrone ? 0.25 : 1;
            m.hp = Math.max(0, Math.round((m.hp - dmg) * 100) / 100);
            m.hitFlash = 0.25;
            if (this.mpActive && m.mpIdx !== undefined && this.cb.onMpMeteorHit) {
              this.cb.onMpMeteorHit(this.step, m.mpIdx, dmg);
            }
            if (m.hp <= 0) {
              this.meteorsBlasted += 1;
              this.score += this.mpActive && this.mpIsDrone ? 6 : 25;
              this._spawnMeteorExplosion(
                m.group.position.x,
                m.group.position.y,
                m.group.position.z,
                Boolean(m.isIce)
              );
              audio.playMeteorBoom(Boolean(m.isIce) || m.laneSpan === 2);
              this.meteorGroup.remove(m.group);
              this.meteors.splice(j, 1);
              this._emitHud();
              if (this.cb.onFeedback) {
                this.cb.onFeedback({
                  type: 'blast',
                  scoreText: this.mpActive && this.mpIsDrone ? '+6' : '+25',
                  subText: this.mpActive
                    ? this.mpIsDrone
                      ? 'DRONE ASSIST!'
                      : 'TEAM BLAST!'
                    : 'METEOR BLAST!',
                });
              }
            } else {
              if (m.hpBarMat) this._updateMeteorHpBar(m);
              if (this.mpActive && this.mpIsDrone) {
                this.score += 6;
                this._emitHud();
              }
              // Armored ice meteor cracked! Shatter outer cyan ring & shift warning glow to amber
              if (m.armorRing && m.hp <= 1) m.armorRing.visible = false;
              if (m.warnRingMat) m.warnRingMat.color.setHex(m.isIce ? 0xfb923c : 0xe7e5e4);
              this._spawnBurst(
                l.mesh.position.x,
                m.group.position.y,
                m.group.position.z + 0.7,
                this.mpIsDrone ? 0xe0f2fe : m.isIce ? 0x38bdf8 : 0xfbbf24,
                this.mpIsDrone ? 10 : 16
              );
              audio.playTap();
            }
            break;
          }
        }

        // v24.0 / v28.0: Player shots continuously hit the Alien Boss spanning ALL lanes —
        // EXCEPT during Meteor Barrage when the Boss deploys an immune energy shield dome!
        if (!hit && this.mpBoss && this.mpBoss.active && l.mesh.position.z <= -22.5) {
          hit = true;
          const hitX = l.mesh.position.x;
          const hitY = 1.9 + Math.random() * 2.2;
          const hitZ = -23.0;
          if (this.mpBoss.phase === 'barrage') {
            this.mpBoss.shieldFlash = 0.22;
            this._spawnBurst(hitX, hitY, hitZ + 1.4, 0x38bdf8, 6, true);
            this._spawnBurst(hitX, hitY, hitZ + 1.5, 0xfef08a, 4, true);
            if (this.boomLight) {
              this.boomLight.position.set(hitX, hitY, hitZ + 2.0);
              this.boomLight.color.setHex(0x38bdf8);
              this.boomLight.intensity = 5.0;
              this.boomLightLife = 0.12;
            }
            if (audio.playRicochet) audio.playRicochet();
            else audio.playTap();
          } else {
            const dmg = this.mpActive && this.mpIsDrone ? 0.25 : 1;
            this.score += this.mpActive && this.mpIsDrone ? 4 : 15;
            this.mpBoss.hitFlash = 0.16;
            this.mpBoss.recoilZ = Math.min(1.8, (this.mpBoss.recoilZ || 0) + (this.mpIsDrone ? 0.18 : 0.42));
            this.mpBoss.recoilRoll = (Math.random() < 0.5 ? -1 : 1) * (this.mpIsDrone ? 0.02 : 0.045);
            this._spawnBurst(hitX, hitY, hitZ, 0xffffff, 5, true);
            this._spawnBurst(hitX, hitY, hitZ, this.mpIsDrone ? 0xe0f2fe : 0xfbbf24, 6, true);
            this._spawnBurst(hitX, hitY, hitZ, this.mpBoss.def.accentHex, 5, true);
            if (this.boomLight) {
              this.boomLight.position.set(hitX, hitY, hitZ + 1.2);
              this.boomLight.color.setHex(this.mpIsDrone ? 0xe0f2fe : this.mpBoss.def.accentHex);
              this.boomLight.intensity = 6.5;
              this.boomLightLife = 0.14;
            }
            if (audio.playBossArmorHit) audio.playBossArmorHit();
            if (this.cb.onMpBossHit) {
              this.cb.onMpBossHit(dmg);
            } else {
              this.applyLocalBossDamage(dmg);
            }
            this._emitHud();
          }
        }

        if (hit || l.mesh.position.z < -128) {
          this.laserGroup.remove(l.mesh);
          this.lasers.splice(i, 1);
        }
      }

      // v16.0: Animate teammates' blast bullets (visual only — zero double damage!)
      for (let i = (this.mpPeerLasers || []).length - 1; i >= 0; i--) {
        const pl = this.mpPeerLasers[i];
        pl.mesh.position.z -= pl.speed * dt;
        let pHit = false;
        for (let j = this.meteors.length - 1; j >= 0; j--) {
          const m = this.meteors[j];
          const dz = Math.abs(pl.mesh.position.z - m.group.position.z);
          const dx = Math.abs(pl.mesh.position.x - m.group.position.x);
          if (dz < 2.2 && dx < (m.hitHalfW || 1.55)) {
            pHit = true;
            this._spawnBurst(
              pl.mesh.position.x,
              m.group.position.y,
              m.group.position.z + 0.8,
              m.isBulletproof ? 0xfef08a : pl.isDrone ? 0xe0f2fe : 0x7dd3fc,
              5
            );
            break;
          }
        }
        if (!pHit && this.mpBoss && this.mpBoss.active && pl.mesh.position.z <= -22.5) {
          pHit = true;
          this._spawnBurst(pl.mesh.position.x, 1.9 + Math.random() * 1.2, -22.8, pl.isDrone ? 0xe0f2fe : 0x7dd3fc, 4);
        }
        if (pHit || pl.mesh.position.z < -128) {
          if (pl.mesh.parent) pl.mesh.parent.remove(pl.mesh);
          if (pl.mat) pl.mat.dispose();
          this.mpPeerLasers.splice(i, 1);
        }
      }

      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        m.group.position.z += this.speed * (m.speedMult || 1.0) * dt;
        m.rock.rotation.x += m.rx * dt;
        m.rock.rotation.y += m.ry * dt;

        if (m.isBulletproof) {
          const fl = 0.9 + Math.sin(this.elapsed * 32 + i) * 0.16;
          m.bowGlow.scale.set(fl, fl, 1);
          m.tailOuter.scale.set(1, fl * 1.05, 1);
          m.tailMid.scale.set(1, fl, 1);
          m.tailCore.scale.set(1, fl * 0.98, 1);
          if (Math.random() < dt * 28 && this.embers) {
            for (const em of this.embers) {
              if (em.life <= 0) {
                em.life = em.maxLife * (0.7 + Math.random() * 0.5);
                em.mesh.visible = true;
                em.mesh.position.set(
                  m.group.position.x + (Math.random() - 0.5) * 1.1,
                  m.group.position.y + (Math.random() - 0.5) * 1.1,
                  m.group.position.z - 1.2 - Math.random() * 2.2
                );
                em.vx = (Math.random() - 0.5) * 2.4;
                em.vy = (Math.random() - 0.5) * 2.4 + 0.6;
                em.vz = -4 - Math.random() * 6;
                em.mesh.material.opacity = 0.95;
                break;
              }
            }
          }
        } else {
          if (m.warnRing) m.warnRing.rotation.z += dt * 2.2;
          if (m.armorRing && m.armorRing.visible) {
            m.armorRing.rotation.y += dt * 2.5;
            m.armorRing.rotation.z -= dt * 1.4;
          }
        }

        if (m.hitFlash > 0) {
          m.hitFlash = Math.max(0, m.hitFlash - dt);
          m.rockMat.emissive.setHex(0xffffff);
          m.rockMat.emissiveIntensity = 1.0;
        } else if (m.isBulletproof) {
          m.rockMat.emissive.setHex(0xff5a1f);
          m.rockMat.emissiveIntensity = 0.85;
        } else if (m.isIce && m.hp === 1) {
          m.rockMat.emissive.setHex(0xf97316);
          m.rockMat.emissiveIntensity = 0.62;
        } else {
          m.rockMat.emissive.setHex(m.isIce ? 0x0284c7 : 0x292524);
          m.rockMat.emissiveIntensity = m.isIce ? 0.42 : 0.14;
        }

        if (m.group.position.z >= -1.2 && m.group.position.z <= 1.2) {
          if (Math.abs(m.group.position.x - this.shipX) < 1.65) {
            const wasBp = m.isBulletproof;
            this._spawnMeteorExplosion(
              m.group.position.x,
              m.group.position.y,
              m.group.position.z,
              wasBp || m.maxHp >= 2
            );
            this.meteorGroup.remove(m.group);
            this.meteors.splice(i, 1);
            audio.playMeteorBoom(true);
            const msg = wasBp
              ? 'Bulletproof Meteor! Dodge left or right!'
              : 'Meteor Hit! Tap screen to blast!';
            if (this._handleShieldLoss(msg)) return;
            continue;
          }
        }

        if (m.group.position.z > 7) {
          this.meteorGroup.remove(m.group);
          this.meteors.splice(i, 1);
        }
      }
    }

    _updateEnvironment(dt) {
      this.warpSurge = Math.max(0, this.warpSurge - dt * 1.15);
      const moveSpeed = (this.mode === 'playing' ? this.speed : 8) * (1 + this.warpSurge * 1.25);

      if (this.gameMode === 'challenge') {
        const cs = this.challengeSets && this.challengeSets[this.sector - 1];
        if (cs && cs.visible) {
          const ud = cs.userData;
          ud.holes.forEach((h, idx) => {
            const hd = h.userData;
            if (hd.disk) hd.disk.rotation.z += dt * hd.rotSpeed;
            if (hd.halo) {
              const pulse = 0.94 + Math.sin(this.elapsed * (hd.isWhite ? 3.2 : 2.1) + idx) * 0.08;
              hd.halo.scale.set(pulse, pulse, 1);
            }
          });
          ud.giantBH.position.y = ud.baseBy + Math.sin(this.elapsed * 0.25) * 1.8;
          ud.clouds.forEach((cl) => {
            cl.mesh.rotation.z += dt * cl.spd;
          });
        }

        // Rare atmospheric UFO flybys across the purple sky (max 1 at a time)
        if (this.mode === 'playing' && this.ufos && this.ufos.length > 0) {
          this.ufoSpawnTimer -= dt;
          if (this.ufoSpawnTimer <= 0) {
            const anyActive = this.ufos.some((u) => u.active);
            const idle = anyActive ? null : this.ufos[0];
            if (idle) {
              const fromLeft = Math.random() < 0.5;
              const startX = fromLeft ? -58 : 58;
              idle.baseY = 9 + Math.random() * 14;
              const zPos = -48 - Math.random() * 44;
              idle.group.position.set(startX, idle.baseY, zPos);
              const spd = 16 + Math.random() * 14;
              idle.vx = fromLeft ? spd : -spd;
              idle.vz = -1 + Math.random() * 3.5;
              const sc = 0.85 + Math.random() * 0.7;
              idle.group.scale.set(sc, sc, sc);
              idle.group.rotation.y = fromLeft ? 0.1 : -0.1;
              idle.group.visible = true;
              idle.active = true;
            }
            this.ufoSpawnTimer = 24 + Math.random() * 18;
          }
          for (const u of this.ufos) {
            if (!u.active) continue;
            u.group.position.x += u.vx * dt;
            u.group.position.z += u.vz * dt;
            u.group.position.y = u.baseY + Math.sin(this.elapsed * 2.6 + u.phase) * 1.3;
            u.group.rotation.z = Math.sin(this.elapsed * 1.8 + u.phase) * 0.1;
            if (u.rimRing) u.rimRing.rotation.y += dt * 4.2;
            if (Math.abs(u.group.position.x) > 74 || u.group.position.z > 10) {
              u.active = false;
              u.group.visible = false;
            }
          }
        }
      } else {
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
      }

      const activeTrack =
        this.laneCount === 7
          ? this.track7
          : this.laneCount === 6
          ? this.track6
          : this.laneCount === 5
            ? this.track5
            : this.laneCount === 4
              ? this.track4
              : this.track3;
      if (activeTrack && activeTrack.visible) {
        for (const row of activeTrack.userData.chevrons) {
          row.position.z += moveSpeed * dt;
          if (row.position.z > 16) row.position.z -= 143;
        }
        if (activeTrack.userData.pylons) {
          for (const pair of activeTrack.userData.pylons) {
            pair.position.z += moveSpeed * dt;
            if (pair.position.z > 20) pair.position.z -= 156;
          }
        }
      }

      if (this.boomLightLife > 0 && this.boomLight) {
        this.boomLightLife = Math.max(0, this.boomLightLife - dt);
        this.boomLight.intensity *= Math.pow(0.06, dt);
        if (this.boomLightLife <= 0) this.boomLight.intensity = 0;
      }

      if (this.embers) {
        for (const em of this.embers) {
          if (em.life > 0) {
            em.life -= dt;
            if (em.life <= 0) em.mesh.visible = false;
            else {
              em.mesh.position.x += em.vx * dt;
              em.mesh.position.y += em.vy * dt;
              em.mesh.position.z += (em.vz + moveSpeed * 0.45) * dt;
              const rem = Math.max(0, em.life / em.maxLife);
              em.mesh.scale.set(rem, rem, rem);
              em.mesh.material.opacity = rem;
            }
          }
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
            const sc = 0.4 + t * (sw.maxScale || 4.2);
            sw.mesh.scale.set(sc, sc, sc);
            sw.mesh.material.opacity = (1 - t) * 0.92;
          }
        }
      }

      for (const fl of this.explosionFlashes) {
        if (fl.life > 0) {
          fl.life -= dt;
          if (fl.life <= 0) fl.mesh.visible = false;
          else {
            const t = 1 - fl.life / fl.maxLife;
            const sc = 0.45 + Math.pow(t, 0.55) * (fl.maxScale || 3.6);
            fl.mesh.scale.set(sc, sc, sc);
            fl.mesh.material.opacity = (1 - t) * (1 - t) * 0.96;
          }
        }
      }

      for (const d of this.debrisChunks) {
        if (d.life > 0) {
          d.life -= dt;
          if (d.life <= 0) d.mesh.visible = false;
          else {
            d.vy -= 14 * dt; // subtle gravity arc
            d.mesh.position.x += d.vx * dt;
            d.mesh.position.y += d.vy * dt;
            d.mesh.position.z += d.vz * dt;
            d.mesh.rotation.x += d.rx * dt;
            d.mesh.rotation.y += d.ry * dt;
            const remain = Math.max(0, d.life / d.maxLife);
            d.mesh.material.opacity = Math.min(1, remain * 1.45);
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

      if (this.mpActive && this.mpPaused) return;
      if (this.mpBoss && this.mpBoss.active) return;
      if (!this.activeWave) {
        this.waveDelay -= dt;
        if (this.waveDelay <= 0) this._spawnWave();
        return;
      }

      const w = this.activeWave;
      // Hold wormhole wave at the horizon while Temple Run launch intro plays
      if (!this.intro || !this.intro.active) {
        w.holder.position.z += this.speed * dt;
      }

      const pulse = 0.94 + Math.sin(this.elapsed * 5.2) * 0.08;
      for (const p of w.portals) {
        p.vortex.rotation.z += dt * 1.9;
        p.vortexOuter.rotation.z -= dt * 1.05;
        p.halo.scale.set(pulse, pulse, 1);
      }

      if ((!this.intro || !this.intro.active) && w.holder.position.z >= -0.6) {
        this._resolveWave();
      }
    }

    _triggerLightspeedJump(targetSector) {
      const isChallenge = this.gameMode === 'challenge';
      const sObj = this._getActiveSectorDef(targetSector);
      this.lightspeed.active = true;
      this.lightspeed.timer = 0;
      this.lightspeed.duration = 3.2;
      this.lightspeed.swapped = false;
      this.lightspeed.targetSector = targetSector;
      this.lightspeedGroup.visible = true;

      // Initialize long radial Star Wars light-speed beams
      for (const b of this.lightspeedBeams) {
        b.mesh.position.z = -Math.random() * 195 + 18;
        b.mesh.scale.set(1.2, 1.2, 10);
      }

      audio.playLightspeedJump();

      let sub = `GALAXY ${sObj.id} · ${sObj.name.toUpperCase()} · +10% SPEED`;
      if (isChallenge) {
        sub = `CHALLENGE S${sObj.id} · ${sObj.name.toUpperCase()}`;
        if (sObj.id === 2) sub = `CHALLENGE S2 · ${sObj.name.toUpperCase()} · 4 LANES · 2-HP ICE METEORS!`;
        if (sObj.id === 3) sub = `CHALLENGE S3 · ${sObj.name.toUpperCase()} · 5 LANES · FIREBALLS!`;
        if (sObj.id === 4) sub = `CHALLENGE S4 · ${sObj.name.toUpperCase()} · 6 LANES · SINGULARITY!`;
      } else {
        if (sObj.id === 3) sub = `GALAXY 3 · ${sObj.name.toUpperCase()} · 4 LANES · BULLETPROOF METEORS!`;
        if (sObj.id === 4) sub = `GALAXY 4 · ${sObj.name.toUpperCase()} · 5 LANES · 1.28× SPEED!`;
      }

      if (this.cb.onLightspeedStart) {
        this.cb.onLightspeedStart({ sector: sObj.id, sub });
      }
    }

    _updateLightspeed(dt) {
      // Animate giant swirling dive-through vortex portal on every correct answer!
      if (this.diveState && this.diveState.active && this.divePortal) {
        this.diveState.timer += dt;
        const p = Math.min(1, this.diveState.timer / this.diveState.duration);
        const ease = p * p;
        const sc = 1.0 + ease * 9.5;
        this.divePortal.group.scale.set(sc, sc, 1);
        this.divePortal.group.position.z = -1.6 + ease * 14.5;
        this.divePortal.vortex.rotation.z += dt * (4 + p * 16);
        this.divePortal.outer.rotation.z -= dt * (2.5 + p * 10);
        const fade = p < 0.3 ? 1 : Math.max(0, 1 - (p - 0.3) / 0.7);
        this.divePortal.vortex.material.opacity = fade * 0.96;
        this.divePortal.outer.material.opacity = fade * 0.52;
        this.divePortal.halo.material.opacity = fade * 0.48;
        if (p >= 1) {
          this.diveState.active = false;
          this.divePortal.group.visible = false;
        }
      }

      const ls = this.lightspeed;
      // Snappy mini radial hyperspace burst on regular correct vortex entry!
      if (!ls || !ls.active) {
        if (this.miniWarp > 0) {
          this.miniWarp = Math.max(0, this.miniWarp - dt);
          this.lightspeedGroup.visible = true;
          const k = this.miniWarp / 0.58;
          for (const b of this.lightspeedBeams) {
            b.mesh.position.z += b.speed * (0.9 + k * 0.9) * dt;
            b.mesh.scale.set(1, 1, (6 + k * 28) * b.lenFactor);
            if (b.mesh.position.z > 28) {
              b.mesh.position.z = -185 - Math.random() * 35;
            }
          }
          if (this.miniWarp <= 0) {
            this.lightspeedGroup.visible = false;
          }
        }
        return;
      }

      ls.timer += dt;
      const t = Math.min(1, ls.timer / ls.duration);

      // Exaggerated hyperspace warp curve: violent acceleration to blinding peak (~0.39), sustained tunnel, smooth drop out
      const curve = t < 0.39 ? t / 0.39 : Math.max(0, 1 - (t - 0.39) / 0.61);
      const streakMult = 1.0 + Math.pow(curve, 0.65) * 2.6;
      const beamLength = 12 + Math.pow(curve, 0.62) * 116;
      const beamThick = 1.0 + Math.pow(curve, 0.7) * 0.85;

      for (const b of this.lightspeedBeams) {
        b.mesh.position.z += b.speed * streakMult * dt;
        b.mesh.scale.set(beamThick, beamThick, beamLength * b.lenFactor);
        if (b.mesh.position.z > 28) {
          b.mesh.position.z = -185 - Math.random() * 35;
        }
      }

      // Swap galaxy sky, planets, fog, rails & lane layout right at blinding peak flash!
      if (!ls.swapped && ls.timer >= 1.25) {
        ls.swapped = true;
        this.applySectorTheme(ls.targetSector, false);
        this._emitHud();
        if (this.cb.onLightspeedFlash) this.cb.onLightspeedFlash();
      }

      if (ls.timer >= ls.duration) {
        ls.active = false;
        this.lightspeedGroup.visible = false;
        if (this.cb.onLightspeedEnd) this.cb.onLightspeedEnd();
      }
    }

    _updateMpPeers(dt) {
      if (!this.mpActive || this.mode !== 'playing') return;
      const inIntro = this.intro && this.intro.active;
      const flyP = inIntro ? Math.min(1, this.intro.timer / Math.max(0.1, this.intro.duration * 0.56)) : 1;
      const entryZ = inIntro ? 22 * Math.pow(1 - flyP, 3) : 0;
      const peers = Object.values(this.mpPeers || {});
      const isTeacher = this.mpRole === 'teacher';
      const w = window.innerWidth;
      const h = window.innerHeight;
      const tags = isTeacher && this.cb.onMpNameTags ? [] : null;
      const projV = tags ? new THREE.Vector3() : null;

      peers.forEach((p, idx) => {
        p.x += (p.targetX - p.x) * Math.min(1, dt * 6.5);
        const wantZ = p.targetZ + entryZ + (inIntro ? (idx % 5) * 1.4 : 0);
        p.z += (wantZ - p.z) * Math.min(1, dt * 6.5);
        const bob = Math.sin(this.elapsed * (p.drone ? 4.2 : 2.6) + idx) * (p.drone ? 0.24 : 0.14);
        p.group.position.set(p.x, (p.drone ? 1.05 : 0.35) + bob, p.z);
        p.group.rotation.z = Math.max(-0.45, Math.min(0.45, (p.x - p.targetX) * 0.16));
        if (p.shipData && p.shipData.spinners) {
          p.shipData.spinners.forEach((sp) => {
            sp.mesh.rotation[sp.axis] += dt * sp.speed;
          });
        }
        if (tags && p.group.visible && Math.abs(p.z) < 28) {
          projV.set(p.x, (p.drone ? 2.15 : 1.55) + bob, p.z);
          projV.project(this.camera);
          if (projV.z > -1 && projV.z < 1) {
            const sx = (projV.x * 0.5 + 0.5) * w;
            const sy = (-projV.y * 0.5 + 0.5) * h;
            if (sx > 24 && sx < w - 24 && sy > 70 && sy < h - 75) {
              tags.push({
                id: p.id,
                name: p.name,
                house: p.house,
                drone: p.drone,
                x: Math.round(sx),
                y: Math.round(sy),
              });
            }
          }
        }
      });

      if (tags && this.cb.onMpNameTags) {
        this.cb.onMpNameTags(tags);
      }
    }

    // ===================== v21.0: CO-OP ALIEN BOSS BATTLES =====================
    _clearMpBoss() {
      if (this.mpBoss) {
        if (this.mpBoss.beamTex) this.mpBoss.beamTex.dispose();
        if (this.mpBoss.beamSheathMat) this.mpBoss.beamSheathMat.dispose();
        if (this.mpBoss.screenTex) this.mpBoss.screenTex.dispose();
      }
      this.bossBeamDim = 0;
      if (audio && audio.setBossEnrage) audio.setBossEnrage(false);
      if (this.cb.onMpBossBeamGlare) this.cb.onMpBossBeamGlare(0, 0);
      if (this.bossGroup) {
        while (this.bossGroup.children.length > 0) this.bossGroup.remove(this.bossGroup.children[0]);
        this.bossGroup.visible = false;
      }
      this.mpBoss = null;
      if (this.cb.onMpBossUi) this.cb.onMpBossUi(null);
    }

    _updateBossScreen(label, colorHex) {
      if (!this.mpBoss || !this.mpBoss.screenCtx || !this.mpBoss.screenTex) return;
      const ctx = this.mpBoss.screenCtx;
      const c = this.mpBoss.screenCanvas;
      const isYellowBoss = Number(this.mpBoss.stage) === 2;
      const col = '#' + new THREE.Color(colorHex !== undefined ? colorHex : this.mpBoss.def.accentHex).getHexString();
      const core = '#' + new THREE.Color(this.mpBoss.def.coreHex !== undefined ? this.mpBoss.def.coreHex : 0xffffff).getHexString();
      ctx.clearRect(0, 0, c.width, c.height);

      // Soft dark contrast halo behind the floating energy text (NO boxy black card!) so bright yellow C2 pops crisply!
      const rgDark = ctx.createRadialGradient(c.width / 2, c.height * 0.56, 20, c.width / 2, c.height * 0.56, c.width * 0.42);
      rgDark.addColorStop(0.0, isYellowBoss ? 'rgba(9, 6, 22, 0.78)' : 'rgba(6, 10, 26, 0.52)');
      rgDark.addColorStop(0.58, isYellowBoss ? 'rgba(18, 10, 28, 0.46)' : 'rgba(6, 10, 26, 0.22)');
      rgDark.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = rgDark;
      ctx.fillRect(0, 0, c.width, c.height);

      // Soft outer energy aura tint
      const rg = ctx.createRadialGradient(c.width / 2, c.height * 0.56, 24, c.width / 2, c.height * 0.56, c.width * 0.46);
      rg.addColorStop(0.0, col + (isYellowBoss ? '44' : '66'));
      rg.addColorStop(0.55, col + '22');
      rg.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, c.width, c.height);

      // Sweeping energy flare wings along top & bottom
      const lg = ctx.createLinearGradient(40, 0, c.width - 40, 0);
      lg.addColorStop(0.0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.22, col);
      lg.addColorStop(0.5, '#ffffff');
      lg.addColorStop(0.78, col);
      lg.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(40, 22, c.width - 80, 4);
      ctx.fillRect(90, c.height - 26, c.width - 180, 4);

      // Radiant energy kicker text with crisp dark backing stroke
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.font = '900 32px system-ui, sans-serif';
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
      ctx.lineWidth = isYellowBoss ? 14 : 11;
      ctx.shadowBlur = 0;
      ctx.strokeText('AIMING MULTIPLES OF', c.width / 2, 66);
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      ctx.strokeText('AIMING MULTIPLES OF', c.width / 2, 66);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = isYellowBoss ? 'rgba(0,0,0,0.8)' : '#ffffff';
      ctx.shadowBlur = isYellowBoss ? 4 : 8;
      ctx.fillText('AIMING MULTIPLES OF', c.width / 2, 66);

      // Colossal high-contrast glowing energy numeral (crisp dark outline + neon rim + bright core)
      ctx.font = '900 138px system-ui, sans-serif';
      ctx.strokeStyle = 'rgba(8, 5, 18, 0.96)';
      ctx.lineWidth = isYellowBoss ? 28 : 22;
      ctx.shadowBlur = 0;
      ctx.strokeText(String(label), c.width / 2, 166);
      ctx.strokeStyle = isYellowBoss ? '#d97706' : col;
      ctx.lineWidth = isYellowBoss ? 16 : 14;
      ctx.shadowColor = col;
      ctx.shadowBlur = isYellowBoss ? 22 : 30;
      ctx.strokeText(String(label), c.width / 2, 166);
      ctx.fillStyle = isYellowBoss ? '#fef08a' : core;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = isYellowBoss ? 6 : 12;
      ctx.fillText(String(label), c.width / 2, 166);
      ctx.shadowBlur = 0;
      this.mpBoss.screenTex.needsUpdate = true;
    }

    _makeBossArmorMaps(def) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      const base = new THREE.Color(def.hullColor);
      ctx.fillStyle = '#' + base.getHexString();
      ctx.fillRect(0, 0, 512, 512);

      // Dark riveted hull plates & layered armored seam grid
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      for (let i = 0; i < 64; i++) {
        const px = Math.floor(Math.random() * 16) * 32;
        const py = Math.floor(Math.random() * 16) * 32;
        ctx.fillRect(px + 2, py + 2, (1 + Math.floor(Math.random() * 3)) * 32 - 4, (1 + Math.floor(Math.random() * 2)) * 32 - 4);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 2;
      for (let g = 0; g <= 512; g += 32) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(512, g); ctx.stroke();
      }
      // Micro warm city-lights / dreadnought viewports + glowing vent slots
      const acc = '#' + new THREE.Color(def.accentHex).getHexString();
      for (let i = 0; i < 160; i++) {
        const wx = Math.floor(Math.random() * 64) * 8;
        const wy = Math.floor(Math.random() * 64) * 8;
        const roll = Math.random();
        ctx.fillStyle = roll < 0.72 ? 'rgba(254, 240, 138, 0.72)' : roll < 0.9 ? acc : 'rgba(255,255,255,0.5)';
        ctx.fillRect(wx + 1, wy + 2, roll < 0.1 ? 14 : 3, 2);
      }
      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(2, 2);

      // Bump map from armor trenches
      const bc = document.createElement('canvas');
      bc.width = 256; bc.height = 256;
      const bctx = bc.getContext('2d');
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, 256, 256);
      bctx.fillStyle = '#404040';
      for (let g = 0; g < 256; g += 32) {
        bctx.fillRect(g, 0, 2, 256);
        bctx.fillRect(0, g, 256, 2);
      }
      bctx.fillStyle = '#c8c8c8';
      for (let i = 0; i < 40; i++) {
        bctx.fillRect(Math.floor(Math.random() * 8) * 32 + 4, Math.floor(Math.random() * 8) * 32 + 4, 24, 10);
      }
      const bumpMap = new THREE.CanvasTexture(bc);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      bumpMap.repeat.set(2, 2);
      return { map, bumpMap };
    }

    _makeBeamEnergyTexture(hex) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 512;
      const ctx = c.getContext('2d');
      const col = '#' + new THREE.Color(hex).getHexString();
      ctx.clearRect(0, 0, 256, 512);
      // Glowing vertical plasma streaks
      const g = ctx.createLinearGradient(0, 0, 256, 0);
      g.addColorStop(0.0, 'rgba(255,255,255,0)');
      g.addColorStop(0.25, col);
      g.addColorStop(0.5, '#ffffff');
      g.addColorStop(0.75, col);
      g.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.52;
      ctx.fillRect(0, 0, 256, 512);
      // Jagged lightning filaments & plasma pulses
      ctx.globalAlpha = 0.95;
      for (let s = 0; s < 5; s++) {
        ctx.strokeStyle = s % 2 === 0 ? '#ffffff' : col;
        ctx.lineWidth = s % 2 === 0 ? 5 : 9;
        ctx.beginPath();
        let x = 40 + s * 44;
        ctx.moveTo(x, 0);
        for (let y = 0; y <= 512; y += 32) {
          x += (Math.random() - 0.5) * 38;
          x = Math.max(18, Math.min(238, x));
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Travelling bright plasma rings
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      for (let y = 32; y < 512; y += 128) {
        ctx.fillRect(10, y, 236, 16);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 2.5);
      return tex;
    }

    _makeBossLaneEnergyPad(num, accentHex, coreHex) {
      // Energy-forged glowing hologram rune projected directly ON the lane (NO boxy cards, NO spoiling!)
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      const col = '#' + new THREE.Color(accentHex).getHexString();
      const core = '#' + new THREE.Color(coreHex !== undefined ? coreHex : 0xffffff).getHexString();

      // Radial plasma glow halo
      const rg = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
      rg.addColorStop(0.0, 'rgba(255,255,255,0.34)');
      rg.addColorStop(0.45, col + '99');
      rg.addColorStop(0.78, col + '33');
      rg.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(128, 128, 122, 0, Math.PI * 2);
      ctx.fill();

      // Dual dashed energy sigil rings
      ctx.strokeStyle = col;
      ctx.lineWidth = 7;
      ctx.setLineDash([28, 14]);
      ctx.beginPath();
      ctx.arc(128, 128, 102, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 18]);
      ctx.beginPath();
      ctx.arc(128, 128, 86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // High-contrast glowing energy digit (crisp dark outline keeps yellow C2 sharp on all screens!)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.font = '900 116px system-ui, sans-serif';
      ctx.strokeStyle = 'rgba(6, 8, 22, 0.94)';
      ctx.lineWidth = 24;
      ctx.shadowBlur = 0;
      ctx.strokeText(String(num), 128, 132);
      ctx.strokeStyle = col;
      ctx.lineWidth = 12;
      ctx.shadowColor = col;
      ctx.shadowBlur = 20;
      ctx.strokeText(String(num), 128, 132);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = col;
      ctx.shadowBlur = 8;
      ctx.fillText(String(num), 128, 132);
      ctx.shadowBlur = 0;

      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;

      const padGrp = new THREE.Group();
      const disc = new THREE.Mesh(
        new THREE.PlaneGeometry(3.35, 3.35),
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.98,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      // Angled gently along the lane plane so it looks projected ON the track & super readable on iPad!
      disc.rotation.x = -0.78;
      disc.position.y = 0.25;
      padGrp.add(disc);

      // Subtle vertical energy shimmer aura rising from the lane surface
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.18, 1.42, 28),
        new THREE.MeshBasicMaterial({
          color: accentHex,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.45;
      padGrp.add(ring);

      padGrp.userData = { disc, ring, tex };
      return padGrp;
    }

    _updateBossLaneNumbers(laneNumbers) {
      if (!this.mpBoss) return;
      const numGrp = this.mpBoss.numGroup;
      while (numGrp.children.length > 0) {
        const ch = numGrp.children[0];
        if (ch.userData && ch.userData.tex) ch.userData.tex.dispose();
        ch.traverse((o) => {
          if (o.material) o.material.dispose();
          if (o.geometry) o.geometry.dispose();
        });
        numGrp.remove(ch);
      }
      if (!Array.isArray(laneNumbers) || !laneNumbers.length) return;
      const xs = this._getLaneXs();
      laneNumbers.forEach((val, idx) => {
        if (idx >= xs.length) return;
        const pad = this._makeBossLaneEnergyPad(val, this.mpBoss.def.accentHex, this.mpBoss.def.coreHex);
        const s = this.laneCount >= 7 ? 0.84 : 0.96;
        pad.scale.set(s, s, 1);
        // Directly on each lane just ahead of the ships (same energy hue for ALL lanes!)
        pad.position.set(xs[idx], 0.35, -10.8);
        numGrp.add(pad);
      });
    }

    _setBossBeams(dangerLanes, active) {
      if (!this.mpBoss) return;
      const bGrp = this.mpBoss.beamGroup;
      while (bGrp.children.length > 0) {
        const ch = bGrp.children[0];
        ch.traverse((o) => {
          if (o.material && o.material !== this.mpBoss.beamSheathMat) o.material.dispose();
          if (o.geometry) o.geometry.dispose();
        });
        bGrp.remove(ch);
      }
      if (!active || !Array.isArray(dangerLanes) || !dangerLanes.length) return;
      const xs = this._getLaneXs();
      const beamColor = this.mpBoss.def.beamHex || 0xf43f5e;
      const coreColor = this.mpBoss.def.coreHex || 0xffffff;
      const bossZ = this.mpBoss.targetZ || -27.5;
      // Extend beam well past camera (z = +30) so the cylinder base/cross-section is NEVER visible!
      const beamStartZ = bossZ + 2.2;
      const beamEndZ = 30.0;
      const beamLen = beamEndZ - beamStartZ;
      const midZ = (beamStartZ + beamEndZ) * 0.5;

      dangerLanes.forEach((ln, idx) => {
        const x = xs[ln];
        if (x === undefined) return;
        const laneBeam = new THREE.Group();
        laneBeam.position.set(x, 0.72, 0);

        // 1) White-hot tapered inner plasma lance
        const core = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.44, beamLen, 12, 1, true),
          new THREE.MeshBasicMaterial({
            color: coreColor,
            transparent: true,
            opacity: 0.96,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        core.rotation.x = Math.PI / 2;
        core.position.z = midZ;
        laneBeam.add(core);

        // 2) Scrolling electric lightning plasma sheath (NO static ice-lolly look!)
        const sheath = new THREE.Mesh(
          new THREE.CylinderGeometry(0.86, 1.18, beamLen, 16, 1, true),
          this.mpBoss.beamSheathMat
        );
        sheath.rotation.x = Math.PI / 2;
        sheath.position.z = midZ;
        laneBeam.add(sheath);

        // 3) Outer soft volumetric plasma glow cone
        const halo = new THREE.Mesh(
          new THREE.CylinderGeometry(1.12, 1.5, beamLen, 14, 1, true),
          new THREE.MeshBasicMaterial({
            color: beamColor,
            transparent: true,
            opacity: 0.17,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        halo.rotation.x = Math.PI / 2;
        halo.position.z = midZ;
        laneBeam.add(halo);

        // 4) Dual helical corkscrew energy ribbons wrapping around the laser!
        const helixGrp = new THREE.Group();
        helixGrp.position.z = midZ;
        [0, Math.PI].forEach((phase) => {
          const pts = [];
          const steps = 22;
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const ang = phase + t * Math.PI * 5.2;
            const rad = 0.72 + t * 0.28;
            pts.push(new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad, (t - 0.5) * beamLen));
          }
          const curve = new THREE.CatmullRomCurve3(pts);
          const ribbon = new THREE.Mesh(
            new THREE.TubeGeometry(curve, 26, 0.11, 5, false),
            new THREE.MeshBasicMaterial({
              color: 0xffffff,
              transparent: true,
              opacity: 0.85,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          helixGrp.add(ribbon);
        });
        laneBeam.add(helixGrp);

        // 5) Spinning muzzle aperture ring at Boss emitter & impact shockwave ring at player line!
        const muzzle = new THREE.Mesh(
          new THREE.RingGeometry(0.95, 1.55, 24),
          new THREE.MeshBasicMaterial({
            color: beamColor,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        muzzle.position.set(0, 0, bossZ + 3.2);
        laneBeam.add(muzzle);

        const impact = new THREE.Mesh(
          new THREE.RingGeometry(0.55, 1.65, 28),
          new THREE.MeshBasicMaterial({
            color: coreColor,
            transparent: true,
            opacity: 0.82,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        impact.rotation.x = -Math.PI / 2;
        impact.position.set(0, -0.55, 0.0);
        laneBeam.add(impact);

        laneBeam.userData = { core, sheath, halo, helixGrp, muzzle, impact, seed: idx * 1.37 };
        bGrp.add(laneBeam);
      });
    }

    _buildBossMesh(def, laneSpanWidth, laneXs) {
      const grp = new THREE.Group();
      const { map, bumpMap } = this._makeBossArmorMaps(def);
      const hullMat = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.14,
        emissive: def.accentHex,
        emissiveIntensity: 0.08,
        shininess: 38,
        specular: 0x94a3b8,
      });
      const darkMat = new THREE.MeshPhongMaterial({
        color: 0x090d1a,
        bumpMap,
        bumpScale: 0.08,
        specular: 0x64748b,
        shininess: 34,
      });
      const trimMat = new THREE.MeshPhongMaterial({
        color: def.secondaryHex || def.accentHex,
        emissive: def.secondaryHex || def.accentHex,
        emissiveIntensity: 0.32,
        shininess: 42,
      });
      const glowMat = new THREE.MeshBasicMaterial({
        color: def.accentHex,
        transparent: true,
        opacity: 0.94,
      });
      const coreMat = new THREE.MeshBasicMaterial({
        color: def.coreHex || 0xfef08a,
      });

      const spinParts = [];
      const totalW = Math.max(21, laneSpanWidth + 6.0);
      const screenCanvas = document.createElement('canvas');
      screenCanvas.width = 512;
      screenCanvas.height = 256;
      const screenCtx = screenCanvas.getContext('2d');
      const screenTex = new THREE.CanvasTexture(screenCanvas);

      if (def.stage === 1) {
        // ---- C1: FACTOR-1 — ORBITAL SAUCER MOTHERSHIP (inspired by user's epic reference!) ----
        const discR = totalW * 0.48;
        const lowerDisc = new THREE.Mesh(new THREE.CylinderGeometry(discR * 0.96, discR * 0.62, 1.85, 36), darkMat);
        lowerDisc.position.set(0, 1.65, 0);
        grp.add(lowerDisc);

        const midDeck = new THREE.Mesh(new THREE.CylinderGeometry(discR * 1.03, discR * 1.0, 0.78, 36), hullMat);
        midDeck.position.set(0, 2.75, 0);
        grp.add(midDeck);

        const upperDisc = new THREE.Mesh(new THREE.CylinderGeometry(discR * 0.56, discR * 0.95, 1.45, 36), hullMat);
        upperDisc.position.set(0, 3.85, 0);
        grp.add(upperDisc);

        // Blazing golden-white central reactor crater visible from player angle!
        const crater = new THREE.Mesh(new THREE.CylinderGeometry(discR * 0.34, discR * 0.24, 0.55, 28), coreMat);
        crater.position.set(0, 4.42, 0);
        grp.add(crater);

        const craterHalo = new THREE.Mesh(
          new THREE.RingGeometry(discR * 0.25, discR * 0.48, 32),
          new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
        );
        craterHalo.rotation.x = -Math.PI / 2;
        craterHalo.position.set(0, 4.72, 0);
        grp.add(craterHalo);

        // Crimson concentric accelerator ring (spinning!)
        const redRing = new THREE.Mesh(
          new THREE.TorusGeometry(discR * 0.68, 0.14, 10, 44),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.88 })
        );
        redRing.rotation.x = Math.PI / 2;
        redRing.position.set(0, 3.55, 0);
        grp.add(redRing);
        spinParts.push({ mesh: redRing, axis: 'z', speed: 0.85 });

        // Outer glowing blue-white energy rim band studded with docking lights
        const rimRing = new THREE.Mesh(new THREE.TorusGeometry(discR * 1.02, 0.12, 8, 48), glowMat);
        rimRing.rotation.x = Math.PI / 2;
        rimRing.position.set(0, 2.75, 0);
        grp.add(rimRing);

        // 12 radial cyan plasma vents + armored dorsal dorsal-ribs
        const ventGrp = new THREE.Group();
        ventGrp.position.set(0, 3.4, 0);
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2;
          const vx = Math.cos(ang) * discR * 0.79;
          const vz = Math.sin(ang) * discR * 0.79;
          const vent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 2.55), glowMat);
          vent.position.set(vx, 0.12, vz);
          vent.rotation.y = -ang + Math.PI / 2;
          ventGrp.add(vent);

          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 2.95), darkMat);
          fin.position.set(Math.cos(ang + Math.PI / 12) * discR * 0.74, 0.26, Math.sin(ang + Math.PI / 12) * discR * 0.74);
          fin.rotation.y = -(ang + Math.PI / 12) + Math.PI / 2;
          ventGrp.add(fin);
        }
        grp.add(ventGrp);
        spinParts.push({ mesh: ventGrp, axis: 'y', speed: 0.28 });

        // Forward armored turret emitter pods along underside + glowing energy tractor ring
        for (let k = -2; k <= 2; k++) {
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 1.45, 8), trimMat);
          pod.position.set(k * (discR * 0.34), 1.0, discR * 0.48);
          grp.add(pod);
          const muzzleGlow = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), coreMat);
          muzzleGlow.position.set(k * (discR * 0.34), 0.3, discR * 0.48);
          grp.add(muzzleGlow);
        }

        // Extra menacing underside concentric plasma rings & orbiting scout drones
        const bellyRing = new THREE.Mesh(
          new THREE.TorusGeometry(discR * 0.56, 0.16, 10, 40),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        bellyRing.rotation.x = Math.PI / 2;
        bellyRing.position.set(0, 0.78, 0);
        grp.add(bellyRing);

        const scoutGrp = new THREE.Group();
        scoutGrp.position.set(0, 2.35, 0);
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2;
          const pod = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), darkMat);
          pod.position.set(Math.cos(ang) * (discR * 1.18), 0, Math.sin(ang) * (discR * 1.18));
          const pe = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), glowMat);
          pod.add(pe);
          scoutGrp.add(pod);
        }
        grp.add(scoutGrp);
        spinParts.push({ mesh: scoutGrp, axis: 'y', speed: -0.9 });

        // Towering central plasma spire erupting from reactor core
        const spire = new THREE.Mesh(
          new THREE.ConeGeometry(1.15, 2.8, 12),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        spire.position.set(0, 5.2, 0);
        grp.add(spire);
      } else if (def.stage === 2) {
        // ---- C2: DIVISOR MK.II — TWIN-BLADE SIEGE WARSHIP (razor mandibles + dual turbines + jaw maw!) ----
        const spine = new THREE.Mesh(new THREE.BoxGeometry(totalW * 0.42, 3.0, 5.8), hullMat);
        spine.position.set(0, 2.9, -0.5);
        grp.add(spine);

        const ridge = new THREE.Mesh(new THREE.BoxGeometry(totalW * 0.24, 1.65, 6.4), darkMat);
        ridge.position.set(0, 4.9, -0.6);
        grp.add(ridge);

        // Exposed molten reactor face & jagged armored jaw grille (100% revealed!)
        const coreEye = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 1), coreMat);
        coreEye.position.set(0, 2.95, 2.65);
        grp.add(coreEye);
        spinParts.push({ mesh: coreEye, axis: 'z', speed: 2.6 });

        for (let g = -3; g <= 3; g++) {
          const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.15, 4), trimMat);
          tooth.rotation.x = Math.PI;
          tooth.position.set(g * 0.95, 2.0, 2.7);
          grp.add(tooth);
        }

        // Exposed violet-amber reactor conduits along spine
        for (let i = -2; i <= 2; i++) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(totalW * 0.38, 0.28, 0.45), i % 2 === 0 ? glowMat : trimMat);
          rib.position.set(0, 4.35, i * 1.15 - 0.5);
          grp.add(rib);
        }

        // Menacing twin forward-swept razor jaws & spinning plasma turbine nacelles
        [-1, 1].forEach((s) => {
          const shoulder = new THREE.Mesh(new THREE.BoxGeometry(totalW * 0.34, 1.75, 4.8), hullMat);
          shoulder.position.set(s * (totalW * 0.31), 2.8, 0.4);
          shoulder.rotation.z = s * -0.18;
          shoulder.rotation.y = s * -0.22;
          grp.add(shoulder);

          const blade = new THREE.Mesh(new THREE.ConeGeometry(1.55, 9.6, 4), darkMat);
          blade.rotation.x = Math.PI / 2;
          blade.rotation.z = Math.PI / 4;
          blade.position.set(s * (totalW * 0.45), 2.0, 3.6);
          grp.add(blade);

          const bladeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 8.8), glowMat);
          bladeEdge.position.set(s * (totalW * 0.44), 2.0, 3.4);
          grp.add(bladeEdge);

          const turbOuter = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.36, 10, 28), trimMat);
          turbOuter.position.set(s * (totalW * 0.36), 3.3, 1.5);
          grp.add(turbOuter);
          spinParts.push({ mesh: turbOuter, axis: 'z', speed: s * 1.9 });

          const turbGlow = new THREE.Mesh(
            new THREE.TorusGeometry(1.85, 0.16, 8, 24),
            new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
          );
          turbGlow.position.set(s * (totalW * 0.36), 3.3, 1.7);
          grp.add(turbGlow);
          spinParts.push({ mesh: turbGlow, axis: 'z', speed: -s * 3.1 });

          const turbCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.2, 0), coreMat);
          turbCore.position.set(s * (totalW * 0.36), 3.3, 1.5);
          grp.add(turbCore);
          spinParts.push({ mesh: turbCore, axis: 'y', speed: -s * 2.8 });

          // Menacing twin predator eyes
          const eye = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.56, 0.65), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
          eye.position.set(s * (totalW * 0.15), 4.95, 2.75);
          eye.rotation.z = s * -0.28;
          grp.add(eye);
        });

        // Serrated dorsal spikes & twin shoulder siege cannons
        for (let i = -3; i <= 3; i++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6 + (3 - Math.abs(i)) * 0.45, 5), darkMat);
          spike.position.set(i * 1.65, 6.2, -1.0);
          grp.add(spike);
        }
        [-1, 1].forEach((s) => {
          const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 5.2, 8), darkMat);
          cannon.rotation.x = Math.PI / 2;
          cannon.position.set(s * (totalW * 0.24), 5.1, 1.8);
          grp.add(cannon);
        });
      } else {
        // ---- C3: PRIME OVERLORD — APOCALYPTIC SINGULARITY CITADEL (7-lane titan, 2× DMG!) ----
        const body = new THREE.Mesh(new THREE.OctahedronGeometry(4.3, 1), darkMat);
        body.scale.set(2.35, 0.96, 1.28);
        body.position.set(0, 3.2, -0.5);
        grp.add(body);

        // Exposed blazing crimson-gold abyssal furnace maw + 3 terrifying predator eyes!
        const furnaceOuter = new THREE.Mesh(
          new THREE.IcosahedronGeometry(2.1, 1),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.92 })
        );
        furnaceOuter.position.set(0, 2.95, 3.8);
        grp.add(furnaceOuter);
        spinParts.push({ mesh: furnaceOuter, axis: 'y', speed: 2.2 });

        const furnaceAbyss = new THREE.Mesh(
          new THREE.SphereGeometry(1.38, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0x09010d })
        );
        furnaceAbyss.position.set(0, 2.95, 4.35);
        grp.add(furnaceAbyss);

        const furnaceIris = new THREE.Mesh(
          new THREE.TorusGeometry(1.48, 0.24, 10, 28),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        furnaceIris.position.set(0, 2.95, 4.55);
        grp.add(furnaceIris);
        spinParts.push({ mesh: furnaceIris, axis: 'z', speed: -3.2 });

        const pupil = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 2.05, 0.3),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e })
        );
        pupil.position.set(0, 2.95, 5.15);
        grp.add(pupil);

        const mawRing = new THREE.Mesh(
          new THREE.TorusGeometry(2.55, 0.24, 10, 28),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        mawRing.position.set(0, 2.95, 4.25);
        grp.add(mawRing);
        spinParts.push({ mesh: mawRing, axis: 'z', speed: -2.2 });

        // 8 sharp jagged obsidian fangs ringing the abyssal maw
        for (let t = 0; t < 8; t++) {
          const ang = (t / 8) * Math.PI * 2;
          const fangMaw = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.95, 4), trimMat);
          fangMaw.position.set(Math.cos(ang) * 2.15, 2.95 + Math.sin(ang) * 2.15, 4.45);
          fangMaw.rotation.z = ang + Math.PI / 2;
          grp.add(fangMaw);
        }

        [[-3.6, 4.35, 0.26], [0, 5.15, 0], [3.6, 4.35, -0.26]].forEach(([ex, ey, rz]) => {
          const eye = new THREE.Mesh(
            new THREE.BoxGeometry(ex === 0 ? 1.55 : 2.35, 0.56, 0.55),
            new THREE.MeshBasicMaterial({ color: 0xfef08a })
          );
          eye.position.set(ex, ey, 3.95);
          eye.rotation.z = rz;
          grp.add(eye);
        });

        // Triple colossal counter-rotating Singularity Event-Horizon Rings!
        const ringA = new THREE.Mesh(
          new THREE.TorusGeometry(totalW * 0.34, 0.38, 12, 48),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        ringA.position.set(0, 3.4, -1.2);
        grp.add(ringA);
        spinParts.push({ mesh: ringA, axis: 'z', speed: 1.55 });

        const ringB = new THREE.Mesh(
          new THREE.TorusGeometry(totalW * 0.42, 0.24, 10, 48),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        ringB.rotation.x = 0.65;
        ringB.position.set(0, 3.4, -1.2);
        grp.add(ringB);
        spinParts.push({ mesh: ringB, axis: 'z', speed: -1.15 });

        const ringC = new THREE.Mesh(
          new THREE.TorusGeometry(totalW * 0.48, 0.16, 10, 56),
          new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        ringC.rotation.x = -0.58;
        ringC.position.set(0, 3.4, -1.6);
        grp.add(ringC);
        spinParts.push({ mesh: ringC, axis: 'z', speed: 0.85 });

        // v27.0: 3 MORE apocalyptic orbital rings (segmented golden rune halo, diagonal plasma orbit, blazing inner corona!)
        const ringDGrp = new THREE.Group();
        ringDGrp.position.set(0, 3.4, -2.0);
        const segCount = 12;
        for (let i = 0; i < segCount; i++) {
          const arc = new THREE.Mesh(
            new THREE.TorusGeometry(totalW * 0.56, 0.15, 6, 10, (Math.PI * 2) / segCount * 0.62),
            new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false })
          );
          arc.rotation.z = (i / segCount) * Math.PI * 2;
          ringDGrp.add(arc);
        }
        grp.add(ringDGrp);
        spinParts.push({ mesh: ringDGrp, axis: 'z', speed: -0.58 });

        const ringE = new THREE.Mesh(
          new THREE.TorusGeometry(totalW * 0.45, 0.13, 8, 52),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.76, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        ringE.rotation.x = 1.08;
        ringE.rotation.y = 0.52;
        ringE.position.set(0, 3.4, -1.0);
        grp.add(ringE);
        spinParts.push({ mesh: ringE, axis: 'z', speed: 2.15 });

        const ringF = new THREE.Mesh(
          new THREE.TorusGeometry(totalW * 0.26, 0.22, 10, 44),
          new THREE.MeshBasicMaterial({ color: 0xffe4e6, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        ringF.rotation.x = 0.28;
        ringF.position.set(0, 3.3, -0.7);
        grp.add(ringF);
        spinParts.push({ mesh: ringF, axis: 'z', speed: -2.65 });

        // 6 terrifying articulated armored scythe-wings, glowing plasma edges & obsidian fangs
        [-1, 1].forEach((s) => {
          [0, 1, 2].forEach((tier) => {
            const wing = new THREE.Mesh(new THREE.BoxGeometry(totalW * (0.28 + tier * 0.09), 0.95, 2.55), hullMat);
            wing.position.set(s * (totalW * (0.24 + tier * 0.09)), 1.35 + tier * 2.0, 0.35 - tier * 0.35);
            wing.rotation.z = s * (-0.38 + tier * 0.36);
            wing.rotation.y = s * -0.18;
            grp.add(wing);

            const edge = new THREE.Mesh(new THREE.BoxGeometry(totalW * (0.27 + tier * 0.08), 0.18, 0.38), glowMat);
            edge.position.set(s * (totalW * (0.24 + tier * 0.09)), 1.35 + tier * 2.0, 1.68 - tier * 0.35);
            edge.rotation.z = s * (-0.38 + tier * 0.36);
            edge.rotation.y = s * -0.18;
            grp.add(edge);

            const fang = new THREE.Mesh(new THREE.ConeGeometry(0.95, 6.2, 5), trimMat);
            fang.rotation.x = Math.PI / 2;
            fang.position.set(s * (totalW * (0.35 + tier * 0.075)), 1.15 + tier * 2.0, 2.8);
            grp.add(fang);
          });
        });

        // 6 floating orbiting obsidian monolith pylons with glowing crimson eyes
        const pylonGrp = new THREE.Group();
        pylonGrp.position.set(0, 3.6, -0.3);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const pylon = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), darkMat);
          pylon.scale.set(0.75, 2.5, 0.75);
          pylon.position.set(Math.cos(ang) * (totalW * 0.48), Math.sin(ang) * 2.6, 0);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), glowMat);
          eye.position.set(0, 0, 0.68);
          pylon.add(eye);
          pylonGrp.add(pylon);
        }
        grp.add(pylonGrp);
        spinParts.push({ mesh: pylonGrp, axis: 'z', speed: 0.45 });

        // Menacing spiked crown
        for (let i = -3; i <= 3; i++) {
          const horn = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.9 - Math.abs(i) * 0.3, 6), darkMat);
          horn.position.set(i * 1.9, 6.25 + (i === 0 ? 1.4 : 0), -0.3);
          horn.rotation.z = -i * 0.14;
          grp.add(horn);
        }
      }

      // v25.0: Big Zam–style Mega Particle Cannon Array aligned 1-to-1 with EVERY lane!
      const laneList = Array.isArray(laneXs) && laneXs.length ? laneXs : [-6.6, -3.3, 0, 3.3, 6.6];
      const chargeCannons = [];
      const cannonY = def.stage === 1 ? 0.95 : def.stage === 2 ? 1.05 : 1.05;
      const cannonZ = def.stage === 1 ? totalW * 0.48 * 0.9 + 0.6 : def.stage === 2 ? 3.55 : 4.1;
      laneList.forEach((lx) => {
        const cGrp = new THREE.Group();
        cGrp.position.set(lx, cannonY, cannonZ);

        // Heavy armored Big Zam barrel housing + beveled collar
        const mount = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 1.35), darkMat);
        mount.position.set(0, 0.15, -0.55);
        cGrp.add(mount);

        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.55, 10), hullMat);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0, 0.35);
        cGrp.add(barrel);

        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.1, 8, 16), trimMat);
        collar.position.set(0, 0, 1.08);
        cGrp.add(collar);

        // Glowing recessed plasma bore lens
        const bore = new THREE.Mesh(
          new THREE.CircleGeometry(0.36, 14),
          new THREE.MeshBasicMaterial({ color: def.accentHex, transparent: true, opacity: 0.72 })
        );
        bore.position.set(0, 0, 1.12);
        cGrp.add(bore);

        // v35.0: Inward energy-gathering charging sphere (inspired by user reference image_3.png!)
        if (!this._bossChargeCoreTex) {
          const c = document.createElement('canvas');
          c.width = 256;
          c.height = 256;
          const ctx = c.getContext('2d');
          const cx = 128;
          const cy = 128;
          // Translucent glowing plasma shell dome
          const domeG = ctx.createRadialGradient(cx, cy, 12, cx, cy, 114);
          domeG.addColorStop(0.0, 'rgba(255,255,255,1.0)');
          domeG.addColorStop(0.26, 'rgba(255,255,255,0.92)');
          domeG.addColorStop(0.45, 'rgba(255,255,255,0.45)');
          domeG.addColorStop(0.76, 'rgba(255,255,255,0.22)');
          domeG.addColorStop(0.88, 'rgba(255,255,255,0.48)');
          domeG.addColorStop(0.95, 'rgba(255,255,255,0.0)');
          ctx.fillStyle = domeG;
          ctx.beginPath();
          ctx.arc(cx, cy, 116, 0, Math.PI * 2);
          ctx.fill();
          this._bossChargeCoreTex = new THREE.CanvasTexture(c);
        }
        if (!this._bossChargeStreakTex) {
          const c = document.createElement('canvas');
          c.width = 256;
          c.height = 256;
          const ctx = c.getContext('2d');
          const cx = 128;
          const cy = 128;
          ctx.clearRect(0, 0, 256, 256);
          // 18 sharp radial light spikes pulling straight INTO center
          for (let i = 0; i < 18; i++) {
            const ang = (i / 18) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.05);
            const rOuter = i % 3 === 0 ? 124 : i % 2 === 0 ? 102 : 82;
            const rInner = 16 + (i % 3) * 6;
            const sg = ctx.createLinearGradient(
              cx + Math.cos(ang) * rInner,
              cy + Math.sin(ang) * rInner,
              cx + Math.cos(ang) * rOuter,
              cy + Math.sin(ang) * rOuter
            );
            sg.addColorStop(0.0, 'rgba(255,255,255,1.0)');
            sg.addColorStop(0.45, 'rgba(255,255,255,0.72)');
            sg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
            ctx.strokeStyle = sg;
            ctx.lineWidth = i % 3 === 0 ? 5.5 : 3.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * rInner, cy + Math.sin(ang) * rInner);
            ctx.lineTo(cx + Math.cos(ang) * rOuter, cy + Math.sin(ang) * rOuter);
            ctx.stroke();
          }
          // 4 crackling electric lightning arcs converging into the core
          ctx.strokeStyle = 'rgba(255,255,255,0.95)';
          ctx.lineWidth = 2.6;
          for (let k = 0; k < 4; k++) {
            const baseA = k * (Math.PI / 2) + 0.35;
            ctx.beginPath();
            for (let s = 0; s <= 5; s++) {
              const t = s / 5;
              const rad = 18 + t * 88;
              const jitter = s === 0 ? 0 : (Math.sin(s * 7.3 + k * 2.1) * 0.16);
              const px = cx + Math.cos(baseA + jitter) * rad;
              const py = cy + Math.sin(baseA + jitter) * rad;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
          this._bossChargeStreakTex = new THREE.CanvasTexture(c);
        }

        const chargeDome = new THREE.Mesh(
          new THREE.PlaneGeometry(2.35, 2.35),
          new THREE.MeshBasicMaterial({
            map: this._bossChargeCoreTex,
            color: def.accentHex,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        chargeDome.position.set(0, 0, 1.38);
        chargeDome.visible = false;
        cGrp.add(chargeDome);

        const chargeOrb = new THREE.Mesh(
          new THREE.SphereGeometry(0.46, 12, 12),
          new THREE.MeshBasicMaterial({
            color: def.coreHex || 0xffffff,
            transparent: true,
            opacity: 0.98,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        chargeOrb.position.set(0, 0, 1.42);
        chargeOrb.visible = false;
        cGrp.add(chargeOrb);

        const chargeGlow = new THREE.Mesh(
          new THREE.PlaneGeometry(2.9, 2.9),
          new THREE.MeshBasicMaterial({
            map: this._bossChargeStreakTex,
            color: def.accentHex,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        chargeGlow.position.set(0, 0, 1.44);
        chargeGlow.visible = false;
        cGrp.add(chargeGlow);

        const chargeStreaks = new THREE.Mesh(
          new THREE.PlaneGeometry(2.45, 2.45),
          new THREE.MeshBasicMaterial({
            map: this._bossChargeStreakTex,
            color: 0xffffff,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        );
        chargeStreaks.position.set(0, 0, 1.46);
        chargeStreaks.visible = false;
        cGrp.add(chargeStreaks);

        // 8 sharp energy shards visibly rushing straight INTO the cannon core!
        const chargeSparks = [];
        for (let si = 0; si < 8; si++) {
          const ang = (si / 8) * Math.PI * 2;
          const spMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(0.75, 0.085),
            new THREE.MeshBasicMaterial({
              color: si % 2 === 0 ? 0xffffff : def.accentHex,
              transparent: true,
              opacity: 0.9,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide,
            })
          );
          spMesh.rotation.z = ang;
          spMesh.visible = false;
          cGrp.add(spMesh);
          chargeSparks.push({ mesh: spMesh, angle: ang, phase: si / 8 });
        }

        grp.add(cGrp);
        chargeCannons.push({ grp: cGrp, chargeOrb, chargeGlow, chargeDome, chargeStreaks, chargeSparks, bore, flashTimer: 0 });
      });

      // Floating glowing ENERGY HOLOGRAM banner ABOVE the Boss (NO dark rectangle box! Keeps Boss face 100% visible!)
      const holoY = def.stage === 1 ? 8.35 : def.stage === 2 ? 9.15 : 10.6;
      const screenMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(11.4, 4.1),
        new THREE.MeshBasicMaterial({
          map: screenTex,
          transparent: true,
          opacity: 0.99,
          depthWrite: false,
          depthTest: false,
          side: THREE.DoubleSide,
        })
      );
      screenMesh.position.set(0, holoY, 2.4);
      screenMesh.renderOrder = 32;
      grp.add(screenMesh);

      // v28.0: Glowing energy Shield Dome deployed ONLY during Meteor Barrage (100% Boss immunity!)
      const shieldRadius = Math.max(8.5, totalW * 0.62);
      const shieldMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const shieldWireMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        wireframe: true,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const shieldDome = new THREE.Group();
      const domeShell = new THREE.Mesh(new THREE.SphereGeometry(shieldRadius, 22, 16), shieldMat);
      domeShell.scale.set(1.06, 0.72, 0.68);
      const domeWire = new THREE.Mesh(new THREE.IcosahedronGeometry(shieldRadius * 1.015, 1), shieldWireMat);
      domeWire.scale.set(1.06, 0.72, 0.68);
      shieldDome.add(domeShell, domeWire);
      shieldDome.position.set(0, 2.8, 0.6);
      shieldDome.visible = false;
      shieldDome.userData = { shieldMat, shieldWireMat, domeWire };
      grp.add(shieldDome);

      return { grp, hullMat, darkMat, trimMat, spinParts, chargeCannons, shieldDome, screenCanvas, screenCtx, screenTex };
    }

    startMpBoss(stage, syncedBossObj) {
      const mpApi = window.STARWARP_MP;
      if (!mpApi || !mpApi.BOSS_DEFS) return;
      this._clearWave();
      this._clearMeteors();
      this._clearLasers();
      this._clearMpBoss();

      const st = Math.max(1, Math.min(3, Number(stage) || 1));
      // v23.0: Always align laneCount & 3D floor track guides to match the Boss stage (C1/C2 = 6L, C3 = 7L)!
      const targetLanes = st >= 3 ? 7 : 6;
      if (this.laneCount !== targetLanes) {
        this.laneCount = targetLanes;
        this.lane = Math.min(targetLanes - 1, Math.max(0, this.lane));
      }
      if (this.track3) this.track3.visible = this.laneCount === 3;
      if (this.track4) this.track4.visible = this.laneCount === 4;
      if (this.track5) this.track5.visible = this.laneCount === 5;
      if (this.track6) this.track6.visible = this.laneCount === 6;
      if (this.track7) this.track7.visible = this.laneCount === 7;

      const def = mpApi.BOSS_DEFS[st] || mpApi.BOSS_DEFS[1];
      const maxHp =
        syncedBossObj && syncedBossObj.maxHp
          ? Number(syncedBossObj.maxHp)
          : mpApi.computeBossHp(st, this.mpInitialPlayers);
      const xs = this._getLaneXs();
      const spanW = xs.length > 1 ? Math.abs(xs[xs.length - 1] - xs[0]) : 16;

      const built = this._buildBossMesh(def, spanW, xs);
      built.grp.position.set(0, 0.2, -40);
      this.bossGroup.add(built.grp);

      const beamTex = this._makeBeamEnergyTexture(def.beamHex || def.accentHex);
      const beamSheathMat = new THREE.MeshBasicMaterial({
        map: beamTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const numGroup = new THREE.Group();
      const beamGroup = new THREE.Group();
      this.bossGroup.add(numGroup);
      this.bossGroup.add(beamGroup);
      this.bossGroup.visible = true;

      const validSynced =
        syncedBossObj && (!syncedBossObj.stage || Number(syncedBossObj.stage) === st)
          ? syncedBossObj
          : null;
      const roomPin = String(this.mpRoomPin || (mpApi.client && mpApi.client.pin) || '').trim();
      const waveNum = Math.max(1, Number(validSynced && validSynced.waveNum) || 1);
      const fixedDanger =
        validSynced && Array.isArray(validSynced.dangerLanes) && validSynced.dangerLanes.length
          ? validSynced.dangerLanes
          : null;
      const firstWave = mpApi.generateBossWave(st, targetLanes, 1.0, fixedDanger, roomPin, waveNum);

      const startHp = validSynced && validSynced.hp !== undefined ? Number(validSynced.hp) : maxHp;
      this.mpBoss = {
        active: true,
        defeating: false,
        stage: st,
        def,
        maxHp,
        hp: startHp,
        phase: 'preview', // 'preview' | 'dodge' | 'beam' | 'cooldown' | 'barrage'
        phaseTimer: firstWave.previewSec || 1.5,
        waveNum,
        firedBeamWaveNum: 0,
        wave: firstWave,
        beamHitChecked: false,
        hitFlash: 0,
        shieldFlash: 0,
        recoilZ: 0,
        recoilRoll: 0,
        damageTier: startHp / maxHp <= 0.33 ? 2 : startHp / maxHp <= 0.66 ? 1 : 0,
        dmgFxTimer: 0,
        barrageTriggered: startHp / maxHp <= 0.5,
        barrageTick: 0,
        lastBarrageLane: -1,
        enterZ: -40,
        targetZ: -27.5,
        mesh: built.grp,
        hullMat: built.hullMat,
        darkMat: built.darkMat,
        trimMat: built.trimMat,
        spinParts: built.spinParts || [],
        chargeCannons: built.chargeCannons || [],
        shieldDome: built.shieldDome || null,
        screenCanvas: built.screenCanvas,
        screenCtx: built.screenCtx,
        screenTex: built.screenTex,
        beamTex,
        beamSheathMat,
        numGroup,
        beamGroup,
      };

      this._updateBossScreen(firstWave.factor, def.accentHex);
      if (audio.startBossBgm) audio.startBossBgm(st);
      if (audio.setBossEnrage) audio.setBossEnrage(this.mpBoss.damageTier >= 2);
      audio.playBossPhaseBreak ? audio.playBossPhaseBreak(st) : audio.playTierUp();
      if (this.cb.onFeedback) {
        const dmgSub = (def.beamDamage || 1) >= 2
          ? `MULTIPLES OF ${firstWave.factor}! · 2× SHIELD DMG!`
          : `MULTIPLES OF ${firstWave.factor}!`;
        this.cb.onFeedback({ type: 'sector', scoreText: `BOSS: ${def.name}`, subText: dmgSub });
      }
      if (this.mpRole === 'teacher' && this.cb.onMpHostBossStart) {
        // v29.0: Sync stage + laneCount + waveNum + dangerLanes (NEVER factor/laneNumbers!)
        this.cb.onMpHostBossStart(st, {
          stage: st,
          laneCount: targetLanes,
          name: def.name,
          maxHp,
          hp: maxHp,
          waveNum,
          dangerLanes: firstWave.dangerLanes,
          phase: 'preview',
        });
      }
      this._emitBossUi();
    }

    startBossBarrageNow() {
      const b = this.mpBoss;
      if (!b || !b.active || b.defeating) return;
      this._setBossBeams([], false);
      this._updateBossLaneNumbers([]);
      this._setBossCannonCharge(0, false);
      b.barrageTriggered = true;
      b.phase = 'barrage';
      b.phaseTimer = 12.0;
      b.barrageTick = 0.25;
      b.lastBarrageLane = -1;
      if (this.mpRole === 'teacher' && this.cb.onMpHostBossSync) {
        this.cb.onMpHostBossSync({
          stage: b.stage,
          laneCount: b.stage >= 3 ? 7 : 6,
          waveNum: b.waveNum,
          phase: 'barrage',
          hp: Math.ceil(b.hp),
        });
      }
      if (audio.playBossPhaseBreak) audio.playBossPhaseBreak(b.stage);
      const label =
        b.stage === 1
          ? { title: 'METEOR BARRAGE!', sub: 'BOSS SHIELDED · 3-LANE VOLLEY (12s)!' }
          : b.stage === 2
            ? { title: 'ICE & METEOR BARRAGE!', sub: 'BOSS SHIELDED · 3-LANE MIX (12s)!' }
            : { title: 'FIREBALL BARRAGE!', sub: 'BOSS SHIELDED · DODGE (12s)!' };
      if (this.cb.onFeedback) {
        this.cb.onFeedback({ type: 'sector', scoreText: label.title, subText: label.sub });
      }
      this._emitBossUi();
    }

    _setBossCannonCharge(progress, active) {
      const b = this.mpBoss;
      if (!b || !b.chargeCannons) return;
      const p = Math.max(0, Math.min(1, Number(progress) || 0));
      b.chargeCannons.forEach((cn, idx) => {
        const show = Boolean(active) || cn.flashTimer > 0;
        cn.chargeOrb.visible = show;
        cn.chargeGlow.visible = show;
        if (cn.chargeDome) cn.chargeDome.visible = show;
        if (cn.chargeStreaks) cn.chargeStreaks.visible = show;
        if (cn.chargeSparks) {
          cn.chargeSparks.forEach((sp) => { sp.mesh.visible = Boolean(active) || cn.flashTimer > 0; });
        }
        if (cn.flashTimer > 0) {
          cn.chargeOrb.scale.setScalar(1.45);
          cn.chargeGlow.scale.setScalar(1.75);
          if (cn.chargeDome) cn.chargeDome.scale.setScalar(1.55);
          if (cn.chargeStreaks) cn.chargeStreaks.scale.setScalar(1.85);
          cn.bore.material.opacity = 1.0;
        } else if (active) {
          const wobble = 0.92 + Math.sin(this.elapsed * 26 + idx * 0.9) * 0.14;
          const orbS = (0.38 + p * 1.18) * wobble;
          cn.chargeOrb.scale.setScalar(orbS);
          const domeS = (0.72 + p * 1.05) * (0.95 + Math.cos(this.elapsed * 18 + idx) * 0.08);
          if (cn.chargeDome) {
            cn.chargeDome.scale.setScalar(domeS);
            cn.chargeDome.rotation.z += 0.045;
          }
          // Glowing radial energy flare gathering inward toward center!
          cn.chargeGlow.scale.setScalar((1.05 + p * 0.92) * wobble);
          cn.chargeGlow.rotation.z += 0.11;
          if (cn.chargeStreaks) {
            cn.chargeStreaks.scale.setScalar((1.2 + p * 0.8) * (1.0 - Math.sin(this.elapsed * 22 + idx) * 0.08));
            cn.chargeStreaks.rotation.z -= 0.14;
          }
          // 8 sharp energy streaks pulled straight INTO the center of the cannon!
          if (cn.chargeSparks) {
            cn.chargeSparks.forEach((sp, si) => {
              const cycle = (this.elapsed * (1.55 + p * 1.35) + sp.phase + idx * 0.17) % 1;
              const dist = (1.0 - cycle) * (1.75 + p * 0.65) + 0.12;
              sp.mesh.position.set(
                Math.cos(sp.angle) * dist,
                Math.sin(sp.angle) * dist,
                1.44
              );
              const stretch = 0.55 + (1.0 - cycle) * 0.85;
              sp.mesh.scale.set(stretch, 1, 1);
              sp.mesh.material.opacity = Math.sin(cycle * Math.PI) * (0.75 + p * 0.25);
            });
          }
          cn.bore.material.opacity = 0.72 + p * 0.28;
        } else {
          cn.bore.material.opacity = 0.6;
        }
      });
    }

    _spawnBossBarrageMeteor() {
      const b = this.mpBoss;
      if (!b || !b.active || b.defeating || this.mpPaused) return;
      const xs = this._getLaneXs();
      if (!xs.length) return;
      const mpApi = window.STARWARP_MP;

      const isFireball = b.stage >= 3;
      const isMixedC2 = b.stage === 2;
      const speedMult = isFireball ? 0.7 : isMixedC2 ? 0.64 : 0.75;
      const mz = b.enterZ + 3.2;

      // v38.0: Balanced Boss Barrage volleys for Raid multiplayer:
      //  - C1 (6 lanes): 2 random NORMAL meteors w/ sqrt-scaled HP
      //  - C2 (6 lanes): 2 random MIXED (normal + ice crystal) meteors w/ sqrt-scaled HP
      //  - C3 (7 lanes): 3 random bulletproof Fireballs
      const pool = xs.map((_, idx) => idx);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
      }
      const wantCount = isFireball ? 3 : 2;
      const count = Math.min(wantCount, Math.max(1, xs.length - 2));
      let targetLanes = pool.slice(0, count);
      const sig = targetLanes.slice().sort((a, c) => a - c).join(',');
      if (sig === b.lastBarrageSig && pool.length > count) {
        targetLanes = pool.slice(1, 1 + count);
      }
      b.lastBarrageSig = targetLanes.slice().sort((a, c) => a - c).join(',');

      targetLanes.forEach((laneIdx, idx) => {
        const isIceLane = isMixedC2 ? (idx === 0 ? true : idx === 1 ? false : Math.random() < 0.5) : false;
        const maxHp = isFireball
          ? 999
          : mpApi && mpApi.scaleMeteorHp
            ? mpApi.scaleMeteorHp(isIceLane, this.mpInitialPlayers)
            : isIceLane
              ? 4
              : 3;
        // Pass visual tier (2 for Ice Crystal, 1 for Normal Stone) so C1 NEVER looks like Ice Crystal!
        const m = this._createMeteorMesh(isFireball ? 999 : isIceLane ? 2 : 1, isFireball);
        let hpBar = null;
        let hpBarMat = null;
        if (!isFireball) {
          hpBarMat = new THREE.MeshBasicMaterial({
            map: this._makeHpBarTex(maxHp, maxHp),
            transparent: true,
            depthTest: false,
          });
          hpBar = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.56), hpBarMat);
          hpBar.position.set(0, 1.95, 0.5);
          hpBar.renderOrder = 14;
          m.group.add(hpBar);
        }
        m.group.position.set(xs[laneIdx], 0.45, mz);
        this.meteorGroup.add(m.group);
        this.meteors.push({
          ...m,
          isIce: isIceLane,
          hpBar,
          hpBarMat,
          lane: laneIdx,
          hp: maxHp,
          maxHp,
          speedMult,
          hitFlash: 0,
          rx: isFireball ? 3.2 : 1.5 + Math.random() * 1.2,
          ry: isFireball ? 2.4 : 1.2 + Math.random() * 1.1,
        });
        if (b.chargeCannons && b.chargeCannons[laneIdx]) {
          b.chargeCannons[laneIdx].flashTimer = 0.28;
        }
        this._spawnBurst(xs[laneIdx], 1.1, mz, isFireball ? 0xf97316 : isIceLane ? 0x67e8f9 : 0xfbbf24, 7, true);
      });

      // Play launch SFX once per volley so audio stays crisp & never clips!
      if (audio.playBossMeteorLaunch) audio.playBossMeteorLaunch(isFireball);
    }

    _checkBossDamageTier() {
      const b = this.mpBoss;
      if (!b || b.defeating) return;
      const ratio = b.maxHp > 0 ? b.hp / b.maxHp : 1;
      // v25.0: Below 50% HP triggers a dramatic 10-second Meteor Barrage ONCE per Boss!
      if (!b.barrageTriggered && ratio <= 0.5 && ratio > 0) {
        this.startBossBarrageNow();
        return;
      }
      if (b.damageTier < 1 && ratio <= 0.66 && ratio > 0) {
        b.damageTier = 1;
        this._spawnMeteorExplosion(-5.5, 2.8, b.enterZ + 2.8, true);
        this._spawnMeteorExplosion(5.5, 3.2, b.enterZ + 2.8, true);
        this._spawnBurst(0, 3.4, b.enterZ + 3.2, 0xfbbf24, 24, true);
        if (audio.playBossPhaseBreak) audio.playBossPhaseBreak(b.stage);
        this.shakeTime = Math.max(this.shakeTime, 0.42);
        this.shakeMag = Math.max(this.shakeMag, 0.52);
        if (this.cb.onFeedback) {
          this.cb.onFeedback({ type: 'sector', scoreText: 'ARMOR BREACHED!', subText: `${b.def.name} · ATTACKS SPEEDING UP!` });
        }
      } else if (b.damageTier < 2 && ratio <= 0.33 && ratio > 0) {
        b.damageTier = 2;
        this._spawnMeteorExplosion(-7, 2.6, b.enterZ + 3.0, true);
        this._spawnMeteorExplosion(0, 3.8, b.enterZ + 3.5, true);
        this._spawnMeteorExplosion(7, 2.6, b.enterZ + 3.0, true);
        this._spawnBurst(0, 3.4, b.enterZ + 3.5, 0xf43f5e, 34, true);
        if (audio.playBossPhaseBreak) audio.playBossPhaseBreak(b.stage);
        if (audio.setBossEnrage) audio.setBossEnrage(true);
        this.shakeTime = Math.max(this.shakeTime, 0.58);
        this.shakeMag = Math.max(this.shakeMag, 0.68);
        if (this.cb.onFeedback) {
          this.cb.onFeedback({ type: 'sector', scoreText: 'CRITICAL! ENRAGED!', subText: `FINISH ${b.def.name}!` });
        }
      }
    }

    applyLocalBossDamage(dmg) {
      if (!this.mpBoss || !this.mpBoss.active || this.mpBoss.defeating) return;
      // v28.0: Boss is strictly immune during Meteor Barrage (allow only host boss_defeat sentinel >= 99999).
      if (this.mpBoss.phase === 'barrage' && dmg < 99999) return;
      this.mpBoss.hp = Math.max(0, Number((this.mpBoss.hp - dmg).toFixed(2)));
      this.mpBoss.hitFlash = 0.16;
      this.mpBoss.recoilZ = Math.min(1.8, (this.mpBoss.recoilZ || 0) + 0.35);
      if (this.mpBoss.hp <= 0) {
        this._triggerBossDefeat();
      } else {
        this._checkBossDamageTier();
        this._emitBossUi();
      }
    }

    syncRemoteBossHits(totalRemoteHits) {
      if (!this.mpBoss || !this.mpBoss.active || this.mpBoss.defeating) return;
      if (this.mpBoss.phase === 'barrage') return;
      const nextHp = Math.max(0, this.mpBoss.maxHp - (Number(totalRemoteHits) || 0));
      if (nextHp < this.mpBoss.hp) {
        this.mpBoss.hp = nextHp;
        this.mpBoss.hitFlash = 0.14;
        this.mpBoss.recoilZ = Math.min(1.6, (this.mpBoss.recoilZ || 0) + 0.28);
        if (this.mpBoss.hp <= 0) {
          this._triggerBossDefeat();
        } else {
          this._checkBossDamageTier();
          this._emitBossUi();
        }
      }
    }

    syncRemoteBossWave(bossObj) {
      const b = this.mpBoss;
      if (!b || !b.active || b.defeating || !bossObj) return;
      const mpApi = window.STARWARP_MP;
      if (!mpApi || !mpApi.generateBossWave) return;
      // v30.0: Never let a stale C1/C2 Boss payload contaminate C3 (or vice versa)!
      if (bossObj.stage && Number(bossObj.stage) !== b.stage) return;
      // v30.0: NEVER mutate lanes, factor, or re-trigger beams while a beam is actively firing!
      if (b.phase === 'beam') return;

      const lanes = b.stage >= 3 ? 7 : 6;
      const remoteWaveNum = Number(bossObj.waveNum) || 0;
      const remoteDanger =
        Array.isArray(bossObj.dangerLanes) && bossObj.dangerLanes.length
          ? Array.from(
              new Set(
                bossObj.dangerLanes
                  .map((x) => Number(x))
                  .filter((x) => Number.isInteger(x) && x >= 0 && x < lanes)
              )
            ).sort((a, c) => a - c)
          : null;
      if (!remoteDanger || !remoteDanger.length || remoteWaveNum <= 0) return;

      const curDangerSig = b.wave && Array.isArray(b.wave.dangerLanes) ? b.wave.dangerLanes.join(',') : '';
      const remoteDangerSig = remoteDanger.join(',');
      const roomPin = String(this.mpRoomPin || (mpApi.client && mpApi.client.pin) || '').trim();

      // Advance cleanly when Host starts a newer wave (never backwards, never mid-beam!)
      if (remoteWaveNum > b.waveNum && b.phase !== 'barrage') {
        const ratio = b.maxHp > 0 ? b.hp / b.maxHp : 1;
        b.waveNum = remoteWaveNum;
        b.wave = mpApi.generateBossWave(b.stage, lanes, ratio, remoteDanger, roomPin, remoteWaveNum);
        this._updateBossScreen(b.wave.factor, b.def.accentHex);
        if (bossObj.phase === 'preview') {
          this._setBossBeams([], false);
          this._updateBossLaneNumbers([]);
          b.phase = 'preview';
          b.phaseTimer = b.wave.previewSec;
        } else if (bossObj.phase === 'dodge') {
          this._setBossBeams([], false);
          this._updateBossLaneNumbers(b.wave.laneNumbers);
          b.phase = 'dodge';
          b.phaseTimer = b.wave.dodgeSec;
        }
      } else if (remoteWaveNum === b.waveNum && curDangerSig !== remoteDangerSig && b.phase === 'preview') {
        // Reconcile dangerLanes strictly during 'preview' before lane numbers appear!
        const ratio = b.maxHp > 0 ? b.hp / b.maxHp : 1;
        b.wave = mpApi.generateBossWave(b.stage, lanes, ratio, remoteDanger, roomPin, remoteWaveNum);
        this._updateBossScreen(b.wave.factor, b.def.accentHex);
      }

      // Trigger remote 'beam' AT MOST ONCE per waveNum (fixes the 3x consecutive beam bug permanently!)
      if (
        bossObj.phase === 'beam' &&
        b.phase !== 'barrage' &&
        remoteWaveNum === b.waveNum &&
        (b.firedBeamWaveNum || 0) < remoteWaveNum
      ) {
        b.firedBeamWaveNum = remoteWaveNum;
        b.phase = 'beam';
        b.phaseTimer = b.wave.beamSec;
        b.beamHitChecked = false;
        this._setBossCannonCharge(0, false);
        this._setBossBeams(b.wave.dangerLanes, true);
        if (audio.playBossLaser) audio.playBossLaser(b.stage);
        if (this.cb.onMpBossBeamGlare) this.cb.onMpBossBeamGlare(b.stage, b.wave.beamSec);
        if (this.boomLight) {
          this.boomLight.position.set(0, 4.0, -8.0);
          this.boomLight.color.setHex(b.def.beamHex || 0x38bdf8);
          this.boomLight.intensity = 18.0;
          this.boomLightLife = b.wave.beamSec || 1.25;
        }
        this.shakeTime = Math.max(this.shakeTime, b.stage >= 3 ? 0.72 : 0.48);
        this.shakeMag = Math.max(this.shakeMag, b.stage >= 3 ? 0.85 : 0.58);
      }
      this._emitBossUi();
    }

    fireBossBeamNow() {
      const b = this.mpBoss;
      if (!b || !b.active || b.defeating) return;
      b.firedBeamWaveNum = b.waveNum;
      b.phase = 'beam';
      b.phaseTimer = b.wave.beamSec || 1.4;
      b.beamHitChecked = true; // Visual demo helper — don't knock out pilot instantly
      this._setBossCannonCharge(0, false);
      this._updateBossLaneNumbers(b.wave.laneNumbers);
      this._setBossBeams(b.wave.dangerLanes, true);
      this.bossBeamDim = 0.78;
      if (this.cb.onMpBossBeamGlare) this.cb.onMpBossBeamGlare(b.stage, b.phaseTimer);
      this._emitBossUi();
    }

    _emitBossUi() {
      if (!this.cb.onMpBossUi) return;
      if (!this.mpBoss || !this.mpBoss.active) {
        this.cb.onMpBossUi(null);
        return;
      }
      const b = this.mpBoss;
      this.cb.onMpBossUi({
        stage: b.stage,
        name: b.def.name,
        title: b.def.title || '',
        beamDamage: b.def.beamDamage || 1,
        hp: Math.ceil(b.hp),
        maxHp: b.maxHp,
        phase: b.phase,
        factor: b.wave ? b.wave.factor : 2,
        timer: Math.max(0, b.phaseTimer),
      });
    }

    _triggerBossDefeat() {
      if (!this.mpBoss || this.mpBoss.defeating) return;
      const b = this.mpBoss;
      b.defeating = true;
      b.active = false;
      this.mpPaused = true;
      const stage = b.stage;
      const z0 = b.enterZ || -27.5;

      this._setBossBeams([], false);
      this._updateBossLaneNumbers([]);
      this.clearHazardsForIntermission();
      if (audio.setBossEnrage) audio.setBossEnrage(false);
      if (audio.playBossDefeat) audio.playBossDefeat();
      else {
        audio.playMeteorBoom(true);
        audio.playTierUp();
      }
      // 5-wave staggered chain supernova explosions across the collapsing dreadnought!
      const blasts = [
        [0, -6.5, 2.5, z0 + 2.5],
        [220, 6.2, 2.9, z0 + 2.8],
        [440, -2.5, 4.2, z0 + 3.2],
        [680, 3.0, 2.1, z0 + 3.4],
        [940, 0.0, 3.4, z0 + 4.0],
      ];
      blasts.forEach(([delay, bx, by, bz], idx) => {
        setTimeout(() => {
          if (!this.bossGroup || !this.bossGroup.visible) return;
          this._spawnMeteorExplosion(bx, by, bz, true);
          this._spawnBurst(bx, by, bz + 0.8, idx >= 3 ? 0xffffff : 0xfbbf24, idx >= 3 ? 34 : 20, true);
          if (idx === 4) {
            this._spawnBurst(0, 3.2, z0 + 4.2, 0xfef08a, 42, true);
            if (b.mesh) b.mesh.visible = false;
          }
          this.shakeTime = Math.max(this.shakeTime, 0.42);
          this.shakeMag = Math.max(this.shakeMag, idx >= 3 ? 0.9 : 0.55);
          if (this.boomLight) {
            this.boomLight.position.set(bx, by, bz + 2.0);
            this.boomLight.color.setHex(idx >= 3 ? 0xffffff : 0xfb923c);
            this.boomLight.intensity = idx >= 3 ? 16.0 : 10.5;
            this.boomLightLife = 0.36;
          }
        }, delay);
      });

      // v21.0: Defeating ANY Boss restores +1 Shield to ALL & REVIVES Assisting Drones back to Custom Starship!
      if (this.mpRole !== 'teacher' && !this.mpEliminated) {
        if (this.mpIsDrone) {
          this.mpIsDrone = false;
          this.droneLives = 1;
          this.droneFreezeTimer = 0;
          this.lives = 1;
          this.invulnTimer = 3.0;
          if (window.STARWARP_CUSTOM) {
            if (this.shipData && this.shipData.root) this.shipContainer.remove(this.shipData.root);
            this.shipData = window.STARWARP_CUSTOM.buildCustomShipMesh(this.customEquipped, this.houseTheme);
            this.shipContainer.add(this.shipData.root);
          }
          this.shipContainer.scale.set(1, 1, 1);
          if (this.cb.onMpDroneFreeze) this.cb.onMpDroneFreeze(0);
          if (this.cb.onMpPlayerSync) {
            this.cb.onMpPlayerSync({ lives: 1, drone: false, droneFrozen: false, alive: true, force: true });
          }
        } else {
          this.lives = Math.min(cfg.MAX_LIVES || 3, this.lives + 1);
          if (this.cb.onMpPlayerSync) {
            this.cb.onMpPlayerSync({ lives: this.lives, drone: false, alive: true, force: true });
          }
        }
      }

      if (this.cb.onFeedback) {
        this.cb.onFeedback({
          type: 'sector',
          scoreText: `${b.def.name} DEFEATED!`,
          subText: stage >= 3 ? 'VICTORY! +1 SHIELD · DRONES REVIVED!' : '+1 SHIELD · DRONES REVIVED!',
        });
      }
      this._emitHud();
      if (this.cb.onMpBossUi) this.cb.onMpBossUi(null);

      setTimeout(() => {
        if (!this.mpActive) return;
        this._clearMpBoss();
        if (stage < 3 && audio.startChallengeBgm) audio.startChallengeBgm();
        if (this.mpRole === 'teacher' && this.cb.onMpHostBossEnd) {
          this.cb.onMpHostBossEnd(stage);
        }
        if (this.cb.onMpBossDefeated) this.cb.onMpBossDefeated(stage);
      }, 1750);
    }

    _pickMostCrowdedLane(laneCount) {
      const lanes = Math.max(1, Number(laneCount) || 6);
      const counts = new Array(lanes).fill(0);
      let total = 0;
      if (this.mpPeers) {
        Object.values(this.mpPeers).forEach((p) => {
          if (!p || p.eliminated) return;
          const ln = Math.max(0, Math.min(lanes - 1, Number(p.lane) || 0));
          counts[ln] += p.alive ? 1 : 0.5;
          total += 1;
        });
      }
      if (total === 0 && this.mpRole !== 'teacher' && !this.mpEliminated) {
        return Math.max(0, Math.min(lanes - 1, Number(this.lane) || 0));
      }
      let maxC = 0;
      for (let i = 0; i < lanes; i++) {
        if (counts[i] > maxC) maxC = counts[i];
      }
      if (maxC <= 0) return null;
      const tied = [];
      for (let i = 0; i < lanes; i++) {
        if (counts[i] === maxC) tied.push(i);
      }
      return tied[Math.floor(Math.random() * tied.length)];
    }

    _updateMpBoss(dt) {
      if (!this.mpBoss) return;
      const b = this.mpBoss;
      if (b.defeating) {
        // Dramatic collapsing shudder while chain explosions erupt
        if (b.mesh && b.mesh.visible) {
          b.mesh.position.y -= dt * 1.45;
          b.mesh.position.x = (Math.random() - 0.5) * 0.65;
          b.mesh.rotation.z += dt * 0.22;
        }
        return;
      }
      if (!b.active) return;

      // Smooth dramatic entry glide + hovering menace + laser-hit recoil & micro-tilt!
      b.enterZ += (b.targetZ - b.enterZ) * Math.min(1, dt * 3.0);
      b.recoilZ = Math.max(0, (b.recoilZ || 0) - dt * 5.8);
      b.recoilRoll = (b.recoilRoll || 0) * Math.max(0, 1 - dt * 8.5);
      b.mesh.position.z = b.enterZ - b.recoilZ;
      b.mesh.position.x = b.damageTier >= 2 ? Math.sin(this.elapsed * 28) * 0.14 : 0;
      b.mesh.position.y = 0.25 + Math.sin(this.elapsed * (b.damageTier >= 2 ? 3.4 : 2.0)) * 0.45;
      b.mesh.rotation.z = b.recoilRoll;

      const spinBoost = b.damageTier >= 2 ? 1.55 : b.damageTier >= 1 ? 1.25 : 1.0;
      if (b.spinParts && b.spinParts.length) {
        b.spinParts.forEach((sp) => {
          sp.mesh.rotation[sp.axis] += dt * sp.speed * spinBoost;
        });
      }

      // Progressive battle damage VFX (sparks, fireballs & billowing smoke plumes!)
      if (b.damageTier >= 1) {
        b.dmgFxTimer = (b.dmgFxTimer || 0) - dt;
        if (b.dmgFxTimer <= 0) {
          const critical = b.damageTier >= 2;
          b.dmgFxTimer = critical ? 0.16 : 0.34;
          const sx = (Math.random() - 0.5) * 14.0;
          const sy = 1.6 + Math.random() * 3.6;
          const sz = b.enterZ + 2.4 + Math.random() * 1.4;
          // Dark smoke / soot burst + orange embers + electric cyan/crimson spark arc
          this._spawnBurst(sx, sy, sz, 0x1e293b, critical ? 6 : 4, false);
          this._spawnBurst(sx, sy, sz + 0.3, critical ? 0xf43f5e : 0xfb923c, critical ? 8 : 5, true);
          if (critical || Math.random() < 0.45) {
            this._spawnBurst(sx + (Math.random() - 0.5) * 1.2, sy, sz + 0.4, 0xfef08a, 5, true);
          }
        }
      }

      // Pulse lane energy runes smoothly
      if (b.numGroup && b.numGroup.children.length) {
        b.numGroup.children.forEach((pad, idx) => {
          const ud = pad.userData;
          if (!ud) return;
          const p = 0.94 + Math.sin(this.elapsed * 6.0 + idx * 0.8) * 0.08;
          if (ud.disc) ud.disc.scale.set(p, p, 1);
          if (ud.ring) {
            const rp = 0.88 + Math.sin(this.elapsed * 4.5 + idx) * 0.16;
            ud.ring.scale.set(rp, rp, 1);
            ud.ring.material.opacity = 0.35 + Math.sin(this.elapsed * 6.0 + idx) * 0.22;
          }
        });
      }

      // Animate scrolling lightning sheath & spinning helical arcs on active laser beams!
      if (b.beamTex && b.phase === 'beam') {
        b.beamTex.offset.y -= dt * 5.6;
        b.beamTex.offset.x += dt * 0.8;
      }
      if (b.beamGroup && b.beamGroup.children.length) {
        b.beamGroup.children.forEach((laneBeam) => {
          const ud = laneBeam.userData;
          if (!ud) return;
          const pulse = 0.86 + Math.sin(this.elapsed * 32 + ud.seed) * 0.18;
          if (ud.core) ud.core.scale.set(pulse, 1, pulse);
          if (ud.sheath) ud.sheath.scale.set(pulse * 1.05, 1, pulse * 1.05);
          if (ud.halo) ud.halo.scale.set(0.95 + Math.sin(this.elapsed * 20 + ud.seed) * 0.14, 1, 0.95 + Math.sin(this.elapsed * 20 + ud.seed) * 0.14);
          if (ud.helixGrp) ud.helixGrp.rotation.z += dt * 11.5;
          if (ud.muzzle) ud.muzzle.scale.set(0.9 + Math.sin(this.elapsed * 24) * 0.22, 0.9 + Math.sin(this.elapsed * 24) * 0.22, 1);
          if (ud.impact) {
            const ip = 0.8 + ((this.elapsed * 3.8 + ud.seed) % 1) * 0.9;
            ud.impact.scale.set(ip, ip, 1);
            ud.impact.material.opacity = Math.max(0.12, 1 - ((this.elapsed * 3.8 + ud.seed) % 1));
          }
        });
      }

      // Full-body armor hit flash + pulsing crimson overheat glow when damaged/critical!
      if (b.hitFlash > 0) {
        b.hitFlash = Math.max(0, b.hitFlash - dt);
        b.hullMat.emissive.setHex(0xffffff);
        b.hullMat.emissiveIntensity = 0.48;
        if (b.darkMat) {
          b.darkMat.emissive.setHex(0xfbbf24);
          b.darkMat.emissiveIntensity = 0.22;
        }
        if (b.trimMat) {
          b.trimMat.emissive.setHex(0xffffff);
          b.trimMat.emissiveIntensity = 0.65;
        }
      } else if (b.damageTier >= 2) {
        const pulse = 0.22 + (0.5 + 0.5 * Math.sin(this.elapsed * 14)) * 0.34;
        b.hullMat.emissive.setHex(0xef4444);
        b.hullMat.emissiveIntensity = pulse;
        if (b.darkMat) {
          b.darkMat.emissive.setHex(0x991b1b);
          b.darkMat.emissiveIntensity = pulse * 0.6;
        }
        if (b.trimMat) {
          b.trimMat.emissive.setHex(0xf97316);
          b.trimMat.emissiveIntensity = 0.42 + pulse * 0.6;
        }
      } else if (b.damageTier === 1) {
        const pulse = 0.12 + (0.5 + 0.5 * Math.sin(this.elapsed * 7)) * 0.16;
        b.hullMat.emissive.setHex(0xf97316);
        b.hullMat.emissiveIntensity = pulse;
        if (b.darkMat) b.darkMat.emissiveIntensity = 0;
        if (b.trimMat) {
          b.trimMat.emissive.setHex(b.def.secondaryHex || b.def.accentHex);
          b.trimMat.emissiveIntensity = 0.34;
        }
      } else {
        b.hullMat.emissive.setHex(b.def.accentHex);
        b.hullMat.emissiveIntensity = 0.08;
        if (b.darkMat) b.darkMat.emissiveIntensity = 0;
        if (b.trimMat) {
          b.trimMat.emissive.setHex(b.def.secondaryHex || b.def.accentHex);
          b.trimMat.emissiveIntensity = 0.32;
        }
      }

      if (this.intro && this.intro.active) return;

      // Decay Big Zam cannon muzzle flashes every frame
      if (b.chargeCannons && b.chargeCannons.length) {
        b.chargeCannons.forEach((cn) => {
          if (cn.flashTimer > 0) cn.flashTimer = Math.max(0, cn.flashTimer - dt);
        });
      }

      // v28.0: Energy Shield Dome visible & pulsing ONLY during Meteor Barrage (100% Boss immunity!)
      if (b.shieldDome) {
        const shieldOn = b.phase === 'barrage';
        b.shieldDome.visible = shieldOn;
        if (b.shieldFlash > 0) b.shieldFlash = Math.max(0, b.shieldFlash - dt);
        if (shieldOn) {
          const ud = b.shieldDome.userData || {};
          const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 9.0);
          const flashBoost = b.shieldFlash > 0 ? (b.shieldFlash / 0.22) * 0.42 : 0;
          if (ud.shieldMat) {
            ud.shieldMat.opacity = Math.min(0.85, 0.2 + pulse * 0.1 + flashBoost);
            ud.shieldMat.color.setHex(b.shieldFlash > 0.08 ? 0xfef08a : 0x38bdf8);
          }
          if (ud.shieldWireMat) {
            ud.shieldWireMat.opacity = Math.min(0.95, 0.34 + pulse * 0.14 + flashBoost);
            ud.shieldWireMat.color.setHex(b.shieldFlash > 0.08 ? 0xffffff : 0x7dd3fc);
          }
          if (ud.domeWire) {
            ud.domeWire.rotation.y += dt * 0.55;
          }
          const s = 1.0 + Math.sin(this.elapsed * 6.5) * 0.02 + (b.shieldFlash > 0 ? 0.025 : 0);
          b.shieldDome.scale.setScalar(s);
        }
      }

      // Full-lane charging effect across ALL Big Zam cannons during 'dodge' (zero spoiler!)
      if (b.phase === 'dodge') {
        const dur = Math.max(0.5, (b.wave && b.wave.dodgeSec) || 3.5);
        const prog = Math.max(0, Math.min(1, 1 - b.phaseTimer / dur));
        this._setBossCannonCharge(prog, true);
      } else {
        this._setBossCannonCharge(0, false);
      }

      b.phaseTimer -= dt;
      if (b.phase === 'barrage') {
        b.barrageTick -= dt;
        if (b.barrageTick <= 0 && b.phaseTimer > 0.3) {
          b.barrageTick += b.stage >= 2 ? 1.45 : 1.25; // v38.0: C1 2 rocks/1.25s; C2 2 mixed/1.45s; C3 3 fireballs/1.45s
          this._spawnBossBarrageMeteor();
        }
        if (b.phaseTimer <= 0) {
          b.phase = 'cooldown';
          b.phaseTimer = 1.6;
          if (this.mpRole === 'teacher' && this.cb.onMpHostBossSync) {
            this.cb.onMpHostBossSync({
              stage: b.stage,
              laneCount: b.stage >= 3 ? 7 : 6,
              waveNum: b.waveNum,
              phase: 'cooldown',
              hp: Math.ceil(b.hp),
            });
          }
        }
      } else if (b.phase === 'preview' && b.phaseTimer <= 0) {
        b.phase = 'dodge';
        b.phaseTimer = b.wave.dodgeSec;
        this._updateBossLaneNumbers(b.wave.laneNumbers);
        if (audio.playBossCharge) audio.playBossCharge(b.stage, b.wave.dodgeSec);
        else audio.playTap();
        if (this.mpRole === 'teacher' && this.cb.onMpHostBossSync) {
          this.cb.onMpHostBossSync({
            stage: b.stage,
            laneCount: b.stage >= 3 ? 7 : 6,
            waveNum: b.waveNum,
            dangerLanes: b.wave.dangerLanes,
            phase: 'dodge',
            hp: Math.ceil(b.hp),
          });
        }
      } else if (b.phase === 'dodge' && b.phaseTimer <= 0) {
        if ((b.firedBeamWaveNum || 0) >= b.waveNum) {
          b.phase = 'cooldown';
          b.phaseTimer = b.wave.cooldownSec;
        } else {
          b.firedBeamWaveNum = b.waveNum;
          b.phase = 'beam';
          b.phaseTimer = b.wave.beamSec;
          b.beamHitChecked = false;
          this._setBossCannonCharge(0, false);
          this._setBossBeams(b.wave.dangerLanes, true);
          if (audio.playBossLaser) audio.playBossLaser(b.stage);
          else audio.playMeteorBoom(true);
          if (this.cb.onMpBossBeamGlare) this.cb.onMpBossBeamGlare(b.stage, b.wave.beamSec);
          if (this.mpRole === 'teacher' && this.cb.onMpHostBossSync) {
            this.cb.onMpHostBossSync({
              stage: b.stage,
              laneCount: b.stage >= 3 ? 7 : 6,
              waveNum: b.waveNum,
              dangerLanes: b.wave.dangerLanes,
              phase: 'beam',
              hp: Math.ceil(b.hp),
            });
          }
          if (this.boomLight) {
            this.boomLight.position.set(0, 4.0, -8.0);
            this.boomLight.color.setHex(b.def.beamHex || 0x38bdf8);
            this.boomLight.intensity = 18.0;
            this.boomLightLife = b.wave.beamSec || 1.25;
          }
          this.shakeTime = Math.max(this.shakeTime, b.stage >= 3 ? 0.72 : 0.48);
          this.shakeMag = Math.max(this.shakeMag, b.stage >= 3 ? 0.85 : 0.58);
        }
      } else if (b.phase === 'beam') {
        if (
          !b.beamHitChecked &&
          this.mpRole !== 'teacher' &&
          !this.mpEliminated &&
          b.wave.dangerLanes.includes(this.lane)
        ) {
          b.beamHitChecked = true;
          this._handleShieldLoss(
            `${b.wave.laneNumbers[this.lane]} IS A MULTIPLE OF ${b.wave.factor}!`,
            b.def.beamDamage || 1
          );
        }
        if (b.phaseTimer <= 0) {
          this._setBossBeams([], false);
          this._updateBossLaneNumbers([]);
          if (this.cb.onMpBossBeamGlare) this.cb.onMpBossBeamGlare(0, 0);
          b.phase = 'cooldown';
          b.phaseTimer = b.wave.cooldownSec;
          if (this.mpRole === 'teacher' && this.cb.onMpHostBossSync) {
            this.cb.onMpHostBossSync({
              stage: b.stage,
              laneCount: b.stage >= 3 ? 7 : 6,
              waveNum: b.waveNum,
              phase: 'cooldown',
              hp: Math.ceil(b.hp),
            });
          }
        }
      } else if (b.phase === 'cooldown' && b.phaseTimer <= 0) {
        const mpApi = window.STARWARP_MP;
        const ratio = b.maxHp > 0 ? b.hp / b.maxHp : 1;
        const lanes = b.stage >= 3 ? 7 : 6;
        const roomPin = String(this.mpRoomPin || (mpApi && mpApi.client && mpApi.client.pin) || '').trim();
        // v40.0 hidden crowd-targeting rule: find the lane where most players dodged & target it!
        const crowdedLane = this._pickMostCrowdedLane ? this._pickMostCrowdedLane(lanes) : null;
        b.waveNum = (Number(b.waveNum) || 1) + 1;
        b.wave = mpApi
          ? mpApi.generateBossWave(b.stage, lanes, ratio, null, roomPin, b.waveNum, crowdedLane)
          : b.wave;
        b.phase = 'preview';
        b.phaseTimer = b.wave.previewSec;
        this._updateBossScreen(b.wave.factor, b.def.accentHex);
        if (this.mpRole === 'teacher' && this.cb.onMpHostBossSync) {
          // v30.0: Broadcast stage + laneCount + waveNum + dangerLanes (NO factor/laneNumbers!)
          this.cb.onMpHostBossSync({
            stage: b.stage,
            laneCount: lanes,
            waveNum: b.waveNum,
            dangerLanes: b.wave.dangerLanes,
            phase: 'preview',
            hp: Math.ceil(b.hp),
          });
        }
      }
      // v29.0: Smooth Street Fighter Super-style screen dim while Boss laser beams are active!
      const dimTarget = b.phase === 'beam' && !b.defeating ? 0.78 : 0.0;
      const dimRate = dimTarget > this.bossBeamDim ? 14.0 : 5.5;
      this.bossBeamDim += (dimTarget - this.bossBeamDim) * Math.min(1, dt * dimRate);
      if (this.bossBeamDim < 0.004 && dimTarget === 0) this.bossBeamDim = 0;
      this._emitBossUi();
    }

    _startLoop() {
      const tick = (now) => {
        this.rafId = requestAnimationFrame(tick);
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
        this.lastFrame = now;
        if (!(this.tutorialPaused && this.mode === 'playing')) {
          this.elapsed += dt;
          this._updateShip(dt);
          this._updateMpPeers(dt);
          this._updateLightspeed(dt);
          this._updateLasersAndMeteors(dt);
          this._updateMpBoss(dt);
          this._updateEnvironment(dt);
          this._updateWave(dt);
          this._updateCamera(dt);
        }

        // v29.0: When Boss fires laser beams, hide beams during the main pass so they render ultra-bright
        // ABOVE the Street Fighter Super-style dimmed backdrop!
        const beamGrp =
          this.mpBoss && this.mpBoss.beamGroup && this.bossBeamDim > 0.01 && this.mode === 'playing'
            ? this.mpBoss.beamGroup
            : null;
        if (beamGrp) beamGrp.visible = false;

        // Main scene pass
        this.renderer.setRenderTarget(null);
        this.renderer.clear();
        this.renderer.render(this.scene, this.camera);

        // Offscreen Ghost RenderTarget pass (Students ONLY):
        // Renders ALL classmates' ships SOLID into ghostRT, then composites ONE flat quad at
        // EXACTLY 30% opacity (70% transparent) so overlapping ships NEVER become opaque!
        if (this.mpActive && this.mpRole === 'student' && this.ghostRT && Object.keys(this.mpPeers || {}).length > 0 && this.mode === 'playing') {
          this.renderer.setRenderTarget(this.ghostRT);
          this.renderer.setClearAlpha(0);
          this.renderer.clear(true, true, false);
          this.renderer.render(this.ghostScene, this.camera);
          this.renderer.setRenderTarget(null);
          this.renderer.setClearAlpha(1);
          this.renderer.clearDepth();
          this.renderer.render(this.ghostOrthoScene, this.ghostOrthoCam);
        }

        // Street Fighter Super-style dim scrim + blazing isolated laser beam pass!
        if (this.bossBeamDim > 0.01 && this.beamDimScene && this.beamDimMat && this.mode === 'playing') {
          this.beamDimMat.opacity = this.bossBeamDim;
          this.renderer.clearDepth();
          this.renderer.render(this.beamDimScene, this.ghostOrthoCam);
          if (beamGrp) {
            const origParent = beamGrp.parent;
            beamGrp.visible = true;
            this.beamSoloScene.add(beamGrp);
            this.renderer.clearDepth();
            this.renderer.render(this.beamSoloScene, this.camera);
            if (origParent) origParent.add(beamGrp);
          }
        } else if (beamGrp) {
          beamGrp.visible = true;
        }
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
