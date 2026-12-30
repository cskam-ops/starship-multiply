/**
 * Starship Multiply: Galaxy Run — v17.0 Modular Custom Bay (56 Parts + Daily Drop + Firebase Inventory)
 *
 * 4 Slots × 14 Parts (5 Common, 4 Rare, 3 Epic, 2 Legendary) = 56 unique satin-matte 3D parts!
 * Stored permanently per student at Firebase RTDB: /inventory/{sanitizedStudentId}
 * (Free Spark Plan: ~1.5 KB/student -> 1,000 students = ~1.5 MB out of 1,000 MB free limit!)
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
    // ---- HULL (14: 5 Common, 4 Rare, 3 Epic, 2 Legendary) ----
    { id: 'hull_c1', slot: 'hull', rarity: 'common', name: 'Scout Dart' },
    { id: 'hull_c2', slot: 'hull', rarity: 'common', name: 'Twin Rail' },
    { id: 'hull_c3', slot: 'hull', rarity: 'common', name: 'Flat Wedge' },
    { id: 'hull_c4', slot: 'hull', rarity: 'common', name: 'Box Courier' },
    { id: 'hull_c5', slot: 'hull', rarity: 'common', name: 'Needle Nose' },
    { id: 'hull_r1', slot: 'hull', rarity: 'rare', name: 'Viper Fang' },
    { id: 'hull_r2', slot: 'hull', rarity: 'rare', name: 'Shield Bastion' },
    { id: 'hull_r3', slot: 'hull', rarity: 'rare', name: 'Talon Mk.II' },
    { id: 'hull_r4', slot: 'hull', rarity: 'rare', name: 'Hammerhead' },
    { id: 'hull_e1', slot: 'hull', rarity: 'epic', name: 'Nova Dreadnought' },
    { id: 'hull_e2', slot: 'hull', rarity: 'epic', name: 'Eclipse Blade' },
    { id: 'hull_e3', slot: 'hull', rarity: 'epic', name: 'Sovereign Lance' },
    { id: 'hull_l1', slot: 'hull', rarity: 'legendary', name: 'Celestial Phoenix' },
    { id: 'hull_l2', slot: 'hull', rarity: 'legendary', name: 'Void Leviathan' },

    // ---- WINGS (14: 5 Common, 4 Rare, 3 Epic, 2 Legendary) ----
    { id: 'wings_c1', slot: 'wings', rarity: 'common', name: 'Straight Fins' },
    { id: 'wings_c2', slot: 'wings', rarity: 'common', name: 'Stub Deltas' },
    { id: 'wings_c3', slot: 'wings', rarity: 'common', name: 'Swept Blades' },
    { id: 'wings_c4', slot: 'wings', rarity: 'common', name: 'Twin Tabs' },
    { id: 'wings_c5', slot: 'wings', rarity: 'common', name: 'Fork Tips' },
    { id: 'wings_r1', slot: 'wings', rarity: 'rare', name: 'Raptor Sweep' },
    { id: 'wings_r2', slot: 'wings', rarity: 'rare', name: 'Split Canards' },
    { id: 'wings_r3', slot: 'wings', rarity: 'rare', name: 'Armored Gull' },
    { id: 'wings_r4', slot: 'wings', rarity: 'rare', name: 'Forward Scythes' },
    { id: 'wings_e1', slot: 'wings', rarity: 'epic', name: 'X-Vanguard Quad' },
    { id: 'wings_e2', slot: 'wings', rarity: 'epic', name: 'Crescent Arc' },
    { id: 'wings_e3', slot: 'wings', rarity: 'epic', name: 'Valkyrie Tri-Fins' },
    { id: 'wings_l1', slot: 'wings', rarity: 'legendary', name: 'Seraph Lightwings' },
    { id: 'wings_l2', slot: 'wings', rarity: 'legendary', name: 'Prismatic Crown' },

    // ---- ENGINE (14: 5 Common, 4 Rare, 3 Epic, 2 Legendary) ----
    { id: 'engine_c1', slot: 'engine', rarity: 'common', name: 'Single Jet' },
    { id: 'engine_c2', slot: 'engine', rarity: 'common', name: 'Twin Nozzles' },
    { id: 'engine_c3', slot: 'engine', rarity: 'common', name: 'Box Vent' },
    { id: 'engine_c4', slot: 'engine', rarity: 'common', name: 'Wide Exhaust' },
    { id: 'engine_c5', slot: 'engine', rarity: 'common', name: 'Dual Micro' },
    { id: 'engine_r1', slot: 'engine', rarity: 'rare', name: 'Triple Ion' },
    { id: 'engine_r2', slot: 'engine', rarity: 'rare', name: 'Vector Pods' },
    { id: 'engine_r3', slot: 'engine', rarity: 'rare', name: 'Turbo Ring' },
    { id: 'engine_r4', slot: 'engine', rarity: 'rare', name: 'Twin Turbine' },
    { id: 'engine_e1', slot: 'engine', rarity: 'epic', name: 'Quad Nova Drive' },
    { id: 'engine_e2', slot: 'engine', rarity: 'epic', name: 'Plasma Tri-Core' },
    { id: 'engine_e3', slot: 'engine', rarity: 'epic', name: 'Chrono Ring Array' },
    { id: 'engine_l1', slot: 'engine', rarity: 'legendary', name: 'Penta Hyperdrive' },
    { id: 'engine_l2', slot: 'engine', rarity: 'legendary', name: 'Infinity Halo Drive' },

    // ---- AURA / POD (14: 5 Common, 4 Rare, 3 Epic, 2 Legendary) ----
    { id: 'aura_c1', slot: 'aura', rarity: 'common', name: 'Nav Beacon' },
    { id: 'aura_c2', slot: 'aura', rarity: 'common', name: 'Twin Blasters' },
    { id: 'aura_c3', slot: 'aura', rarity: 'common', name: 'Fin Antenna' },
    { id: 'aura_c4', slot: 'aura', rarity: 'common', name: 'Nose Sensor' },
    { id: 'aura_c5', slot: 'aura', rarity: 'common', name: 'Side Pods' },
    { id: 'aura_r1', slot: 'aura', rarity: 'rare', name: 'Energy Halo' },
    { id: 'aura_r2', slot: 'aura', rarity: 'rare', name: 'Dorsal Railgun' },
    { id: 'aura_r3', slot: 'aura', rarity: 'rare', name: 'Twin Orbitals' },
    { id: 'aura_r4', slot: 'aura', rarity: 'rare', name: 'Flux Crest' },
    { id: 'aura_e1', slot: 'aura', rarity: 'epic', name: 'Dual Gyro Rings' },
    { id: 'aura_e2', slot: 'aura', rarity: 'epic', name: 'Starfire Crystals' },
    { id: 'aura_e3', slot: 'aura', rarity: 'epic', name: 'Golden Crown Core' },
    { id: 'aura_l1', slot: 'aura', rarity: 'legendary', name: 'Prismatic Trinity' },
    { id: 'aura_l2', slot: 'aura', rarity: 'legendary', name: 'Singularity Drones' },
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

  function hashEquipped(eq) {
    const e = eq || DEFAULT_EQUIPPED;
    return `${e.hull || 'hull_c1'}|${e.wings || 'wings_c1'}|${e.engine || 'engine_c1'}|${e.aura || 'aura_c1'}`;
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

  // ---- Satin-matte material helpers (consistent with v16.1 low-glare aesthetic!) ----
  function mHull(color, emissiveHex, emInt) {
    return new THREE.MeshPhongMaterial({
      color,
      emissive: emissiveHex || 0x000000,
      emissiveIntensity: emInt ? Math.min(emInt, 0.05) : 0,
      shininess: 22,
      specular: 0x334155,
    });
  }
  function mMetal(color) {
    return new THREE.MeshPhongMaterial({ color: color || 0x475569, specular: 0x64748b, shininess: 26 });
  }
  function mGold() {
    return new THREE.MeshPhongMaterial({ color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.18, specular: 0xfef08a, shininess: 34 });
  }
  function mGlow(color) {
    return new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 });
  }
  function mHolo(color, opacity) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: opacity !== undefined ? opacity : 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  function addThrusterUnit(parent, flames, x, y, z, radius, len, colorHex) {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 1.1, 0.42, 12), mMetal(0x1e293b));
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(x, y, z);
    parent.add(nozzle);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.96, radius * 0.14, 6, 16), mGlow(colorHex));
    rim.position.set(x, y, z + 0.18);
    parent.add(rim);

    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.96, len, 10),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.set(x, y, z + 0.2 + len * 0.45);
    parent.add(outer);

    const core = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.48, len * 0.78, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(x, y, z + 0.18 + len * 0.35);
    parent.add(core);

    flames.push({ outer, core, phase: Math.random() * Math.PI * 2 });
  }

  function buildHullPart(root, partId, pMat, sMat, dMat, goldMat, glowMat, prismMat, rarityHex) {
    const cockpitMat = new THREE.MeshPhongMaterial({ color: 0x0b1120, specular: 0x67e8f9, shininess: 42 });
    const addCanopy = (y, z, w, h, l) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), cockpitMat);
      c.scale.set(w, h, l);
      c.position.set(0, y, z);
      root.add(c);
    };

    switch (partId) {
      case 'hull_c2': { // Twin Rail
        [-0.55, 0.55].forEach((ox) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 3.0), pMat);
          b.position.set(ox, 0, 0.1);
          root.add(b);
          const n = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.15, 8), sMat);
          n.rotation.x = -Math.PI / 2;
          n.position.set(ox, 0, -1.96);
          root.add(n);
        });
        const br = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.24, 1.25), dMat);
        br.position.set(0, 0.04, 0.25);
        root.add(br);
        addCanopy(0.32, -0.15, 0.85, 0.44, 1.35);
        break;
      }
      case 'hull_c3': { // Flat Wedge
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.3, 2.75), pMat);
        b.position.set(0, 0, 0.15);
        root.add(b);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.6, 4), sMat);
        nose.rotation.x = -Math.PI / 2;
        nose.rotation.y = Math.PI / 4;
        nose.scale.set(1.2, 0.42, 1.0);
        nose.position.set(0, -0.02, -2.0);
        root.add(nose);
        addCanopy(0.28, -0.3, 0.9, 0.42, 1.45);
        break;
      }
      case 'hull_c4': { // Box Courier
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 2.95), pMat);
        b.position.set(0, 0, 0.12);
        root.add(b);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.14, 2.2), sMat);
        trim.position.set(0, -0.18, 0.05);
        root.add(trim);
        const nose = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.38, 0.72), dMat);
        nose.position.set(0, -0.04, -1.68);
        root.add(nose);
        addCanopy(0.42, -0.5, 0.98, 0.46, 1.35);
        break;
      }
      case 'hull_c5': { // Needle Nose
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 3.0, 10), pMat);
        b.rotation.x = Math.PI / 2;
        b.position.set(0, 0, 0.2);
        root.add(b);
        const n = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.0, 10), sMat);
        n.rotation.x = -Math.PI / 2;
        n.position.set(0, 0, -2.3);
        root.add(n);
        addCanopy(0.34, -0.2, 0.72, 0.42, 1.45);
        break;
      }
      case 'hull_r1': { // Viper Fang
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.68, 3.1, 6), pMat);
        b.rotation.x = Math.PI / 2;
        b.scale.set(1.22, 1, 0.66);
        root.add(b);
        [-0.44, 0.44].forEach((ox) => {
          const fang = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.55, 6), sMat);
          fang.rotation.x = -Math.PI / 2;
          fang.position.set(ox, -0.05, -2.1);
          root.add(fang);
          const v = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.8), glowMat);
          v.position.set(ox * 1.45, 0.16, 0.2);
          root.add(v);
        });
        addCanopy(0.34, -0.35, 0.82, 0.46, 1.55);
        break;
      }
      case 'hull_r2': { // Shield Bastion
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.62, 2.85), pMat);
        b.position.set(0, 0, 0.18);
        root.add(b);
        const prow = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 0.85), sMat);
        prow.position.set(0, -0.06, -1.35);
        root.add(prow);
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 2.3), dMat);
        plate.position.set(0, 0.36, 0.2);
        root.add(plate);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 2.6), glowMat);
        stripe.position.set(0, 0.46, 0.05);
        root.add(stripe);
        addCanopy(0.46, -0.45, 0.96, 0.48, 1.35);
        break;
      }
      case 'hull_r3': { // Talon Mk.II
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.66, 3.25, 8), pMat);
        core.rotation.x = Math.PI / 2;
        core.scale.set(1.18, 1, 0.72);
        root.add(core);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.9, 6), sMat);
        beak.rotation.x = -Math.PI / 2;
        beak.position.set(0, -0.04, -2.5);
        root.add(beak);
        [-0.64, 0.64].forEach((ox) => {
          const intake = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 1.5), dMat);
          intake.position.set(ox, 0.02, -0.15);
          root.add(intake);
          const g = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.3), glowMat);
          g.position.set(ox, 0.2, -0.15);
          root.add(g);
        });
        addCanopy(0.38, -0.45, 0.88, 0.5, 1.6);
        break;
      }
      case 'hull_r4': { // Hammerhead
        const stem = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.46, 3.25), pMat);
        stem.position.set(0, 0, 0.25);
        root.add(stem);
        const head = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.34, 0.78), sMat);
        head.position.set(0, 0.04, -1.55);
        root.add(head);
        [-1.08, 1.08].forEach((ox) => {
          const lens = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), glowMat);
          lens.position.set(ox, 0.04, -1.94);
          root.add(lens);
        });
        addCanopy(0.38, -0.25, 0.84, 0.45, 1.4);
        break;
      }
      case 'hull_e1': { // Nova Dreadnought
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.68, 3.35), pMat);
        b.position.set(0, 0, 0.15);
        root.add(b);
        const crest = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.24, 2.7), sMat);
        crest.position.set(0, 0.42, 0.08);
        root.add(crest);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.85, 6), goldMat);
        nose.rotation.x = -Math.PI / 2;
        nose.scale.set(1.2, 0.52, 1.0);
        nose.position.set(0, 0, -2.35);
        root.add(nose);
        [-0.95, 0.95].forEach((ox) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 2.95), dMat);
          rail.position.set(ox, 0.02, -0.05);
          root.add(rail);
          const neon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 2.65), mGlow(0xfbbf24));
          neon.position.set(ox * 1.12, 0.12, -0.05);
          root.add(neon);
        });
        addCanopy(0.56, -0.45, 0.96, 0.48, 1.5);
        break;
      }
      case 'hull_e2': { // Eclipse Blade
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.72, 3.4, 8), pMat);
        core.rotation.x = Math.PI / 2;
        core.scale.set(1.38, 1, 0.52);
        root.add(core);
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.15, 4), dMat);
        blade.rotation.x = -Math.PI / 2;
        blade.rotation.y = Math.PI / 4;
        blade.scale.set(1.35, 0.34, 1);
        blade.position.set(0, 0, -2.6);
        root.add(blade);
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.06, 8, 24), goldMat);
        arc.rotation.x = Math.PI / 2;
        arc.position.set(0, 0.16, -0.2);
        root.add(arc);
        addCanopy(0.36, -0.35, 0.92, 0.44, 1.75);
        break;
      }
      case 'hull_e3': { // Sovereign Lance
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.68, 3.3, 12), pMat);
        b.rotation.x = Math.PI / 2;
        b.scale.set(1.16, 1, 0.78);
        root.add(b);
        const lance = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.55, 8), goldMat);
        lance.rotation.x = -Math.PI / 2;
        lance.position.set(0, 0.04, -2.85);
        root.add(lance);
        [-0.58, 0.58].forEach((ox) => {
          const trim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 2.85), sMat);
          trim.position.set(ox, 0.22, 0.05);
          root.add(trim);
          const gl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.5), mGlow(0xfbbf24));
          gl.position.set(ox, 0.32, 0.0);
          root.add(gl);
        });
        addCanopy(0.44, -0.45, 0.88, 0.5, 1.65);
        break;
      }
      case 'hull_l1': { // Celestial Phoenix
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.82, 3.55, 8), pMat);
        body.rotation.x = Math.PI / 2;
        body.scale.set(1.24, 1, 0.72);
        root.add(body);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.54, 2.35, 6), goldMat);
        beak.rotation.x = -Math.PI / 2;
        beak.position.set(0, 0.06, -2.75);
        root.add(beak);
        const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), mGlow(0xfde047));
        crest.position.set(0, 0.64, -0.25);
        crest.scale.set(0.85, 0.7, 1.65);
        root.add(crest);
        [-0.78, 0.78].forEach((ox) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 3.2), prismMat);
          rail.position.set(ox, 0.06, -0.1);
          root.add(rail);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 3.1), mGlow(0x22d3ee));
          trim.position.set(ox * 1.15, 0.24, -0.15);
          root.add(trim);
        });
        addCanopy(0.46, -0.75, 0.94, 0.5, 1.7);
        break;
      }
      case 'hull_l2': { // Void Leviathan
        const core = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.66, 3.5), dMat);
        core.position.set(0, 0, 0.15);
        root.add(core);
        const shell = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.28, 2.95), pMat);
        shell.position.set(0, 0.28, 0.05);
        root.add(shell);
        [-0.74, 0.74].forEach((ox) => {
          const mandible = new THREE.Mesh(new THREE.ConeGeometry(0.26, 2.15, 6), goldMat);
          mandible.rotation.x = -Math.PI / 2;
          mandible.position.set(ox, -0.02, -2.5);
          root.add(mandible);
          const neon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 3.2), mGlow(0xe879f9));
          neon.position.set(ox * 1.25, 0.34, -0.05);
          root.add(neon);
        });
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), mGlow(0x22d3ee));
        orb.position.set(0, 0.02, -1.75);
        root.add(orb);
        const orbRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.045, 8, 24), mGlow(0xfde047));
        orbRing.position.set(0, 0.02, -1.75);
        root.add(orbRing);
        addCanopy(0.54, -0.35, 0.96, 0.48, 1.65);
        break;
      }
      default: { // hull_c1 Scout Dart
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 2.95), pMat);
        body.position.set(0, 0, 0.15);
        root.add(body);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.55, 8), sMat);
        nose.rotation.x = -Math.PI / 2;
        nose.scale.set(1.05, 0.52, 1);
        nose.position.set(0, -0.02, -2.05);
        root.add(nose);
        addCanopy(0.34, -0.25, 0.84, 0.44, 1.45);
      }
    }

    // Subtle rarity chest stripe so hull tier reads immediately in 3D!
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.42), mGlow(rarityHex));
    badge.position.set(0, 0.48, 0.92);
    root.add(badge);
  }

  function buildWingsPart(root, partId, pMat, sMat, dMat, goldMat, glowMat, prismMat) {
    const addSide = (fn) => [-1, 1].forEach(fn);
    switch (partId) {
      case 'wings_c2': // Stub Deltas
        addSide((s) => {
          const w = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.55, 3), pMat);
          w.rotation.z = s * -Math.PI / 2;
          w.rotation.y = s * -0.18;
          w.scale.set(0.24, 1, 1.15);
          w.position.set(s * 1.45, -0.04, 0.45);
          root.add(w);
        });
        break;
      case 'wings_c3': // Swept Blades
        addSide((s) => {
          const w = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 0.85), pMat);
          w.position.set(s * 1.62, -0.05, 0.35);
          w.rotation.y = s * -0.45;
          root.add(w);
          const tip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.72), sMat);
          tip.position.set(s * 2.52, 0.12, 0.78);
          root.add(tip);
        });
        break;
      case 'wings_c4': // Twin Tabs
        addSide((s) => {
          const w1 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.1, 0.65), pMat);
          w1.position.set(s * 1.35, 0.12, 0.3);
          w1.rotation.z = s * 0.18;
          root.add(w1);
          const w2 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.65), sMat);
          w2.position.set(s * 1.25, -0.18, 0.45);
          w2.rotation.z = s * -0.18;
          root.add(w2);
        });
        break;
      case 'wings_c5': // Fork Tips
        addSide((s) => {
          const w = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.11, 1.05), dMat);
          w.position.set(s * 1.42, -0.04, 0.3);
          root.add(w);
          const tip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 1.7), sMat);
          tip.position.set(s * 2.32, -0.02, -0.1);
          root.add(tip);
        });
        break;
      case 'wings_r1': // Raptor Sweep
        addSide((s) => {
          const w = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.11, 0.96), pMat);
          w.position.set(s * 1.78, -0.04, 0.45);
          w.rotation.y = s * -0.5;
          w.rotation.z = s * -0.12;
          root.add(w);
          const e = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.14), glowMat);
          e.position.set(s * 1.75, 0.02, 0.06);
          e.rotation.y = s * -0.5;
          root.add(e);
        });
        break;
      case 'wings_r2': // Split Canards
        addSide((s) => {
          const main = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.11, 1.1), pMat);
          main.position.set(s * 1.65, -0.04, 0.55);
          main.rotation.y = s * -0.25;
          root.add(main);
          const canard = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.09, 0.45), sMat);
          canard.position.set(s * 1.05, 0.04, -1.05);
          canard.rotation.y = s * -0.35;
          root.add(canard);
          const tip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.85), glowMat);
          tip.position.set(s * 2.68, 0.18, 0.78);
          root.add(tip);
        });
        break;
      case 'wings_r3': // Armored Gull
        addSide((s) => {
          const inner = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 1.35), dMat);
          inner.position.set(s * 1.15, 0.18, 0.25);
          inner.rotation.z = s * 0.4;
          root.add(inner);
          const outer = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 1.1), pMat);
          outer.position.set(s * 2.25, 0.16, 0.45);
          outer.rotation.z = s * -0.32;
          root.add(outer);
          const g = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 1.25), glowMat);
          g.position.set(s * 2.9, -0.06, 0.42);
          root.add(g);
        });
        break;
      case 'wings_r4': // Forward Scythes
        addSide((s) => {
          const w = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 0.82), pMat);
          w.position.set(s * 1.68, 0, -0.15);
          w.rotation.y = s * 0.42;
          root.add(w);
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.55, 4), sMat);
          blade.rotation.x = -Math.PI / 2;
          blade.position.set(s * 2.75, 0, -1.2);
          root.add(blade);
        });
        break;
      case 'wings_e1': // X-Vanguard Quad
        addSide((s) => {
          [1, -1].forEach((vy) => {
            const w = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 0.86), vy > 0 ? pMat : sMat);
            w.position.set(s * 1.65, vy * 0.56, 0.35);
            w.rotation.z = s * vy * 0.32;
            w.rotation.y = s * -0.22;
            root.add(w);
            const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.65, 8), goldMat);
            cannon.rotation.x = Math.PI / 2;
            cannon.position.set(s * 2.82, vy * 0.96, 0.1);
            root.add(cannon);
          });
        });
        break;
      case 'wings_e2': { // Crescent Arc
        const arcL = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.16, 8, 24, Math.PI * 0.72), pMat);
        arcL.rotation.x = Math.PI / 2;
        arcL.rotation.z = Math.PI * 0.64;
        arcL.position.set(-0.6, 0.04, 0.45);
        root.add(arcL);
        const arcR = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.16, 8, 24, Math.PI * 0.72), pMat);
        arcR.rotation.x = Math.PI / 2;
        arcR.rotation.z = -Math.PI * 0.36;
        arcR.position.set(0.6, 0.04, 0.45);
        root.add(arcR);
        addSide((s) => {
          const trim = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.18), goldMat);
          trim.position.set(s * 1.4, 0.08, 0.35);
          root.add(trim);
        });
        break;
      }
      case 'wings_e3': // Valkyrie Tri-Fins
        addSide((s) => {
          [0.4, 0, -0.35].forEach((oy, idx) => {
            const f = new THREE.Mesh(new THREE.BoxGeometry(2.55 - idx * 0.35, 0.11, 0.75), idx === 1 ? goldMat : pMat);
            f.position.set(s * (1.75 - idx * 0.18), oy, 0.35 + idx * 0.25);
            f.rotation.z = s * (0.28 - idx * 0.24);
            f.rotation.y = s * -0.28;
            root.add(f);
          });
        });
        break;
      case 'wings_l1': // Seraph Lightwings
        addSide((s) => {
          for (let i = 0; i < 4; i++) {
            const span = 3.1 - i * 0.45;
            const feather = new THREE.Mesh(new THREE.BoxGeometry(span, 0.09, 0.48), i % 2 === 0 ? goldMat : prismMat);
            feather.position.set(s * (1.6 + i * 0.05), 0.55 - i * 0.34, 0.15 + i * 0.36);
            feather.rotation.z = s * (0.42 - i * 0.22);
            feather.rotation.y = s * (-0.18 - i * 0.12);
            root.add(feather);
            const tip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.07, 0.22), mGlow(i % 2 === 0 ? 0xfde047 : 0x22d3ee));
            tip.position.set(s * (1.6 + span * 0.45), 0.55 - i * 0.34 + Math.sin(0.42 - i * 0.22) * span * 0.36, 0.15 + i * 0.36);
            root.add(tip);
          }
        });
        break;
      case 'wings_l2': // Prismatic Crown
        addSide((s) => {
          const upper = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.14, 1.05), pMat);
          upper.position.set(s * 1.95, 0.48, 0.32);
          upper.rotation.z = s * 0.26;
          upper.rotation.y = s * -0.26;
          root.add(upper);
          const lower = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.12, 0.9), goldMat);
          lower.position.set(s * 1.75, -0.44, 0.48);
          lower.rotation.z = s * -0.24;
          lower.rotation.y = s * -0.22;
          root.add(lower);
          const energy = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.72), mHolo(0xe879f9, 0.55));
          energy.position.set(s * 1.92, 0.02, 0.42);
          root.add(energy);
          const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.25, 10), mGlow(0x22d3ee));
          lance.rotation.x = Math.PI / 2;
          lance.position.set(s * 3.15, 0.85, -0.15);
          root.add(lance);
        });
        break;
      default: // wings_c1 Straight Fins
        addSide((s) => {
          const w = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 1.08), pMat);
          w.position.set(s * 1.45, -0.04, 0.35);
          root.add(w);
        });
    }
  }

  function buildEnginePart(root, flames, spinners, partId, glowHex, goldMat) {
    switch (partId) {
      case 'engine_c2':
        addThrusterUnit(root, flames, -0.46, 0, 1.68, 0.24, 1.55, glowHex);
        addThrusterUnit(root, flames, 0.46, 0, 1.68, 0.24, 1.55, glowHex);
        break;
      case 'engine_c3':
        [-0.36, 0.36].forEach((ox) => addThrusterUnit(root, flames, ox, -0.04, 1.68, 0.26, 1.45, 0x38bdf8));
        break;
      case 'engine_c4':
        addThrusterUnit(root, flames, 0, 0, 1.72, 0.38, 1.7, glowHex);
        break;
      case 'engine_c5':
        addThrusterUnit(root, flames, -0.72, 0, 1.6, 0.18, 1.35, 0x67e8f9);
        addThrusterUnit(root, flames, 0.72, 0, 1.6, 0.18, 1.35, 0x67e8f9);
        break;
      case 'engine_r1':
        addThrusterUnit(root, flames, 0, 0.04, 1.78, 0.28, 1.9, glowHex);
        addThrusterUnit(root, flames, -0.68, -0.04, 1.62, 0.2, 1.55, 0x38bdf8);
        addThrusterUnit(root, flames, 0.68, -0.04, 1.62, 0.2, 1.55, 0x38bdf8);
        break;
      case 'engine_r2':
        [-0.95, 0.95].forEach((ox) => addThrusterUnit(root, flames, ox, 0.02, 1.52, 0.28, 1.85, 0xc084fc));
        break;
      case 'engine_r3': {
        addThrusterUnit(root, flames, 0, 0, 1.76, 0.34, 2.0, 0xc084fc);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 8, 24), mGlow(0xc084fc));
        ring.position.set(0, 0, 1.92);
        root.add(ring);
        spinners.push({ mesh: ring, axis: 'z', speed: 2.8 });
        break;
      }
      case 'engine_r4':
        [-0.56, 0.56].forEach((ox) => addThrusterUnit(root, flames, ox, 0, 1.72, 0.28, 1.9, 0x22d3ee));
        break;
      case 'engine_e1':
        [-0.82, -0.3, 0.3, 0.82].forEach((ox, i) => addThrusterUnit(root, flames, ox, i === 1 || i === 2 ? 0.08 : -0.08, 1.72, 0.21, 2.1, i === 1 || i === 2 ? 0xfbbf24 : glowHex));
        break;
      case 'engine_e2':
        addThrusterUnit(root, flames, 0, 0.14, 1.86, 0.32, 2.35, 0xfbbf24);
        addThrusterUnit(root, flames, -0.68, -0.14, 1.68, 0.24, 1.95, 0xe879f9);
        addThrusterUnit(root, flames, 0.68, -0.14, 1.68, 0.24, 1.95, 0xe879f9);
        break;
      case 'engine_e3': {
        addThrusterUnit(root, flames, 0, 0, 1.82, 0.32, 2.15, 0xfbbf24);
        [-0.82, 0.82].forEach((ox) => addThrusterUnit(root, flames, ox, 0, 1.66, 0.2, 1.8, 0x22d3ee));
        const r = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.06, 8, 30), goldMat);
        r.position.set(0, 0, 1.92);
        root.add(r);
        spinners.push({ mesh: r, axis: 'z', speed: -2.2 });
        break;
      }
      case 'engine_l1':
        addThrusterUnit(root, flames, 0, 0.02, 1.98, 0.38, 2.65, 0xfde047);
        addThrusterUnit(root, flames, -0.82, 0, 1.78, 0.26, 2.15, 0x22d3ee);
        addThrusterUnit(root, flames, 0.82, 0, 1.78, 0.26, 2.15, 0x22d3ee);
        addThrusterUnit(root, flames, -1.55, -0.25, 1.48, 0.2, 1.75, 0xe879f9);
        addThrusterUnit(root, flames, 1.55, -0.25, 1.48, 0.2, 1.75, 0xe879f9);
        break;
      case 'engine_l2': {
        addThrusterUnit(root, flames, 0, 0, 1.94, 0.36, 2.55, 0x22d3ee);
        addThrusterUnit(root, flames, -0.88, 0, 1.72, 0.24, 2.1, 0xfde047);
        addThrusterUnit(root, flames, 0.88, 0, 1.72, 0.24, 2.1, 0xfde047);
        const h1 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.055, 8, 32), mHolo(0xfde047, 0.9));
        h1.position.set(0, 0, 1.88);
        root.add(h1);
        spinners.push({ mesh: h1, axis: 'z', speed: 2.6 });
        const h2 = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.042, 8, 32), mHolo(0xe879f9, 0.8));
        h2.position.set(0, 0, 2.02);
        root.add(h2);
        spinners.push({ mesh: h2, axis: 'z', speed: -1.8 });
        break;
      }
      default: // engine_c1 Single Jet
        addThrusterUnit(root, flames, 0, 0, 1.66, 0.3, 1.55, glowHex);
    }
  }

  function buildAuraPart(root, spinners, navLights, partId, glowHex, goldMat) {
    switch (partId) {
      case 'aura_c2':
        [-1.02, 1.02].forEach((ox) => {
          const g = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.3, 8), mMetal(0x94a3b8));
          g.rotation.x = Math.PI / 2;
          g.position.set(ox, -0.14, -0.35);
          root.add(g);
        });
        break;
      case 'aura_c3': {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.45), mMetal(0x94a3b8));
        fin.position.set(0, 0.72, 1.05);
        fin.rotation.x = -0.35;
        root.add(fin);
        break;
      }
      case 'aura_c4': {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.95, 8), mGlow(glowHex));
        s.rotation.x = Math.PI / 2;
        s.position.set(0, 0.02, -2.55);
        root.add(s);
        break;
      }
      case 'aura_c5':
        [-0.95, 0.95].forEach((ox) => {
          const pod = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mMetal(0x64748b));
          pod.scale.set(0.85, 0.85, 2.1);
          pod.position.set(ox, 0.14, 0.18);
          root.add(pod);
        });
        break;
      case 'aura_r1': {
        const h = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 8, 32), mHolo(0xc084fc, 0.85));
        h.rotation.x = Math.PI / 2;
        h.position.set(0, 0.28, 0.25);
        root.add(h);
        spinners.push({ mesh: h, axis: 'z', speed: 1.8 });
        break;
      }
      case 'aura_r2': {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 2.15), mMetal(0x334155));
        rail.position.set(0, 0.66, 0.22);
        root.add(rail);
        const core = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 2.05), mGlow(0xc084fc));
        core.position.set(0, 0.78, 0.15);
        root.add(core);
        break;
      }
      case 'aura_r3':
        [-1.65, 1.65].forEach((ox, i) => {
          const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mGlow(i === 0 ? 0xc084fc : 0x38bdf8));
          orb.position.set(ox, 0.62, 0.15);
          root.add(orb);
          spinners.push({ mesh: orb, axis: 'y', speed: i === 0 ? 2.8 : -2.8 });
        });
        break;
      case 'aura_r4': {
        const crest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.86, 1.25), mHolo(0xc084fc, 0.82));
        crest.position.set(0, 0.72, 0.65);
        crest.rotation.x = -0.25;
        root.add(crest);
        break;
      }
      case 'aura_e1': {
        const g1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.055, 8, 36), mHolo(0xfbbf24, 0.88));
        g1.position.set(0, 0.18, 0.35);
        root.add(g1);
        spinners.push({ mesh: g1, axis: 'y', speed: 1.5 });
        const g2 = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.045, 8, 32), mHolo(0x38bdf8, 0.82));
        g2.rotation.x = Math.PI / 2;
        g2.position.set(0, 0.18, 0.35);
        root.add(g2);
        spinners.push({ mesh: g2, axis: 'z', speed: -2.2 });
        break;
      }
      case 'aura_e2':
        for (let i = 0; i < 4; i++) {
          const ang = (Math.PI / 2) * i + Math.PI / 4;
          const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mGlow(i % 2 === 0 ? 0xfbbf24 : 0x22d3ee));
          cr.position.set(Math.cos(ang) * 1.95, 0.58 + (i % 2) * 0.25, Math.sin(ang) * 0.85);
          root.add(cr);
          spinners.push({ mesh: cr, axis: 'y', speed: 2.5 });
        }
        break;
      case 'aura_e3': {
        const crown = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.075, 8, 28), goldMat);
        crown.rotation.x = Math.PI / 2;
        crown.position.set(0, 0.92, 0.1);
        root.add(crown);
        spinners.push({ mesh: crown, axis: 'z', speed: 1.4 });
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mGlow(0xfde047));
        core.position.set(0, 0.92, 0.1);
        root.add(core);
        spinners.push({ mesh: core, axis: 'y', speed: -3.2 });
        break;
      }
      case 'aura_l1': {
        const rA = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.06, 8, 36), mHolo(0xfde047, 0.86));
        rA.position.set(0, 0.16, 0.28);
        root.add(rA);
        spinners.push({ mesh: rA, axis: 'z', speed: 2.2 });
        const rB = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.048, 8, 36), mHolo(0xe879f9, 0.78));
        rB.rotation.y = Math.PI / 3;
        rB.position.set(0, 0.16, 0.28);
        root.add(rB);
        spinners.push({ mesh: rB, axis: 'y', speed: -1.7 });
        const rC = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.04, 8, 36), mHolo(0x22d3ee, 0.72));
        rC.rotation.x = Math.PI / 2;
        rC.position.set(0, 0.16, 0.28);
        root.add(rC);
        spinners.push({ mesh: rC, axis: 'z', speed: 1.3 });
        break;
      }
      case 'aura_l2': {
        const group = new THREE.Group();
        group.position.set(0, 0.42, 0.1);
        [-2.35, 2.35].forEach((ox, i) => {
          const drone = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), mGlow(i === 0 ? 0xfde047 : 0x22d3ee));
          drone.position.set(ox, 0.2, 0);
          group.add(drone);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.04, 6, 20), mHolo(0xe879f9, 0.85));
          ring.position.set(ox, 0.2, 0);
          group.add(ring);
          spinners.push({ mesh: ring, axis: 'x', speed: i === 0 ? 3.2 : -3.2 });
        });
        root.add(group);
        spinners.push({ mesh: group, axis: 'y', speed: 0.9 });
        break;
      }
      default: { // aura_c1 Nav Beacon
        const bm = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 });
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), bm);
        b.position.set(0, 0.62, 0.75);
        root.add(b);
        navLights.push({ mat: bm, phase: 0.4 });
      }
    }
  }

  function buildCustomShipMesh(equipped, houseTheme) {
    const eq = Object.assign({}, DEFAULT_EQUIPPED, equipped || {});
    const hullPart = PART_MAP[eq.hull] || PART_MAP.hull_c1;
    const rarityHex = (RARITY_META[hullPart.rarity] || RARITY_META.common).hex;
    const primary = (houseTheme && houseTheme.primary) || '#38bdf8';
    const secondary = (houseTheme && houseTheme.secondary) || '#60a5fa';
    const glow = (houseTheme && houseTheme.glow) || '#38bdf8';

    const def = {
      num: 11,
      name: 'Custom Forge',
      short: 'CUSTOM',
      primary,
      secondary,
      accent: '#cbd5e1',
      glow,
      cockpit: '#0b1120',
    };

    const root = new THREE.Group();
    const flames = [];
    const spinners = [];
    const navLights = [];

    const pMat = mHull(primary, primary, 0.04);
    const sMat = mHull(secondary, glow, 0.04);
    const dMat = mMetal(0x1e293b);
    const goldMat = mGold();
    const glowMat = mGlow(glow);
    const prismMat = mHull(0xe879f9, 0x22d3ee, 0.06);

    buildHullPart(root, eq.hull, pMat, sMat, dMat, goldMat, glowMat, prismMat, rarityHex);
    buildWingsPart(root, eq.wings, pMat, sMat, dMat, goldMat, glowMat, prismMat);
    buildEnginePart(root, flames, spinners, eq.engine, glow, goldMat);
    buildAuraPart(root, spinners, navLights, eq.aura, glow, goldMat);

    // Safe hex shield bubble matching buildShipMesh contract
    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(2.55, 22, 16),
      new THREE.MeshBasicMaterial({
        map: window._swHexShieldTex || null,
        color: glow,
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
  function buildIsolatedPartMesh(partId, houseTheme) {
    const part = PART_MAP[partId] || PART_MAP.hull_c1;
    const rarityHex = (RARITY_META[part.rarity] || RARITY_META.common).hex;
    const primary = (houseTheme && houseTheme.primary) || '#38bdf8';
    const secondary = (houseTheme && houseTheme.secondary) || '#60a5fa';
    const glow = (houseTheme && houseTheme.glow) || '#38bdf8';

    const root = new THREE.Group();
    const flames = [];
    const spinners = [];
    const navLights = [];

    const pMat = mHull(primary, primary, 0.04);
    const sMat = mHull(secondary, glow, 0.04);
    const dMat = mMetal(0x1e293b);
    const goldMat = mGold();
    const glowMat = mGlow(glow);
    const prismMat = mHull(0xe879f9, 0x22d3ee, 0.06);

    if (part.slot === 'hull') {
      buildHullPart(root, part.id, pMat, sMat, dMat, goldMat, glowMat, prismMat, rarityHex);
    } else if (part.slot === 'wings') {
      buildWingsPart(root, part.id, pMat, sMat, dMat, goldMat, glowMat, prismMat);
      // Small subtle core spine so wing pairs read coherently in isolation
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.24, 1.35), dMat);
      hub.position.set(0, 0, 0.28);
      root.add(hub);
    } else if (part.slot === 'engine') {
      buildEnginePart(root, flames, spinners, part.id, glow, goldMat);
      // Shift engine block to visual center for clean close-up framing
      root.position.set(0, 0, -1.75);
      flames.forEach((f) => {
        if (f.outer) f.outer.scale.set(0.85, 0.65, 0.85);
        if (f.core) f.core.scale.set(0.85, 0.65, 0.85);
      });
    } else {
      buildAuraPart(root, spinners, navLights, part.id, glow, goldMat);
      const anchor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.2, 1.05), dMat);
      anchor.position.set(0, 0.0, 0.15);
      root.add(anchor);
    }
    return { root, part, flames, spinners, navLights };
  }

  // ---- Firebase / Local Inventory Manager (/inventory/{studentId}) ----
  class CustomInventoryManager {
    constructor() {
      this.studentId = '';
      this.unlockAll = false; // Teacher accounts automatically get all 56 skins!
      this.data = this._defaultData();
    }

    setUnlockAll(enabled) {
      this.unlockAll = Boolean(enabled);
    }

    _defaultData() {
      return {
        owned: STARTER_OWNED.slice(),
        equipped: Object.assign({}, DEFAULT_EQUIPPED),
        dust: 0,
        lastDropDate: '',
        bestChallengeScore: 0,
        challengeCleared: false,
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
      return {
        owned: Array.from(ownedSet),
        equipped: eq,
        dust: Math.max(0, Number(raw.dust) || 0),
        lastDropDate: String(raw.lastDropDate || ''),
        bestChallengeScore: Math.max(0, Number(raw.bestChallengeScore) || 0),
        challengeCleared: Boolean(raw.challengeCleared),
        updatedAt: Number(raw.updatedAt) || Date.now(),
      };
    }

    async load(studentId) {
      this.studentId = sanitizeKey(studentId || 'guest');
      const local = this._readLocal(this.studentId);
      let remote = null;
      const dbUrl = this._getDbUrl();
      if (dbUrl && this.studentId !== 'guest') {
        try {
          const r = await fetch(`${dbUrl}/inventory/${this.studentId}.json`);
          if (r.ok) remote = await r.json();
        } catch (e) {}
      }
      if (remote && (!local || (remote.updatedAt || 0) >= (local.updatedAt || 0))) {
        this.data = this._normalize(remote);
      } else if (local) {
        this.data = this._normalize(local);
      } else {
        this.data = this._defaultData();
      }
      this._writeLocal(this.studentId, this.data);
      return this.data;
    }

    async save() {
      this.data.updatedAt = Date.now();
      this._writeLocal(this.studentId || 'guest', this.data);
      const dbUrl = this._getDbUrl();
      if (dbUrl && this.studentId && this.studentId !== 'guest') {
        try {
          await fetch(`${dbUrl}/inventory/${this.studentId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.data),
          });
        } catch (e) {}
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
      if (sectorReached >= 1 && s > 0) this.data.challengeCleared = true;

      const today = getTodayHk();
      const canDaily = this.data.lastDropDate !== today;
      // Grant Daily Drop once/day OR Bonus PB Upgrade Drop if player beats Challenge Personal Best!
      if (!forceDemo && !canDaily && !isNewPb) {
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
        sectorReached,
      };
    }

    getTotalOwnedCount() {
      return this.unlockAll ? PARTS.length : this.data.owned.length;
    }

    getTotalPartsCount() {
      return PARTS.length;
    }
  }

  window.STARWARP_CUSTOM = {
    SLOTS,
    RARITY_META,
    PARTS,
    PART_MAP,
    PARTS_BY_SLOT,
    PARTS_BY_RARITY,
    DEFAULT_EQUIPPED,
    hashEquipped,
    computeDropRarity,
    buildCustomShipMesh,
    buildIsolatedPartMesh,
    inventory: new CustomInventoryManager(),
  };
})();
