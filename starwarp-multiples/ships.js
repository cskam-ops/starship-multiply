/**
 * StarWarp: Multiples Run — 8 Detailed 3D Battleships (No. 2 to 9) — v4.2
 * Features procedural metallic hull panel textures, framed glass cockpits,
 * ribbed multi-layer thrusters, intake scoops, wingtip nav beacons, and bespoke
 * mechanical silhouettes while staying silky smooth on older iPad Safari devices.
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

  // Shared procedural metallic panel texture for crisp armor seams & brushed depth
  let cachedHullTex = null;
  function getHullTexture() {
    if (cachedHullTex) return cachedHullTex;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#eceff4';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle brushed gradient panels
    for (let y = 0; y < 256; y += 64) {
      for (let x = 0; x < 256; x += 64) {
        const shade = ((x * 3 + y * 5) % 3) * 8;
        ctx.fillStyle = `rgb(${232 - shade}, ${236 - shade}, ${243 - shade})`;
        ctx.fillRect(x + 2, y + 2, 60, 60);
      }
    }

    // Crisp recessed panel seams
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.28)';
    ctx.lineWidth = 3;
    for (let p = 0; p <= 256; p += 64) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(256, p);
      ctx.stroke();
    }

    // Micro rivets & cooling louver detail
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    for (let y = 8; y < 256; y += 64) {
      for (let x = 8; x < 256; x += 64) {
        ctx.fillRect(x, y, 3, 3);
        ctx.fillRect(x + 45, y, 3, 3);
        ctx.fillRect(x, y + 45, 3, 3);
        ctx.fillRect(x + 45, y + 45, 3, 3);
      }
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.fillRect(14, 150, 36, 4);
    ctx.fillRect(14, 158, 36, 4);
    ctx.fillRect(142, 22, 36, 4);
    ctx.fillRect(142, 30, 36, 4);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    cachedHullTex = tex;
    return tex;
  }

  function mat(color, emissive, emissiveIntensity, shininess, useHull) {
    const opts = {
      color,
      emissive: emissive || 0x000000,
      emissiveIntensity: emissiveIntensity || 0,
      shininess: shininess !== undefined ? Math.min(shininess, 58) : 42,
      specular: 0xbae6fd,
      flatShading: true,
    };
    if (useHull) opts.map = getHullTexture();
    return new THREE.MeshPhongMaterial(opts);
  }

  function glowMat(color, opacity) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: opacity !== undefined ? opacity : 0.94,
    });
  }

  function addNavLight(parent, navLights, x, y, z, color, radius) {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(radius || 0.085, 8, 6), m);
    beacon.position.set(x, y, z);
    parent.add(beacon);
    if (navLights) navLights.push({ mat: m, phase: Math.random() * Math.PI * 2 });
  }

  function addThruster(parent, flames, x, y, z, radius, length, color) {
    // Stepped armored turbine housing + ribbed heat-sink rings
    const cowling = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.94, radius * 1.12, 0.42, 12),
      mat(0x334155, 0x000000, 0, 50, true)
    );
    cowling.rotation.x = Math.PI / 2;
    cowling.position.set(x, y, z - 0.06);
    parent.add(cowling);

    const lip = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.02, radius * 0.88, 0.22, 12),
      mat(0x1e293b, 0x000000, 0, 60)
    );
    lip.rotation.x = Math.PI / 2;
    lip.position.set(x, y, z + 0.16);
    parent.add(lip);

    // Outer glowing plasma exhaust ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.76, radius * 0.12, 8, 16),
      glowMat(color)
    );
    ring.position.set(x, y, z + 0.24);
    parent.add(ring);

    // Inner incandescent core disc inside nozzle
    const coreDisc = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.62, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    coreDisc.position.set(x, y, z + 0.22);
    parent.add(coreDisc);

    // Smooth 3-layer flame plume
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.84, length, 10),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.set(x, y, z + 0.24 + length * 0.5);
    parent.add(outer);

    const core = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.42, length * 0.68, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, depthWrite: false })
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(x, y, z + 0.24 + length * 0.34);
    parent.add(core);

    flames.push({ outer, core, baseLength: length });
  }

  function makeBadgeTexture(num, accentHex, glowHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 160, 160);
    ctx.beginPath();
    ctx.arc(80, 80, 65, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 12, 30, 0.9)';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = glowHex;
    ctx.stroke();

    // Inner subtle ring accent
    ctx.beginPath();
    ctx.arc(80, 80, 52, 0, Math.PI * 2);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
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

  function addDorsalBadge(parent, def, y, z, size) {
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({
        map: makeBadgeTexture(def.num, def.accent, def.glow),
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    badge.rotation.x = -Math.PI / 2 + 0.32;
    badge.position.set(0, y, z);
    parent.add(badge);
  }

  function addCockpit(parent, def, x, y, z, sx, sy, sz) {
    // Metallic canopy collar frame
    const frame = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.055, 8, 16),
      mat(0x334155, 0x000000, 0, 55)
    );
    frame.rotation.x = Math.PI / 2;
    frame.scale.set(sx * 1.03, sz * 1.02, 1);
    frame.position.set(x, y - 0.08, z);
    parent.add(frame);

    // Smooth glossy canopy glass
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 16, 12),
      new THREE.MeshPhongMaterial({
        color: def.cockpit,
        emissive: def.glow,
        emissiveIntensity: 0.3,
        shininess: 110,
        specular: 0xe0f2fe,
      })
    );
    canopy.scale.set(sx, sy, sz);
    canopy.position.set(x, y, z);
    parent.add(canopy);

    // Diagonal canopy rib strut for unmistakable fighter glass look
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.09, sz * 0.65),
      mat(0x1e293b, 0x000000, 0, 50)
    );
    rib.position.set(x, y + sy * 0.42, z);
    parent.add(rib);

    // Subtle specular glass highlight strip
    const glint = new THREE.Mesh(
      new THREE.BoxGeometry(sx * 0.24, 0.04, sz * 0.42),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45 })
    );
    glint.position.set(x - sx * 0.16, y + sy * 0.36, z - sz * 0.08);
    glint.rotation.z = 0.28;
    parent.add(glint);
  }

  function buildShipMesh(shipNum) {
    const def = SHIP_DEFS.find((s) => s.num === shipNum) || SHIP_DEFS[0];
    const root = new THREE.Group();
    const flames = [];
    const spinners = [];
    const navLights = [];

    const pMat = mat(def.primary, def.primary, 0.14, 52, true);
    const sMat = mat(def.secondary, def.glow, 0.22, 62, true);
    const aMat = mat(def.accent, 0x000000, 0, 56, true);
    const darkMat = mat(0x1e293b, 0x000000, 0, 48, true);
    const lMat = glowMat(def.glow);

    if (def.num === 2) {
      // #2 Twin-Dart: detailed dual-hull catamaran interceptor with intakes & twin fins
      [-0.78, 0.78].forEach((side) => {
        const hull = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 3.1), pMat);
        hull.position.set(side, 0, 0.1);
        root.add(hull);

        // Armor top decking & energy conduit stripe
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 2.55), aMat);
        deck.position.set(side, 0.24, -0.05);
        root.add(deck);
        const vein = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 2.2), lMat);
        vein.position.set(side, 0.3, -0.15);
        root.add(vein);

        // Forward air intake cowling
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.52), darkMat);
        intake.position.set(side, -0.04, -1.5);
        root.add(intake);

        // Sleek tapered nose + sensor probe
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.38, 8), sMat);
        nose.rotation.x = -Math.PI / 2;
        nose.position.set(side, 0, -2.18);
        root.add(nose);
        const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.6, 6), darkMat);
        probe.rotation.x = Math.PI / 2;
        probe.position.set(side, 0, -3.05);
        root.add(probe);

        // Outer swept fin + vertical canted stabilizer
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 1.35), aMat);
        fin.position.set(side * 1.72, -0.05, 0.55);
        fin.rotation.z = side < 0 ? 0.22 : -0.22;
        root.add(fin);

        const tailV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.58, 0.85), pMat);
        tailV.position.set(side * 1.15, 0.38, 1.05);
        tailV.rotation.z = side < 0 ? 0.25 : -0.25;
        root.add(tailV);

        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 1.0), lMat);
        tip.position.set(side * 2.12, 0.08, 0.55);
        root.add(tip);

        addNavLight(root, navLights, side * 2.18, 0.14, 0.05, side < 0 ? 0xfb7185 : 0x34d399, 0.08);
        addThruster(root, flames, side, 0, 1.65, 0.27, 1.5, def.glow);
      });

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.3, 1.48), darkMat);
      bridge.position.set(0, 0.05, 0.25);
      root.add(bridge);
      // Center plasma stabilizer strut
      const frontBar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.24), sMat);
      frontBar.position.set(0, -0.02, -1.2);
      root.add(frontBar);

      addCockpit(root, def, 0, 0.3, -0.1, 0.96, 0.52, 1.55);
      addDorsalBadge(root, def, 0.62, 0.68, 0.8);
    } else if (def.num === 3) {
      // #3 Tri-Wing: sharp delta triad with 3 sculpted wings, nacelles & glowing ribs
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.74, 4.05, 6), pMat);
      body.rotation.x = -Math.PI / 2;
      body.position.set(0, 0.05, -0.28);
      root.add(body);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.76, 1.35, 6), sMat);
      core.rotation.x = Math.PI / 2;
      core.position.set(0, 0.05, 0.95);
      root.add(core);

      // Nose collar rings
      [-0.7, -1.35].forEach((cz, idx) => {
        const collar = new THREE.Mesh(
          new THREE.TorusGeometry(idx === 0 ? 0.58 : 0.42, 0.055, 6, 12),
          darkMat
        );
        collar.position.set(0, 0.05, cz);
        root.add(collar);
      });

      [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6].forEach((angle, idx) => {
        const wingPivot = new THREE.Group();
        wingPivot.rotation.z = angle;

        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.14, 1.4), idx === 0 ? aMat : sMat);
        wing.position.set(1.06, 0, 0.65);
        wing.rotation.y = 0.28;
        wingPivot.add(wing);

        // Glowing energy vein along wing leading edge
        const vein = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 0.14), lMat);
        vein.position.set(1.08, 0.08, 0.18);
        vein.rotation.y = 0.28;
        wingPivot.add(vein);

        // Wing root nacelle & wingtip blaster barrel
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.35, 8), darkMat);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(1.96, 0, 0.45);
        wingPivot.add(pod);

        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.95, 6), aMat);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(1.96, 0, -0.58);
        wingPivot.add(barrel);

        addNavLight(wingPivot, navLights, 1.96, 0, -1.08, def.glow, 0.075);
        root.add(wingPivot);
      });

      addCockpit(root, def, 0, 0.36, -0.35, 0.72, 0.52, 1.45);
      addThruster(root, flames, -0.52, -0.22, 1.58, 0.23, 1.3, def.glow);
      addThruster(root, flames, 0.52, -0.22, 1.58, 0.23, 1.3, def.glow);
      addThruster(root, flames, 0, 0.38, 1.58, 0.25, 1.5, def.glow);
      addDorsalBadge(root, def, 0.88, 0.92, 0.74);
    } else if (def.num === 4) {
      // #4 Quad-Wing: ace X-Wing striker with detailed fuselage, droid dome & 4 wingtip cannons
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.54, 2.75), aMat);
      spine.position.set(0, 0, 0.35);
      root.add(spine);

      // Rear dorsal armor plate + glowing astromech droid dome
      const droidBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.14, 12), darkMat);
      droidBase.position.set(0, 0.32, 0.42);
      root.add(droidBase);
      const droidDome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), sMat);
      droidDome.position.set(0, 0.4, 0.42);
      root.add(droidDome);
      const droidEye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), lMat);
      droidEye.position.set(0, 0.46, 0.24);
      root.add(droidEye);

      // Sleek tapered nose fuselage + collars + cobalt deck stripe
      const noseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.48, 2.25, 8), aMat);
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

      const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.72, 8), darkMat);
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

        const foil = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.12, 1.18), pMat);
        foil.position.set(1.25, 0, 0.45);
        pivot.add(foil);

        // Armor stripe along each S-foil
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.28), aMat);
        stripe.position.set(1.22, 0, 0.45);
        pivot.add(stripe);

        // Wing root turbine intake
        const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.65, 10), darkMat);
        intake.rotation.x = Math.PI / 2;
        intake.position.set(0.75, 0, 0.02);
        pivot.add(intake);

        // Detailed wingtip cannon + recoil collar + glowing muzzle
        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 2.0, 8), sMat);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(2.2, 0, -0.05);
        pivot.add(cannon);

        const muzzleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 8), darkMat);
        muzzleCollar.rotation.x = Math.PI / 2;
        muzzleCollar.position.set(2.2, 0, -0.85);
        pivot.add(muzzleCollar);

        addNavLight(pivot, navLights, 2.2, 0, -1.08, idx % 2 === 0 ? def.glow : 0xfb7185, 0.085);
        root.add(pivot);
      });

      addCockpit(root, def, 0, 0.42, -0.35, 0.72, 0.5, 1.45);
      [
        [-0.78, 0.34],
        [0.78, 0.34],
        [-0.78, -0.34],
        [0.78, -0.34],
      ].forEach(([ex, ey]) => {
        addThruster(root, flames, ex, ey, 1.52, 0.22, 1.35, def.glow);
      });
      addDorsalBadge(root, def, 0.7, 0.92, 0.75);
    } else if (def.num === 5) {
      // #5 Star-Cruiser: 5-point corvette with rotating reactor & armored cheek blades
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 0.52, 12), aMat);
      hub.position.set(0, 0, 0.2);
      root.add(hub);

      const reactorGroup = new THREE.Group();
      reactorGroup.position.set(0, 0.27, 0.2);
      const coreGlow = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.085, 8, 24), lMat);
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
          new THREE.ConeGeometry(0.45, i === 0 ? 2.3 : 1.65, 6),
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

      // Twin dorsal stabilizer fins flanking rear
      [-0.58, 0.58].forEach((side) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.92), pMat);
        fin.position.set(side, 0.38, 1.05);
        fin.rotation.z = side < 0 ? 0.32 : -0.32;
        root.add(fin);
      });

      addCockpit(root, def, 0, 0.38, -0.3, 0.85, 0.48, 1.3);
      addThruster(root, flames, -0.68, -0.02, 1.48, 0.24, 1.45, def.glow);
      addThruster(root, flames, 0.68, -0.02, 1.48, 0.24, 1.45, def.glow);
      addThruster(root, flames, 0, 0.06, 1.64, 0.29, 1.65, '#fde047');
      addDorsalBadge(root, def, 0.62, 0.68, 0.78);
    } else if (def.num === 6) {
      // #6 Hex-Titan: heavy armored gunship with radiator fins, shoulder cannons & antenna mast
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

      // Forward twin tow/sensor prongs
      [-0.38, 0.38].forEach((side) => {
        const prong = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.75), darkMat);
        prong.position.set(side, -0.04, -2.55);
        root.add(prong);
      });

      // Dorsal comm mast
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.22), darkMat);
      mast.position.set(0.42, 0.78, 0.35);
      root.add(mast);
      addNavLight(root, navLights, 0.42, 1.15, 0.35, 0xfef08a, 0.07);

      [-1.58, 1.58].forEach((side) => {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 2.25, 6), darkMat);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(side, 0.02, 0.15);
        root.add(pod);

        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 1.28), lMat);
        vent.position.set(side, 0.38, -0.05);
        root.add(vent);

        // Twin armor radiator ribs on shoulder pods
        [-0.45, 0.45].forEach((rz) => {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.14), aMat);
          rib.position.set(side, 0.02, rz + 0.15);
          root.add(rib);
        });

        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.25, 8), sMat);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(side, -0.04, -1.42);
        root.add(cannon);

        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 1.0), sMat);
        strut.position.set(side * 0.72, 0, 0.3);
        root.add(strut);

        addNavLight(root, navLights, side, 0.04, -2.06, def.glow, 0.08);
        addThruster(root, flames, side, 0.02, 1.35, 0.29, 1.4, def.glow);
      });

      addCockpit(root, def, 0, 0.56, -0.55, 0.96, 0.46, 1.35);
      addThruster(root, flames, -0.52, 0, 1.5, 0.25, 1.55, def.glow);
      addThruster(root, flames, 0.52, 0, 1.5, 0.25, 1.55, def.glow);
      addDorsalBadge(root, def, 0.85, 0.58, 0.8);
    } else if (def.num === 7) {
      // #7 Comet-Lance: ultra-sleek hyper spearhead racer with canards, airbrakes & twin tails
      const lance = new THREE.Mesh(new THREE.ConeGeometry(0.72, 4.6, 6), pMat);
      lance.rotation.x = -Math.PI / 2;
      lance.scale.set(1.06, 1, 0.55);
      lance.position.set(0, 0.04, -0.65);
      root.add(lance);

      // Sharp glowing dorsal spine keel
      const keel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 3.2), lMat);
      keel.position.set(0, 0.28, -0.65);
      keel.rotation.x = 0.06;
      root.add(keel);

      // Tip nose needle
      const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.08, 0.75, 6), aMat);
      needle.rotation.x = Math.PI / 2;
      needle.position.set(0, 0.02, -3.2);
      root.add(needle);

      [-1, 1].forEach((side) => {
        // Forward aerodynamic canard
        const canard = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.46), sMat);
        canard.position.set(side * 0.62, 0.02, -1.35);
        canard.rotation.y = side * -0.45;
        root.add(canard);

        // Swept main delta wing + armor panel edge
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
      addThruster(root, flames, 0, 0.05, 1.65, 0.4, 2.15, def.glow);
      addThruster(root, flames, -0.85, -0.02, 1.5, 0.2, 1.3, '#fde047');
      addThruster(root, flames, 0.85, -0.02, 1.5, 0.2, 1.3, '#fde047');
      addDorsalBadge(root, def, 0.62, 0.72, 0.8);
    } else if (def.num === 8) {
      // #8 Octo-Vanguard: dual counter-rotating gyro ring-drive frigate with energy nodes
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 3.1, 10), darkMat);
      core.rotation.x = Math.PI / 2;
      core.position.set(0, 0, 0.05);
      root.add(core);

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.55, 10), pMat);
      nose.rotation.x = -Math.PI / 2;
      nose.position.set(0, 0, -2.08);
      root.add(nose);

      // Outer rotating gyro ring with 8 glowing coils
      const haloGroup = new THREE.Group();
      haloGroup.position.set(0, 0.05, 0.45);
      const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.16, 10, 28), sMat);
      haloGroup.add(ringOuter);
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), i % 2 === 0 ? lMat : aMat);
        node.position.set(Math.cos(ang) * 1.48, Math.sin(ang) * 1.48, 0);
        haloGroup.add(node);
      }
      root.add(haloGroup);
      spinners.push({ mesh: haloGroup, axis: 'z', speed: 1.5 });

      // Inner counter-rotating plasma ring
      const innerRing = new THREE.Group();
      innerRing.position.set(0, 0.05, 0.45);
      innerRing.add(new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.065, 8, 24), lMat));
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
        addThruster(root, flames, side, 0, 1.1, 0.21, 1.25, def.glow);
      });

      addCockpit(root, def, 0, 0.48, -0.75, 0.72, 0.45, 1.25);
      addThruster(root, flames, 0, 0, 1.65, 0.35, 1.9, def.glow);
      addDorsalBadge(root, def, 0.92, -0.1, 0.72);
    } else {
      // #9 Nova-Sovereign: majestic double-decker crimson & cyan flagship
      const mainHull = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.58, 3.75), pMat);
      mainHull.position.set(0, 0, 0.05);
      root.add(mainHull);

      // Layered bridge superstructure
      const deckTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.26, 2.2), aMat);
      deckTop.position.set(0, 0.38, 0.35);
      root.add(deckTop);

      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.95, 8), aMat);
      prow.rotation.x = -Math.PI / 2;
      prow.scale.set(1.06, 1, 0.58);
      prow.position.set(0, -0.02, -2.62);
      root.add(prow);

      [-1, 1].forEach((side) => {
        // Twin forward bow mandibles with plasma edge
        const mandible = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 1.75), darkMat);
        mandible.position.set(side * 0.62, -0.08, -2.25);
        mandible.rotation.y = side * -0.1;
        root.add(mandible);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.55), lMat);
        strip.position.set(side * 0.62, 0.05, -2.25);
        root.add(strip);

        // Lower broad swept wing + armor trim
        const lowerWing = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 1.68), pMat);
        lowerWing.position.set(side * 1.52, -0.12, 0.45);
        lowerWing.rotation.y = side * -0.34;
        root.add(lowerWing);

        const wingEdge = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.22), aMat);
        wingEdge.position.set(side * 1.48, -0.12, -0.25);
        wingEdge.rotation.y = side * -0.34;
        root.add(wingEdge);

        // Upper angled sovereign wing
        const upperWing = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 1.18), sMat);
        upperWing.position.set(side * 1.24, 0.58, 0.75);
        upperWing.rotation.z = side * 0.42;
        upperWing.rotation.y = side * -0.2;
        root.add(upperWing);

        // Heavy wingtip pulse cannon
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.35, 8), lMat);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(side * 2.6, -0.12, 0.12);
        root.add(tip);

        addNavLight(root, navLights, side * 2.6, -0.12, -1.12, def.secondary, 0.09);
      });

      // Dorsal crown fin + beacon spire
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.18, 1.52), sMat);
      crest.position.set(0, 0.72, 0.95);
      root.add(crest);
      const spire = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.4), lMat);
      spire.position.set(0, 1.4, 1.35);
      root.add(spire);

      addCockpit(root, def, 0, 0.5, -0.7, 0.9, 0.46, 1.48);
      addThruster(root, flames, 0, 0, 1.95, 0.38, 2.2, def.secondary);
      addThruster(root, flames, -1.0, -0.05, 1.7, 0.27, 1.65, def.glow);
      addThruster(root, flames, 1.0, -0.05, 1.7, 0.27, 1.65, def.glow);
      addDorsalBadge(root, def, 0.72, 0.2, 0.82);
    }

    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(2.65, 18, 12),
      new THREE.MeshBasicMaterial({
        color: def.glow,
        transparent: true,
        opacity: 0,
        wireframe: true,
      })
    );
    shield.scale.set(1.06, 0.64, 1.24);
    root.add(shield);

    return { root, def, flames, spinners, navLights, shield };
  }

  window.STARWARP_SHIPS = {
    DEFS: SHIP_DEFS,
    buildShipMesh,
  };
})();
