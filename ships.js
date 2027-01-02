/**
 * StarWarp: Multiples Run — 8 Detailed 3D Battleships (No. 2 to 9) — v4.3
 * Fixes:
 * - Eradicated dark radial wireframe lines by setting shield.visible = false when idle
 *   and depthWrite: false on all transparent additive/glow layers, plus opaque neon trim strips.
 * - Replaced boxy grid hull texture with sleek brushed sci-fi aerospace armor panels.
 * Upgrades:
 * - Richer thruster collars, 3-layer smooth additive plumes, canopy glare, dorsal fins,
 *   beveled armor trims, and blinking nav beacons across all 8 ships.
 */
(function () {
  const SHIP_DEFS = [
    {
      num: 2,
      name: 'Twin-Dart',
      role: 'Dual-Hull Interceptor',
      primary: '#2563eb',
      secondary: '#67e8f9',
      accent: '#e0f2fe',
      glow: '#22d3ee',
      cockpit: '#0c4a6e',
      tag: '×2',
    },
    {
      num: 3,
      name: 'Tri-Wing',
      role: 'Delta Triad Scout',
      primary: '#059669',
      secondary: '#6ee7b7',
      accent: '#fef08a',
      glow: '#34d399',
      cockpit: '#064e3b',
      tag: '×3',
    },
    {
      num: 4,
      name: 'Quad-Wing',
      role: 'X-Frame Striker',
      primary: '#d97706',
      secondary: '#fcd34d',
      accent: '#e2e8f0',
      glow: '#fbbf24',
      cockpit: '#0f172a',
      tag: '×4',
    },
    {
      num: 5,
      name: 'Star-Cruiser',
      role: 'Five-Point Corvette',
      primary: '#e11d48',
      secondary: '#fda4af',
      accent: '#f8fafc',
      glow: '#fb7185',
      cockpit: '#1e293b',
      tag: '×5',
    },
    {
      num: 6,
      name: 'Hex-Titan',
      role: 'Armored Gunship',
      primary: '#0d9488',
      secondary: '#5eead4',
      accent: '#cbd5e1',
      glow: '#2dd4bf',
      cockpit: '#164e63',
      tag: '×6',
    },
    {
      num: 7,
      name: 'Comet-Lance',
      role: 'Hyper Spearhead',
      primary: '#ea580c',
      secondary: '#fdba74',
      accent: '#f1f5f9',
      glow: '#fb923c',
      cockpit: '#1f2937',
      tag: '×7',
    },
    {
      num: 8,
      name: 'Octo-Vanguard',
      role: 'Ring-Drive Frigate',
      primary: '#ca8a04',
      secondary: '#fef08a',
      accent: '#94a3b8',
      glow: '#facc15',
      cockpit: '#0f172a',
      tag: '×8',
    },
    {
      num: 9,
      name: 'Nova-Sovereign',
      role: 'Apex Flagship',
      primary: '#be123c',
      secondary: '#38bdf8',
      accent: '#f8fafc',
      glow: '#f43f5e',
      cockpit: '#082f49',
      tag: '×9',
    },
  ];

  // Ultimate Challenge Mode flagship — not tied to any single number, codenamed "X"!
  const CHALLENGE_SHIP = {
    num: 10,
    code: 'X',
    name: 'Omega-X',
    role: 'Singularity Apex Flagship',
    primary: '#2e1065',
    secondary: '#e879f9',
    accent: '#fef08a',
    glow: '#f0abfc',
    cockpit: '#0f172a',
    tag: 'X',
  };

  // 512x512 Aerospace Armor plating texture + matching Bump Map (realistic specular bevels & rivets!)
  let cachedHullTex = null;
  let cachedHullBump = null;

  function getHullTexture() {
    if (cachedHullTex) return cachedHullTex;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.35, '#e2e8f0');
    grad.addColorStop(0.68, '#f1f5f9');
    grad.addColorStop(1, '#dbe4ee');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Fine brushed titanium grain
    for (let y = 0; y < 512; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.032)';
      ctx.fillRect(0, y, 512, 1.5);
    }

    // Subtle shaded armor sub-plates with ambient occlusion edges
    const plates = [
      [12, 12, 232, 232],
      [268, 12, 232, 232],
      [12, 268, 232, 232],
      [268, 268, 232, 232],
      [148, 148, 216, 216],
    ];
    plates.forEach(([px, py, pw, ph], idx) => {
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.04)';
      ctx.fillRect(px, py, pw, ph);
      // Top-left sunlit bevel highlight
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.fillRect(px, py, pw, 3);
      ctx.fillRect(px, py, 3, ph);
      // Bottom-right recessed shadow seam
      ctx.fillStyle = 'rgba(15,23,42,0.22)';
      ctx.fillRect(px, py + ph - 3, pw, 3);
      ctx.fillRect(px + pw - 3, py, 3, ph);
    });

    // Recessed aerospace seams
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 512);
    ctx.stroke();

    // Precision micro-rivets along panel corners
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    [
      [28, 28], [228, 28], [28, 228], [228, 228],
      [284, 28], [484, 28], [284, 228], [484, 228],
      [28, 284], [228, 284], [28, 484], [228, 484],
      [284, 284], [484, 284], [284, 484], [484, 484],
    ].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(rx - 1, ry - 1, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    });

    // Cooling louver vents
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    for (let v = 0; v < 4; v++) {
      ctx.fillRect(52, 46 + v * 13, 64, 5);
      ctx.fillRect(396, 412 + v * 13, 64, 5);
    }

    // Subtle warning chevron strip detail
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let s = 0; s < 5; s++) {
      ctx.fillRect(300 + s * 32, 46, 16, 8);
      ctx.fillRect(46 + s * 32, 446, 16, 8);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    cachedHullTex = tex;
    return tex;
  }

  function getHullBumpTexture() {
    if (cachedHullBump) return cachedHullBump;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#a0a0a0';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle brushed height variation
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? '#adadad' : '#969696';
      ctx.fillRect(0, y, 256, 1.5);
    }
    // Raised armor plates
    ctx.fillStyle = '#cfcfcf';
    ctx.fillRect(8, 8, 112, 112);
    ctx.fillRect(136, 8, 112, 112);
    ctx.fillRect(8, 136, 112, 112);
    ctx.fillRect(136, 136, 112, 112);

    // Recessed dark grooves
    ctx.strokeStyle = '#383838';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(256, 128);
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.stroke();

    // Recessed louvers
    ctx.fillStyle = '#303030';
    for (let v = 0; v < 4; v++) {
      ctx.fillRect(26, 23 + v * 6.5, 32, 2.5);
      ctx.fillRect(198, 206 + v * 6.5, 32, 2.5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    cachedHullBump = tex;
    return tex;
  }

  function mat(color, emissive, emissiveIntensity, shininess, useHull) {
    const opts = {
      color,
      emissive: emissive || 0x000000,
      emissiveIntensity: emissiveIntensity ? Math.min(emissiveIntensity, 0.045) : 0,
      shininess: shininess !== undefined ? Math.min(shininess, 22) : 18,
      specular: 0x334155,
      flatShading: !useHull,
    };
    if (useHull) {
      opts.map = getHullTexture();
      opts.bumpMap = getHullBumpTexture();
      opts.bumpScale = 0.045;
    }
    return new THREE.MeshPhongMaterial(opts);
  }

  // Opaque bright neon material for hull trims/stripes (eliminates transparent sorting glitches!)
  function solidGlowMat(color) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: false,
    });
  }

  function addNavLight(parent, navLights, x, y, z, color, radius) {
    const m = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(radius || 0.085, 8, 6), m);
    beacon.position.set(x, y, z);
    parent.add(beacon);
    if (navLights) navLights.push({ mat: m, phase: Math.random() * Math.PI * 2 });
  }

  let _flameTexCache = null;
  let _flameRibbonTexCache = null;

  function getFlameTex() {
    if (_flameTexCache) return _flameTexCache;
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 64, 192);

    // Base vertical plasma gradient (white-hot nozzle root -> bright mid -> wispy transparent tip)
    // Note: LatheGeometry UV v=0 at nozzle (bottom of canvas), v=1 at tip (top of canvas)
    const g = ctx.createLinearGradient(0, 192, 0, 0);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.18, 'rgba(255, 255, 255, 0.92)');
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.62)');
    g.addColorStop(0.75, 'rgba(255, 255, 255, 0.24)');
    g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 192);

    // Subtle longitudinal streaks to mimic turbulent supersonic plasma flow
    ctx.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 14; i++) {
      const x = (i / 14) * 64 + Math.sin(i * 2.1) * 3;
      const w = 2 + (i % 3) * 1.4;
      const sg = ctx.createLinearGradient(0, 192, 0, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0.45)');
      sg.addColorStop(0.55, 'rgba(255,255,255,0.18)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(x, 0, w, 192);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    _flameTexCache = tex;
    return tex;
  }

  function getFlameRibbonTex() {
    if (_flameRibbonTexCache) return _flameRibbonTexCache;
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 96, 192);

    // Organic feathered teardrop flame silhouette (narrow root -> swelling body -> dancing tapered tip)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(48, 190);
    ctx.bezierCurveTo(16, 168, 6, 134, 22, 88);
    ctx.bezierCurveTo(32, 56, 38, 30, 48, 6);
    ctx.bezierCurveTo(58, 30, 64, 56, 74, 88);
    ctx.bezierCurveTo(90, 134, 80, 168, 48, 190);
    ctx.closePath();

    const grad = ctx.createLinearGradient(48, 190, 48, 6);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.16, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.42, 'rgba(255, 255, 255, 0.68)');
    grad.addColorStop(0.76, 'rgba(255, 255, 255, 0.25)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(255,255,255,0.85)';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    _flameRibbonTexCache = tex;
    return tex;
  }

  function makePlumeLathe(radius, length, widthMult, segs) {
    const r0 = radius * widthMult;
    const pts = [
      new THREE.Vector2(r0 * 0.72, 0.0),
      new THREE.Vector2(r0 * 1.06, length * 0.12),
      new THREE.Vector2(r0 * 0.96, length * 0.28),
      new THREE.Vector2(r0 * 0.68, length * 0.5),
      new THREE.Vector2(r0 * 0.36, length * 0.74),
      new THREE.Vector2(r0 * 0.14, length * 0.9),
      new THREE.Vector2(0.008, length),
    ];
    return new THREE.LatheGeometry(pts, segs || 14);
  }

  function addThruster(parent, flames, x, y, z, radius, length, color) {
    // Stepped armored turbine housing + ribbed heat-sink rings
    const cowling = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.94, radius * 1.14, 0.44, 14),
      mat(0x334155, 0x000000, 0, 52, true)
    );
    cowling.rotation.x = Math.PI / 2;
    cowling.position.set(x, y, z - 0.06);
    parent.add(cowling);

    const heatRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 1.04, radius * 0.09, 6, 16),
      mat(0x64748b, 0x000000, 0, 62)
    );
    heatRing.position.set(x, y, z + 0.02);
    parent.add(heatRing);

    const lip = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.02, radius * 0.88, 0.24, 14),
      mat(0x1e293b, 0x000000, 0, 64)
    );
    lip.rotation.x = Math.PI / 2;
    lip.position.set(x, y, z + 0.16);
    parent.add(lip);

    // Solid glowing exhaust plasma ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.76, radius * 0.12, 8, 18),
      solidGlowMat(color)
    );
    ring.position.set(x, y, z + 0.24);
    parent.add(ring);

    // Inner incandescent core disc inside nozzle
    const coreDisc = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.64, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    coreDisc.position.set(x, y, z + 0.23);
    parent.add(coreDisc);

    // Anchored at the nozzle exit so scaling ALWAYS stretches backward cleanly (never clips into hull!)
    const flameTex = getFlameTex();
    const ribbonTex = getFlameRibbonTex();

    // Layer 1: Wide soft sculpted plasma aura
    const aura = new THREE.Mesh(
      makePlumeLathe(radius, length * 1.24, 1.12, 14),
      new THREE.MeshBasicMaterial({
        color,
        map: flameTex,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    aura.rotation.x = Math.PI / 2;
    aura.position.set(x, y, z + 0.22);
    parent.add(aura);

    // Layer 2: Organic sculpted outer rocket plume
    const outer = new THREE.Mesh(
      makePlumeLathe(radius, length * 1.08, 0.82, 14),
      new THREE.MeshBasicMaterial({
        color,
        map: flameTex,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.set(x, y, z + 0.22);
    parent.add(outer);

    // Layer 3: Crossed flickering plasma flame ribbons (adds rich silhouette from every camera angle!)
    const ribbonGroup = new THREE.Group();
    ribbonGroup.position.set(x, y, z + 0.22);
    const rGeo = new THREE.PlaneGeometry(radius * 2.15, length * 1.22);
    rGeo.translate(0, length * 0.61, 0);
    const rMat = new THREE.MeshBasicMaterial({
      color,
      map: ribbonTex,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ribA = new THREE.Mesh(rGeo, rMat);
    ribA.rotation.x = Math.PI / 2;
    ribbonGroup.add(ribA);
    const rGeoB = rGeo.clone();
    rGeoB.rotateY(Math.PI / 2);
    const ribB = new THREE.Mesh(rGeoB, rMat);
    ribB.rotation.x = Math.PI / 2;
    ribbonGroup.add(ribB);
    parent.add(ribbonGroup);

    // Layer 4: Incandescent white-hot inner teardrop core
    const core = new THREE.Mesh(
      makePlumeLathe(radius, length * 0.68, 0.44, 12),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        map: flameTex,
        transparent: true,
        opacity: 0.94,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(x, y, z + 0.22);
    parent.add(core);

    // Layer 5: Supersonic Mach shock-diamond beads pulsing inside the exhaust jet!
    const diamonds = [];
    const diamondGeo = new THREE.OctahedronGeometry(radius * 0.3, 0);
    diamondGeo.scale(0.85, 0.85, 1.85);
    const diamondMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    for (let d = 0; d < 3; d++) {
      const dm = new THREE.Mesh(diamondGeo, diamondMat);
      const baseZ = z + 0.28 + length * (0.2 + d * 0.24);
      const ds = 1.0 - d * 0.26;
      dm.position.set(x, y, baseZ);
      dm.scale.set(ds, ds, ds);
      parent.add(dm);
      diamonds.push({ mesh: dm, baseZ, nozzleZ: z + 0.22, offset: length * (0.2 + d * 0.24), baseScale: ds, phase: d * 1.4 });
    }

    flames.push({ outer, core, aura, ribbon: ribbonGroup, diamonds, baseLength: length, phase: Math.random() * Math.PI * 2 });
  }

  function makeBadgeTexture(num, accentHex, glowHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 160, 160);
    ctx.beginPath();
    ctx.arc(80, 80, 65, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 12, 30, 0.92)';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = glowHex;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(80, 80, 52, 0, Math.PI * 2);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.stroke();

    ctx.font = '900 88px "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accentHex;
    ctx.fillText(String(num), 80, 85);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function addDorsalBadge(parent, def, y, z, size, tilt) {
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({
        map: makeBadgeTexture(def.code || def.num, def.accent, def.glow),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    badge.rotation.x = -Math.PI / 2 + (typeof tilt === 'number' ? tilt : 0.32);
    badge.position.set(0, y, z);
    parent.add(badge);
  }

  function addCockpit(parent, def, x, y, z, sx, sy, sz) {
    const frame = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.058, 8, 18),
      mat(0x334155, 0x000000, 0, 58)
    );
    frame.rotation.x = Math.PI / 2;
    frame.scale.set(sx * 1.04, sz * 1.03, 1);
    frame.position.set(x, y - 0.08, z);
    parent.add(frame);

    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 18, 14),
      new THREE.MeshPhongMaterial({
        color: def.cockpit,
        emissive: def.glow,
        emissiveIntensity: 0.34,
        shininess: 120,
        specular: 0xe0f2fe,
      })
    );
    canopy.scale.set(sx, sy, sz);
    canopy.position.set(x, y, z);
    parent.add(canopy);

    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.08, sz * 0.68),
      mat(0x1e293b, 0x000000, 0, 52)
    );
    rib.position.set(x, y + sy * 0.41, z);
    parent.add(rib);

    const glint = new THREE.Mesh(
      new THREE.BoxGeometry(sx * 0.24, 0.03, sz * 0.42),
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      })
    );
    glint.position.set(x - sx * 0.16, y + sy * 0.36, z - sz * 0.08);
    glint.rotation.z = 0.28;
    parent.add(glint);
  }

  function getEffectiveDef(shipNum, houseTheme) {
    if (Number(shipNum) === 10 || shipNum === 'X') {
      if (!houseTheme || !houseTheme.primary) return CHALLENGE_SHIP;
      return {
        ...CHALLENGE_SHIP,
        primary: houseTheme.primary,
        secondary: houseTheme.secondary || CHALLENGE_SHIP.secondary,
        accent: '#fef08a', // Keep imperial gold badge/trim for superior Apex identity!
        glow: houseTheme.glow || CHALLENGE_SHIP.glow,
        cockpit: houseTheme.cockpit || CHALLENGE_SHIP.cockpit,
      };
    }
    const base = SHIP_DEFS.find((s) => s.num === shipNum) || SHIP_DEFS[0];
    if (!houseTheme || !houseTheme.primary) return base;
    return {
      ...base,
      primary: houseTheme.primary,
      secondary: houseTheme.secondary || base.secondary,
      accent: houseTheme.accent || base.accent,
      glow: houseTheme.glow || base.glow,
      cockpit: houseTheme.cockpit || base.cockpit,
    };
  }

  function buildShipMesh(shipNum, houseTheme) {
    const def = getEffectiveDef(shipNum, houseTheme);
    const root = new THREE.Group();
    const flames = [];
    const spinners = [];
    const navLights = [];

    const pMat = mat(def.primary, def.primary, 0.15, 56, true);
    const sMat = mat(def.secondary, def.glow, 0.22, 64, true);
    const aMat = mat(def.accent, 0x000000, 0, 58, true);
    const darkMat = mat(0x1e293b, 0x000000, 0, 52, true);
    const lMat = solidGlowMat(def.glow);

    if (def.num === 2) {
      [-0.78, 0.78].forEach((side) => {
        const hull = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 3.15), pMat);
        hull.position.set(side, 0, 0.1);
        root.add(hull);

        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 2.6), aMat);
        deck.position.set(side, 0.24, -0.05);
        root.add(deck);
        const vein = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 2.25), lMat);
        vein.position.set(side, 0.3, -0.15);
        root.add(vein);

        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.52), darkMat);
        intake.position.set(side, -0.04, -1.52);
        root.add(intake);

        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.42, 10), sMat);
        nose.rotation.x = -Math.PI / 2;
        nose.position.set(side, 0, -2.22);
        root.add(nose);
        const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.65, 8), darkMat);
        probe.rotation.x = Math.PI / 2;
        probe.position.set(side, 0, -3.1);
        root.add(probe);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 1.38), aMat);
        fin.position.set(side * 1.74, -0.05, 0.55);
        fin.rotation.z = side < 0 ? 0.22 : -0.22;
        root.add(fin);

        const tailV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.9), pMat);
        tailV.position.set(side * 1.15, 0.38, 1.05);
        tailV.rotation.z = side < 0 ? 0.25 : -0.25;
        root.add(tailV);

        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 1.05), lMat);
        tip.position.set(side * 2.15, 0.08, 0.55);
        root.add(tip);

        addNavLight(root, navLights, side * 2.2, 0.14, 0.02, side < 0 ? 0xfb7185 : 0x34d399, 0.085);
        addThruster(root, flames, side, 0, 1.65, 0.27, 1.55, def.glow);
      });

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.3, 1.52), darkMat);
      bridge.position.set(0, 0.05, 0.25);
      root.add(bridge);
      const frontBar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.24), sMat);
      frontBar.position.set(0, -0.02, -1.2);
      root.add(frontBar);

      addCockpit(root, def, 0, 0.3, -0.1, 0.96, 0.52, 1.55);
      addDorsalBadge(root, def, 0.62, 0.68, 0.8);
    } else if (def.num === 3) {
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.74, 4.1, 8), pMat);
      body.rotation.x = -Math.PI / 2;
      body.position.set(0, 0.05, -0.3);
      root.add(body);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.76, 1.38, 8), sMat);
      core.rotation.x = Math.PI / 2;
      core.position.set(0, 0.05, 0.95);
      root.add(core);

      [-0.7, -1.38].forEach((cz, idx) => {
        const collar = new THREE.Mesh(
          new THREE.TorusGeometry(idx === 0 ? 0.58 : 0.42, 0.055, 8, 16),
          darkMat
        );
        collar.position.set(0, 0.05, cz);
        root.add(collar);
      });

      [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6].forEach((angle, idx) => {
        const wingPivot = new THREE.Group();
        wingPivot.rotation.z = angle;

        const wing = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.14, 1.42), idx === 0 ? aMat : sMat);
        wing.position.set(1.08, 0, 0.65);
        wing.rotation.y = 0.28;
        wingPivot.add(wing);

        const vein = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 0.14), lMat);
        vein.position.set(1.1, 0.08, 0.18);
        vein.rotation.y = 0.28;
        wingPivot.add(vein);

        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.38, 10), darkMat);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(1.98, 0, 0.45);
        wingPivot.add(pod);

        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.98, 8), aMat);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(1.98, 0, -0.58);
        wingPivot.add(barrel);

        addNavLight(wingPivot, navLights, 1.98, 0, -1.1, def.glow, 0.075);
        root.add(wingPivot);
      });

      addCockpit(root, def, 0, 0.36, -0.35, 0.72, 0.52, 1.45);
      addThruster(root, flames, -0.52, -0.22, 1.58, 0.23, 1.32, def.glow);
      addThruster(root, flames, 0.52, -0.22, 1.58, 0.23, 1.32, def.glow);
      addThruster(root, flames, 0, 0.38, 1.58, 0.25, 1.52, def.glow);
      addDorsalBadge(root, def, 0.88, 0.92, 0.74);
    } else if (def.num === 4) {
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.54, 2.75), aMat);
      spine.position.set(0, 0, 0.35);
      root.add(spine);

      const droidBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.14, 12), darkMat);
      droidBase.position.set(0, 0.32, 0.42);
      root.add(droidBase);
      const droidDome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), sMat);
      droidDome.position.set(0, 0.4, 0.42);
      root.add(droidDome);
      const droidEye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), lMat);
      droidEye.position.set(0, 0.46, 0.24);
      root.add(droidEye);

      const noseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.48, 2.25, 10), aMat);
      noseBody.rotation.x = Math.PI / 2;
      noseBody.scale.set(1.0, 1.0, 0.68);
      noseBody.position.set(0, -0.02, -2.05);
      root.add(noseBody);

      [-1.35, -2.15].forEach((cz, idx) => {
        const ring = new THREE.Mesh(
          new THREE.BoxGeometry(idx === 0 ? 0.82 : 0.6, idx === 0 ? 0.44 : 0.34, 0.16),
          pMat
        );
        ring.position.set(0, -0.02, cz);
        root.add(ring);
      });

      const noseStripe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 2.15), pMat);
      noseStripe.position.set(0, 0.24, -1.85);
      noseStripe.rotation.x = 0.09;
      root.add(noseStripe);

      const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.72, 10), darkMat);
      noseTip.rotation.x = -Math.PI / 2;
      noseTip.position.set(0, -0.02, -3.52);
      root.add(noseTip);

      [-0.4, 0.4].forEach((side) => {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.28, 1.5), pMat);
        cheek.position.set(side, 0.0, -1.12);
        cheek.rotation.y = side < 0 ? 0.14 : -0.14;
        root.add(cheek);
      });

      const angles = [0.46, -0.46, Math.PI - 0.46, Math.PI + 0.46];
      angles.forEach((a, idx) => {
        const pivot = new THREE.Group();
        pivot.rotation.z = a;

        const foil = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 1.18), pMat);
        foil.position.set(1.26, 0, 0.45);
        pivot.add(foil);

        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 0.28), aMat);
        stripe.position.set(1.24, 0, 0.45);
        pivot.add(stripe);

        const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.65, 12), darkMat);
        intake.rotation.x = Math.PI / 2;
        intake.position.set(0.75, 0, 0.02);
        pivot.add(intake);

        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 2.02, 10), sMat);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(2.22, 0, -0.05);
        pivot.add(cannon);

        const muzzleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 10), darkMat);
        muzzleCollar.rotation.x = Math.PI / 2;
        muzzleCollar.position.set(2.22, 0, -0.86);
        pivot.add(muzzleCollar);

        addNavLight(pivot, navLights, 2.22, 0, -1.08, idx % 2 === 0 ? def.glow : 0xfb7185, 0.085);
        root.add(pivot);
      });

      addCockpit(root, def, 0, 0.42, -0.35, 0.72, 0.5, 1.45);
      [
        [-0.78, 0.34],
        [0.78, 0.34],
        [-0.78, -0.34],
        [0.78, -0.34],
      ].forEach(([ex, ey]) => {
        addThruster(root, flames, ex, ey, 1.52, 0.22, 1.38, def.glow);
      });
      addDorsalBadge(root, def, 0.7, 0.92, 0.75);
    } else if (def.num === 5) {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 0.52, 14), aMat);
      hub.position.set(0, 0, 0.2);
      root.add(hub);

      const reactorGroup = new THREE.Group();
      reactorGroup.position.set(0, 0.27, 0.2);
      const coreGlow = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.085, 8, 28), lMat);
      coreGlow.rotation.x = Math.PI / 2;
      reactorGroup.add(coreGlow);
      for (let k = 0; k < 5; k++) {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.65), darkMat);
        const ka = (k * Math.PI * 2) / 5;
        spk.position.set(Math.cos(ka) * 0.35, 0, Math.sin(ka) * 0.35);
        spk.rotation.y = -ka + Math.PI / 2;
        reactorGroup.add(spk);
      }
      root.add(reactorGroup);
      spinners.push({ mesh: reactorGroup, axis: 'y', speed: 2.2 });

      for (let i = 0; i < 5; i++) {
        const theta = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const blade = new THREE.Mesh(
          new THREE.ConeGeometry(0.45, i === 0 ? 2.3 : 1.65, 8),
          i === 0 ? pMat : sMat
        );
        const rad = i === 0 ? 1.55 : 1.4;
        blade.position.set(Math.cos(theta) * rad, 0.0, 0.2 + Math.sin(theta) * rad);
        blade.lookAt(Math.cos(theta) * (rad + 2.5), 0.0, 0.2 + Math.sin(theta) * (rad + 2.5));
        blade.rotateX(Math.PI / 2);
        root.add(blade);

        addNavLight(
          root,
          navLights,
          Math.cos(theta) * (rad + (i === 0 ? 1.05 : 0.72)),
          0.02,
          0.2 + Math.sin(theta) * (rad + (i === 0 ? 1.05 : 0.72)),
          i === 0 ? 0xfef08a : def.glow,
          0.075
        );
      }

      [-0.58, 0.58].forEach((side) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.92), pMat);
        fin.position.set(side, 0.38, 1.05);
        fin.rotation.z = side < 0 ? 0.32 : -0.32;
        root.add(fin);
      });

      addCockpit(root, def, 0, 0.38, -0.3, 0.85, 0.48, 1.3);
      addThruster(root, flames, -0.68, -0.02, 1.48, 0.24, 1.48, def.glow);
      addThruster(root, flames, 0.68, -0.02, 1.48, 0.24, 1.48, def.glow);
      addThruster(root, flames, 0, 0.06, 1.64, 0.29, 1.68, '#fde047');
      addDorsalBadge(root, def, 0.62, 0.68, 0.78);
    } else if (def.num === 6) {
      const hexHull = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 2.35, 6), pMat);
      hexHull.rotation.x = Math.PI / 2;
      hexHull.scale.set(1.2, 1, 0.64);
      hexHull.position.set(0, 0.05, 0.25);
      root.add(hexHull);

      const prow = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.98, 1.55, 6), aMat);
      prow.rotation.x = Math.PI / 2;
      prow.scale.set(1.1, 1, 0.6);
      prow.position.set(0, 0.02, -1.62);
      root.add(prow);

      [-0.38, 0.38].forEach((side) => {
        const prong = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.75), darkMat);
        prong.position.set(side, -0.04, -2.55);
        root.add(prong);
      });

      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.22), darkMat);
      mast.position.set(0.42, 0.78, 0.35);
      root.add(mast);
      addNavLight(root, navLights, 0.42, 1.15, 0.35, 0xfef08a, 0.07);

      [-1.58, 1.58].forEach((side) => {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 2.25, 8), darkMat);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(side, 0.02, 0.15);
        root.add(pod);

        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 1.28), lMat);
        vent.position.set(side, 0.38, -0.05);
        root.add(vent);

        [-0.45, 0.45].forEach((rz) => {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.14), aMat);
          rib.position.set(side, 0.02, rz + 0.15);
          root.add(rib);
        });

        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.25, 10), sMat);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(side, -0.04, -1.42);
        root.add(cannon);

        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 1.0), sMat);
        strut.position.set(side * 0.72, 0, 0.3);
        root.add(strut);

        addNavLight(root, navLights, side, 0.04, -2.06, def.glow, 0.08);
        addThruster(root, flames, side, 0.02, 1.35, 0.29, 1.44, def.glow);
      });

      addCockpit(root, def, 0, 0.56, -0.55, 0.96, 0.46, 1.35);
      addThruster(root, flames, -0.52, 0, 1.5, 0.25, 1.58, def.glow);
      addThruster(root, flames, 0.52, 0, 1.5, 0.25, 1.58, def.glow);
      const badgeMount = new THREE.Mesh(
        new THREE.CylinderGeometry(0.41, 0.46, 0.14, 16),
        darkMat
      );
      badgeMount.position.set(0, 0.85, 0.6);
      root.add(badgeMount);
      addDorsalBadge(root, def, 0.94, 0.6, 0.78, 0.06);
    } else if (def.num === 7) {
      const lance = new THREE.Mesh(new THREE.ConeGeometry(0.72, 4.6, 8), pMat);
      lance.rotation.x = -Math.PI / 2;
      lance.scale.set(1.06, 1, 0.55);
      lance.position.set(0, 0.04, -0.65);
      root.add(lance);

      const keel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 3.2), lMat);
      keel.position.set(0, 0.28, -0.65);
      keel.rotation.x = 0.06;
      root.add(keel);

      const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.08, 0.75, 8), aMat);
      needle.rotation.x = Math.PI / 2;
      needle.position.set(0, 0.02, -3.2);
      root.add(needle);

      [-1, 1].forEach((side) => {
        const canard = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.46), sMat);
        canard.position.set(side * 0.62, 0.02, -1.35);
        canard.rotation.y = side * -0.45;
        root.add(canard);

        const wing = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.11, 1.2), aMat);
        wing.position.set(side * 1.2, -0.04, 0.85);
        wing.rotation.y = side * -0.52;
        root.add(wing);

        const leadingEdge = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.09, 0.16), pMat);
        leadingEdge.position.set(side * 1.15, 0.02, 0.36);
        leadingEdge.rotation.y = side * -0.52;
        root.add(leadingEdge);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.02, 0.94), sMat);
        fin.position.set(side * 1.58, 0.42, 1.15);
        fin.rotation.z = side * -0.25;
        root.add(fin);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 1.75), lMat);
        rail.position.set(side * 2.1, -0.02, 1.12);
        root.add(rail);

        addNavLight(root, navLights, side * 2.12, 0.02, 0.25, side < 0 ? 0xfb7185 : 0x38bdf8, 0.08);
      });

      addCockpit(root, def, 0, 0.36, -0.45, 0.66, 0.45, 1.68);
      addThruster(root, flames, 0, 0.05, 1.65, 0.4, 2.18, def.glow);
      addThruster(root, flames, -0.85, -0.02, 1.5, 0.2, 1.32, '#fde047');
      addThruster(root, flames, 0.85, -0.02, 1.5, 0.2, 1.32, '#fde047');
      addDorsalBadge(root, def, 0.62, 0.72, 0.8);
    } else if (def.num === 8) {
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 3.1, 12), darkMat);
      core.rotation.x = Math.PI / 2;
      core.position.set(0, 0, 0.05);
      root.add(core);

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.55, 12), pMat);
      nose.rotation.x = -Math.PI / 2;
      nose.position.set(0, 0, -2.08);
      root.add(nose);

      const haloGroup = new THREE.Group();
      haloGroup.position.set(0, 0.05, 0.45);
      const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.16, 10, 32), sMat);
      haloGroup.add(ringOuter);
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), i % 2 === 0 ? lMat : aMat);
        node.position.set(Math.cos(ang) * 1.48, Math.sin(ang) * 1.48, 0);
        haloGroup.add(node);
      }
      root.add(haloGroup);
      spinners.push({ mesh: haloGroup, axis: 'z', speed: 1.5 });

      const innerRing = new THREE.Group();
      innerRing.position.set(0, 0.05, 0.45);
      innerRing.add(new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.065, 8, 28), lMat));
      for (let i = 0; i < 4; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.14), aMat);
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        spoke.rotation.z = a;
        spoke.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0);
        innerRing.add(spoke);
      }
      root.add(innerRing);
      spinners.push({ mesh: innerRing, axis: 'z', speed: -2.1 });

      [-1.88, 1.88].forEach((side) => {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 2.05), pMat);
        pod.position.set(side, 0, 0.05);
        root.add(pod);
        const coil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.45), lMat);
        coil.position.set(side, 0.2, 0);
        root.add(coil);
        addNavLight(root, navLights, side, 0, -1.05, def.glow, 0.08);
        addThruster(root, flames, side, 0, 1.1, 0.21, 1.28, def.glow);
      });

      addCockpit(root, def, 0, 0.48, -0.75, 0.72, 0.45, 1.25);
      addThruster(root, flames, 0, 0, 1.65, 0.35, 1.92, def.glow);
      addDorsalBadge(root, def, 0.92, -0.1, 0.72);
    } else {
      // #9 Nova-Sovereign: crisp flagship with clean layered armor & ZERO wireframe artifacts
      const mainHull = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.58, 3.75), pMat);
      mainHull.position.set(0, 0, 0.05);
      root.add(mainHull);

      const deckTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.26, 2.2), aMat);
      deckTop.position.set(0, 0.38, 0.35);
      root.add(deckTop);

      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.95, 10), aMat);
      prow.rotation.x = -Math.PI / 2;
      prow.scale.set(1.06, 1, 0.58);
      prow.position.set(0, -0.02, -2.62);
      root.add(prow);

      [-1, 1].forEach((side) => {
        const mandible = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 1.75), darkMat);
        mandible.position.set(side * 0.62, -0.08, -2.25);
        mandible.rotation.y = side * -0.1;
        root.add(mandible);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.55), lMat);
        strip.position.set(side * 0.62, 0.05, -2.25);
        root.add(strip);

        const lowerWing = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 1.68), pMat);
        lowerWing.position.set(side * 1.52, -0.12, 0.45);
        lowerWing.rotation.y = side * -0.34;
        root.add(lowerWing);

        const wingEdge = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.22), aMat);
        wingEdge.position.set(side * 1.48, -0.12, -0.25);
        wingEdge.rotation.y = side * -0.34;
        root.add(wingEdge);

        // Sleek wing root fairing strut
        const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 1.4), darkMat);
        fairing.position.set(side * 1.0, 0.18, 0.65);
        root.add(fairing);

        const upperWing = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 1.18), sMat);
        upperWing.position.set(side * 1.24, 0.58, 0.75);
        upperWing.rotation.z = side * 0.42;
        upperWing.rotation.y = side * -0.2;
        root.add(upperWing);

        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.35, 10), lMat);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(side * 2.6, -0.12, 0.12);
        root.add(tip);

        const tipCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.28, 10), darkMat);
        tipCollar.rotation.x = Math.PI / 2;
        tipCollar.position.set(side * 2.6, -0.12, -0.82);
        root.add(tipCollar);

        addNavLight(root, navLights, side * 2.6, -0.12, -1.14, def.secondary, 0.09);
      });

      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.18, 1.52), sMat);
      crest.position.set(0, 0.72, 0.95);
      root.add(crest);
      const spire = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, 0.42), lMat);
      spire.position.set(0, 1.4, 1.35);
      root.add(spire);
      addNavLight(root, navLights, 0, 1.66, 1.35, 0xfef08a, 0.075);

      addCockpit(root, def, 0, 0.5, -0.7, 0.9, 0.46, 1.48);
      addThruster(root, flames, 0, 0, 1.95, 0.38, 2.24, def.secondary);
      addThruster(root, flames, -1.0, -0.05, 1.7, 0.27, 1.68, def.glow);
      addThruster(root, flames, 1.0, -0.05, 1.7, 0.27, 1.68, def.glow);
      addDorsalBadge(root, def, 0.72, 0.2, 0.82);
    }

    if (def.num === 10) {
      // Clear #9 fallback children and craft the SUPERIOR APEX FLAGSHIP: OMEGA-X (House & Teacher themed!)
      while (root.children.length > 0) root.remove(root.children[0]);
      flames.length = 0;
      spinners.length = 0;
      navLights.length = 0;

      const primaryArmor = mat(def.primary, def.primary, 0.2, 82, true);
      const secondaryArmor = mat(def.secondary, def.glow, 0.16, 76, true);
      const obsidianMat = mat(0x0d1120, 0x050814, 0.08, 68, true);
      const royalGoldMat = mat(0xfbbf24, 0xb45309, 0.2, 98, true);
      const neonPrimary = solidGlowMat(def.glow);
      const neonCyanMat = solidGlowMat(0x22d3ee);

      // Multi-deck sculpted fuselage + raised armored reactor spine + lower keel
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.56, 4.4), primaryArmor);
      body.position.set(0, 0, 0.1);
      root.add(body);

      const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 3.45), obsidianMat);
      upperDeck.position.set(0, 0.34, 0.28);
      root.add(upperDeck);

      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 3.15), royalGoldMat);
      spine.position.set(0, 0.48, 0.42);
      root.add(spine);

      const keel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 3.1), obsidianMat);
      keel.position.set(0, -0.34, 0.22);
      root.add(keel);

      // Sleek forward spearhead prow + split twin rail-mandibles + golden hyper-lance
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.55, 8), primaryArmor);
      prow.rotation.x = -Math.PI / 2;
      prow.scale.set(1.12, 1, 0.5);
      prow.position.set(0, -0.02, -3.22);
      root.add(prow);

      const lanceTip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 1.35, 8), royalGoldMat);
      lanceTip.rotation.x = -Math.PI / 2;
      lanceTip.position.set(0, -0.02, -4.82);
      root.add(lanceTip);

      // Iconic Quad-Delta X-Wings, forward canards, twin angled stealth tail fins & 4 coiled rail-cannons!
      [-1, 1].forEach((side) => {
        // Split forward hyper-mandibles flanking the lance
        const mandible = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 2.15), obsidianMat);
        mandible.position.set(side * 0.62, -0.06, -2.55);
        mandible.rotation.y = side * -0.1;
        root.add(mandible);
        const mGlow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 1.95), neonPrimary);
        mGlow.position.set(side * 0.62, 0.05, -2.55);
        mGlow.rotation.y = side * -0.1;
        root.add(mGlow);

        // Swept forward razor canards
        const canard = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 0.6), royalGoldMat);
        canard.position.set(side * 1.05, -0.04, -2.02);
        canard.rotation.y = side * -0.44;
        root.add(canard);
        const canardEdge = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.1), neonCyanMat);
        canardEdge.position.set(side * 1.08, -0.03, -2.28);
        canardEdge.rotation.y = side * -0.44;
        root.add(canardEdge);

        // Side armored intake nacelles
        const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 2.85), obsidianMat);
        nacelle.position.set(side * 0.96, 0.02, 0.55);
        root.add(nacelle);
        const nacTrim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 2.45), royalGoldMat);
        nacTrim.position.set(side * 0.96, 0.25, 0.52);
        root.add(nacTrim);

        // Upper X-Wing main blade + secondary inner fin
        const uWing = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.14, 1.56), primaryArmor);
        uWing.position.set(side * 1.82, 0.72, 0.35);
        uWing.rotation.z = side * 0.36;
        uWing.rotation.y = side * -0.26;
        root.add(uWing);

        const uTrim = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.08, 0.18), neonPrimary);
        uTrim.position.set(side * 1.82, 0.76, -0.36);
        uTrim.rotation.z = side * 0.36;
        uTrim.rotation.y = side * -0.26;
        root.add(uTrim);

        const uInner = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.11, 0.72), secondaryArmor);
        uInner.position.set(side * 1.52, 0.78, 1.15);
        uInner.rotation.z = side * 0.36;
        root.add(uInner);

        // Heavy upper wingtip rail-cannon with twin golden coil collars
        const uTipPod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.75, 10), obsidianMat);
        uTipPod.rotation.x = Math.PI / 2;
        uTipPod.position.set(side * 3.12, 1.24, 0.2);
        root.add(uTipPod);
        [-0.35, -0.85].forEach((cz) => {
          const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 10), royalGoldMat);
          coil.rotation.x = Math.PI / 2;
          coil.position.set(side * 3.12, 1.24, cz);
          root.add(coil);
        });
        addNavLight(root, navLights, side * 3.12, 1.24, -1.24, 0x22d3ee, 0.11);

        // Lower X-Wing blade + edge vein
        const lWing = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 1.48), primaryArmor);
        lWing.position.set(side * 1.72, -0.62, 0.42);
        lWing.rotation.z = side * -0.36;
        lWing.rotation.y = side * -0.24;
        root.add(lWing);

        const lTrim = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.08, 0.16), neonCyanMat);
        lTrim.position.set(side * 1.72, -0.66, -0.26);
        lTrim.rotation.z = side * -0.36;
        lTrim.rotation.y = side * -0.24;
        root.add(lTrim);

        // Heavy lower wingtip rail-cannon with golden coil collar
        const lTipPod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 2.45, 10), obsidianMat);
        lTipPod.rotation.x = Math.PI / 2;
        lTipPod.position.set(side * 2.92, -1.12, 0.28);
        root.add(lTipPod);
        const lCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 10), royalGoldMat);
        lCoil.rotation.x = Math.PI / 2;
        lCoil.position.set(side * 2.92, -1.12, -0.58);
        root.add(lCoil);
        addNavLight(root, navLights, side * 2.92, -1.12, -0.98, def.glow, 0.1);

        // Twin angled stealth tail crown fins!
        const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.28, 1.62), royalGoldMat);
        tailFin.position.set(side * 0.62, 0.92, 1.38);
        tailFin.rotation.z = side * -0.26;
        root.add(tailFin);
        const finEdge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.14), neonPrimary);
        finEdge.position.set(side * 0.62, 0.94, 0.6);
        finEdge.rotation.z = side * -0.26;
        root.add(finEdge);

        // Wing-root gold structural struts
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.48, 1.15), royalGoldMat);
        strut.position.set(side * 0.92, 0.04, 0.72);
        root.add(strut);
      });

      // Triple counter-rotating Singularity Gyro Halo Rings + radiant reactor core crystal!
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(1.24, 0.058, 8, 36),
        new THREE.MeshBasicMaterial({ color: def.glow, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ringA.position.set(0, 0.04, 1.62);
      root.add(ringA);
      spinners.push({ mesh: ringA, axis: 'z', speed: 2.3 });

      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(1.58, 0.042, 8, 36),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ringB.position.set(0, 0.04, 1.72);
      root.add(ringB);
      spinners.push({ mesh: ringB, axis: 'z', speed: -1.7 });

      const ringC = new THREE.Mesh(
        new THREE.TorusGeometry(1.88, 0.032, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ringC.position.set(0, 0.04, 1.8);
      root.add(ringC);
      spinners.push({ mesh: ringC, axis: 'z', speed: 1.15 });

      const coreGlow = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), neonCyanMat);
      coreGlow.position.set(0, 0.56, -0.25);
      root.add(coreGlow);

      addCockpit(root, { ...def, cockpit: '#0b0e1e', glow: def.glow }, 0, 0.52, -1.05, 0.92, 0.46, 1.65);

      // 5-Thruster Hyper-Drive Array (massive center core + 2 inner wing-root + 2 outer boosters!)
      addThruster(root, flames, 0, 0, 2.3, 0.44, 2.72, def.glow);
      addThruster(root, flames, -0.96, 0.02, 2.0, 0.28, 1.98, '#22d3ee');
      addThruster(root, flames, 0.96, 0.02, 2.0, 0.28, 1.98, '#22d3ee');
      addThruster(root, flames, -1.75, -0.58, 1.48, 0.2, 1.42, '#fde047');
      addThruster(root, flames, 1.75, -0.58, 1.48, 0.2, 1.42, '#fde047');

      addDorsalBadge(root, def, 0.68, 0.24, 0.96, 0.28);
      root.scale.set(0.82, 0.82, 0.82);
    }

    // v16.0: High-craft aerospace precision detailing (low-poly, zero wireframe, 60 FPS on iPad Safari)
    (function applyPrecisionDetails() {
      const darkAlloy = new THREE.MeshPhongMaterial({
        color: 0x111827,
        specular: 0x334155,
        shininess: 18,
      });
      const titaniumMat = new THREE.MeshPhongMaterial({
        color: 0x94a3b8,
        specular: 0x475569,
        shininess: 22,
      });
      const glowTrimMat = new THREE.MeshBasicMaterial({
        color: def.glow,
        transparent: true,
        opacity: 0.92,
      });
      const ventMat = new THREE.MeshBasicMaterial({
        color: def.accent || def.glow,
        transparent: true,
        opacity: 0.72,
      });
      const scaleFix = shipNum === 10 ? 1.06 : 1.0;

      // Raised beveled dorsal spine rail + telemetry blade
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 1.85), darkAlloy);
      spine.position.set(0, 0.44 * scaleFix, 0.56);
      root.add(spine);

      const spineGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.48), glowTrimMat);
      spineGlow.position.set(0, 0.52 * scaleFix, 0.6);
      root.add(spineGlow);

      const antenna = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.34), titaniumMat);
      antenna.position.set(0, 0.66 * scaleFix, 1.24);
      antenna.rotation.x = -0.38;
      root.add(antenna);

      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), beaconMat);
      beacon.position.set(0, 0.87 * scaleFix, 1.32);
      root.add(beacon);
      navLights.push({ mat: beaconMat, phase: shipNum * 0.7 });

      // Twin sculpted side intake cowlings, radiator vents, forward canards & armored cannon pods
      [-1, 1].forEach((side) => {
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 1.18), darkAlloy);
        intake.position.set(side * 0.78, 0.06, -0.34);
        root.add(intake);

        const intakeLip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.1), titaniumMat);
        intakeLip.position.set(side * 0.78, 0.06, -0.94);
        root.add(intakeLip);

        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.07, 0.72), ventMat);
        vent.position.set(side * 0.93, 0.09, -0.14);
        root.add(vent);

        // Forward canard fins
        const canard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.28), titaniumMat);
        canard.position.set(side * 0.66, 0.02, -1.24);
        canard.rotation.y = side * -0.34;
        canard.rotation.z = side * 0.08;
        root.add(canard);

        // Wing-root collar armor plate
        const collar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.86), darkAlloy);
        collar.position.set(side * 1.16, 0.1, 0.34);
        root.add(collar);

        // Underslung armored railgun / plasma cannon pod with bright glowing muzzle
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.24, 10), titaniumMat);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(side * 1.16, -0.14, -0.22);
        root.add(pod);

        const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), glowTrimMat);
        muzzle.position.set(side * 1.16, -0.14, -0.86);
        root.add(muzzle);

        // Rear thruster collar trim ring
        const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 8, 16), titaniumMat);
        collarRing.position.set(side * (shipNum === 10 ? 0.96 : 0.44), 0.0, shipNum === 10 ? 1.88 : 1.56);
        root.add(collarRing);
      });
    })();

    // Smooth hexagonal energy shield bubble (cached, zero wireframe lines!)
    if (!window._swHexShieldTex) {
      const sc = document.createElement('canvas');
      sc.width = 256;
      sc.height = 128;
      const sx = sc.getContext('2d');
      sx.fillStyle = 'rgba(255,255,255,0.08)';
      sx.fillRect(0, 0, 256, 128);
      sx.strokeStyle = 'rgba(255,255,255,0.55)';
      sx.lineWidth = 1.6;
      const r = 12;
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      for (let col = -1; col < 256 / dx + 2; col++) {
        for (let row = -1; row < 128 / dy + 2; row++) {
          const cx = col * dx;
          const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
          sx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k;
            const px = cx + Math.cos(ang) * r;
            const py = cy + Math.sin(ang) * r;
            if (k === 0) sx.moveTo(px, py);
            else sx.lineTo(px, py);
          }
          sx.closePath();
          sx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(sc);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.needsUpdate = true;
      window._swHexShieldTex = tex;
    }

    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(2.45, 24, 18),
      new THREE.MeshBasicMaterial({
        map: window._swHexShieldTex,
        color: def.glow,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    shield.scale.set(1.06, 0.64, 1.24);
    shield.visible = false;
    root.add(shield);

    return { root, def, flames, spinners, navLights, shield };
  }

  function buildSupportDroneMesh() {
    const def = {
      num: 0,
      name: 'Assisting Drone',
      short: 'DRONE',
      hull: 0xf8fafc,
      accent: 0xe2e8f0,
      glow: 0x67e8f9,
      trim: 0xcbd5e1,
    };
    const root = new THREE.Group();
    const spinners = [];
    const flames = [];
    const navLights = [];

    const whiteHull = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      specular: 0xe0f2fe,
      shininess: 95,
      emissive: 0x94a3b8,
      emissiveIntensity: 0.28,
    });
    const pearlTrim = new THREE.MeshPhongMaterial({
      color: 0xe2e8f0,
      specular: 0xffffff,
      shininess: 80,
      emissive: 0x64748b,
      emissiveIntensity: 0.16,
    });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Sleek spherical white core chassis
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 14), whiteHull);
    body.scale.set(1.08, 0.78, 1.24);
    root.add(body);

    // Top dome visor & glowing cyan assist eye
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), coreMat);
    dome.position.set(0, 0.34, -0.18);
    dome.scale.set(1.05, 0.65, 1.15);
    root.add(dome);

    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 20), glowMat);
    eyeRing.position.set(0, 0.08, -0.8);
    root.add(eyeRing);

    const rearCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), coreMat);
    rearCore.position.set(0, 0.04, 0.84);
    root.add(rearCore);

    // Dual counter-rotating white/cyan orbital halo rings
    const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.05, 8, 32), haloMat);
    outerHalo.rotation.x = Math.PI / 2;
    root.add(outerHalo);
    spinners.push({ mesh: outerHalo, axis: 'z', speed: 2.2 });

    const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.036, 8, 28), glowMat);
    innerHalo.rotation.x = Math.PI * 0.38;
    innerHalo.rotation.y = Math.PI * 0.16;
    root.add(innerHalo);
    spinners.push({ mesh: innerHalo, axis: 'z', speed: -3.1 });

    // 4 compact cross-arm quad pods + white thruster cones
    const armAngles = [Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.25, -Math.PI * 0.75];
    armAngles.forEach((ang, idx) => {
      const arm = new THREE.Group();
      arm.rotation.z = ang;

      const strut = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.13, 0.24), pearlTrim);
      strut.position.set(0.62, 0, 0.04);
      arm.add(strut);

      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.78, 12), whiteHull);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(1.18, 0, 0.08);
      arm.add(pod);

      const tipMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), tipMat);
      tip.position.set(1.18, 0, -0.34);
      arm.add(tip);
      navLights.push({ mat: tipMat, phase: idx * 0.8 });

      const flameOuter = new THREE.Mesh(
        new THREE.ConeGeometry(0.15, 0.62, 10),
        new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      flameOuter.rotation.x = Math.PI / 2;
      flameOuter.position.set(1.18, 0, 0.78);
      arm.add(flameOuter);

      const flameCore = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.44, 8),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.94,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      flameCore.rotation.x = Math.PI / 2;
      flameCore.position.set(1.18, 0, 0.68);
      arm.add(flameCore);
      flames.push({ outer: flameOuter, core: flameCore, phase: idx * 1.1 });

      root.add(arm);
    });

    // Safe shield reference matching buildShipMesh contract
    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 18, 14),
      new THREE.MeshBasicMaterial({
        map: window._swHexShieldTex || null,
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    shield.visible = false;
    root.add(shield);

    return { root, def, flames, spinners, navLights, shield, isDrone: true };
  }

  window.STARWARP_SHIPS = {
    DEFS: SHIP_DEFS,
    CHALLENGE_SHIP,
    getEffectiveDef,
    getHullTexture,
    getHullBumpTexture,
    buildShipMesh,
    buildSupportDroneMesh,
  };
})();
