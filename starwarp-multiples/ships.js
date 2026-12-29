/**
 * StarWarp: Multiples Run — 8 Distinct 3D Battleships (No. 2 to 9)
 * Built with lightweight low-poly Three.js geometries for fast iPad Safari performance.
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

  function mat(color, emissive, emissiveIntensity, shininess) {
    return new THREE.MeshPhongMaterial({
      color,
      emissive: emissive || 0x000000,
      emissiveIntensity: emissiveIntensity || 0,
      shininess: shininess !== undefined ? Math.min(shininess, 52) : 40,
      specular: 0x7dd3fc,
      flatShading: true,
    });
  }

  function glowMat(color) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
    });
  }

  function addThruster(parent, flames, x, y, z, radius, length, color) {
    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.85, radius * 1.08, 0.35, 8),
      mat(0x334155, 0x000000, 0, 40)
    );
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(x, y, z);
    parent.add(nozzle);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.72, radius * 0.14, 6, 12),
      glowMat(color)
    );
    ring.position.set(x, y, z + 0.16);
    parent.add(ring);

    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.78, length, 8),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.72,
      })
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.set(x, y, z + 0.18 + length * 0.5);
    parent.add(outer);

    const core = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.38, length * 0.65, 8),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
      })
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(x, y, z + 0.18 + length * 0.32);
    parent.add(core);

    flames.push({ outer, core, baseLength: length });
  }

  function makeBadgeTexture(num, accentHex, glowHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 12, 30, 0.85)';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = glowHex;
    ctx.stroke();

    ctx.font = '900 72px "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accentHex;
    ctx.fillText(String(num), 64, 68);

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
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 10, 8),
      mat(def.cockpit, def.glow, 0.25, 120)
    );
    canopy.scale.set(sx, sy, sz);
    canopy.position.set(x, y, z);
    parent.add(canopy);
  }

  function buildShipMesh(shipNum) {
    const def = SHIP_DEFS.find((s) => s.num === shipNum) || SHIP_DEFS[0];
    const root = new THREE.Group();
    const flames = [];
    const spinners = [];

    const pMat = mat(def.primary, def.primary, 0.14, 65);
    const sMat = mat(def.secondary, def.glow, 0.22, 85);
    const aMat = mat(def.accent, 0x000000, 0, 90);
    const darkMat = mat(0x1e293b, 0x000000, 0, 40);
    const lMat = glowMat(def.glow);

    if (def.num === 2) {
      // #2 Twin-Dart: sleek catamaran dual-hull interceptor
      [-0.78, 0.78].forEach((side) => {
        const hull = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 3.0), pMat);
        hull.position.set(side, 0, 0.1);
        root.add(hull);

        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 6), sMat);
        nose.rotation.x = -Math.PI / 2;
        nose.position.set(side, 0, -2.05);
        root.add(nose);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 1.25), aMat);
        fin.position.set(side * 1.65, -0.05, 0.55);
        fin.rotation.z = side < 0 ? 0.22 : -0.22;
        root.add(fin);

        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.9), lMat);
        tip.position.set(side * 2.02, 0.08, 0.55);
        root.add(tip);

        addThruster(root, flames, side, 0, 1.65, 0.26, 1.45, def.glow);
      });

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.28, 1.35), darkMat);
      bridge.position.set(0, 0.05, 0.25);
      root.add(bridge);
      addCockpit(root, def, 0, 0.28, -0.1, 0.95, 0.52, 1.55);
      addDorsalBadge(root, def, 0.58, 0.65, 0.78);
    } else if (def.num === 3) {
      // #3 Tri-Wing: sharp delta triad with 3 dramatic stabilizer wings
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.72, 3.9, 6), pMat);
      body.rotation.x = -Math.PI / 2;
      body.position.set(0, 0.05, -0.2);
      root.add(body);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 1.2, 6), sMat);
      core.rotation.x = Math.PI / 2;
      core.position.set(0, 0.05, 1.0);
      root.add(core);

      // 3 symmetric radial wings (left-down, right-down, top-dorsal)
      [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6].forEach((angle, idx) => {
        const wingPivot = new THREE.Group();
        wingPivot.rotation.z = angle;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.35), idx === 0 ? aMat : sMat);
        wing.position.set(1.02, 0, 0.65);
        wing.rotation.y = 0.28;
        wingPivot.add(wing);

        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.45), lMat);
        stripe.position.set(1.88, 0, 0.75);
        wingPivot.add(stripe);
        root.add(wingPivot);
      });

      addCockpit(root, def, 0, 0.34, -0.35, 0.72, 0.52, 1.45);
      addThruster(root, flames, -0.52, -0.22, 1.55, 0.22, 1.25, def.glow);
      addThruster(root, flames, 0.52, -0.22, 1.55, 0.22, 1.25, def.glow);
      addThruster(root, flames, 0, 0.38, 1.55, 0.24, 1.45, def.glow);
      addDorsalBadge(root, def, 0.85, 0.9, 0.72);
    } else if (def.num === 4) {
      // #4 Quad-Wing: iconic X-frame striker with sleek tapered fighter nose & 4 wingtip cannons
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.54, 2.75), aMat);
      spine.position.set(0, 0, 0.35);
      root.add(spine);

      // Smooth tapered nose fuselage matching spine width/height
      const noseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.48, 2.25, 6), aMat);
      noseBody.rotation.x = Math.PI / 2;
      noseBody.rotation.y = Math.PI / 6;
      noseBody.scale.set(1.0, 1.0, 0.68);
      noseBody.position.set(0, -0.02, -2.05);
      root.add(noseBody);

      // Sleek cobalt stripe down the nose deck
      const noseStripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.15), pMat);
      noseStripe.position.set(0, 0.24, -1.85);
      noseStripe.rotation.x = 0.09;
      root.add(noseStripe);

      // Pointed metallic radome nose tip
      const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.68, 6), darkMat);
      noseTip.rotation.x = -Math.PI / 2;
      noseTip.position.set(0, -0.02, -3.5);
      root.add(noseTip);

      // Side armor cheek trims bridging nose to fuselage
      [-0.38, 0.38].forEach((side) => {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 1.45), pMat);
        cheek.position.set(side, 0.0, -1.12);
        cheek.rotation.y = side < 0 ? 0.14 : -0.14;
        root.add(cheek);
      });

      const angles = [0.46, -0.46, Math.PI - 0.46, Math.PI + 0.46];
      angles.forEach((a) => {
        const pivot = new THREE.Group();
        pivot.rotation.z = a;
        const foil = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 1.1), pMat);
        foil.position.set(1.22, 0, 0.45);
        pivot.add(foil);

        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.85, 6), sMat);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(2.12, 0, -0.05);
        pivot.add(cannon);

        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), lMat);
        tip.position.set(2.12, 0, -1.0);
        pivot.add(tip);
        root.add(pivot);
      });

      addCockpit(root, def, 0, 0.42, -0.35, 0.72, 0.5, 1.45);
      [
        [-0.78, 0.34],
        [0.78, 0.34],
        [-0.78, -0.34],
        [0.78, -0.34],
      ].forEach(([ex, ey]) => {
        addThruster(root, flames, ex, ey, 1.5, 0.21, 1.28, def.glow);
      });
      addDorsalBadge(root, def, 0.68, 0.85, 0.75);
    } else if (def.num === 5) {
      // #5 Star-Cruiser: sleek 5-point star silhouette with central halo
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.05, 0.48, 10), aMat);
      hub.position.set(0, 0, 0.2);
      root.add(hub);

      const coreGlow = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 6, 20), lMat);
      coreGlow.rotation.x = Math.PI / 2;
      coreGlow.position.set(0, 0.24, 0.2);
      root.add(coreGlow);
      spinners.push({ mesh: coreGlow, axis: 'z', speed: 2.2 });

      for (let i = 0; i < 5; i++) {
        const theta = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const blade = new THREE.Mesh(
          new THREE.ConeGeometry(0.42, i === 0 ? 2.15 : 1.55, 4),
          i === 0 ? pMat : sMat
        );
        blade.rotation.z = -theta - Math.PI / 2;
        blade.rotation.x = Math.PI / 2;
        const rad = i === 0 ? 1.5 : 1.35;
        blade.position.set(Math.cos(theta) * rad, 0.0, 0.2 + Math.sin(theta) * rad);
        blade.lookAt(
          Math.cos(theta) * (rad + 2.5),
          0.0,
          0.2 + Math.sin(theta) * (rad + 2.5)
        );
        blade.rotateX(Math.PI / 2);
        root.add(blade);
      }

      addCockpit(root, def, 0, 0.34, -0.3, 0.85, 0.48, 1.3);
      addThruster(root, flames, -0.65, -0.02, 1.48, 0.24, 1.45, def.glow);
      addThruster(root, flames, 0.65, -0.02, 1.48, 0.24, 1.45, def.glow);
      addThruster(root, flames, 0, 0.06, 1.62, 0.28, 1.6, '#fde047');
      addDorsalBadge(root, def, 0.56, 0.65, 0.78);
    } else if (def.num === 6) {
      // #6 Hex-Titan: muscular hexagonal armored gunship with shoulder pods
      const hexHull = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 2.25, 6), pMat);
      hexHull.rotation.x = Math.PI / 2;
      hexHull.scale.set(1.2, 1, 0.62);
      hexHull.position.set(0, 0.05, 0.25);
      root.add(hexHull);

      const prow = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.95, 1.45, 6), aMat);
      prow.rotation.x = Math.PI / 2;
      prow.scale.set(1.1, 1, 0.6);
      prow.position.set(0, 0.02, -1.55);
      root.add(prow);

      [-1.55, 1.55].forEach((side) => {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 2.1, 6), darkMat);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(side, 0.02, 0.15);
        root.add(pod);

        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 1.2), lMat);
        vent.position.set(side, 0.36, -0.05);
        root.add(vent);

        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.95), sMat);
        strut.position.set(side * 0.72, 0, 0.3);
        root.add(strut);

        addThruster(root, flames, side, 0.02, 1.28, 0.28, 1.35, def.glow);
      });

      addCockpit(root, def, 0, 0.52, -0.55, 0.95, 0.46, 1.35);
      addThruster(root, flames, -0.52, 0, 1.45, 0.25, 1.5, def.glow);
      addThruster(root, flames, 0.52, 0, 1.45, 0.25, 1.5, def.glow);
      addDorsalBadge(root, def, 0.8, 0.55, 0.8);
    } else if (def.num === 7) {
      // #7 Comet-Lance: ultra-sleek long swept spearhead racer
      const lance = new THREE.Mesh(new THREE.ConeGeometry(0.68, 4.4, 5), pMat);
      lance.rotation.x = -Math.PI / 2;
      lance.scale.set(1.05, 1, 0.55);
      lance.position.set(0, 0.04, -0.6);
      root.add(lance);

      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.11, 1.15), aMat);
        wing.position.set(side * 1.15, -0.04, 0.85);
        wing.rotation.y = side * -0.52;
        root.add(wing);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.88), sMat);
        fin.position.set(side * 1.55, 0.38, 1.15);
        fin.rotation.z = side * -0.25;
        root.add(fin);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.65), lMat);
        rail.position.set(side * 2.02, -0.02, 1.12);
        root.add(rail);
      });

      addCockpit(root, def, 0, 0.34, -0.45, 0.65, 0.44, 1.65);
      addThruster(root, flames, 0, 0.05, 1.62, 0.38, 2.05, def.glow);
      addThruster(root, flames, -0.82, -0.02, 1.48, 0.18, 1.2, '#fde047');
      addThruster(root, flames, 0.82, -0.02, 1.48, 0.18, 1.2, '#fde047');
      addDorsalBadge(root, def, 0.58, 0.72, 0.78);
    } else if (def.num === 8) {
      // #8 Octo-Vanguard: rotating golden halo ring-drive frigate
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 3.0, 8), darkMat);
      core.rotation.x = Math.PI / 2;
      core.position.set(0, 0, 0.05);
      root.add(core);

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.4, 8), pMat);
      nose.rotation.x = -Math.PI / 2;
      nose.position.set(0, 0, -2.0);
      root.add(nose);

      // Iconic vertical orbital drive ring
      const haloGroup = new THREE.Group();
      haloGroup.position.set(0, 0.05, 0.45);
      const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.16, 8, 20), sMat);
      haloGroup.add(ringOuter);
      const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.06, 6, 20), lMat);
      haloGroup.add(ringGlow);
      for (let i = 0; i < 4; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.18), aMat);
        spoke.rotation.z = (i * Math.PI) / 2 + Math.PI / 4;
        spoke.position.set(
          Math.cos((i * Math.PI) / 2 + Math.PI / 4) * 0.92,
          Math.sin((i * Math.PI) / 2 + Math.PI / 4) * 0.92,
          0
        );
        haloGroup.add(spoke);
      }
      root.add(haloGroup);
      spinners.push({ mesh: haloGroup, axis: 'z', speed: 1.5 });

      [-1.78, 1.78].forEach((side) => {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 1.9), pMat);
        pod.position.set(side, 0, 0.05);
        root.add(pod);
        addThruster(root, flames, side, 0, 1.02, 0.2, 1.15, def.glow);
      });

      addCockpit(root, def, 0, 0.45, -0.75, 0.72, 0.44, 1.25);
      addThruster(root, flames, 0, 0, 1.6, 0.34, 1.8, def.glow);
      addDorsalBadge(root, def, 0.85, -0.1, 0.72);
    } else {
      // #9 Nova-Sovereign: majestic double-decker crimson & cyan flagship
      const mainHull = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 3.6), pMat);
      mainHull.position.set(0, 0, 0.05);
      root.add(mainHull);

      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.85, 6), aMat);
      prow.rotation.x = -Math.PI / 2;
      prow.scale.set(1.05, 1, 0.58);
      prow.position.set(0, -0.02, -2.55);
      root.add(prow);

      [-1, 1].forEach((side) => {
        // Lower broad swept wing
        const lowerWing = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 1.6), pMat);
        lowerWing.position.set(side * 1.45, -0.12, 0.45);
        lowerWing.rotation.y = side * -0.34;
        root.add(lowerWing);

        // Upper angled sovereign wing
        const upperWing = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 1.1), sMat);
        upperWing.position.set(side * 1.18, 0.55, 0.75);
        upperWing.rotation.z = side * 0.42;
        upperWing.rotation.y = side * -0.2;
        root.add(upperWing);

        // Wingtip lance lights
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6), lMat);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(side * 2.48, -0.12, 0.15);
        root.add(tip);
      });

      // Dorsal crown fin
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 1.45), sMat);
      crest.position.set(0, 0.65, 0.95);
      root.add(crest);

      addCockpit(root, def, 0, 0.45, -0.7, 0.88, 0.46, 1.45);
      addThruster(root, flames, 0, 0, 1.9, 0.36, 2.1, def.secondary);
      addThruster(root, flames, -0.95, -0.05, 1.65, 0.26, 1.55, def.glow);
      addThruster(root, flames, 0.95, -0.05, 1.65, 0.26, 1.55, def.glow);
      addDorsalBadge(root, def, 0.68, 0.2, 0.8);
    }

    // Shared subtle translucent shield dome (visible on hit/boost)
    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 14, 10),
      new THREE.MeshBasicMaterial({
        color: def.glow,
        transparent: true,
        opacity: 0,
        wireframe: true,
      })
    );
    shield.scale.set(1.05, 0.62, 1.2);
    root.add(shield);

    return { root, def, flames, spinners, shield };
  }

  window.STARWARP_SHIPS = {
    DEFS: SHIP_DEFS,
    buildShipMesh,
  };
})();
