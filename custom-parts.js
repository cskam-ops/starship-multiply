/**
 * Starship Multiply: Galaxy Run — v19.0 Modular Custom Bay (88 High-Detail Aerospace Parts + First-Clear Drops)
 *
 * 4 Slots × 22 Parts (8 Common, 6 Rare, 5 Epic, 3 Legendary) = 88 textured satin-matte 3D parts!
 * Stored permanently per student at Firebase RTDB: /inventory/{sanitizedStudentId}
 * (Free Spark Plan: ~1.8 KB/student -> 1,000 students = ~1.8 MB out of 1,000 MB free limit!)
 */
(function () {
  const SLOTS = ['hull', 'wings', 'engine', 'aura'];

  const RARITY_META = {
    common: { key: 'common', label: 'COMMON', color: '#38bdf8', hex: 0x38bdf8, bg: 'rgba(14,116,144,0.28)', border: '#38bdf8', dustValue: 15, craftCost: 60 },
    rare: { key: 'rare', label: 'RARE', color: '#c084fc', hex: 0xc084fc, bg: 'rgba(126,34,206,0.32)', border: '#c084fc', dustValue: 35, craftCost: 140 },
    epic: { key: 'epic', label: 'EPIC', color: '#fbbf24', hex: 0xfbbf24, bg: 'rgba(180,83,9,0.35)', border: '#fbbf24', dustValue: 80, craftCost: 320 },
    legendary: { key: 'legendary', label: 'LEGENDARY', color: '#fde047', hex: 0xfde047, bg: 'linear-gradient(135deg, rgba(234,179,8,0.35), rgba(217,70,239,0.32), rgba(34,211,238,0.32))', border: '#f472b6', dustValue: 200, craftCost: 700 },
  };

  const PARTS = [
    // ---- HULL (23: 9 Common, 6 Rare, 5 Epic, 3 Legendary) ----
    { id: 'hull_c1', slot: 'hull', rarity: 'common', name: 'Scout Dart' },
    { id: 'hull_c2', slot: 'hull', rarity: 'common', name: 'Twin Rail' },
    { id: 'hull_c3', slot: 'hull', rarity: 'common', name: 'Flat Wedge' },
    { id: 'hull_c4', slot: 'hull', rarity: 'common', name: 'Box Courier' },
    { id: 'hull_c5', slot: 'hull', rarity: 'common', name: 'Needle Nose' },
    { id: 'hull_c6', slot: 'hull', rarity: 'common', name: 'Arrowhead' },
    { id: 'hull_c7', slot: 'hull', rarity: 'common', name: 'Tri-Hull' },
    { id: 'hull_c8', slot: 'hull', rarity: 'common', name: 'Stealth Wedge' },
    { id: 'hull_c9', slot: 'hull', rarity: 'common', name: 'Sky Interceptor' },
    { id: 'hull_r1', slot: 'hull', rarity: 'rare', name: 'Viper Fang' },
    { id: 'hull_r2', slot: 'hull', rarity: 'rare', name: 'Shield Bastion' },
    { id: 'hull_r3', slot: 'hull', rarity: 'rare', name: 'Talon Mk.II' },
    { id: 'hull_r4', slot: 'hull', rarity: 'rare', name: 'Hammerhead' },
    { id: 'hull_r5', slot: 'hull', rarity: 'rare', name: 'Manta Strike' },
    { id: 'hull_r6', slot: 'hull', rarity: 'rare', name: 'Dual Pike' },
    { id: 'hull_e1', slot: 'hull', rarity: 'epic', name: 'Nova Dreadnought' },
    { id: 'hull_e2', slot: 'hull', rarity: 'epic', name: 'Eclipse Blade' },
    { id: 'hull_e3', slot: 'hull', rarity: 'epic', name: 'Sovereign Lance' },
    { id: 'hull_e4', slot: 'hull', rarity: 'epic', name: 'Aegis Citadel' },
    { id: 'hull_e5', slot: 'hull', rarity: 'epic', name: 'Valkyrie Spear' },
    { id: 'hull_l1', slot: 'hull', rarity: 'legendary', name: 'Celestial Phoenix' },
    { id: 'hull_l2', slot: 'hull', rarity: 'legendary', name: 'Void Leviathan' },
    { id: 'hull_l3', slot: 'hull', rarity: 'legendary', name: 'Solaris Emperor' },

    // ---- WINGS (23: 9 Common, 6 Rare, 5 Epic, 3 Legendary) ----
    { id: 'wings_c1', slot: 'wings', rarity: 'common', name: 'Straight Fins' },
    { id: 'wings_c2', slot: 'wings', rarity: 'common', name: 'Stub Deltas' },
    { id: 'wings_c3', slot: 'wings', rarity: 'common', name: 'Swept Blades' },
    { id: 'wings_c4', slot: 'wings', rarity: 'common', name: 'Twin Tabs' },
    { id: 'wings_c5', slot: 'wings', rarity: 'common', name: 'Bat-Fork Delta' },
    { id: 'wings_c6', slot: 'wings', rarity: 'common', name: 'Clipped Arrows' },
    { id: 'wings_c7', slot: 'wings', rarity: 'common', name: 'Twin Fins' },
    { id: 'wings_c8', slot: 'wings', rarity: 'common', name: 'Valkyrie Twin-Pod' },
    { id: 'wings_c9', slot: 'wings', rarity: 'common', name: 'Delta Canards' },
    { id: 'wings_r1', slot: 'wings', rarity: 'rare', name: 'Raptor Sweep' },
    { id: 'wings_r2', slot: 'wings', rarity: 'rare', name: 'Stealth Twin-Intake' },
    { id: 'wings_r3', slot: 'wings', rarity: 'rare', name: 'Armored Gull' },
    { id: 'wings_r4', slot: 'wings', rarity: 'rare', name: 'Forward Scythes' },
    { id: 'wings_r5', slot: 'wings', rarity: 'rare', name: 'SpaceShipTwo Booms' },
    { id: 'wings_r6', slot: 'wings', rarity: 'rare', name: 'Hammerhead Quad-Jet' },
    { id: 'wings_e1', slot: 'wings', rarity: 'epic', name: 'X-Vanguard Quad' },
    { id: 'wings_e2', slot: 'wings', rarity: 'epic', name: 'Crescent Arc' },
    { id: 'wings_e3', slot: 'wings', rarity: 'epic', name: 'Valkyrie Tri-Fins' },
    { id: 'wings_e4', slot: 'wings', rarity: 'epic', name: 'Twin-Boom Gunship' },
    { id: 'wings_e5', slot: 'wings', rarity: 'epic', name: 'Solar Flare Arcs' },
    { id: 'wings_l1', slot: 'wings', rarity: 'legendary', name: 'Lightning Blade Wings' },
    { id: 'wings_l2', slot: 'wings', rarity: 'legendary', name: 'Prismatic Crown' },
    { id: 'wings_l3', slot: 'wings', rarity: 'legendary', name: 'Solar Halo Wings' },

    // ---- ENGINE (23: 9 Common, 6 Rare, 5 Epic, 3 Legendary) ----
    { id: 'engine_c1', slot: 'engine', rarity: 'common', name: 'Single Jet' },
    { id: 'engine_c2', slot: 'engine', rarity: 'common', name: 'Twin Nozzles' },
    { id: 'engine_c3', slot: 'engine', rarity: 'common', name: 'Box Vent' },
    { id: 'engine_c4', slot: 'engine', rarity: 'common', name: 'Wide Exhaust' },
    { id: 'engine_c5', slot: 'engine', rarity: 'common', name: 'Dual Micro' },
    { id: 'engine_c6', slot: 'engine', rarity: 'common', name: 'Tri-Cowl Main' },
    { id: 'engine_c7', slot: 'engine', rarity: 'common', name: 'Side Thrusters' },
    { id: 'engine_c8', slot: 'engine', rarity: 'common', name: 'Stealth Vent Twin' },
    { id: 'engine_c9', slot: 'engine', rarity: 'common', name: 'Dual Slit Drive' },
    { id: 'engine_r1', slot: 'engine', rarity: 'rare', name: 'Triple Ion' },
    { id: 'engine_r2', slot: 'engine', rarity: 'rare', name: 'Vector Pods' },
    { id: 'engine_r3', slot: 'engine', rarity: 'rare', name: 'Turbo Ring' },
    { id: 'engine_r4', slot: 'engine', rarity: 'rare', name: 'VTOL Twin-Drum' },
    { id: 'engine_r5', slot: 'engine', rarity: 'rare', name: 'Tri-Ring Array' },
    { id: 'engine_r6', slot: 'engine', rarity: 'rare', name: 'Quad-Pod T-Tail' },
    { id: 'engine_e1', slot: 'engine', rarity: 'epic', name: 'Quad Nova Drive' },
    { id: 'engine_e2', slot: 'engine', rarity: 'epic', name: 'Plasma Tri-Core' },
    { id: 'engine_e3', slot: 'engine', rarity: 'epic', name: 'Chrono Ring Array' },
    { id: 'engine_e4', slot: 'engine', rarity: 'epic', name: 'Twin-Boom Burners' },
    { id: 'engine_e5', slot: 'engine', rarity: 'epic', name: 'Chrome Tail-Boom' },
    { id: 'engine_l1', slot: 'engine', rarity: 'legendary', name: 'Penta Hyperdrive' },
    { id: 'engine_l2', slot: 'engine', rarity: 'legendary', name: 'Infinity Halo Drive' },
    { id: 'engine_l3', slot: 'engine', rarity: 'legendary', name: 'Supernova Throne' },

    // ---- AURA / POD (23: 9 Common, 6 Rare, 5 Epic, 3 Legendary) ----
    { id: 'aura_c1', slot: 'aura', rarity: 'common', name: 'Nav Beacon' },
    { id: 'aura_c2', slot: 'aura', rarity: 'common', name: 'Twin Blasters' },
    { id: 'aura_c3', slot: 'aura', rarity: 'common', name: 'Fin Antenna' },
    { id: 'aura_c4', slot: 'aura', rarity: 'common', name: 'Nose Sensor' },
    { id: 'aura_c5', slot: 'aura', rarity: 'common', name: 'Side Pods' },
    { id: 'aura_c6', slot: 'aura', rarity: 'common', name: 'Micro Missiles' },
    { id: 'aura_c7', slot: 'aura', rarity: 'common', name: 'Dual Radar' },
    { id: 'aura_c8', slot: 'aura', rarity: 'common', name: 'Twin Spoilers' },
    { id: 'aura_c9', slot: 'aura', rarity: 'common', name: 'Tail Stabilizer' },
    { id: 'aura_r1', slot: 'aura', rarity: 'rare', name: 'Energy Halo' },
    { id: 'aura_r2', slot: 'aura', rarity: 'rare', name: 'Dorsal Railgun' },
    { id: 'aura_r3', slot: 'aura', rarity: 'rare', name: 'Twin Orbitals' },
    { id: 'aura_r4', slot: 'aura', rarity: 'rare', name: 'Flux Crest' },
    { id: 'aura_r5', slot: 'aura', rarity: 'rare', name: 'Tri-Shield Orbs' },
    { id: 'aura_r6', slot: 'aura', rarity: 'rare', name: 'Shoulder Cannons' },
    { id: 'aura_e1', slot: 'aura', rarity: 'epic', name: 'Dual Gyro Rings' },
    { id: 'aura_e2', slot: 'aura', rarity: 'epic', name: 'Starfire Crystals' },
    { id: 'aura_e3', slot: 'aura', rarity: 'epic', name: 'Golden Crown Core' },
    { id: 'aura_e4', slot: 'aura', rarity: 'epic', name: 'Arc Reactor Spine' },
    { id: 'aura_e5', slot: 'aura', rarity: 'epic', name: 'Hyper-Wings Crest' },
    { id: 'aura_l1', slot: 'aura', rarity: 'legendary', name: 'Prismatic Trinity' },
    { id: 'aura_l2', slot: 'aura', rarity: 'legendary', name: 'Singularity Drones' },
    { id: 'aura_l3', slot: 'aura', rarity: 'legendary', name: 'Celestial Orrery' },
  ];

  const PART_MAP = {};
  const PARTS_BY_SLOT = { hull: [], wings: [], engine: [], aura: [] };
  const PARTS_BY_RARITY = { common: [], rare: [], epic: [], legendary: [] };
  PARTS.forEach((p) => {
    PART_MAP[p.id] = p;
    PARTS_BY_SLOT[p.slot].push(p);
    PARTS_BY_RARITY[p.rarity].push(p);
  });

  const DEFAULT_EQUIPPED = { hull: 'hull_c1', wings: 'wings_c1', engine: 'engine_c1', aura: 'aura_c1' };
  const STARTER_OWNED = ['hull_c1', 'wings_c1', 'engine_c1', 'aura_c1'];
  const DEFAULT_COLORS = { all: null, hull: null, wings: null, engine: null, aura: null };
  const SKIN_COLOR_PALETTE = [
    { hex: null, label: 'HOUSE' },
    { hex: '#ef4444', label: 'Crimson' },
    { hex: '#f97316', label: 'Sunset' },
    { hex: '#fbbf24', label: 'Gold' },
    { hex: '#22c55e', label: 'Emerald' },
    { hex: '#14b8a6', label: 'Teal' },
    { hex: '#0ea5e9', label: 'Sky' },
    { hex: '#3b82f6', label: 'Cobalt' },
    { hex: '#8b5cf6', label: 'Violet' },
    { hex: '#ec4899', label: 'Magenta' },
    { hex: '#f1f5f9', label: 'Pearl' },
    { hex: '#64748b', label: 'Titanium' },
    { hex: '#1e293b', label: 'Stealth' },
  ];

  function _cleanHex(val) {
    if (!val || typeof val !== 'string') return null;
    const s = val.trim().toLowerCase();
    return /^#[0-9a-f]{6}$/.test(s) ? s : null;
  }

  function normalizeColors(raw) {
    const out = Object.assign({}, DEFAULT_COLORS);
    if (!raw || typeof raw !== 'object') return out;
    out.all = _cleanHex(raw.all);
    SLOTS.forEach((sl) => {
      out[sl] = _cleanHex(raw[sl]);
    });
    return out;
  }

  function hasAnyCustomColor(colors) {
    const c = normalizeColors(colors);
    return Boolean(c.all || c.hull || c.wings || c.engine || c.aura);
  }

  function snapshotEquipped(eq, colors) {
    const e = eq || DEFAULT_EQUIPPED;
    const snap = {
      hull: e.hull || 'hull_c1',
      wings: e.wings || 'wings_c1',
      engine: e.engine || 'engine_c1',
      aura: e.aura || 'aura_c1',
    };
    const norm = normalizeColors(colors || (eq && eq.colors));
    if (hasAnyCustomColor(norm)) {
      snap.colors = norm;
    }
    return snap;
  }

  function resolveSlotPalette(slot, colors, houseTheme) {
    const housePrimary = (houseTheme && houseTheme.primary) || '#38bdf8';
    const houseGlow = (houseTheme && houseTheme.glow) || '#38bdf8';
    const hpCol = new THREE.Color(housePrimary);
    const hgCol = new THREE.Color(houseGlow);
    // Blend House primary + House glow for metallic secondary accent (avoids off-hue leaks like TEACHER_THEME.accent yellow!)
    const hAccentCol = hpCol.clone().lerp(hgCol, 0.45);
    const houseAccent = '#' + hAccentCol.getHexString();
    const houseSecondary = '#' + hpCol.getHexString();
    const glowHex = '#' + hgCol.getHexString();
    const c = normalizeColors(colors);
    const pick = c[slot] || c.all || null;
    if (!pick) {
      return {
        primary: houseSecondary,
        secondary: houseAccent,
        accent: houseAccent,
        glow: glowHex,
        isCustom: false,
      };
    }
    const pCol = new THREE.Color(pick);
    // Strict 2-color system: Self-defined color (primary) + House color (secondary, accent, glow)
    return {
      primary: '#' + pCol.getHexString(),
      secondary: houseSecondary,
      accent: houseAccent,
      glow: glowHex,
      isCustom: true,
    };
  }

  function hashEquipped(eq, colors) {
    const e = eq || DEFAULT_EQUIPPED;
    const c = normalizeColors(colors || (eq && eq.colors));
    const cKey = hasAnyCustomColor(c)
      ? `|c:${c.all || '-'},${c.hull || '-'},${c.wings || '-'},${c.engine || '-'},${c.aura || '-'}`
      : '';
    return `${e.hull || 'hull_c1'}|${e.wings || 'wings_c1'}|${e.engine || 'engine_c1'}|${e.aura || 'aura_c1'}${cKey}`;
  }

  function sanitizeKey(raw) {
    return String(raw || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32) || 'guest';
  }

  function getTodayHk() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      const y = parts.find((p) => p.type === 'year').value;
      const m = parts.find((p) => p.type === 'month').value;
      const d = parts.find((p) => p.type === 'day').value;
      return `${y}-${m}-${d}`;
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  /**
   * Drop Odds EXACTLY per teacher specification:
   * - S4: 80% Epic / 20% Legendary (New Record -> 100% Legendary!)
   * - S3: 80% Rare / 20% Epic      (New Record -> 100% Epic!)
   * - S2: 80% Common / 20% Rare    (New Record -> 100% Rare!)
   * - S1 / Classic daily: 80% Common / 20% Rare (New Record -> 100% Rare!)
   */
  function computeDropRarity(sectorReached, isNewRecord) {
    const sec = Math.max(1, Math.min(4, Number(sectorReached) || 1));
    let stdTier = 'common';
    let rareTier = 'rare';
    if (sec >= 4) {
      stdTier = 'epic';
      rareTier = 'legendary';
    } else if (sec === 3) {
      stdTier = 'rare';
      rareTier = 'epic';
    } else {
      stdTier = 'common';
      rareTier = 'rare';
    }
    if (isNewRecord) return { rarity: rareTier, upgradedByPb: true };
    return { rarity: Math.random() < 0.2 ? rareTier : stdTier, upgradedByPb: false };
  }

  function rollPartByRarity(rarity, ownedSet) {
    const pool = PARTS_BY_RARITY[rarity] || PARTS_BY_RARITY.common;
    const unowned = pool.filter((p) => !ownedSet || !ownedSet.has(p.id));
    // Gentle bias (65%) toward unowned parts inside the rolled rarity so kids feel steady exciting progress!
    const pickPool = unowned.length > 0 && Math.random() < 0.65 ? unowned : pool;
    return pickPool[Math.floor(Math.random() * pickPool.length)];
  }

  // ---- Satin-matte textured aerospace materials (reusing ships.js riveted panel & bump maps!) ----
  function getSharedHullTex() {
    return window.STARWARP_SHIPS && window.STARWARP_SHIPS.getHullTexture
      ? window.STARWARP_SHIPS.getHullTexture()
      : null;
  }
  function getSharedHullBump() {
    return window.STARWARP_SHIPS && window.STARWARP_SHIPS.getHullBumpTexture
      ? window.STARWARP_SHIPS.getHullBumpTexture()
      : null;
  }

  function mHull(color, emissiveHex, emInt, useTex) {
    const applyTex = useTex !== false;
    const opts = {
      color,
      emissive: emissiveHex || 0x000000,
      emissiveIntensity: emInt ? Math.min(emInt, 0.045) : 0,
      shininess: 22,
      specular: 0x334155,
      flatShading: false,
    };
    if (applyTex) {
      const tex = getSharedHullTex();
      const bump = getSharedHullBump();
      if (tex) opts.map = tex;
      if (bump) {
        opts.bumpMap = bump;
        opts.bumpScale = 0.048;
      }
    }
    return new THREE.MeshPhongMaterial(opts);
  }
  function mMetal(color, useTex) {
    const cVal = color !== undefined ? color : 0x1e293b;
    const opts = {
      color: cVal,
      emissive: 0x050814,
      emissiveIntensity: 0.04,
      specular: 0x475569,
      shininess: 24,
      flatShading: !useTex,
    };
    if (useTex) {
      const tex = getSharedHullTex();
      const bump = getSharedHullBump();
      if (tex) opts.map = tex;
      if (bump) {
        opts.bumpMap = bump;
        opts.bumpScale = 0.042;
      }
    }
    const mat = new THREE.MeshPhongMaterial(opts);
    const hsl = {};
    mat.color.getHSL(hsl);
    if (hsl.l < 0.22) {
      mat.userData = { keepDark: true };
    }
    return mat;
  }
  function mGold(useTex) {
    const opts = {
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.14,
      specular: 0xfde68a,
      shininess: 28,
      flatShading: false,
    };
    if (useTex) {
      const tex = getSharedHullTex();
      const bump = getSharedHullBump();
      if (tex) opts.map = tex;
      if (bump) {
        opts.bumpMap = bump;
        opts.bumpScale = 0.036;
      }
    }
    return new THREE.MeshPhongMaterial(opts);
  }
  // Opaque neon glow trim (prevents transparent sorting artifacts on armor seams!)
  function mGlow(color) {
    return new THREE.MeshBasicMaterial({ color, transparent: false });
  }
  function mHolo(color, opacity) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: opacity !== undefined ? opacity : 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  // Cached luminous Energy Wing texture (white RGB + smooth feathered alpha streaks, tinted by House glow!)
  let _energyWingTex = null;
  function getEnergyWingTexture() {
    if (_energyWingTex) return _energyWingTex;
    if (typeof document === 'undefined') return null;
    try {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 160;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 256, 160);

      // Soft sweeping plasma base membrane fading smoothly from root (x=0) to trailing tips (x=256)
      const bg = ctx.createLinearGradient(0, 20, 240, 145);
      bg.addColorStop(0.0, 'rgba(255,255,255,0.92)');
      bg.addColorStop(0.32, 'rgba(255,255,255,0.52)');
      bg.addColorStop(0.75, 'rgba(255,255,255,0.16)');
      bg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(130, 2, 254, 48);
      ctx.quadraticCurveTo(190, 96, 232, 138);
      ctx.quadraticCurveTo(118, 128, 0, 86);
      ctx.closePath();
      ctx.fill();

      // Bright leading-edge energy spine
      const spine = ctx.createLinearGradient(0, 20, 250, 46);
      spine.addColorStop(0.0, 'rgba(255,255,255,1.0)');
      spine.addColorStop(0.55, 'rgba(255,255,255,0.85)');
      spine.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      ctx.strokeStyle = spine;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2, 22);
      ctx.quadraticCurveTo(126, 4, 248, 46);
      ctx.stroke();

      // 6 sculpted sweeping plasma feather wisps (transparent outer gaps for sleek energy look)
      for (let i = 0; i < 6; i++) {
        const y0 = 28 + i * 10.5;
        const lenX = 244 - i * 24;
        const yEnd = 48 + i * 17;
        const w = 13 - i * 1.15;
        const fg = ctx.createLinearGradient(0, y0, lenX, yEnd);
        fg.addColorStop(0.0, 'rgba(255,255,255,0.95)');
        fg.addColorStop(0.42, 'rgba(255,255,255,0.68)');
        fg.addColorStop(0.84, 'rgba(255,255,255,0.22)');
        fg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
        ctx.strokeStyle = fg;
        ctx.lineWidth = Math.max(3, w);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(2, y0);
        ctx.quadraticCurveTo(lenX * 0.56, y0 - 8 + i * 3.5, lenX, yEnd);
        ctx.stroke();
      }

      // Soft vertical edge feather mask so zero rectangular seams appear
      ctx.globalCompositeOperation = 'destination-in';
      const vm = ctx.createLinearGradient(0, 0, 0, 160);
      vm.addColorStop(0.0, 'rgba(255,255,255,0)');
      vm.addColorStop(0.1, 'rgba(255,255,255,1)');
      vm.addColorStop(0.82, 'rgba(255,255,255,0.9)');
      vm.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.fillStyle = vm;
      ctx.fillRect(0, 0, 256, 160);
      ctx.globalCompositeOperation = 'source-over';

      _energyWingTex = new THREE.CanvasTexture(c);
      _energyWingTex.needsUpdate = true;
    } catch (e) {
      _energyWingTex = null;
    }
    return _energyWingTex;
  }

  // Sweeping curved plasma Energy Wing mesh (arched 3D ribbon with tapered tips, strictly House-glow colored!)
  function addEnergyWingSail(parent, side, x, y, z, width, height, archZ, sweepY, rotX, rotZ, glowHex, opacity) {
    const segW = 8;
    const geo = new THREE.PlaneGeometry(width, height, segW, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      // Normalized 0 at wing root -> 1 at outer tip
      const u = (px + width * 0.5) / width;
      const curveBack = Math.pow(u, 1.35) * (archZ || 0.72);
      const curveUp = Math.sin(u * Math.PI * 0.72) * (sweepY || 0.24);
      const taper = 1.0 - Math.pow(u, 1.7) * 0.28;
      pos.setXYZ(i, u * width * side, py * taper + curveUp, curveBack);
    }
    geo.computeVertexNormals();
    const tex = getEnergyWingTexture();
    const mat = new THREE.MeshBasicMaterial({
      map: tex || null,
      color: glowHex,
      transparent: true,
      opacity: opacity !== undefined ? opacity : 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(side * x, y, z);
    mesh.rotation.x = rotX || -0.18;
    mesh.rotation.z = side * (rotZ || 0.14);
    parent.add(mesh);
    return mesh;
  }

  // Strict 2-color enforcement sweep: preserves ONLY Self-Defined primary, House secondary/accent/glow, and dark frame/glass/white-core!
  function enforceTwoColorGroup(group, pal, slotMats) {
    if (!group) return;
    const pMat = slotMats.pMat;
    const sMat = slotMats.sMat;
    const goldMat = slotMats.goldMat;
    const prismMat = slotMats.prismMat;
    const glowMat = slotMats.glowMat;
    const glowColor = new THREE.Color(pal.glow);
    const secColor = new THREE.Color(pal.secondary);
    const hsl = {};
    group.traverse((obj) => {
      if (!obj || !obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat || !mat.color) return;
        const ud = mat.userData || {};
        if (ud.keepDark || ud.keepGlass || ud.keepWhite) return;
        if (mat === pMat || mat === sMat || mat === goldMat || mat === prismMat || mat === glowMat) return;
        if (mat.isMeshBasicMaterial) {
          mat.color.copy(glowColor);
          return;
        }
        if (mat.isMeshPhongMaterial || mat.isMeshStandardMaterial || mat.isMeshLambertMaterial) {
          mat.color.getHSL(hsl);
          if (hsl.l < 0.18) return;
          mat.color.copy(secColor);
          if (mat.emissive) mat.emissive.copy(glowColor);
          if (mat.specular) mat.specular.setHex(0x334155);
        }
      });
    });
  }

  // ---- Shared Aerospace Micro-Builders (Omega-X craftsmanship!) ----
  function addFramedCockpit(parent, y, z, w, h, l, glowMat, trimMat) {
    const g = new THREE.Group();
    g.position.set(0, y, z);

    // Armored titanium/obsidian outer bezel frame
    const bezel = new THREE.Mesh(new THREE.SphereGeometry(0.47, 14, 10), trimMat);
    bezel.scale.set(w * 1.12, h * 0.65, l * 1.14);
    bezel.position.set(0, -0.05, 0.03);
    g.add(bezel);

    // Deep glossy dark canopy dome
    const glassMat = new THREE.MeshPhongMaterial({
      color: 0x090d16,
      emissive: 0x000000,
      emissiveIntensity: 0,
      specular: 0xe2e8f0,
      shininess: 48,
    });
    glassMat.userData = { keepGlass: true };
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 16, 12),
      glassMat
    );
    glass.scale.set(w, h, l);
    g.add(glass);

    // Glowing HUD visor arch across forward canopy glass
    const visor = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.024, 6, 16, Math.PI),
      glowMat
    );
    visor.scale.set(w * 1.14, h * 1.25, 1);
    visor.rotation.x = 0.42;
    visor.position.set(0, 0.04, -l * 0.12);
    g.add(visor);

    // Center canopy reinforcement mullion bar
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.05, h * 0.48, l * 0.62), trimMat);
    mullion.position.set(0, h * 0.24, -0.02);
    g.add(mullion);

    // Sleek armored headrest fairing behind glass
    const fairing = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, h * 0.56, l * 0.58), trimMat);
    fairing.position.set(0, 0.04, l * 0.36);
    g.add(fairing);

    parent.add(g);
  }

  function addIntakeNacelle(parent, x, y, z, w, h, l, bodyMat, trimMat, glowMat) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const pod = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), bodyMat);
    g.add(pod);

    const topLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.075, l * 0.88), trimMat);
    topLip.position.set(0, h * 0.52, 0.02);
    g.add(topLip);

    const botLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.055, l * 0.74), trimMat);
    botLip.position.set(0, -h * 0.52, 0.06);
    g.add(botLip);

    // Glowing front intake cavity + louver strip
    const intake = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, h * 0.52, 0.08), glowMat);
    intake.position.set(0, 0, -l * 0.5 - 0.02);
    g.add(intake);

    const sideVein = new THREE.Mesh(new THREE.BoxGeometry(0.05, h * 0.24, l * 0.72), glowMat);
    sideVein.position.set((x >= 0 ? 1 : -1) * (w * 0.5 + 0.015), 0.02, 0.05);
    g.add(sideVein);

    parent.add(g);
  }

  function addRailCannon(parent, x, y, z, radius, len, bodyMat, coilMat, muzzleHex, numCoils) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius, len, 10), bodyMat);
    barrel.rotation.x = Math.PI / 2;
    g.add(barrel);

    // Twin side rail clamps along barrel
    const rail = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.25, radius * 0.52, len * 0.58), coilMat);
    rail.position.set(0, 0, len * 0.08);
    g.add(rail);

    const count = numCoils || 2;
    for (let i = 0; i < count; i++) {
      const cz = -len * 0.12 - i * (len * 0.22);
      const coil = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.28, radius * 1.28, radius * 0.85, 10), coilMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(0, 0, cz);
      g.add(coil);
    }

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.82, 8, 8), mGlow(muzzleHex || 0x22d3ee));
    muzzle.position.set(0, 0, -len * 0.52);
    g.add(muzzle);

    parent.add(g);
  }

  function addWingBlade(parent, side, x, y, z, span, thick, chord, rotZ, rotY, mainMat, subMat, edgeMat, rootMat) {
    const g = new THREE.Group();
    g.position.set(side * x, y, z);
    g.rotation.z = side * (rotZ || 0);
    g.rotation.y = side * (rotY || 0);

    // Primary riveted armor wing plate
    const plate = new THREE.Mesh(new THREE.BoxGeometry(span, thick, chord), mainMat);
    g.add(plate);

    // Stepped secondary inner armor sub-panel
    const inner = new THREE.Mesh(new THREE.BoxGeometry(span * 0.56, thick * 0.9, chord * 0.56), subMat);
    inner.position.set(side * (-span * 0.18), thick * 0.45, chord * 0.24);
    g.add(inner);

    // Glowing opaque leading-edge vein
    const edge = new THREE.Mesh(new THREE.BoxGeometry(span * 0.96, thick * 0.62, Math.max(0.11, chord * 0.13)), edgeMat);
    edge.position.set(0, thick * 0.16, -chord * 0.46);
    g.add(edge);

    // Recessed obsidian rear trailing flap
    if (rootMat) {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(span * 0.72, thick * 0.75, Math.max(0.16, chord * 0.2)), rootMat);
      flap.position.set(side * (-span * 0.06), -thick * 0.15, chord * 0.48);
      g.add(flap);
    }

    parent.add(g);
    return g;
  }

  function addTailFin(parent, side, x, y, z, h, chord, tiltZ, bodyMat, edgeMat) {
    const g = new THREE.Group();
    g.position.set(side * x, y, z);
    g.rotation.z = side * (tiltZ || -0.26);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, h, chord), bodyMat);
    g.add(fin);

    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.92, 0.14), edgeMat);
    edge.position.set(0, 0.03, -chord * 0.46);
    g.add(edge);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, chord * 0.66), edgeMat);
    cap.position.set(0, h * 0.5, 0.08);
    g.add(cap);

    parent.add(g);
  }

  function addThrusterUnit(parent, flames, x, y, z, radius, len, colorHex, cowlMat, trimMat) {
    const cowlingMat = cowlMat || mMetal(0x1e293b, true);
    const collarMat = trimMat || mMetal(0x475569, false);

    // Armored outer heat-shield cowling
    const shroud = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.16, radius * 1.24, 0.5, 12), cowlingMat);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(x, y, z - 0.08);
    parent.add(shroud);

    // Precision cooling rib collars
    [-0.22, 0.02].forEach((oz) => {
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.28, radius * 1.28, 0.08, 12), collarMat);
      rib.rotation.x = Math.PI / 2;
      rib.position.set(x, y, z + oz);
      parent.add(rib);
    });

    // Inner dark exhaust bell nozzle
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius * 1.06, 0.44, 12), mMetal(0x0f172a));
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(x, y, z + 0.08);
    parent.add(nozzle);

    // Glowing plasma injector ring
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.94, radius * 0.14, 6, 18), mGlow(colorHex));
    rim.position.set(x, y, z + 0.28);
    parent.add(rim);

    // Outer plasma plume cone
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.95, len, 10),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.set(x, y, z + 0.28 + len * 0.45);
    parent.add(outer);

    // Incandescent core cone
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false });
    coreMat.userData = { keepWhite: true };
    const core = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.48, len * 0.78, 8),
      coreMat
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(x, y, z + 0.26 + len * 0.35);
    parent.add(core);

    flames.push({ outer, core, phase: Math.random() * Math.PI * 2 });
  }

  function buildHullPart(root, partId, pMat, sMat, dMat, goldMat, glowMat, prismMat, rarityHex) {
    const cyanGlow = mGlow(0x22d3ee);
    const goldGlow = mGlow(0xfde047);
    const magGlow = mGlow(0xe879f9);
    const rGlow = mGlow(rarityHex);

    switch (partId) {
      case 'hull_c2': { // Twin Rail (upgraded catamaran fighter!)
        [-0.58, 0.58].forEach((ox) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.4, 3.15), pMat);
          b.position.set(ox, 0, 0.12);
          root.add(b);
          const deck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 2.5), dMat);
          deck.position.set(ox, 0.24, 0.08);
          root.add(deck);
          const n = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.35, 8), sMat);
          n.rotation.x = -Math.PI / 2;
          n.position.set(ox, 0, -2.1);
          root.add(n);
          const vein = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.6), glowMat);
          vein.position.set(ox, 0.31, -0.1);
          root.add(vein);
        });
        const br = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.28, 1.65), dMat);
        br.position.set(0, 0.02, 0.2);
        root.add(br);
        const noseStrut = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.35), sMat);
        noseStrut.position.set(0, 0.04, -1.65);
        root.add(noseStrut);
        addFramedCockpit(root, 0.36, -0.15, 0.86, 0.46, 1.42, glowMat, dMat);
        break;
      }
      case 'hull_c3': { // Flat Wedge (sleek delta interceptor)
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.36, 2.95), pMat);
        b.position.set(0, 0, 0.15);
        root.add(b);
        const keel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 2.55), dMat);
        keel.position.set(0, -0.24, 0.22);
        root.add(keel);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 2.35), sMat);
        deck.position.set(0, 0.22, 0.3);
        root.add(deck);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.9, 4), pMat);
        nose.rotation.x = -Math.PI / 2;
        nose.rotation.y = Math.PI / 4;
        nose.scale.set(1.22, 0.42, 1.0);
        nose.position.set(0, -0.02, -2.25);
        root.add(nose);
        [-0.78, 0.78].forEach((ox) => {
          addIntakeNacelle(root, ox, 0.0, 0.45, 0.28, 0.28, 1.9, dMat, sMat, glowMat);
        });
        addFramedCockpit(root, 0.34, -0.35, 0.9, 0.44, 1.5, glowMat, dMat);
        break;
      }
      case 'hull_c4': { // Box Courier (armored freighter-corvette)
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.56, 3.1), pMat);
        b.position.set(0, 0, 0.12);
        root.add(b);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 2.45), dMat);
        spine.position.set(0, 0.34, 0.45);
        root.add(spine);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.14, 2.45), sMat);
        trim.position.set(0, -0.2, 0.05);
        root.add(trim);
        const nose = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.42, 0.95), pMat);
        nose.position.set(0, -0.04, -1.85);
        root.add(nose);
        const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.12, 0.18), glowMat);
        bumper.position.set(0, -0.14, -2.3);
        root.add(bumper);
        [-0.74, 0.74].forEach((ox) => {
          addIntakeNacelle(root, ox, -0.02, 0.38, 0.26, 0.36, 2.15, dMat, pMat, glowMat);
        });
        addFramedCockpit(root, 0.44, -0.58, 0.98, 0.48, 1.4, glowMat, dMat);
        break;
      }
      case 'hull_c5': { // Needle Nose (supersonic dart)
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.62, 3.25, 10), pMat);
        b.rotation.x = Math.PI / 2;
        b.scale.set(1.16, 1, 0.76);
        b.position.set(0, 0, 0.22);
        root.add(b);
        const keel = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 2.75), dMat);
        keel.position.set(0, -0.28, 0.2);
        root.add(keel);
        const n = new THREE.Mesh(new THREE.ConeGeometry(0.38, 2.35, 10), sMat);
        n.rotation.x = -Math.PI / 2;
        n.position.set(0, 0, -2.55);
        root.add(n);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 2.65), dMat);
        spine.position.set(0, 0.38, 0.48);
        root.add(spine);
        [-0.64, 0.64].forEach((ox) => {
          addIntakeNacelle(root, ox, -0.02, 0.35, 0.24, 0.28, 1.95, dMat, sMat, glowMat);
        });
        addFramedCockpit(root, 0.36, -0.25, 0.78, 0.44, 1.55, glowMat, dMat);
        break;
      }
      case 'hull_r1': { // Viper Fang (twin-mandible strike fighter)
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.74, 3.35, 6), pMat);
        b.rotation.x = Math.PI / 2;
        b.scale.set(1.26, 1, 0.68);
        b.position.set(0, 0, 0.16);
        root.add(b);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.2, 2.8), dMat);
        deck.position.set(0, 0.34, 0.24);
        root.add(deck);
        [-1, 1].forEach((s) => {
          const fang = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 1.95), sMat);
          fang.position.set(s * 0.52, -0.06, -2.15);
          fang.rotation.y = s * -0.12;
          root.add(fang);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.15, 6), dMat);
          tip.rotation.x = -Math.PI / 2;
          tip.position.set(s * 0.62, -0.06, -3.55);
          root.add(tip);
          const vein = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.85), glowMat);
          vein.position.set(s * 0.52, 0.08, -2.15);
          vein.rotation.y = s * -0.12;
          root.add(vein);
          addIntakeNacelle(root, s * 0.88, 0.0, 0.42, 0.34, 0.36, 2.25, dMat, pMat, glowMat);
        });
        addTailFin(root, -1, 0.58, 0.68, 1.15, 0.85, 1.25, -0.32, sMat, glowMat);
        addTailFin(root, 1, 0.58, 0.68, 1.15, 0.85, 1.25, -0.32, sMat, glowMat);
        addFramedCockpit(root, 0.44, -0.45, 0.86, 0.48, 1.6, glowMat, dMat);
        break;
      }
      case 'hull_r2': { // Shield Bastion (heavy dread-cruiser prow)
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.6, 3.2), pMat);
        b.position.set(0, 0, 0.18);
        root.add(b);
        const upper = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 2.65), dMat);
        upper.position.set(0, 0.38, 0.28);
        root.add(upper);
        const prow = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.3, 0.92), sMat);
        prow.position.set(0, -0.06, -1.62);
        root.add(prow);
        const plow = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.35, 4), dMat);
        plow.rotation.x = -Math.PI / 2;
        plow.rotation.y = Math.PI / 4;
        plow.scale.set(1.22, 0.34, 1);
        plow.position.set(0, -0.08, -2.6);
        root.add(plow);
        [-1, 1].forEach((s) => {
          addIntakeNacelle(root, s * 0.96, 0.0, 0.32, 0.38, 0.46, 2.45, dMat, sMat, glowMat);
          const armor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 2.55), glowMat);
          armor.position.set(s * 0.62, 0.44, 0.12);
          root.add(armor);
        });
        addTailFin(root, -1, 0.68, 0.72, 1.25, 0.88, 1.15, -0.18, pMat, glowMat);
        addTailFin(root, 1, 0.68, 0.72, 1.25, 0.88, 1.15, -0.18, pMat, glowMat);
        addFramedCockpit(root, 0.5, -0.45, 0.96, 0.48, 1.4, glowMat, dMat);
        break;
      }
      case 'hull_r3': { // Talon Mk.II (sleek predator w/ dual canards)
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 3.55, 8), pMat);
        core.rotation.x = Math.PI / 2;
        core.scale.set(1.2, 1, 0.72);
        core.position.set(0, 0, 0.16);
        root.add(core);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 2.9), dMat);
        spine.position.set(0, 0.42, 0.32);
        root.add(spine);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.3, 6), sMat);
        beak.rotation.x = -Math.PI / 2;
        beak.scale.set(1.12, 0.68, 1);
        beak.position.set(0, -0.04, -2.7);
        root.add(beak);
        [-1, 1].forEach((s) => {
          addIntakeNacelle(root, s * 0.82, 0.02, 0.12, 0.36, 0.36, 2.15, dMat, pMat, glowMat);
          const canard = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.09, 0.48), sMat);
          canard.position.set(s * 0.88, -0.04, -1.78);
          canard.rotation.y = s * -0.4;
          root.add(canard);
          const edge = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.06, 0.1), glowMat);
          edge.position.set(s * 0.9, -0.02, -2.0);
          edge.rotation.y = s * -0.4;
          root.add(edge);
        });
        addTailFin(root, -1, 0.56, 0.72, 1.25, 0.95, 1.32, -0.28, dMat, glowMat);
        addTailFin(root, 1, 0.56, 0.72, 1.25, 0.95, 1.32, -0.28, dMat, glowMat);
        addFramedCockpit(root, 0.46, -0.48, 0.9, 0.48, 1.62, glowMat, dMat);
        break;
      }
      case 'hull_r4': { // Hammerhead (iconic T-prow gunship!)
        const stem = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.5, 3.65), pMat);
        stem.position.set(0, 0, 0.25);
        root.add(stem);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 3.1), dMat);
        deck.position.set(0, 0.32, 0.22);
        root.add(deck);
        const head = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.36, 0.9), sMat);
        head.position.set(0, 0.04, -1.72);
        root.add(head);
        const headBar = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.1, 0.24), dMat);
        headBar.position.set(0, 0.24, -1.72);
        root.add(headBar);
        [-1, 1].forEach((s) => {
          const lens = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), cyanGlow);
          lens.position.set(s * 1.18, 0.04, -2.18);
          root.add(lens);
          addRailCannon(root, s * 1.36, 0.02, -1.78, 0.12, 1.35, dMat, sMat, rarityHex, 2);
          addIntakeNacelle(root, s * 0.72, 0.0, 0.58, 0.34, 0.38, 2.25, dMat, pMat, glowMat);
        });
        addFramedCockpit(root, 0.48, -0.35, 0.88, 0.46, 1.5, glowMat, dMat);
        break;
      }
      case 'hull_e1': { // Nova Dreadnought (Omega-X class gold battleship!)
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.6, 4.1), pMat);
        b.position.set(0, 0, 0.15);
        root.add(b);
        const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.26, 3.25), dMat);
        upperDeck.position.set(0, 0.38, 0.24);
        root.add(upperDeck);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 2.95), goldMat);
        spine.position.set(0, 0.54, 0.38);
        root.add(spine);
        const keel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 3.0), dMat);
        keel.position.set(0, -0.36, 0.2);
        root.add(keel);
        const prow = new THREE.Mesh(new THREE.ConeGeometry(0.84, 2.35, 8), goldMat);
        prow.rotation.x = -Math.PI / 2;
        prow.scale.set(1.16, 0.48, 1.0);
        prow.position.set(0, -0.02, -2.95);
        root.add(prow);
        [-1, 1].forEach((s) => {
          const mandible = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 2.25), dMat);
          mandible.position.set(s * 0.72, -0.05, -2.35);
          mandible.rotation.y = s * -0.08;
          root.add(mandible);
          const mGlowBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 2.05), goldGlow);
          mGlowBar.position.set(s * 0.72, 0.09, -2.35);
          mGlowBar.rotation.y = s * -0.08;
          root.add(mGlowBar);
          addIntakeNacelle(root, s * 0.98, 0.02, 0.45, 0.44, 0.44, 2.85, dMat, goldMat, goldGlow);
          addTailFin(root, s, 0.68, 0.94, 1.38, 1.24, 1.56, -0.24, goldMat, cyanGlow);
        });
        addFramedCockpit(root, 0.56, -0.82, 0.98, 0.48, 1.62, goldGlow, dMat);
        break;
      }
      case 'hull_e2': { // Eclipse Blade (razor stealth super-interceptor)
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.78, 3.85, 8), pMat);
        core.rotation.x = Math.PI / 2;
        core.scale.set(1.42, 1, 0.52);
        core.position.set(0, 0, 0.14);
        root.add(core);
        const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.2, 3.15), dMat);
        upperDeck.position.set(0, 0.28, 0.18);
        root.add(upperDeck);
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.84, 2.65, 4), dMat);
        blade.rotation.x = -Math.PI / 2;
        blade.rotation.y = Math.PI / 4;
        blade.scale.set(1.42, 0.3, 1);
        blade.position.set(0, -0.02, -2.95);
        root.add(blade);
        const goldEdge = new THREE.Mesh(new THREE.ConeGeometry(0.88, 2.7, 4), goldMat);
        goldEdge.rotation.x = -Math.PI / 2;
        goldEdge.rotation.y = Math.PI / 4;
        goldEdge.scale.set(1.42, 0.14, 1);
        goldEdge.position.set(0, -0.02, -2.96);
        root.add(goldEdge);
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.065, 8, 28), goldMat);
        arc.rotation.x = Math.PI / 2;
        arc.position.set(0, 0.2, -0.15);
        root.add(arc);
        [-1, 1].forEach((s) => {
          const canard = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 0.56), goldMat);
          canard.position.set(s * 1.06, -0.02, -1.95);
          canard.rotation.y = s * -0.46;
          root.add(canard);
          const cEdge = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.09), cyanGlow);
          cEdge.position.set(s * 1.08, 0.01, -2.18);
          cEdge.rotation.y = s * -0.46;
          root.add(cEdge);
          addIntakeNacelle(root, s * 0.94, 0.0, 0.5, 0.38, 0.34, 2.45, dMat, goldMat, cyanGlow);
          addTailFin(root, s, 0.62, 0.68, 1.38, 0.98, 1.48, -0.42, dMat, goldGlow);
        });
        addFramedCockpit(root, 0.42, -0.58, 0.94, 0.44, 1.78, cyanGlow, dMat);
        break;
      }
      case 'hull_e3': { // Sovereign Lance (royal spearhead flagship!)
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.78, 3.85, 12), pMat);
        b.rotation.x = Math.PI / 2;
        b.scale.set(1.22, 1, 0.74);
        b.position.set(0, 0, 0.16);
        root.add(b);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 3.25), dMat);
        deck.position.set(0, 0.34, 0.28);
        root.add(deck);
        const lance = new THREE.Mesh(new THREE.ConeGeometry(0.32, 3.15, 8), goldMat);
        lance.rotation.x = -Math.PI / 2;
        lance.position.set(0, 0.02, -3.28);
        root.add(lance);
        const lanceTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.1, 8), cyanGlow);
        lanceTip.rotation.x = -Math.PI / 2;
        lanceTip.position.set(0, 0.02, -4.95);
        root.add(lanceTip);
        [-1, 1].forEach((s) => {
          const trim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 3.1), goldMat);
          trim.position.set(s * 0.62, 0.22, 0.04);
          root.add(trim);
          const gl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.75), cyanGlow);
          gl.position.set(s * 0.62, 0.33, -0.02);
          root.add(gl);
          const guard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 2.05), dMat);
          guard.position.set(s * 0.56, -0.06, -2.28);
          guard.rotation.y = s * -0.1;
          root.add(guard);
          addIntakeNacelle(root, s * 0.96, -0.02, 0.42, 0.38, 0.4, 2.65, dMat, goldMat, goldGlow);
          addTailFin(root, s, 0.6, 0.96, 1.32, 1.28, 1.54, -0.22, goldMat, cyanGlow);
        });
        addFramedCockpit(root, 0.5, -0.62, 0.9, 0.48, 1.66, goldGlow, dMat);
        break;
      }
      case 'hull_l1': { // Celestial Phoenix (GOD-TIER Sovereign Flagship surpassing Omega-X!)
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.62, 4.45), pMat);
        body.position.set(0, 0, 0.12);
        root.add(body);
        const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.28, 3.55), dMat);
        upperDeck.position.set(0, 0.38, 0.28);
        root.add(upperDeck);
        const goldSpine = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 3.25), goldMat);
        goldSpine.position.set(0, 0.54, 0.42);
        root.add(goldSpine);
        const keel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 3.25), dMat);
        keel.position.set(0, -0.38, 0.2);
        root.add(keel);
        // Sculpted phoenix spearhead prow + hyper-lance tip
        const prow = new THREE.Mesh(new THREE.ConeGeometry(0.82, 2.75, 8), goldMat);
        prow.rotation.x = -Math.PI / 2;
        prow.scale.set(1.18, 0.48, 1);
        prow.position.set(0, 0.0, -3.28);
        root.add(prow);
        const hyperTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.45, 8), cyanGlow);
        hyperTip.rotation.x = -Math.PI / 2;
        hyperTip.position.set(0, 0.0, -4.95);
        root.add(hyperTip);
        // Radiant heart crystal atop armored crown
        const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), goldGlow);
        heart.position.set(0, 0.78, -0.22);
        heart.scale.set(0.82, 0.75, 1.6);
        root.add(heart);
        const heartRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 8, 24), cyanGlow);
        heartRing.rotation.x = Math.PI / 2;
        heartRing.position.set(0, 0.72, -0.22);
        root.add(heartRing);
        [-1, 1].forEach((s) => {
          // Split forward hyper-mandibles + razor canards
          const mandible = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 2.38), dMat);
          mandible.position.set(s * 0.7, -0.06, -2.6);
          mandible.rotation.y = s * -0.1;
          root.add(mandible);
          const mVein = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.2), magGlow);
          mVein.position.set(s * 0.7, 0.08, -2.6);
          mVein.rotation.y = s * -0.1;
          root.add(mVein);
          const canard = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.11, 0.64), goldMat);
          canard.position.set(s * 1.15, -0.02, -2.02);
          canard.rotation.y = s * -0.44;
          root.add(canard);
          const cEdge = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.065, 0.11), cyanGlow);
          cEdge.position.set(s * 1.18, 0.01, -2.32);
          cEdge.rotation.y = s * -0.44;
          root.add(cEdge);
          // Prismatic side turbo-nacelles
          addIntakeNacelle(root, s * 1.04, 0.02, 0.48, 0.48, 0.46, 3.15, prismMat, goldMat, cyanGlow);
          // Twin soaring gold phoenix tail fins
          addTailFin(root, s, 0.68, 1.04, 1.48, 1.48, 1.72, -0.28, goldMat, cyanGlow);
        });
        addFramedCockpit(root, 0.56, -1.15, 0.96, 0.48, 1.74, goldGlow, dMat);
        break;
      }
      case 'hull_l2': { // Void Leviathan (GOD-TIER Split-Jaw Singularity Dreadnought!)
        const core = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.68, 4.1), dMat);
        core.position.set(0, 0, 0.18);
        root.add(core);
        const shell = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.3, 3.35), pMat);
        shell.position.set(0, 0.3, 0.12);
        root.add(shell);
        const crest = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.22, 2.85), prismMat);
        crest.position.set(0, 0.54, 0.22);
        root.add(crest);
        const keel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 3.25), dMat);
        keel.position.set(0, -0.42, 0.18);
        root.add(keel);
        // Levitating Void Singularity Orb + Triple Gold Gyro Rings in front jaws!
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), cyanGlow);
        orb.position.set(0, 0.06, -2.18);
        root.add(orb);
        const orbRingA = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 8, 28), goldGlow);
        orbRingA.position.set(0, 0.06, -2.18);
        root.add(orbRingA);
        const orbRingB = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.04, 8, 28), magGlow);
        orbRingB.rotation.x = Math.PI / 2;
        orbRingB.position.set(0, 0.06, -2.18);
        root.add(orbRingB);
        [-1, 1].forEach((s) => {
          // Massive twin armored Leviathan jaws cradling the orb
          const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 2.65), pMat);
          jaw.position.set(s * 0.94, 0.02, -2.25);
          jaw.rotation.y = s * -0.14;
          root.add(jaw);
          const jawTip = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.65, 6), goldMat);
          jawTip.rotation.x = -Math.PI / 2;
          jawTip.position.set(s * 1.1, 0.02, -4.08);
          root.add(jawTip);
          const jawVein = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 3.25), magGlow);
          jawVein.position.set(s * 0.98, 0.24, -1.65);
          root.add(jawVein);
          addIntakeNacelle(root, s * 1.18, 0.0, 0.56, 0.44, 0.5, 3.05, dMat, prismMat, magGlow);
          addTailFin(root, s, 0.84, 1.02, 1.52, 1.38, 1.66, -0.34, prismMat, goldGlow);
        });
        addFramedCockpit(root, 0.66, -0.45, 1.0, 0.48, 1.66, magGlow, dMat);
        break;
      }
      case 'hull_c6': { // Arrowhead (razor dart nose!)
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.4, 3.05), pMat);
        b.position.set(0, 0, 0.22);
        root.add(b);
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.35, 3), sMat);
        arrow.rotation.x = -Math.PI / 2;
        arrow.scale.set(1.15, 0.36, 1.0);
        arrow.position.set(0, 0.0, -2.25);
        root.add(arrow);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 2.5), dMat);
        spine.position.set(0, 0.26, 0.18);
        root.add(spine);
        const vein = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 2.8), glowMat);
        vein.position.set(0, 0.35, -0.25);
        root.add(vein);
        [-0.72, 0.72].forEach((ox) => addIntakeNacelle(root, ox, 0, 0.55, 0.28, 0.28, 1.85, dMat, pMat, glowMat));
        addFramedCockpit(root, 0.38, -0.28, 0.84, 0.42, 1.5, glowMat, dMat);
        break;
      }
      case 'hull_c7': { // Tri-Hull (3-boom tactical scout!)
        const center = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 3.25), pMat);
        center.position.set(0, 0, 0.1);
        root.add(center);
        const cNose = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.7, 8), sMat);
        cNose.rotation.x = -Math.PI / 2;
        cNose.position.set(0, 0, -2.35);
        root.add(cNose);
        [-0.76, 0.76].forEach((ox) => {
          const side = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 2.75), dMat);
          side.position.set(ox, -0.04, 0.32);
          root.add(side);
          const sNose = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.15, 6), sMat);
          sNose.rotation.x = -Math.PI / 2;
          sNose.position.set(ox, -0.04, -1.62);
          root.add(sNose);
          const gl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.15), glowMat);
          gl.position.set(ox, 0.16, 0.25);
          root.add(gl);
        });
        addFramedCockpit(root, 0.42, -0.22, 0.78, 0.44, 1.48, glowMat, dMat);
        break;
      }
      case 'hull_c8': { // Stealth Wedge (faceted low-profile fuselage!)
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.32, 3.15), dMat);
        b.position.set(0, -0.02, 0.2);
        root.add(b);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.2, 2.75), pMat);
        cap.position.set(0, 0.18, 0.28);
        root.add(cap);
        const prow = new THREE.Mesh(new THREE.ConeGeometry(0.92, 2.1, 4), pMat);
        prow.rotation.x = -Math.PI / 2;
        prow.rotation.y = Math.PI / 4;
        prow.scale.set(1.25, 0.28, 1);
        prow.position.set(0, 0.02, -2.35);
        root.add(prow);
        [-0.78, 0.78].forEach((ox) => {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 2.35), glowMat);
          strip.position.set(ox, 0.16, 0.1);
          root.add(strip);
        });
        addFramedCockpit(root, 0.36, -0.35, 0.88, 0.4, 1.6, glowMat, dMat);
        break;
      }
      case 'hull_c9': { // Sky Interceptor (clean swept needle fighter w/ raised dorsal spine)
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 3.05), pMat);
        body.position.set(0, 0.0, 0.22);
        root.add(body);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.35, 6), sMat);
        nose.rotation.x = -Math.PI / 2;
        nose.scale.set(1.05, 0.62, 1.0);
        nose.position.set(0, -0.02, -2.42);
        root.add(nose);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 2.65), sMat);
        spine.position.set(0, 0.3, 0.42);
        root.add(spine);
        [-0.58, 0.58].forEach((ox) => {
          const intake = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 1.48), dMat);
          intake.position.set(ox, -0.04, -0.15);
          root.add(intake);
          const glow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.92), glowMat);
          glow.position.set(ox, 0.14, 0.12);
          root.add(glow);
        });
        addFramedCockpit(root, 0.4, -0.45, 0.86, 0.42, 1.5, glowMat, dMat);
        break;
      }
      case 'hull_r5': { // Manta Strike (wide hydro-ray fighter!)
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.86, 3.35, 8), pMat);
        body.rotation.x = Math.PI / 2;
        body.scale.set(1.52, 1, 0.48);
        body.position.set(0, 0, 0.16);
        root.add(body);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.84, 2.25, 4), sMat);
        nose.rotation.x = -Math.PI / 2;
        nose.rotation.y = Math.PI / 4;
        nose.scale.set(1.48, 0.26, 1);
        nose.position.set(0, -0.02, -2.55);
        root.add(nose);
        [-1, 1].forEach((s) => {
          const horn = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 1.65), dMat);
          horn.position.set(s * 0.92, 0, -1.85);
          horn.rotation.y = s * -0.18;
          root.add(horn);
          const vein = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 2.45), cyanGlow);
          vein.position.set(s * 0.96, 0.16, -0.35);
          root.add(vein);
          addIntakeNacelle(root, s * 1.12, 0, 0.55, 0.34, 0.28, 2.1, dMat, pMat, glowMat);
        });
        addTailFin(root, -1, 0.72, 0.66, 1.25, 0.88, 1.28, -0.38, sMat, cyanGlow);
        addTailFin(root, 1, 0.72, 0.66, 1.25, 0.88, 1.28, -0.38, sMat, cyanGlow);
        addFramedCockpit(root, 0.4, -0.42, 0.94, 0.44, 1.65, cyanGlow, dMat);
        break;
      }
      case 'hull_r6': { // Dual Pike (twin lance interceptor!)
        const core = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.5, 3.45), pMat);
        core.position.set(0, 0, 0.18);
        root.add(core);
        const upper = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 2.7), dMat);
        upper.position.set(0, 0.34, 0.3);
        root.add(upper);
        [-1, 1].forEach((s) => {
          const pike = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 3.05, 8), sMat);
          pike.rotation.x = Math.PI / 2;
          pike.position.set(s * 0.62, -0.02, -2.18);
          root.add(pike);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.35, 8), dMat);
          tip.rotation.x = -Math.PI / 2;
          tip.position.set(s * 0.62, -0.02, -4.35);
          root.add(tip);
          const coil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.2), glowMat);
          coil.position.set(s * 0.62, 0.22, -1.75);
          root.add(coil);
          addIntakeNacelle(root, s * 0.86, 0, 0.5, 0.32, 0.38, 2.25, dMat, pMat, glowMat);
        });
        addTailFin(root, -1, 0.52, 0.72, 1.28, 0.9, 1.2, -0.22, pMat, glowMat);
        addTailFin(root, 1, 0.52, 0.72, 1.28, 0.9, 1.2, -0.22, pMat, glowMat);
        addFramedCockpit(root, 0.5, -0.35, 0.88, 0.48, 1.55, glowMat, dMat);
        break;
      }
      case 'hull_e4': { // Aegis Citadel (fortress flagship!)
        const hull = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.66, 3.85), pMat);
        hull.position.set(0, 0, 0.16);
        root.add(hull);
        const keep = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.3, 3.1), dMat);
        keep.position.set(0, 0.42, 0.28);
        root.add(keep);
        const crown = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 2.6), goldMat);
        crown.position.set(0, 0.62, 0.4);
        root.add(crown);
        const shieldProw = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.34, 1.05), goldMat);
        shieldProw.position.set(0, -0.02, -1.95);
        root.add(shieldProw);
        const spear = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.8, 6), cyanGlow);
        spear.rotation.x = -Math.PI / 2;
        spear.scale.set(1.2, 0.36, 1);
        spear.position.set(0, -0.02, -3.28);
        root.add(spear);
        [-1, 1].forEach((s) => {
          addIntakeNacelle(root, s * 1.18, 0, 0.32, 0.42, 0.52, 2.95, dMat, goldMat, goldGlow);
          addRailCannon(root, s * 1.12, 0.32, -1.95, 0.11, 1.75, dMat, goldMat, 0x22d3ee, 2);
          addTailFin(root, s, 0.78, 1.0, 1.38, 1.26, 1.56, -0.2, goldMat, goldGlow);
        });
        addFramedCockpit(root, 0.62, -0.58, 0.98, 0.48, 1.58, goldGlow, dMat);
        break;
      }
      case 'hull_e5': { // Valkyrie Spear (sleek royal striker!)
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.74, 4.15, 10), pMat);
        body.rotation.x = Math.PI / 2;
        body.scale.set(1.26, 1, 0.68);
        body.position.set(0, 0, 0.15);
        root.add(body);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 3.45), goldMat);
        deck.position.set(0, 0.34, 0.18);
        root.add(deck);
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 3.05, 6), goldMat);
        blade.rotation.x = -Math.PI / 2;
        blade.scale.set(1.18, 0.44, 1);
        blade.position.set(0, 0.02, -3.35);
        root.add(blade);
        [-1, 1].forEach((s) => {
          const canard = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.1, 0.56), goldMat);
          canard.position.set(s * 1.08, -0.02, -1.92);
          canard.rotation.y = s * -0.42;
          root.add(canard);
          const cEdge = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.06, 0.1), cyanGlow);
          cEdge.position.set(s * 1.12, 0.02, -2.18);
          cEdge.rotation.y = s * -0.42;
          root.add(cEdge);
          addIntakeNacelle(root, s * 0.94, 0, 0.48, 0.38, 0.36, 2.75, dMat, goldMat, cyanGlow);
          addTailFin(root, s, 0.64, 0.98, 1.38, 1.34, 1.62, -0.32, goldMat, magGlow);
        });
        addFramedCockpit(root, 0.5, -0.82, 0.9, 0.46, 1.72, cyanGlow, dMat);
        break;
      }
      case 'hull_l3': { // Solaris Emperor (GOD-TIER Golden Sun-Titan Flagship!)
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.66, 4.5), pMat);
        body.position.set(0, 0, 0.14);
        root.add(body);
        const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.3, 3.65), goldMat);
        upperDeck.position.set(0, 0.4, 0.24);
        root.add(upperDeck);
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 3.35), dMat);
        ridge.position.set(0, 0.62, 0.36);
        root.add(ridge);
        // Radiant Solar Core + Crown Ring on Dorsal Spine
        const sun = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), goldGlow);
        sun.position.set(0, 0.88, -0.1);
        root.add(sun);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 8, 28), cyanGlow);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(0, 0.88, -0.1);
        root.add(halo);
        // Royal Tri-Spear Solar Prow!
        const mainProw = new THREE.Mesh(new THREE.ConeGeometry(0.78, 2.95, 8), goldMat);
        mainProw.rotation.x = -Math.PI / 2;
        mainProw.scale.set(1.18, 0.48, 1);
        mainProw.position.set(0, 0.0, -3.45);
        root.add(mainProw);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.5, 8), goldGlow);
        tip.rotation.x = -Math.PI / 2;
        tip.position.set(0, 0.0, -5.2);
        root.add(tip);
        [-1, 1].forEach((s) => {
          const lance = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.4, 6), prismMat);
          lance.rotation.x = -Math.PI / 2;
          lance.position.set(s * 0.94, 0.02, -3.05);
          root.add(lance);
          const canard = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 0.66), goldMat);
          canard.position.set(s * 1.24, 0.0, -1.96);
          canard.rotation.y = s * -0.44;
          root.add(canard);
          const cEdge = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 0.12), goldGlow);
          cEdge.position.set(s * 1.26, 0.03, -2.28);
          cEdge.rotation.y = s * -0.44;
          root.add(cEdge);
          addIntakeNacelle(root, s * 1.12, 0.02, 0.5, 0.48, 0.48, 3.25, prismMat, goldMat, goldGlow);
          addTailFin(root, s, 0.78, 1.1, 1.5, 1.52, 1.76, -0.26, goldMat, cyanGlow);
        });
        addFramedCockpit(root, 0.64, -1.18, 0.98, 0.48, 1.78, goldGlow, dMat);
        break;
      }
      default: { // hull_c1 Scout Dart (upgraded starter — crisp riveted fighter!)
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.48, 3.15), pMat);
        body.position.set(0, 0, 0.14);
        root.add(body);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 2.35), dMat);
        deck.position.set(0, 0.28, 0.28);
        root.add(deck);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.9, 8), sMat);
        nose.rotation.x = -Math.PI / 2;
        nose.scale.set(1.06, 0.54, 1);
        nose.position.set(0, -0.02, -2.25);
        root.add(nose);
        [-0.7, 0.7].forEach((ox) => {
          addIntakeNacelle(root, ox, 0.0, 0.35, 0.28, 0.32, 2.05, dMat, sMat, glowMat);
        });
        addFramedCockpit(root, 0.4, -0.3, 0.86, 0.46, 1.48, glowMat, dMat);
      }
    }

    // Precision glowing rarity crest tile on upper rear deck
    const badgeBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.055, 0.52), dMat);
    badgeBase.position.set(0, 0.52, 1.08);
    root.add(badgeBase);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.36), rGlow);
    badge.position.set(0, 0.56, 1.08);
    root.add(badge);
  }

  function buildWingsPart(root, partId, pMat, sMat, dMat, goldMat, glowMat, prismMat) {
    const addSide = (fn) => [-1, 1].forEach(fn);
    const cyanGlow = mGlow(0x22d3ee);
    const goldGlow = mGlow(0xfde047);
    const magGlow = mGlow(0xe879f9);

    switch (partId) {
      case 'wings_c2': // Stub Deltas
        addSide((s) => {
          addWingBlade(root, s, 1.42, -0.04, 0.45, 1.95, 0.12, 1.48, 0.04, -0.34, pMat, sMat, glowMat, dMat);
          const tipFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.95), dMat);
          tipFin.position.set(s * 2.32, 0.16, 0.78);
          root.add(tipFin);
          const tipEdge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.1), glowMat);
          tipEdge.position.set(s * 2.32, 0.18, 0.32);
          root.add(tipEdge);
        });
        break;
      case 'wings_c3': // Swept Blades
        addSide((s) => {
          addWingBlade(root, s, 1.65, -0.04, 0.38, 2.35, 0.12, 1.08, -0.04, -0.44, pMat, sMat, glowMat, dMat);
          addRailCannon(root, s * 2.66, -0.02, 0.72, 0.09, 1.55, dMat, sMat, 0x38bdf8, 1);
          const tipFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.88), sMat);
          tipFin.position.set(s * 2.66, 0.24, 0.92);
          tipFin.rotation.z = s * -0.18;
          root.add(tipFin);
        });
        break;
      case 'wings_c4': // Twin Tabs (sleek mini bi-wing)
        addSide((s) => {
          addWingBlade(root, s, 1.46, 0.24, 0.32, 1.95, 0.11, 0.82, 0.22, -0.18, pMat, sMat, glowMat, dMat);
          addWingBlade(root, s, 1.38, -0.24, 0.42, 1.78, 0.11, 0.76, -0.22, -0.18, sMat, dMat, cyanGlow, dMat);
          const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.55), dMat);
          strut.position.set(s * 1.12, 0.0, 0.42);
          root.add(strut);
        });
        break;
      case 'wings_c5': // Bat-Fork Delta (inspired by reference image.png: sweeping anhedral delta + long forward outer prongs!)
        addSide((s) => {
          // Broad main swept-back delta blade with sleek slight anhedral droop
          addWingBlade(root, s, 1.88, -0.06, 0.36, 2.75, 0.14, 1.72, -0.09, -0.42, pMat, sMat, glowMat, dMat);
          // Stepped inner shoulder fairing bridging fuselage to forward prong
          const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 1.42), sMat);
          bridge.position.set(s * 1.12, -0.02, -0.04);
          root.add(bridge);
          // Iconic long forward-projecting outer prong blade flanking the nose!
          const prongBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 2.85), pMat);
          prongBody.position.set(s * 1.68, -0.04, -0.68);
          prongBody.rotation.y = s * 0.04;
          root.add(prongBody);
          const prongTip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.25, 4), sMat);
          prongTip.rotation.x = -Math.PI / 2;
          prongTip.scale.set(0.95, 1.0, 0.48);
          prongTip.position.set(s * 1.74, -0.04, -2.52);
          root.add(prongTip);
          const outerEdge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 2.35), glowMat);
          outerEdge.position.set(s * 1.84, 0.06, -0.68);
          root.add(outerEdge);
          const aftLip = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.18), dMat);
          aftLip.position.set(s * 1.86, -0.14, 1.02);
          root.add(aftLip);
        });
        break;
      case 'wings_r1': // Raptor Sweep (stealth twin-edge blade!)
        addSide((s) => {
          addWingBlade(root, s, 1.82, 0.0, 0.42, 2.8, 0.13, 1.28, -0.08, -0.46, pMat, sMat, glowMat, dMat);
          addWingBlade(root, s, 1.08, 0.06, -1.12, 1.22, 0.09, 0.5, 0.04, -0.42, sMat, dMat, cyanGlow, null);
          addRailCannon(root, s * 2.95, -0.08, 0.85, 0.11, 2.1, dMat, sMat, 0xc084fc, 2);
          addTailFin(root, s, 2.45, 0.38, 1.0, 0.68, 0.92, -0.3, sMat, glowMat);
        });
        break;
      case 'wings_r2': // Stealth Twin-Intake (inspired by reference image_3.png: dual glowing round intake pods + outboard teardrops + canted twin fins!)
        addSide((s) => {
          // Broad stealth shoulder intake housing
          const intakeBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 1.42), dMat);
          intakeBox.position.set(s * 1.24, 0.02, -0.32);
          root.add(intakeBox);
          // Two signature glowing round intake vents per side!
          [-0.22, 0.22].forEach((ox) => {
            const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.1, 14), sMat);
            bezel.rotation.x = Math.PI / 2;
            bezel.position.set(s * (1.24 + ox), 0.02, -1.04);
            root.add(bezel);
            const vent = new THREE.Mesh(new THREE.CircleGeometry(0.115, 14), cyanGlow);
            vent.position.set(s * (1.24 + ox), 0.02, -1.1);
            vent.rotation.y = Math.PI;
            root.add(vent);
          });
          // Outboard teardrop side pod flanking intake
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.85, 12), pMat);
          pod.rotation.x = Math.PI / 2;
          pod.scale.set(0.88, 1, 1.0);
          pod.position.set(s * 2.02, 0.0, -0.22);
          root.add(pod);
          const podCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 12), sMat);
          podCone.rotation.x = -Math.PI / 2;
          podCone.scale.set(0.88, 1, 1.0);
          podCone.position.set(s * 2.02, 0.0, -1.5);
          root.add(podCone);
          // Swept rear wing + tall canted stealth vertical fin
          addWingBlade(root, s, 1.98, 0.04, 0.92, 2.25, 0.11, 0.92, 0.08, -0.26, pMat, dMat, glowMat, dMat);
          addTailFin(root, s, 1.06, 0.62, 1.02, 0.66, 1.18, -0.18, pMat, cyanGlow);
        });
        break;
      case 'wings_r3': // Armored Gull (bent heavy assault wings!)
        addSide((s) => {
          addWingBlade(root, s, 1.18, 0.22, 0.28, 1.48, 0.16, 1.52, 0.38, -0.14, dMat, pMat, glowMat, dMat);
          addWingBlade(root, s, 2.38, 0.16, 0.52, 1.72, 0.14, 1.24, -0.34, -0.26, pMat, sMat, cyanGlow, dMat);
          const knee = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 1.56), sMat);
          knee.position.set(s * 1.74, 0.46, 0.38);
          root.add(knee);
          addRailCannon(root, s * 3.04, -0.12, 0.38, 0.13, 2.35, dMat, sMat, 0xc084fc, 2);
        });
        break;
      case 'wings_r4': // Forward Scythes (dramatic forward-swept blades!)
        addSide((s) => {
          addWingBlade(root, s, 1.74, 0.0, -0.15, 2.68, 0.13, 1.06, 0.06, 0.38, pMat, sMat, glowMat, dMat);
          const elbow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 1.08), dMat);
          elbow.position.set(s * 2.82, 0.02, -0.68);
          root.add(elbow);
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.95, 4), sMat);
          blade.rotation.x = -Math.PI / 2;
          blade.scale.set(1.15, 0.34, 1);
          blade.position.set(s * 2.84, 0.02, -1.9);
          root.add(blade);
          const edge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.72), cyanGlow);
          edge.position.set(s * 2.94, 0.04, -1.65);
          root.add(edge);
        });
        break;
      case 'wings_e1': // X-Vanguard Quad (Omega-X caliber Quad-Delta X-Wings + 4 Coiled Railguns!)
        addSide((s) => {
          const strut = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.56, 1.24), goldMat);
          strut.position.set(s * 0.94, 0.04, 0.62);
          root.add(strut);
          // Upper X-blade + rail-cannon
          addWingBlade(root, s, 1.88, 0.72, 0.32, 3.05, 0.14, 1.52, 0.36, -0.26, pMat, sMat, goldGlow, dMat);
          addRailCannon(root, s * 3.16, 1.26, 0.16, 0.13, 2.75, dMat, goldMat, 0x22d3ee, 2);
          // Lower X-blade + rail-cannon
          addWingBlade(root, s, 1.76, -0.62, 0.4, 2.85, 0.14, 1.42, -0.36, -0.24, pMat, sMat, cyanGlow, dMat);
          addRailCannon(root, s * 2.96, -1.12, 0.24, 0.12, 2.45, dMat, goldMat, 0xfbbf24, 2);
          // Swept forward razor canard
          addWingBlade(root, s, 1.12, -0.02, -1.55, 1.68, 0.1, 0.56, 0, -0.44, goldMat, dMat, cyanGlow, null);
        });
        break;
      case 'wings_e2': { // Crescent Arc (sculpted golden-rimmed halo sickle wings!)
        const arcL = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.2, 8, 28, Math.PI * 0.78), pMat);
        arcL.rotation.x = Math.PI / 2;
        arcL.rotation.z = Math.PI * 0.61;
        arcL.position.set(-0.56, 0.04, 0.42);
        root.add(arcL);
        const arcR = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.2, 8, 28, Math.PI * 0.78), pMat);
        arcR.rotation.x = Math.PI / 2;
        arcR.rotation.z = -Math.PI * 0.39;
        arcR.position.set(0.56, 0.04, 0.42);
        root.add(arcR);
        const trimL = new THREE.Mesh(new THREE.TorusGeometry(2.36, 0.065, 6, 28, Math.PI * 0.78), goldGlow);
        trimL.rotation.x = Math.PI / 2;
        trimL.rotation.z = Math.PI * 0.61;
        trimL.position.set(-0.56, 0.06, 0.42);
        root.add(trimL);
        const trimR = new THREE.Mesh(new THREE.TorusGeometry(2.36, 0.065, 6, 28, Math.PI * 0.78), goldGlow);
        trimR.rotation.x = Math.PI / 2;
        trimR.rotation.z = -Math.PI * 0.39;
        trimR.position.set(0.56, 0.06, 0.42);
        root.add(trimR);
        addSide((s) => {
          addWingBlade(root, s, 1.38, 0.08, 0.38, 1.72, 0.12, 0.88, 0.06, -0.18, dMat, goldMat, cyanGlow, null);
          addRailCannon(root, s * 2.66, 0.08, -0.3, 0.11, 2.05, dMat, goldMat, 0xfbbf24, 2);
          const web = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.35), mHolo(0x38bdf8, 0.26));
          web.rotation.x = -Math.PI / 2;
          web.position.set(s * 1.62, 0.02, 0.35);
          root.add(web);
        });
        break;
      }
      case 'wings_e3': // Valkyrie Tri-Fins (triple stacked layered interceptor wings!)
        addSide((s) => {
          const rootBrace = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.35, 1.35), dMat);
          rootBrace.position.set(s * 0.9, 0.04, 0.56);
          root.add(rootBrace);
          const configs = [
            { y: 0.68, z: 0.22, span: 2.95, ch: 1.04, rz: 0.38, ry: -0.24, mm: pMat, sm: goldMat, em: cyanGlow },
            { y: 0.04, z: 0.46, span: 2.52, ch: 0.92, rz: 0.02, ry: -0.3, mm: goldMat, sm: dMat, em: goldGlow },
            { y: -0.58, z: 0.66, span: 2.38, ch: 0.88, rz: -0.32, ry: -0.22, mm: pMat, sm: sMat, em: magGlow },
          ];
          configs.forEach((c) => {
            addWingBlade(root, s, 0.95 + c.span * 0.34, c.y, c.z, c.span, 0.12, c.ch, c.rz, c.ry, c.mm, c.sm, c.em, dMat);
          });
          addRailCannon(root, s * 3.12, 1.18, 0.15, 0.11, 2.3, dMat, goldMat, 0x22d3ee, 2);
          addRailCannon(root, s * 2.75, -0.96, 0.55, 0.1, 2.0, dMat, goldMat, 0xe879f9, 2);
        });
        break;
      case 'wings_l1': // Lightning Blade Wings (inspired by left ship in image_2.png: jagged electric crystal plasma blades fanning out!)
        addSide((s) => {
          // Heavy swept armored wing pylon & outboard emitter nacelle
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.24, 1.48), pMat);
          pylon.position.set(s * 1.45, 0.04, 0.22);
          pylon.rotation.y = s * -0.18;
          root.add(pylon);
          const leadingEdge = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.12, 0.28), sMat);
          leadingEdge.position.set(s * 1.48, 0.08, -0.42);
          leadingEdge.rotation.y = s * -0.22;
          root.add(leadingEdge);
          const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.62), dMat);
          nacelle.position.set(s * 2.18, 0.06, 0.28);
          root.add(nacelle);
          const nacCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 1.38), sMat);
          nacCap.position.set(s * 2.18, 0.3, 0.24);
          root.add(nacCap);
          // Forward twin plasma guns tucked along nacelle
          addRailCannon(root, s * 1.62, -0.12, -0.68, 0.08, 1.56, dMat, sMat, glowMat.color.getHex(), 2);

          // 6 Razor-sharp fanned jagged lightning-crystal plasma blades projecting outward & aft!
          const shardSpecs = [
            // [ox, oy, oz, len, w, yaw, pitch, roll]
            [2.32, 0.24, 0.42, 2.75, 0.24, 0.42, 0.14, 0.48],
            [2.42, 0.12, 0.62, 3.25, 0.28, 0.62, 0.06, 0.22],
            [2.44, -0.02, 0.84, 2.95, 0.26, 0.84, -0.06, 0.0],
            [2.32, -0.16, 0.98, 2.45, 0.22, 1.04, -0.14, -0.24],
            [2.12, 0.36, 0.54, 1.95, 0.18, 0.32, 0.24, 0.72],
            [1.92, -0.26, 1.12, 1.72, 0.16, 1.18, -0.22, -0.45],
          ];
          shardSpecs.forEach(([ox, oy, oz, len, w, yaw, pitch, roll], i) => {
            const bladeGroup = new THREE.Group();
            bladeGroup.position.set(s * ox, oy, oz);
            bladeGroup.rotation.set(pitch, s * yaw, s * roll);

            // Outer sharp crystalline plasma spear
            const sGeo = new THREE.ConeGeometry(w, len, 4);
            sGeo.translate(0, len * 0.5, 0);
            sGeo.scale(1.0, 1.0, 0.34);
            sGeo.rotateZ(s * -Math.PI / 2);
            const outerShard = new THREE.Mesh(
              sGeo,
              i % 2 === 0 ? mHolo(pMat.color.getHex(), 0.78) : glowMat
            );
            bladeGroup.add(outerShard);

            // Incandescent white-hot inner lightning core spine
            const cGeo = new THREE.ConeGeometry(w * 0.42, len * 0.82, 4);
            cGeo.translate(0, len * 0.41, 0);
            cGeo.scale(1.0, 1.0, 0.26);
            cGeo.rotateZ(s * -Math.PI / 2);
            const coreMat = new THREE.MeshBasicMaterial({
              color: 0xffffff,
              transparent: true,
              opacity: 0.92,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            });
            coreMat.userData = { keepWhite: true };
            bladeGroup.add(new THREE.Mesh(cGeo, coreMat));

            root.add(bladeGroup);
          });

          // Crisp zigzag lightning energy arc ribbons spanning across the crystal tips!
          const arcPts = [
            new THREE.Vector3(s * 2.38, 0.18, 0.52),
            new THREE.Vector3(s * 3.15, 0.48, 0.95),
            new THREE.Vector3(s * 3.65, 0.18, 1.48),
            new THREE.Vector3(s * 4.25, 0.42, 1.92),
          ];
          const bolt = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 14, 0.042, 5, false),
            mGlow(glowMat.color.getHex())
          );
          root.add(bolt);
          const arcPts2 = [
            new THREE.Vector3(s * 2.36, -0.06, 0.68),
            new THREE.Vector3(s * 3.08, -0.24, 1.32),
            new THREE.Vector3(s * 3.82, -0.08, 1.95),
          ];
          const bolt2 = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts2), 12, 0.036, 5, false),
            sMat
          );
          root.add(bolt2);
        });
        break;
      case 'wings_l2': // Prismatic Crown (GOD-TIER colossal Sovereign Quad X-Wings w/ Energy Membranes!)
        addSide((s) => {
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.88, 1.56), goldMat);
          pylon.position.set(s * 0.96, 0.02, 0.52);
          root.add(pylon);
          // Upper Sovereign X-Wing + stepped prism armor
          addWingBlade(root, s, 2.02, 0.78, 0.3, 3.35, 0.16, 1.68, 0.34, -0.26, pMat, prismMat, cyanGlow, dMat);
          // Lower Sovereign X-Wing + stepped gold armor
          addWingBlade(root, s, 1.88, -0.72, 0.44, 3.1, 0.15, 1.52, -0.32, -0.24, goldMat, prismMat, magGlow, dMat);
          // Mid radiant plasma membrane connecting upper & lower X-blades
          const energy = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.18), mHolo(0xe879f9, 0.48));
          energy.position.set(s * 2.04, 0.02, 0.48);
          energy.rotation.y = s * -0.18;
          root.add(energy);
          const energyCore = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.56), mHolo(0x22d3ee, 0.56));
          energyCore.position.set(s * 2.04, 0.02, 0.46);
          energyCore.rotation.y = s * -0.18;
          root.add(energyCore);
          // 4 heavy wingtip coiled plasma lances (2 per side!)
          addRailCannon(root, s * 3.36, 1.38, 0.08, 0.14, 2.95, dMat, goldMat, 0x22d3ee, 3);
          addRailCannon(root, s * 3.14, -1.24, 0.24, 0.13, 2.65, dMat, goldMat, 0xfde047, 3);
          // Forward golden razor canards
          addWingBlade(root, s, 1.2, 0.02, -1.62, 1.82, 0.11, 0.62, 0, -0.44, goldMat, prismMat, cyanGlow, null);
        });
        break;
      case 'wings_c6': // Clipped Arrows (sleek compact delta!)
        addSide((s) => {
          addWingBlade(root, s, 1.56, 0.0, 0.34, 2.2, 0.12, 1.05, 0.05, -0.36, pMat, sMat, glowMat, dMat);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.96), dMat);
          cap.position.set(s * 2.58, 0.12, 0.72);
          cap.rotation.z = s * -0.18;
          root.add(cap);
          const dot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.12), glowMat);
          dot.position.set(s * 2.58, 0.14, 0.25);
          dot.rotation.z = s * -0.18;
          root.add(dot);
        });
        break;
      case 'wings_c7': // Twin Fins (double-stacked sleek stabilizers!)
        addSide((s) => {
          addWingBlade(root, s, 1.48, -0.02, 0.38, 2.08, 0.12, 1.15, 0, -0.22, pMat, sMat, glowMat, dMat);
          addTailFin(root, s, 1.72, 0.44, 0.62, 0.72, 0.88, -0.24, sMat, cyanGlow);
          addTailFin(root, s, 2.38, 0.38, 0.72, 0.56, 0.76, -0.12, dMat, glowMat);
        });
        break;
      case 'wings_c8': // Valkyrie Twin-Pod (inspired by reference image_2.png: stepped gull wings + downward winglets + twin gun pods!)
        addSide((s) => {
          // Inner cranked shoulder wing + stepped outer gull plate
          addWingBlade(root, s, 1.44, 0.08, 0.28, 1.56, 0.14, 1.28, 0.1, -0.22, pMat, sMat, glowMat, dMat);
          addWingBlade(root, s, 2.46, 0.02, 0.44, 1.22, 0.12, 0.96, -0.14, -0.1, sMat, dMat, glowMat, dMat);
          // Aggressive downward-canted outer bladelet
          const downTip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.92), dMat);
          downTip.position.set(s * 2.98, -0.32, 0.56);
          downTip.rotation.z = s * 0.34;
          root.add(downTip);
          // Forward wing-mounted twin-barrel gun pod
          const gunPod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 1.42), dMat);
          gunPod.position.set(s * 1.92, -0.16, -0.18);
          root.add(gunPod);
          [-0.12, 0.12].forEach((bx) => {
            addRailCannon(root, s * (1.92 + bx), -0.18, -1.02, 0.065, 1.05, dMat, sMat, 0x38bdf8, 1);
          });
        });
        break;
      case 'wings_c9': // Delta Canards (sleek forward canards + clean clipped delta wings)
        addSide((s) => {
          const canard = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 0.56), sMat);
          canard.position.set(s * 1.15, 0.08, -1.08);
          canard.rotation.y = s * -0.34;
          root.add(canard);
          addWingBlade(root, s, 1.62, -0.02, 0.36, 2.08, 0.12, 1.38, 0.06, -0.36, pMat, sMat, glowMat, dMat);
          const tipPod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.15, 8), dMat);
          tipPod.rotation.x = Math.PI / 2;
          tipPod.position.set(s * 2.55, 0.0, 0.52);
          root.add(tipPod);
          const tipGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.92), glowMat);
          tipGlow.position.set(s * 2.55, 0.08, 0.52);
          root.add(tipGlow);
        });
        break;
      case 'wings_r5': // SpaceShipTwo Booms (inspired by reference image_5.png: sweeping chrome delta + tall upturned twin tail booms!)
        addSide((s) => {
          // Smooth swept delta main wing
          addWingBlade(root, s, 1.78, -0.06, 0.22, 2.58, 0.13, 1.58, 0.04, -0.44, pMat, sMat, cyanGlow, dMat);
          // Long sleek outer fairing beam curving aft into the upturned boom
          const outerBeam = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 2.65), pMat);
          outerBeam.position.set(s * 2.38, 0.04, 0.92);
          root.add(outerBeam);
          const noseCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 8), sMat);
          noseCap.rotation.x = -Math.PI / 2;
          noseCap.position.set(s * 2.38, 0.04, -0.82);
          root.add(noseCap);
          // Signature diagonal upturned SpaceShipTwo twin tail-boom rudder fin!
          const boomFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.92, 1.18), pMat);
          boomFin.position.set(s * 2.62, 0.98, 1.82);
          boomFin.rotation.z = s * -0.26;
          boomFin.rotation.x = -0.32;
          root.add(boomFin);
          const finEdge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.78, 0.12), cyanGlow);
          finEdge.position.set(s * 2.62, 1.0, 1.24);
          finEdge.rotation.z = s * -0.26;
          finEdge.rotation.x = -0.32;
          root.add(finEdge);
          // Small horizontal outboard stabilizer perched on boom
          const hStab = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.09, 0.56), sMat);
          hStab.position.set(s * 3.1, 1.32, 2.02);
          root.add(hStab);
        });
        break;
      case 'wings_r6': // Hammerhead Quad-Jet (inspired by reference image_6.png: forward gull wings + 4 orange-intake jet pods + rear T-tail!)
        addSide((s) => {
          // Broad forward-mounted tapered gull wing
          addWingBlade(root, s, 2.02, 0.06, -0.18, 2.86, 0.15, 1.18, 0.08, -0.18, pMat, sMat, glowMat, dMat);
          // Dual underslung forward-angled jet pods with glowing amber-orange intakes!
          [1.46, 2.28].forEach((px, idx) => {
            const pz = idx === 0 ? -0.38 : -0.12;
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.48, 12), dMat);
            pod.rotation.x = Math.PI / 2;
            pod.position.set(s * px, -0.26, pz);
            root.add(pod);
            const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.34, 12), sMat);
            cowl.rotation.x = Math.PI / 2;
            cowl.position.set(s * px, -0.26, pz - 0.62);
            root.add(cowl);
            const intake = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), mGlow(0xf97316));
            intake.position.set(s * px, -0.26, pz - 0.8);
            intake.rotation.y = Math.PI;
            root.add(intake);
          });
          // Wide rear T-tail stabilizer arm
          const tArm = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 0.68), sMat);
          tArm.position.set(s * 0.96, 0.22, 1.72);
          root.add(tArm);
          const tBlock = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.95), dMat);
          tBlock.position.set(s * 1.44, 0.22, 1.82);
          root.add(tBlock);
        });
        break;
      case 'wings_e4': // Twin-Boom Gunship (inspired by reference image_2.png: massive twin dorsal rear booms + cranked gunship wings + quad wing guns!)
        addSide((s) => {
          // Colossal elongated armored dorsal rear boom flanking the hull
          const boom = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 4.1), dMat);
          boom.position.set(s * 1.24, 0.14, 0.56);
          root.add(boom);
          const boomArmor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 3.65), pMat);
          boomArmor.position.set(s * 1.24, 0.48, 0.52);
          root.add(boomArmor);
          const boomFin = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.6, 4), sMat);
          boomFin.rotation.x = Math.PI / 2;
          boomFin.scale.set(0.48, 1.0, 1.15);
          boomFin.position.set(s * 1.24, 0.24, 3.05);
          root.add(boomFin);
          const boomStripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 3.2), goldGlow);
          boomStripe.position.set(s * 1.24, 0.59, 0.48);
          root.add(boomStripe);
          // Stepped cranked white/obsidian outer assault wings + downward bladelet
          addWingBlade(root, s, 2.28, 0.08, 0.24, 1.88, 0.16, 1.56, 0.08, -0.14, pMat, goldMat, cyanGlow, dMat);
          addWingBlade(root, s, 3.28, -0.08, 0.58, 1.16, 0.13, 1.12, -0.34, -0.26, dMat, sMat, goldGlow, dMat);
          // Twin heavy forward cannon pods per side
          const podHousing = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 1.75), dMat);
          podHousing.position.set(s * 2.26, -0.18, -0.26);
          root.add(podHousing);
          addRailCannon(root, s * 2.06, -0.18, -1.28, 0.095, 1.65, dMat, goldMat, 0x22d3ee, 2);
          addRailCannon(root, s * 2.48, -0.18, -1.08, 0.085, 1.35, dMat, goldMat, 0xfbbf24, 2);
        });
        break;
      case 'wings_e5': // Solar Flare Arcs (curved golden energy blades!)
        addSide((s) => {
          const outerArc = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.16, 8, 24, Math.PI * 0.62), goldMat);
          outerArc.rotation.x = Math.PI / 2;
          outerArc.rotation.z = s > 0 ? -Math.PI * 0.31 : Math.PI * 0.69;
          outerArc.position.set(s * 0.68, 0.14, 0.25);
          root.add(outerArc);
          const innerArc = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.075, 6, 22, Math.PI * 0.58), goldGlow);
          innerArc.rotation.x = Math.PI / 2;
          innerArc.rotation.z = s > 0 ? -Math.PI * 0.29 : Math.PI * 0.71;
          innerArc.position.set(s * 0.68, 0.18, 0.25);
          root.add(innerArc);
          addWingBlade(root, s, 1.65, -0.16, 0.42, 2.48, 0.13, 1.15, -0.16, -0.22, pMat, dMat, cyanGlow, dMat);
          addRailCannon(root, s * 2.88, 0.14, -0.35, 0.12, 2.25, dMat, goldMat, 0xfde047, 2);
          const web = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.2), mHolo(0xfde047, 0.34));
          web.rotation.x = -Math.PI / 2;
          web.position.set(s * 1.72, 0.08, 0.35);
          root.add(web);
        });
        break;
      case 'wings_l3': // Solar Halo Wings (inspired by right ship in image_2.png: twin armored halo-ring emitters + blazing curved solar energy plumes!)
        addSide((s) => {
          // Sculpted curved wing boom carrying the giant outboard halo ring emitter
          const boom = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 1.38), pMat);
          boom.position.set(s * 1.48, 0.04, 0.16);
          boom.rotation.y = s * -0.14;
          root.add(boom);
          const boomTop = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.14, 0.88), sMat);
          boomTop.position.set(s * 1.48, 0.26, 0.14);
          root.add(boomTop);

          // Twin colossal vertical armored Halo-Ring Emitter frames (signature silhouette!)
          const haloGroup = new THREE.Group();
          haloGroup.position.set(s * 2.28, 0.08, 0.22);
          haloGroup.rotation.y = s * 0.22;

          const outerFrame = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.14, 10, 28), sMat);
          haloGroup.add(outerFrame);
          const midRim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.06, 8, 28), dMat);
          haloGroup.add(midRim);
          const plasmaRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.075, 8, 28), glowMat);
          haloGroup.add(plasmaRing);

          // Glowing central solar emitter orb inside each halo ring
          const coreMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.94,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          coreMat.userData = { keepWhite: true };
          const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), coreMat);
          haloGroup.add(coreOrb);
          const coreHalo = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 12), mHolo(glowMat.color.getHex(), 0.45));
          haloGroup.add(coreHalo);

          // Upper & lower armored crescent horn fins framing the halo ring
          const hornUp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.02, 5), pMat);
          hornUp.position.set(s * 0.18, 1.18, 0.14);
          hornUp.rotation.z = s * -0.42;
          hornUp.rotation.x = 0.28;
          haloGroup.add(hornUp);
          const hornDn = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.78, 5), pMat);
          hornDn.position.set(s * 0.12, -1.08, 0.16);
          hornDn.rotation.z = s * 0.48;
          hornDn.rotation.x = -0.22;
          haloGroup.add(hornDn);

          root.add(haloGroup);

          // Sweeping upper & lower curved solar-plasma crescent plumes erupting aft from the halo emitter!
          const plumeCurves = [
            // [curve points, radius, opacity]
            [
              [
                new THREE.Vector3(s * 2.28, 0.48, 0.36),
                new THREE.Vector3(s * 3.12, 1.24, 0.88),
                new THREE.Vector3(s * 3.85, 1.72, 1.65),
                new THREE.Vector3(s * 3.92, 1.98, 2.55),
              ],
              0.24,
              0.84,
            ],
            [
              [
                new THREE.Vector3(s * 2.38, 0.18, 0.42),
                new THREE.Vector3(s * 3.22, 0.56, 1.08),
                new THREE.Vector3(s * 4.02, 0.78, 1.88),
                new THREE.Vector3(s * 4.25, 0.92, 2.75),
              ],
              0.18,
              0.68,
            ],
            [
              [
                new THREE.Vector3(s * 2.3, -0.38, 0.38),
                new THREE.Vector3(s * 3.02, -0.92, 0.96),
                new THREE.Vector3(s * 3.55, -1.24, 1.72),
                new THREE.Vector3(s * 3.68, -1.32, 2.38),
              ],
              0.17,
              0.72,
            ],
          ];
          plumeCurves.forEach(([pts, rad, op]) => {
            const curve = new THREE.CatmullRomCurve3(pts);
            const outerTube = new THREE.Mesh(
              new THREE.TubeGeometry(curve, 18, rad, 8, false),
              mHolo(glowMat.color.getHex(), op * 0.62)
            );
            outerTube.scale.set(1.0, 0.56, 1.0);
            root.add(outerTube);

            const innerTube = new THREE.Mesh(
              new THREE.TubeGeometry(curve, 16, rad * 0.44, 6, false),
              coreMat
            );
            innerTube.scale.set(1.0, 0.48, 1.0);
            root.add(innerTube);
          });

          // Secondary translucent plasma energy ribbons connecting the curved arcs
          addEnergyWingSail(root, s, 2.28, 0.42, 0.38, 2.25, 1.68, 1.05, 0.56, -0.22, 0.24, glowMat.color.getHex(), 0.74);
          addEnergyWingSail(root, s, 2.28, -0.32, 0.42, 1.78, 1.15, 0.85, -0.42, -0.28, -0.18, pMat.color.getHex(), 0.52);

          // Integrated forward plasma lance under boom
          addRailCannon(root, s * 1.56, -0.18, -0.58, 0.085, 1.62, dMat, sMat, glowMat.color.getHex(), 2);
        });
        break;
      default: // wings_c1 Straight Fins (upgraded starter wings!)
        addSide((s) => {
          addWingBlade(root, s, 1.52, -0.04, 0.36, 2.15, 0.13, 1.28, 0, -0.16, pMat, sMat, glowMat, dMat);
          addRailCannon(root, s * 2.52, -0.04, 0.25, 0.09, 1.55, dMat, sMat, 0x38bdf8, 1);
        });
    }
  }

  function buildEnginePart(root, flames, spinners, partId, glowHex, goldMat, pMat, sMat, dMat, prismMat) {
    const body = dMat || mMetal(0x1e293b, true);
    const trim = sMat || mMetal(0x475569, false);
    const arm = pMat || mMetal(0x334155, true);
    const prism = prismMat || goldMat;
    const addBox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      root.add(m);
      return m;
    };

    switch (partId) {
      case 'engine_c2':
        addThrusterUnit(root, flames, -0.5, 0, 1.72, 0.25, 1.62, glowHex, body, trim);
        addThrusterUnit(root, flames, 0.5, 0, 1.72, 0.25, 1.62, glowHex, body, trim);
        addBox(1.36, 0.24, 0.52, 0, 0, 1.52, arm);
        break;
      case 'engine_c3':
        [-0.38, 0.38].forEach((ox) => addThrusterUnit(root, flames, ox, -0.04, 1.72, 0.26, 1.52, 0x38bdf8, body, trim));
        addBox(1.32, 0.58, 0.62, 0, -0.04, 1.55, arm);
        break;
      case 'engine_c4':
        addThrusterUnit(root, flames, 0, 0, 1.76, 0.4, 1.8, glowHex, body, trim);
        [-0.56, 0.56].forEach((ox) => addBox(0.14, 0.48, 0.64, ox, 0, 1.58, trim));
        break;
      case 'engine_c5':
        addThrusterUnit(root, flames, -0.78, 0, 1.66, 0.2, 1.48, 0x67e8f9, body, trim);
        addThrusterUnit(root, flames, 0.78, 0, 1.66, 0.2, 1.48, 0x67e8f9, body, trim);
        [-0.78, 0.78].forEach((ox) => addBox(0.56, 0.16, 0.45, ox * 0.55, 0, 1.48, arm));
        break;
      case 'engine_r1':
        addThrusterUnit(root, flames, 0, 0.06, 1.82, 0.3, 1.98, glowHex, body, trim);
        addThrusterUnit(root, flames, -0.74, -0.04, 1.66, 0.22, 1.65, 0x38bdf8, body, trim);
        addThrusterUnit(root, flames, 0.74, -0.04, 1.66, 0.22, 1.65, 0x38bdf8, body, trim);
        addBox(1.78, 0.24, 0.52, 0, 0, 1.46, arm);
        break;
      case 'engine_r2':
        [-1.02, 1.02].forEach((ox) => {
          addThrusterUnit(root, flames, ox, 0.02, 1.56, 0.3, 1.95, 0xc084fc, arm, trim);
          addBox(0.65, 0.18, 0.85, ox * 0.58, 0.02, 1.38, body);
        });
        break;
      case 'engine_r3': {
        addThrusterUnit(root, flames, 0, 0, 1.8, 0.36, 2.08, 0xc084fc, body, trim);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.065, 8, 28), trim);
        ring.position.set(0, 0, 1.94);
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mGlow(0xc084fc));
          node.position.set(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0);
          ring.add(node);
        }
        root.add(ring);
        spinners.push({ mesh: ring, axis: 'z', speed: 2.8 });
        break;
      }
      case 'engine_r4': // VTOL Twin-Drum (inspired by reference image_4.png: massive ribbed radial turbine drums + canted tail fins!)
        [-1, 1].forEach((s) => {
          const ox = s * 1.12;
          // Armored mounting strut connecting drum above rear flank
          addBox(0.56, 0.24, 0.85, s * 0.64, 0.16, 1.38, body);
          // Massive exposed cylindrical turbine drum
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.12, 16), body);
          drum.rotation.x = Math.PI / 2;
          drum.position.set(ox, 0.34, 1.48);
          root.add(drum);
          // Ribbed outer cooling rings + glowing neon green stator ring
          [-0.36, 0, 0.36].forEach((rz) => {
            const rib = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.055, 8, 20), rz === 0 ? mGlow(0x22c55e) : trim);
            rib.position.set(ox, 0.34, 1.48 + rz);
            root.add(rib);
          });
          // Spinning inner radial fan blades
          const fan = new THREE.Group();
          fan.position.set(ox, 0.34, 1.0);
          for (let i = 0; i < 6; i++) {
            const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.94, 0.08), trim);
            bl.rotation.z = (i * Math.PI) / 3;
            fan.add(bl);
          }
          root.add(fan);
          spinners.push({ mesh: fan, axis: 'z', speed: s * 5.2 });
          // Bold canted razor tail fin perched atop each turbine drum!
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.06, 0.92), arm);
          fin.position.set(ox + s * 0.18, 1.24, 1.62);
          fin.rotation.z = s * -0.28;
          root.add(fin);
          const finEdge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.1), mGlow(0x22c55e));
          finEdge.position.set(ox + s * 0.18, 1.24, 1.14);
          finEdge.rotation.z = s * -0.28;
          root.add(finEdge);
          addThrusterUnit(root, flames, ox, 0.34, 1.98, 0.38, 2.05, 0x22c55e, body, trim);
        });
        break;
      case 'engine_e1':
        [-0.92, -0.32, 0.32, 0.92].forEach((ox, i) => {
          const isInner = i === 1 || i === 2;
          addThrusterUnit(root, flames, ox, isInner ? 0.08 : -0.08, 1.76, isInner ? 0.24 : 0.22, 2.22, isInner ? 0xfbbf24 : glowHex, body, goldMat);
        });
        addBox(2.26, 0.24, 0.54, 0, 0, 1.48, goldMat);
        break;
      case 'engine_e2':
        addThrusterUnit(root, flames, 0, 0.18, 1.9, 0.34, 2.45, 0xfbbf24, arm, goldMat);
        addThrusterUnit(root, flames, -0.74, -0.16, 1.7, 0.26, 2.05, 0xe879f9, body, goldMat);
        addThrusterUnit(root, flames, 0.74, -0.16, 1.7, 0.26, 2.05, 0xe879f9, body, goldMat);
        addBox(1.78, 0.2, 0.56, 0, -0.04, 1.48, goldMat);
        break;
      case 'engine_e3': {
        addThrusterUnit(root, flames, 0, 0, 1.86, 0.34, 2.25, 0xfbbf24, body, goldMat);
        [-0.9, 0.9].forEach((ox) => addThrusterUnit(root, flames, ox, 0, 1.7, 0.22, 1.9, 0x22d3ee, arm, goldMat));
        const r = new THREE.Group();
        r.position.set(0, 0, 1.94);
        r.add(new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.07, 8, 32), goldMat));
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mGlow(i % 2 === 0 ? 0xfde047 : 0x22d3ee));
          n.position.set(Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0);
          r.add(n);
        }
        root.add(r);
        spinners.push({ mesh: r, axis: 'z', speed: -2.2 });
        break;
      }
      case 'engine_l1': { // Penta Hyperdrive (5-thruster cathedral drive!)
        addThrusterUnit(root, flames, 0, 0.04, 2.04, 0.4, 2.85, 0xfde047, body, goldMat);
        addThrusterUnit(root, flames, -0.88, 0, 1.82, 0.28, 2.28, 0x22d3ee, arm, goldMat);
        addThrusterUnit(root, flames, 0.88, 0, 1.82, 0.28, 2.28, 0x22d3ee, arm, goldMat);
        addThrusterUnit(root, flames, -1.68, -0.26, 1.54, 0.22, 1.88, 0xe879f9, prism, goldMat);
        addThrusterUnit(root, flames, 1.68, -0.26, 1.54, 0.22, 1.88, 0xe879f9, prism, goldMat);
        addBox(3.45, 0.18, 0.52, 0, -0.06, 1.52, body);
        addBox(3.52, 0.08, 0.34, 0, 0.04, 1.52, goldMat);
        break;
      }
      case 'engine_l2': { // Infinity Halo Drive (triple core + dual astrolabe rings!)
        addThrusterUnit(root, flames, 0, 0, 2.0, 0.38, 2.7, 0x22d3ee, prism, goldMat);
        addThrusterUnit(root, flames, -0.92, 0, 1.76, 0.26, 2.2, 0xfde047, body, goldMat);
        addThrusterUnit(root, flames, 0.92, 0, 1.76, 0.26, 2.2, 0xfde047, body, goldMat);
        const h1 = new THREE.Group();
        h1.position.set(0, 0, 1.9);
        h1.add(new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.065, 8, 32), mHolo(0xfde047, 0.9)));
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mGlow(0xfde047));
          n.position.set(Math.cos(a) * 1.26, Math.sin(a) * 1.26, 0);
          h1.add(n);
        }
        root.add(h1);
        spinners.push({ mesh: h1, axis: 'z', speed: 2.6 });
        const h2 = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.05, 8, 32), mHolo(0xe879f9, 0.85));
        h2.position.set(0, 0, 2.06);
        root.add(h2);
        spinners.push({ mesh: h2, axis: 'z', speed: -1.8 });
        break;
      }
      case 'engine_c6': { // Tri-Cowl Main (inspired by reference image.png: huge central stepped bell + two sleek cheek nacelles!)
        const mainCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.92, 16), arm);
        mainCowl.rotation.x = Math.PI / 2;
        mainCowl.position.set(0, 0.02, 1.56);
        root.add(mainCowl);
        const mainCollar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 8, 20), trim);
        mainCollar.position.set(0, 0.02, 1.98);
        root.add(mainCollar);
        addThrusterUnit(root, flames, 0, 0.02, 2.02, 0.4, 2.05, glowHex, body, trim);
        [-0.78, 0.78].forEach((ox) => {
          const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.02, 12), arm);
          cowl.rotation.x = Math.PI / 2;
          cowl.position.set(ox, -0.02, 1.48);
          root.add(cowl);
          addThrusterUnit(root, flames, ox, -0.02, 1.94, 0.19, 1.45, 0x38bdf8, body, trim);
        });
        break;
      }
      case 'engine_c7': // Side Thrusters
        addThrusterUnit(root, flames, 0, 0.02, 1.74, 0.28, 1.62, glowHex, body, trim);
        [-0.95, 0.95].forEach((ox) => {
          addThrusterUnit(root, flames, ox, -0.08, 1.52, 0.2, 1.48, 0x67e8f9, arm, trim);
          addBox(0.55, 0.14, 0.48, ox * 0.58, -0.04, 1.46, body);
        });
        break;
      case 'engine_c8': // Stealth Vent Twin (inspired by reference image_3.png: dorsal nacelle twins w/ tall fins + dual cyan vents!)
        [-1, 1].forEach((s) => {
          const ox = s * 0.62;
          const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.18, 12), body);
          nacelle.rotation.x = Math.PI / 2;
          nacelle.position.set(ox, 0.22, 1.58);
          root.add(nacelle);
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.98, 0.88), arm);
          fin.position.set(ox + s * 0.06, 0.86, 1.68);
          fin.rotation.z = s * -0.14;
          root.add(fin);
          addThrusterUnit(root, flames, ox, 0.22, 2.08, 0.22, 1.68, 0x38bdf8, body, trim);
          // Lower twin glowing round micro vents
          [-0.18, 0.18].forEach((vx) => {
            const v = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), mGlow(0x22d3ee));
            v.position.set(s * (0.68 + vx), -0.18, 1.92);
            root.add(v);
          });
        });
        addBox(1.52, 0.18, 0.64, 0, -0.18, 1.56, arm);
        break;
      case 'engine_c9': // Dual Slit Drive (compact twin rectangular vector nozzles w/ clean center fin)
        addBox(1.68, 0.42, 0.92, 0, 0.0, 1.58, body);
        [-0.46, 0.46].forEach((ox) => {
          addThrusterUnit(root, flames, ox, 0.0, 2.02, 0.24, 1.64, glowHex, body, trim);
        });
        const slitFin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.82), arm);
        slitFin.position.set(0, 0.48, 1.66);
        root.add(slitFin);
        break;
      case 'engine_r5': { // Tri-Ring Array
        addThrusterUnit(root, flames, 0, 0.18, 1.82, 0.28, 2.02, 0xc084fc, arm, trim);
        [-0.68, 0.68].forEach((ox) => addThrusterUnit(root, flames, ox, -0.16, 1.68, 0.24, 1.82, 0x38bdf8, body, trim));
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 8, 26), mHolo(0xc084fc, 0.85));
        r.position.set(0, 0, 1.94);
        root.add(r);
        spinners.push({ mesh: r, axis: 'z', speed: 2.2 });
        break;
      }
      case 'engine_r6': // Quad-Pod T-Tail (inspired by reference image_6.png: 4 angled orange-core jet nacelles + wide rear T-tail twin block!)
        [-1, 1].forEach((s) => {
          [0.92, 1.62].forEach((ox, idx) => {
            const px = s * ox;
            const py = idx === 0 ? 0.1 : -0.12;
            const pz = idx === 0 ? 1.56 : 1.38;
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.35, 12), body);
            pod.rotation.x = Math.PI / 2;
            pod.position.set(px, py, pz);
            root.add(pod);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.04, 6, 16), mGlow(0xf97316));
            ring.position.set(px, py, pz + 0.62);
            root.add(ring);
            addThrusterUnit(root, flames, px, py, pz + 0.64, 0.21, 1.85, 0xf97316, body, trim);
          });
          // Wide rear T-tail block thruster
          addBox(0.56, 0.34, 0.96, s * 0.72, 0.36, 2.38, arm);
          addBox(0.42, 0.18, 0.12, s * 0.72, 0.36, 2.86, mGlow(0xfbbf24));
        });
        addBox(0.46, 0.36, 1.5, 0, 0.18, 1.88, body);
        addBox(1.88, 0.2, 0.56, 0, 0.36, 2.36, trim);
        break;
      case 'engine_e4': // Twin-Boom Burners (inspired by reference image_2.png: massive armored dorsal exhaust booms w/ gold cooling ribs!)
        [-1, 1].forEach((s) => {
          const ox = s * 0.92;
          // Elongated heavy rear boom casing
          addBox(0.68, 0.56, 2.25, ox, 0.14, 1.78, body);
          addBox(0.58, 0.14, 2.15, ox, 0.45, 1.74, arm);
          // Gold cooling ribs along each boom
          [1.2, 1.75, 2.3].forEach((rz) => addBox(0.76, 0.1, 0.12, ox, 0.26, rz, goldMat));
          // Vertical stabilizer vane
          addBox(0.1, 0.76, 1.15, ox + s * 0.28, 0.62, 2.28, trim);
          // Recessed glowing rectangular vector exhausts
          addBox(0.46, 0.24, 0.12, ox, 0.1, 2.92, mGlow(0xfbbf24));
          addThrusterUnit(root, flames, ox, 0.1, 2.75, 0.28, 2.55, 0xfbbf24, body, goldMat);
        });
        addBox(1.65, 0.22, 0.58, 0, 0.04, 1.48, goldMat);
        break;
      case 'engine_e5': { // Chrome Tail-Boom (inspired by reference image_5.png: central orbital bell + dramatic upturned SpaceShipTwo booms!)
        const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.1, 18), arm);
        bell.rotation.x = Math.PI / 2;
        bell.position.set(0, 0.02, 1.72);
        root.add(bell);
        const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.06, 8, 24), goldMat);
        bellRing.position.set(0, 0.02, 2.2);
        root.add(bellRing);
        addThrusterUnit(root, flames, 0, 0.02, 2.12, 0.42, 2.65, 0x22d3ee, body, goldMat);
        [-1, 1].forEach((s) => {
          // Upturned twin SpaceShipTwo tail booms with glowing plasma fins
          const boom = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 1.92), arm);
          boom.position.set(s * 1.12, 0.12, 1.56);
          root.add(boom);
          const tallFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.72, 1.05), arm);
          tallFin.position.set(s * 1.38, 0.96, 2.18);
          tallFin.rotation.z = s * -0.26;
          tallFin.rotation.x = -0.28;
          root.add(tallFin);
          const finStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.62, 0.12), mGlow(0x22d3ee));
          finStrip.position.set(s * 1.38, 0.98, 1.64);
          finStrip.rotation.z = s * -0.26;
          finStrip.rotation.x = -0.28;
          root.add(finStrip);
          const hTail = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.48), goldMat);
          hTail.position.set(s * 1.82, 1.24, 2.34);
          root.add(hTail);
          addThrusterUnit(root, flames, s * 1.12, 0.12, 2.48, 0.16, 1.65, 0x38bdf8, body, goldMat);
        });
        break;
      }
      case 'engine_l3': { // Supernova Throne (GOD-TIER 7-nozzle + Twin Golden Solar Halos!)
        addThrusterUnit(root, flames, 0, 0.08, 2.12, 0.44, 3.05, 0xfde047, body, goldMat);
        [-0.92, 0.92].forEach((ox) => addThrusterUnit(root, flames, ox, 0.14, 1.88, 0.28, 2.42, 0x22d3ee, arm, goldMat));
        [-0.64, 0.64].forEach((ox) => addThrusterUnit(root, flames, ox, -0.32, 1.76, 0.24, 2.15, 0xe879f9, prism, goldMat));
        [-1.72, 1.72].forEach((ox) => addThrusterUnit(root, flames, ox, -0.18, 1.58, 0.22, 1.98, 0xfde047, body, goldMat));
        addBox(3.7, 0.2, 0.56, 0, -0.06, 1.5, body);
        addBox(3.76, 0.09, 0.36, 0, 0.06, 1.5, goldMat);
        const halo1 = new THREE.Group();
        halo1.position.set(0, 0.04, 1.98);
        halo1.add(new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.07, 8, 36), mHolo(0xfde047, 0.92)));
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), mGlow(i % 2 === 0 ? 0xfde047 : 0x22d3ee));
          n.position.set(Math.cos(a) * 1.48, Math.sin(a) * 1.48, 0);
          halo1.add(n);
        }
        root.add(halo1);
        spinners.push({ mesh: halo1, axis: 'z', speed: 2.2 });
        const halo2 = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.052, 8, 36), mHolo(0x22d3ee, 0.84));
        halo2.position.set(0, 0.04, 2.14);
        root.add(halo2);
        spinners.push({ mesh: halo2, axis: 'z', speed: -1.5 });
        break;
      }
      default: // engine_c1 Single Jet
        addThrusterUnit(root, flames, 0, 0, 1.72, 0.32, 1.62, glowHex, body, trim);
    }
  }

  function buildAuraPart(root, spinners, navLights, partId, glowHex, goldMat, pMat, sMat, dMat, prismMat) {
    const body = dMat || mMetal(0x1e293b, true);
    const steel = mMetal(0x64748b, true);
    const trim = sMat || mMetal(0x94a3b8, false);
    const arm = pMat || mMetal(0x334155, true);
    const prism = prismMat || goldMat;

    switch (partId) {
      case 'aura_c2':
        [-1.06, 1.06].forEach((ox) => {
          addRailCannon(root, ox, -0.14, -0.35, 0.11, 1.65, steel, trim, glowHex, 1);
        });
        break;
      case 'aura_c3': {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.82, 0.78), arm);
        fin.position.set(0, 0.78, 0.98);
        fin.rotation.x = -0.32;
        root.add(fin);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.12), mGlow(glowHex));
        edge.position.set(0, 0.8, 0.58);
        edge.rotation.x = -0.32;
        root.add(edge);
        break;
      }
      case 'aura_c4': {
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 1.2, 8), steel);
        mast.rotation.x = Math.PI / 2;
        mast.position.set(0, 0.04, -2.55);
        root.add(mast);
        const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mGlow(glowHex));
        tip.position.set(0, 0.04, -3.2);
        root.add(tip);
        break;
      }
      case 'aura_c5':
        [-1.02, 1.02].forEach((ox) => {
          addIntakeNacelle(root, ox, 0.14, 0.18, 0.32, 0.32, 1.24, steel, arm, mGlow(glowHex));
        });
        break;
      case 'aura_r1': {
        const hg = new THREE.Group();
        hg.rotation.x = Math.PI / 2;
        hg.position.set(0, 0.3, 0.25);
        hg.add(new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.05, 8, 32), mHolo(0xc084fc, 0.88)));
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), mGlow(i % 2 === 0 ? 0xc084fc : 0x38bdf8));
          n.position.set(Math.cos(a) * 1.52, Math.sin(a) * 1.52, 0);
          hg.add(n);
        }
        root.add(hg);
        spinners.push({ mesh: hg, axis: 'z', speed: 1.8 });
        break;
      }
      case 'aura_r2': {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 1.85), body);
        base.position.set(0, 0.62, 0.38);
        root.add(base);
        addRailCannon(root, 0, 0.82, -0.05, 0.13, 2.75, body, trim, 0xc084fc, 3);
        break;
      }
      case 'aura_r3':
        [-1.78, 1.78].forEach((ox, i) => {
          const og = new THREE.Group();
          og.position.set(ox, 0.64, 0.15);
          og.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mGlow(i === 0 ? 0xc084fc : 0x38bdf8)));
          og.add(new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 6, 18), trim));
          root.add(og);
          spinners.push({ mesh: og, axis: 'y', speed: i === 0 ? 2.8 : -2.8 });
        });
        break;
      case 'aura_r4': {
        const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.02, 1.48), body);
        crest.position.set(0, 0.78, 0.68);
        crest.rotation.x = -0.24;
        root.add(crest);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.92, 0.24), mGlow(0xc084fc));
        blade.position.set(0, 0.82, -0.04);
        blade.rotation.x = -0.24;
        root.add(blade);
        const holo = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.86), mHolo(0xc084fc, 0.62));
        holo.rotation.y = Math.PI / 2;
        holo.position.set(0, 0.88, 0.88);
        root.add(holo);
        break;
      }
      case 'aura_e1': {
        const g1 = new THREE.Group();
        g1.position.set(0, 0.18, 0.35);
        g1.add(new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.06, 8, 36), mHolo(0xfbbf24, 0.9)));
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), goldMat);
          n.position.set(Math.cos(a) * 1.74, Math.sin(a) * 1.74, 0);
          g1.add(n);
        }
        root.add(g1);
        spinners.push({ mesh: g1, axis: 'y', speed: 1.5 });
        const g2 = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.05, 8, 32), mHolo(0x38bdf8, 0.84));
        g2.rotation.x = Math.PI / 2;
        g2.position.set(0, 0.18, 0.35);
        root.add(g2);
        spinners.push({ mesh: g2, axis: 'z', speed: -2.2 });
        break;
      }
      case 'aura_e2':
        for (let i = 0; i < 4; i++) {
          const ang = (Math.PI / 2) * i + Math.PI / 4;
          const cg = new THREE.Group();
          cg.position.set(Math.cos(ang) * 2.02, 0.64 + (i % 2) * 0.25, Math.sin(ang) * 0.85);
          cg.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mGlow(i % 2 === 0 ? 0xfbbf24 : 0x22d3ee)));
          cg.add(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 6, 16), goldMat));
          root.add(cg);
          spinners.push({ mesh: cg, axis: 'y', speed: 2.4 });
        }
        break;
      case 'aura_e3': {
        const crown = new THREE.Group();
        crown.rotation.x = Math.PI / 2;
        crown.position.set(0, 1.0, 0.1);
        crown.add(new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.08, 8, 28), goldMat));
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 4), mGlow(0xfde047));
          spike.position.set(Math.cos(a) * 1.22, Math.sin(a) * 1.22, 0.18);
          spike.rotation.x = Math.PI / 2;
          crown.add(spike);
        }
        root.add(crown);
        spinners.push({ mesh: crown, axis: 'z', speed: 1.4 });
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), mGlow(0xfde047));
        core.position.set(0, 1.0, 0.1);
        root.add(core);
        spinners.push({ mesh: core, axis: 'y', speed: -3.2 });
        break;
      }
      case 'aura_l1': { // Prismatic Trinity (3-axis celestial astrolabe!)
        const rA = new THREE.Group();
        rA.position.set(0, 0.18, 0.28);
        rA.add(new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.065, 8, 36), mHolo(0xfde047, 0.9)));
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mGlow(0xfde047));
          n.position.set(Math.cos(a) * 1.94, Math.sin(a) * 1.94, 0);
          rA.add(n);
        }
        root.add(rA);
        spinners.push({ mesh: rA, axis: 'z', speed: 2.2 });

        const rB = new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.05, 8, 36), mHolo(0xe879f9, 0.8));
        rB.rotation.y = Math.PI / 3;
        rB.position.set(0, 0.18, 0.28);
        root.add(rB);
        spinners.push({ mesh: rB, axis: 'y', speed: -1.7 });

        const rC = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.044, 8, 36), mHolo(0x22d3ee, 0.76));
        rC.rotation.x = Math.PI / 2;
        rC.position.set(0, 0.18, 0.28);
        root.add(rC);
        spinners.push({ mesh: rC, axis: 'z', speed: 1.3 });
        break;
      }
      case 'aura_l2': { // Singularity Drones (dual armored wingman mini-fighters in spinning halos!)
        const group = new THREE.Group();
        group.position.set(0, 0.44, 0.12);
        [-2.35, 2.35].forEach((ox, i) => {
          const drone = new THREE.Group();
          drone.position.set(ox, 0.22, 0);
          const dHull = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.78), i === 0 ? goldMat : prism);
          drone.add(dHull);
          const dNose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 4), mGlow(i === 0 ? 0xfde047 : 0x22d3ee));
          dNose.rotation.x = -Math.PI / 2;
          dNose.position.set(0, 0, -0.6);
          drone.add(dNose);
          const dWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.34), body);
          dWing.position.set(0, 0, 0.1);
          drone.add(dWing);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.042, 6, 20), mHolo(i === 0 ? 0xe879f9 : 0x22d3ee, 0.88));
          ring.position.set(ox, 0.22, 0);
          group.add(drone);
          group.add(ring);
          spinners.push({ mesh: ring, axis: 'x', speed: i === 0 ? 3.2 : -3.2 });
        });
        root.add(group);
        spinners.push({ mesh: group, axis: 'y', speed: 0.9 });
        break;
      }
      case 'aura_c6': // Micro Missiles
        [-1.12, 1.12].forEach((ox) => {
          const pod = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 1.12), steel);
          pod.position.set(ox, 0.24, 0.22);
          root.add(pod);
          [-0.08, 0.08].forEach((mx) => {
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), mGlow(glowHex));
            cap.position.set(ox + mx, 0.28, -0.36);
            root.add(cap);
          });
        });
        break;
      case 'aura_c7': // Dual Radar
        [-0.48, 0.48].forEach((ox) => {
          const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.65, 6), steel);
          mast.position.set(ox, 0.72, 0.85);
          root.add(mast);
          const dish = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mGlow(glowHex));
          dish.position.set(ox, 1.06, 0.85);
          root.add(dish);
        });
        break;
      case 'aura_c8': // Twin Spoilers
        [-0.78, 0.78].forEach((ox) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 0.42), steel);
          post.position.set(ox, 0.64, 1.05);
          root.add(post);
        });
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.09, 0.52), arm);
        wing.position.set(0, 0.94, 1.05);
        root.add(wing);
        const edge = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.06, 0.1), mGlow(glowHex));
        edge.position.set(0, 0.96, 0.78);
        root.add(edge);
        break;
      case 'aura_c9': // Tail Stabilizer (twin angled dorsal fins w/ crisp glowing spine beacon)
        [-0.56, 0.56].forEach((ox, idx) => {
          const s = idx === 0 ? -1 : 1;
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.86, 0.78), arm);
          fin.position.set(ox, 0.72, 1.12);
          fin.rotation.z = s * -0.22;
          root.add(fin);
          const trimEdge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.09), mGlow(glowHex));
          trimEdge.position.set(ox, 0.74, 0.72);
          trimEdge.rotation.z = s * -0.22;
          root.add(trimEdge);
        });
        const spineCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.86), steel);
        spineCap.position.set(0, 0.52, 1.02);
        root.add(spineCap);
        break;
      case 'aura_r5': { // Tri-Shield Orbs
        const grp = new THREE.Group();
        grp.position.set(0, 0.52, 0.2);
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3;
          const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mGlow(i === 0 ? 0x22d3ee : 0xc084fc));
          orb.position.set(Math.cos(a) * 1.65, 0.12, Math.sin(a) * 1.15);
          grp.add(orb);
        }
        root.add(grp);
        spinners.push({ mesh: grp, axis: 'y', speed: 2.0 });
        break;
      }
      case 'aura_r6': // Shoulder Cannons
        [-0.95, 0.95].forEach((ox) => {
          const mount = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 1.15), body);
          mount.position.set(ox, 0.64, 0.35);
          root.add(mount);
          addRailCannon(root, ox, 0.84, -0.05, 0.11, 2.25, steel, trim, 0xc084fc, 2);
        });
        break;
      case 'aura_e4': { // Arc Reactor Spine
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 2.45), body);
        spine.position.set(0, 0.68, 0.32);
        root.add(spine);
        [-0.55, 0.2, 0.95].forEach((oz, idx) => {
          const core = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 20), mGlow(idx === 1 ? 0x22d3ee : 0xfbbf24));
          core.rotation.x = Math.PI / 2;
          core.position.set(0, 0.84, oz);
          root.add(core);
          const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), mGlow(0xfde047));
          jewel.position.set(0, 0.92, oz);
          root.add(jewel);
        });
        break;
      }
      case 'aura_e5': // Hyper-Wings Crest (glowing energy arch above hull!)
        [-1, 1].forEach((s) => {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.56), goldMat);
          fin.position.set(s * 0.98, 1.04, 0.58);
          fin.rotation.z = s * 0.42;
          fin.rotation.y = s * -0.22;
          root.add(fin);
          const h = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.42), mHolo(s > 0 ? 0x22d3ee : 0xfde047, 0.72));
          h.position.set(s * 1.15, 1.16, 0.66);
          h.rotation.z = s * 0.42;
          h.rotation.y = s * -0.22;
          root.add(h);
        });
        break;
      case 'aura_l3': { // Celestial Orrery (GOD-TIER Rotating Solar System Rings + Orbiting Worlds!)
        const orr = new THREE.Group();
        orr.position.set(0, 0.55, 0.25);
        const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.055, 8, 36), mHolo(0xfde047, 0.9));
        r1.rotation.x = Math.PI / 2;
        orr.add(r1);
        const r2 = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.045, 8, 36), mHolo(0x22d3ee, 0.84));
        r2.rotation.x = Math.PI / 3;
        orr.add(r2);
        const r3 = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.04, 8, 36), mHolo(0xe879f9, 0.8));
        r3.rotation.y = Math.PI / 4;
        orr.add(r3);
        const cols = [0xfde047, 0x22d3ee, 0xe879f9, 0xfbbf24, 0x38bdf8, 0xf472b6];
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const planet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mGlow(cols[i]));
          const rad = i % 2 === 0 ? 1.85 : 2.25;
          planet.position.set(Math.cos(a) * rad, i % 2 === 0 ? 0 : Math.sin(a) * 0.85, Math.sin(a) * rad);
          orr.add(planet);
        }
        root.add(orr);
        spinners.push({ mesh: orr, axis: 'y', speed: 1.35 });
        spinners.push({ mesh: r2, axis: 'z', speed: -1.8 });
        spinners.push({ mesh: r3, axis: 'x', speed: 1.4 });
        break;
      }
      default: { // aura_c1 Nav Beacon (upgraded armored sensor pod!)
        const mast = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.32), body);
        mast.position.set(0, 0.56, 0.75);
        root.add(mast);
        const bm = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.94 });
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), bm);
        b.position.set(0, 0.74, 0.75);
        root.add(b);
        navLights.push({ mat: bm, phase: 0.4 });
      }
    }
  }

  function buildCustomShipMesh(equipped, houseTheme, customColors) {
    const eq = Object.assign({}, DEFAULT_EQUIPPED, equipped || {});
    const colorMap = normalizeColors(customColors || (equipped && equipped.colors));
    const hullPart = PART_MAP[eq.hull] || PART_MAP.hull_c1;
    const rarityHex = (RARITY_META[hullPart.rarity] || RARITY_META.common).hex;

    const palHull = resolveSlotPalette('hull', colorMap, houseTheme);
    const palWings = resolveSlotPalette('wings', colorMap, houseTheme);
    const palEngine = resolveSlotPalette('engine', colorMap, houseTheme);
    const palAura = resolveSlotPalette('aura', colorMap, houseTheme);

    const def = {
      num: 11,
      name: 'Custom Forge',
      short: 'CUSTOM',
      primary: palHull.primary,
      secondary: palHull.secondary,
      accent: palHull.accent,
      glow: palEngine.glow,
      cockpit: '#090d16',
    };

    const root = new THREE.Group();
    const flames = [];
    const spinners = [];
    const navLights = [];

    const dMat = mMetal(0x0f172a, true);
    dMat.userData = { keepDark: true };

    const makeSlotMats = (pal) => ({
      pMat: mHull(pal.primary, pal.primary, 0.04, true),
      sMat: mHull(pal.secondary, pal.glow, 0.04, true),
      goldMat: mHull(pal.accent, pal.glow, 0.05, true),
      prismMat: mHull(pal.secondary, pal.glow, 0.07, true),
      glowMat: mGlow(pal.glow),
    });
    const mh = makeSlotMats(palHull);
    const mw = makeSlotMats(palWings);
    const me = makeSlotMats(palEngine);
    const ma = makeSlotMats(palAura);

    const hullGrp = new THREE.Group();
    buildHullPart(hullGrp, eq.hull, mh.pMat, mh.sMat, dMat, mh.goldMat, mh.glowMat, mh.prismMat, rarityHex);
    enforceTwoColorGroup(hullGrp, palHull, mh);
    root.add(hullGrp);

    const wingsGrp = new THREE.Group();
    buildWingsPart(wingsGrp, eq.wings, mw.pMat, mw.sMat, dMat, mw.goldMat, mw.glowMat, mw.prismMat);
    enforceTwoColorGroup(wingsGrp, palWings, mw);
    root.add(wingsGrp);

    const engineGrp = new THREE.Group();
    buildEnginePart(engineGrp, flames, spinners, eq.engine, palEngine.glow, me.goldMat, me.pMat, me.sMat, dMat, me.prismMat);
    enforceTwoColorGroup(engineGrp, palEngine, me);
    root.add(engineGrp);

    const auraGrp = new THREE.Group();
    buildAuraPart(auraGrp, spinners, navLights, eq.aura, palAura.glow, ma.goldMat, ma.pMat, ma.sMat, dMat, ma.prismMat);
    enforceTwoColorGroup(auraGrp, palAura, ma);
    root.add(auraGrp);

    // Safe hex shield bubble matching buildShipMesh contract
    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(2.55, 22, 16),
      new THREE.MeshBasicMaterial({
        map: window._swHexShieldTex || null,
        color: palHull.glow,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    shield.scale.set(1.06, 0.64, 1.24);
    shield.visible = false;
    root.add(shield);

    root.scale.set(0.84, 0.84, 0.84);
    return { root, def, flames, spinners, navLights, shield, isCustom: true };
  }

  /** Builds a single isolated modular part (hull, wings, engine, or aura) for crisp 3D preview thumbnails! */
  function buildIsolatedPartMesh(partId, houseTheme, customColors) {
    const part = PART_MAP[partId] || PART_MAP.hull_c1;
    const rarityHex = (RARITY_META[part.rarity] || RARITY_META.common).hex;
    const pal = resolveSlotPalette(part.slot, customColors, houseTheme);
    const primary = pal.primary;
    const secondary = pal.secondary;
    const glow = pal.glow;

    const root = new THREE.Group();
    const flames = [];
    const spinners = [];
    const navLights = [];

    const pMat = mHull(primary, primary, 0.04, true);
    const sMat = mHull(secondary, glow, 0.04, true);
    const dMat = mMetal(0x0f172a, true);
    dMat.userData = { keepDark: true };
    const goldMat = mHull(pal.accent, glow, 0.05, true);
    const glowMat = mGlow(glow);
    const prismMat = mHull(secondary, glow, 0.07, true);
    const slotMats = { pMat, sMat, goldMat, prismMat, glowMat };

    if (part.slot === 'hull') {
      buildHullPart(root, part.id, pMat, sMat, dMat, goldMat, glowMat, prismMat, rarityHex);
    } else if (part.slot === 'wings') {
      buildWingsPart(root, part.id, pMat, sMat, dMat, goldMat, glowMat, prismMat);
      // Sleek obsidian core spine so wing pairs read coherently in isolation
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 1.5), dMat);
      hub.position.set(0, 0, 0.28);
      root.add(hub);
    } else if (part.slot === 'engine') {
      buildEnginePart(root, flames, spinners, part.id, glow, goldMat, pMat, sMat, dMat, prismMat);
      // Shift engine block to visual center for clean close-up framing
      root.position.set(0, 0, -1.75);
      flames.forEach((f) => {
        if (f.outer) f.outer.scale.set(0.85, 0.65, 0.85);
        if (f.core) f.core.scale.set(0.85, 0.65, 0.85);
      });
    } else {
      buildAuraPart(root, spinners, navLights, part.id, glow, goldMat, pMat, sMat, dMat, prismMat);
      const anchor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 1.15), dMat);
      anchor.position.set(0, 0.0, 0.15);
      root.add(anchor);
    }
    enforceTwoColorGroup(root, pal, slotMats);
    return { root, part, flames, spinners, navLights };
  }

  // ---- Firebase / Local Inventory Manager (/inventory/{studentId}) ----
  class CustomInventoryManager {
    constructor() {
      this.studentId = '';
      this.unlockAll = false; // Teacher accounts automatically get all 88 skins!
      this.data = this._defaultData();
    }

    setUnlockAll(enabled) {
      this.unlockAll = Boolean(enabled);
    }

    _defaultData() {
      return {
        owned: STARTER_OWNED.slice(),
        equipped: Object.assign({}, DEFAULT_EQUIPPED),
        colors: Object.assign({}, DEFAULT_COLORS),
        dust: 0,
        lastDropDate: '',
        bestChallengeScore: 0,
        challengeCleared: false,
        clearedShips: [],
        updatedAt: Date.now(),
      };
    }

    _storageKey(id) {
      return `starship_inv_v1_${sanitizeKey(id)}`;
    }

    _getDbUrl() {
      const mp = window.STARWARP_MP;
      if (mp && mp.isLiveConfigured && mp.isLiveConfigured() && mp.getFirebaseDbUrl) {
        return mp.getFirebaseDbUrl();
      }
      return '';
    }

    _readLocal(id) {
      try {
        const raw = localStorage.getItem(this._storageKey(id));
        if (!raw) return null;
        return JSON.parse(raw);
      } catch (e) {
        return null;
      }
    }

    _writeLocal(id, d) {
      try {
        localStorage.setItem(this._storageKey(id), JSON.stringify(d));
      } catch (e) {}
    }

    _normalize(raw) {
      const base = this._defaultData();
      if (!raw || typeof raw !== 'object') return base;
      const ownedSet = new Set(STARTER_OWNED);
      if (Array.isArray(raw.owned)) {
        raw.owned.forEach((pid) => {
          if (PART_MAP[pid]) ownedSet.add(pid);
        });
      }
      const eq = Object.assign({}, DEFAULT_EQUIPPED);
      if (raw.equipped && typeof raw.equipped === 'object') {
        SLOTS.forEach((sl) => {
          const id = raw.equipped[sl];
          if (id && PART_MAP[id] && PART_MAP[id].slot === sl && (this.unlockAll || ownedSet.has(id))) {
            eq[sl] = id;
          }
        });
      }
      const clearedSet = new Set();
      if (Array.isArray(raw.clearedShips)) {
        raw.clearedShips.forEach((sn) => {
          const n = Number(sn);
          if (n >= 2 && n <= 10) clearedSet.add(n);
        });
      }
      return {
        owned: Array.from(ownedSet),
        equipped: eq,
        colors: normalizeColors(raw.colors),
        dust: Math.max(0, Number(raw.dust) || 0),
        lastDropDate: String(raw.lastDropDate || ''),
        bestChallengeScore: Math.max(0, Number(raw.bestChallengeScore) || 0),
        challengeCleared: Boolean(raw.challengeCleared),
        clearedShips: Array.from(clearedSet),
        updatedAt: Number(raw.updatedAt) || Date.now(),
      };
    }

    _merge(localRaw, remoteRaw) {
      const loc = this._normalize(localRaw);
      const rem = this._normalize(remoteRaw);
      const ownedSet = new Set([...rem.owned, ...loc.owned]);
      const clearedSet = new Set([...rem.clearedShips, ...loc.clearedShips]);
      const newer = (loc.updatedAt || 0) >= (rem.updatedAt || 0) ? loc : rem;
      const lastDropDate =
        loc.lastDropDate && rem.lastDropDate
          ? loc.lastDropDate >= rem.lastDropDate
            ? loc.lastDropDate
            : rem.lastDropDate
          : loc.lastDropDate || rem.lastDropDate || '';
      return {
        owned: Array.from(ownedSet),
        equipped: Object.assign({}, newer.equipped),
        colors: Object.assign({}, newer.colors || DEFAULT_COLORS),
        dust: Math.max(loc.dust || 0, rem.dust || 0),
        lastDropDate,
        bestChallengeScore: Math.max(loc.bestChallengeScore || 0, rem.bestChallengeScore || 0),
        challengeCleared: Boolean(loc.challengeCleared || rem.challengeCleared),
        clearedShips: Array.from(clearedSet),
        updatedAt: Math.max(loc.updatedAt || 0, rem.updatedAt || 0),
      };
    }

    async setColor(scope, hexOrNull) {
      const clean = _cleanHex(hexOrNull);
      this.data.colors = normalizeColors(this.data.colors);
      if (scope === 'all') {
        this.data.colors.all = clean;
        // Applying a global color clears individual overrides so ALL parts paint uniformly together!
        SLOTS.forEach((sl) => {
          this.data.colors[sl] = null;
        });
      } else if (SLOTS.includes(scope)) {
        this.data.colors[scope] = clean;
      }
      await this.save();
      return this.data.colors;
    }

    getSnapshot() {
      return snapshotEquipped(this.data.equipped, this.data.colors);
    }

    async load(studentId) {
      this.studentId = sanitizeKey(studentId || 'guest');
      this.syncStatus = 'local';
      this.lastSyncError = '';
      const local = this._readLocal(this.studentId);
      let remote = null;
      let shouldPushMerged = false;
      const dbUrl = this._getDbUrl();
      if (dbUrl && this.studentId !== 'guest') {
        try {
          const r = await fetch(`${dbUrl}/inventory/${this.studentId}.json`);
          if (r.ok) {
            remote = await r.json();
            this.syncStatus = 'synced';
          } else {
            this.syncStatus = r.status === 401 || r.status === 403 ? 'denied' : 'offline';
            this.lastSyncError = `HTTP ${r.status}`;
            console.warn('[CustomInventory] Firebase GET failed:', r.status);
          }
        } catch (e) {
          this.syncStatus = 'offline';
          this.lastSyncError = String(e && e.message ? e.message : e);
        }
      }
      if (remote && local) {
        this.data = this._merge(local, remote);
        // Push back if local had parts/dust/clears not yet stored in Firebase!
        const remOwned = new Set(Array.isArray(remote.owned) ? remote.owned : []);
        const locHasExtra =
          this.data.owned.some((id) => !remOwned.has(id)) ||
          this.data.dust > (Number(remote.dust) || 0) ||
          this.data.bestChallengeScore > (Number(remote.bestChallengeScore) || 0) ||
          (this.data.updatedAt || 0) > (Number(remote.updatedAt) || 0);
        if (this.syncStatus === 'synced' && locHasExtra) {
          shouldPushMerged = true;
        }
      } else if (remote) {
        this.data = this._normalize(remote);
      } else if (local) {
        this.data = this._normalize(local);
        // If Firebase rules were just fixed and remote is empty, auto-upload existing desktop inventory!
        if (this.syncStatus === 'synced' && this.studentId !== 'guest') {
          shouldPushMerged = true;
        }
      } else {
        this.data = this._defaultData();
      }
      this._writeLocal(this.studentId, this.data);
      if (shouldPushMerged) {
        await this.save();
      }
      return this.data;
    }

    async save() {
      this.data.updatedAt = Date.now();
      this._writeLocal(this.studentId || 'guest', this.data);
      const dbUrl = this._getDbUrl();
      if (dbUrl && this.studentId && this.studentId !== 'guest') {
        try {
          const r = await fetch(`${dbUrl}/inventory/${this.studentId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.data),
          });
          if (r.ok) {
            this.syncStatus = 'synced';
            this.lastSyncError = '';
          } else {
            this.syncStatus = r.status === 401 || r.status === 403 ? 'denied' : 'offline';
            this.lastSyncError = `HTTP ${r.status}`;
            console.warn('[CustomInventory] Firebase PUT failed:', r.status);
          }
        } catch (e) {
          this.syncStatus = 'offline';
          this.lastSyncError = String(e && e.message ? e.message : e);
        }
      }
    }

    isOwned(partId) {
      if (this.unlockAll) return Boolean(PART_MAP[partId]);
      return this.data.owned.includes(partId);
    }

    async equip(partId) {
      const part = PART_MAP[partId];
      if (!part || !this.isOwned(partId)) return false;
      this.data.equipped[part.slot] = partId;
      await this.save();
      return true;
    }

    async craft(partId) {
      const part = PART_MAP[partId];
      if (!part || this.isOwned(partId)) return { ok: false, reason: 'Already owned' };
      const cost = RARITY_META[part.rarity].craftCost;
      if (this.data.dust < cost) return { ok: false, reason: `Need ${cost} Star Dust` };
      this.data.dust -= cost;
      this.data.owned.push(partId);
      this.data.equipped[part.slot] = partId;
      await this.save();
      return { ok: true, part };
    }

    async grantChallengeProgress(score, sectorReached, forceDemo) {
      const s = Number(score) || 0;
      const isNewPb = s > 0 && s > (this.data.bestChallengeScore || 0);
      if (isNewPb) this.data.bestChallengeScore = s;
      if (!Array.isArray(this.data.clearedShips)) this.data.clearedShips = [];
      let isFirstClear = false;
      if (sectorReached >= 1 && s > 0) {
        this.data.challengeCleared = true;
        if (!this.data.clearedShips.includes(10)) {
          this.data.clearedShips.push(10);
          isFirstClear = true;
        }
      }

      const today = getTodayHk();
      const canDaily = this.data.lastDropDate !== today;
      // Grant Daily Drop once/day, First Clear drop once, OR Bonus PB Upgrade Drop on new record!
      if (!forceDemo && !canDaily && !isNewPb && !isFirstClear) {
        await this.save();
        return null;
      }

      const roll = computeDropRarity(sectorReached, isNewPb);
      const ownedSet = new Set(this.data.owned);
      const part = rollPartByRarity(roll.rarity, ownedSet);
      const isDuplicate = ownedSet.has(part.id);
      let dustGained = 0;
      if (isDuplicate) {
        dustGained = RARITY_META[part.rarity].dustValue;
        this.data.dust += dustGained;
      } else {
        this.data.owned.push(part.id);
      }
      if (!forceDemo && canDaily) this.data.lastDropDate = today;
      await this.save();

      return {
        part,
        rarityMeta: RARITY_META[part.rarity],
        isDuplicate,
        dustGained,
        upgradedByPb: roll.upgradedByPb,
        isDaily: canDaily,
        isFirstClear,
        clearedShipNum: isFirstClear ? 10 : null,
        sectorReached,
      };
    }

    /** v19.0: Reward a Supply Crate the FIRST time a student passes each ship (#2-#9), obeying basic drop rules! */
    async grantFirstClearDrop(shipNum, sectorReached, isNewPb) {
      const sNum = Number(shipNum);
      if (!(sNum >= 2 && sNum <= 9)) return null;
      if (!Array.isArray(this.data.clearedShips)) this.data.clearedShips = [];
      if (this.data.clearedShips.includes(sNum)) return null;

      this.data.clearedShips.push(sNum);
      const roll = computeDropRarity(sectorReached || 1, Boolean(isNewPb));
      const ownedSet = new Set(this.data.owned);
      const part = rollPartByRarity(roll.rarity, ownedSet);
      const isDuplicate = ownedSet.has(part.id);
      let dustGained = 0;
      if (isDuplicate) {
        dustGained = RARITY_META[part.rarity].dustValue;
        this.data.dust += dustGained;
      } else {
        this.data.owned.push(part.id);
      }
      await this.save();

      return {
        part,
        rarityMeta: RARITY_META[part.rarity],
        isDuplicate,
        dustGained,
        upgradedByPb: roll.upgradedByPb,
        isDaily: false,
        isFirstClear: true,
        clearedShipNum: sNum,
        sectorReached: sectorReached || 1,
      };
    }

    /** v29.0: Raid progress-based drop odds:
     *  - Pass C3: 70% Epic / 30% Legendary
     *  - Pass C2: 70% Rare / 30% Epic
     *  - Pass C1: 70% Common / 30% Rare
     */
    async grantBossVictoryDrop(forceDemo, highestBossCleared) {
      const stage = Number(highestBossCleared !== undefined ? highestBossCleared : 3);
      if (stage < 1) return null;
      const roll = computeRaidDropRarity(stage);
      const ownedSet = new Set(this.data.owned);
      const part = rollPartByRarity(roll, ownedSet);
      const isDuplicate = ownedSet.has(part.id);
      let dustGained = 0;
      if (isDuplicate) {
        dustGained = RARITY_META[part.rarity].dustValue;
        this.data.dust += dustGained;
      } else {
        this.data.owned.push(part.id);
      }
      if (!forceDemo) await this.save();
      return {
        part,
        rarityMeta: RARITY_META[part.rarity],
        isDuplicate,
        dustGained,
        upgradedByPb: false,
        isDaily: false,
        isBossReward: true,
        bossStageCleared: stage,
        sectorReached: stage >= 3 ? 4 : stage === 2 ? 3 : 2,
      };
    }

    getTotalOwnedCount() {
      return this.unlockAll ? PARTS.length : this.data.owned.length;
    }

    getTotalPartsCount() {
      return PARTS.length;
    }
  }

  function computeRaidDropRarity(stageCleared) {
    const st = Math.max(1, Math.min(3, Number(stageCleared) || 1));
    if (st >= 3) return Math.random() < 0.3 ? 'legendary' : 'epic';
    if (st === 2) return Math.random() < 0.3 ? 'epic' : 'rare';
    return Math.random() < 0.3 ? 'rare' : 'common';
  }

  window.STARWARP_CUSTOM = {
    SLOTS,
    RARITY_META,
    PARTS,
    PART_MAP,
    PARTS_BY_SLOT,
    PARTS_BY_RARITY,
    DEFAULT_EQUIPPED,
    DEFAULT_COLORS,
    SKIN_COLOR_PALETTE,
    normalizeColors,
    resolveSlotPalette,
    snapshotEquipped,
    hashEquipped,
    computeDropRarity,
    computeRaidDropRarity,
    buildCustomShipMesh,
    buildIsolatedPartMesh,
    inventory: new CustomInventoryManager(),
  };
})();
