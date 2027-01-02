/**
 * Starship Multiply: Galaxy Run — Real-Time Classroom Multiplayer Engine (v14.0)
 *
 * Dual-transport architecture (zero external SDK dependencies):
 *  1) LIVE MODE: Firebase Realtime Database REST + Server-Sent Events (EventSource)
 *     - Standard HTTPS/WSS (port 443) — works reliably on HK school Wi-Fi & 50+ iPad Safari devices!
 *  2) DEMO / SIMULATED FLEET MODE: Auto-enabled when FIREBASE_DB_URL is blank (or ?mp_demo=1)
 *     - Spawns a realistic classroom fleet of House-colored bots with varied ships (#2–#9 & Omega-X)
 *     - Also syncs across multiple local tabs via BroadcastChannel('starship-multiply-mp').
 */
(function () {
  const cfg = window.STARWARP_CONFIG || {};

  const DEFAULT_STAGES = [
    { id: 1, code: 'M1', name: 'M1 · Nebula Vanguard', qFrom: 1, qTo: 10, lanes: 6, speedMult: 1.0, aMin: 2, aMax: 9, bMin: 2, bMax: 9, minMeteors: 3, maxMeteors: 4, allowIce: false, allowFire: false },
    { id: 2, code: 'M2', name: 'M2 · Crystal Gauntlet', qFrom: 11, qTo: 20, lanes: 6, speedMult: 0.98, aMin: 6, aMax: 9, bMin: 2, bMax: 12, minMeteors: 3, maxMeteors: 5, allowIce: true, allowFire: false },
    { id: 3, code: 'M3', name: 'M3 · Singularity Storm', qFrom: 21, qTo: 30, lanes: 7, speedMult: 1.04, aMin: 6, aMax: 9, bMin: 2, bMax: 12, minMeteors: 4, maxMeteors: 5, allowIce: true, allowFire: true },
  ];

  const MP_STAGES = Array.isArray(cfg.MP_STAGES) && cfg.MP_STAGES.length === 3 ? cfg.MP_STAGES : DEFAULT_STAGES;

  const DEMO_ROSTER = [
    { id: 's26011', name: 'Chloe Chan', house: 'Red', shipNum: 2 },
    { id: 's26012', name: 'Lucas Wong', house: 'Blue', shipNum: 5 },
    { id: 's26013', name: 'Emma Lam', house: 'Green', shipNum: 3 },
    { id: 's26014', name: 'Ethan Ho', house: 'Yellow', shipNum: 4 },
    { id: 's26015', name: 'Mia Lau', house: 'Red', shipNum: 6 },
    { id: 's26016', name: 'Noah Cheung', house: 'Blue', shipNum: 7 },
    { id: 's26017', name: 'Sophie Ng', house: 'Green', shipNum: 8 },
    { id: 's26018', name: 'Jayden Leung', house: 'Yellow', shipNum: 9 },
    { id: 's26019', name: 'Aiden Kwok', house: 'Blue', shipNum: 10 },
    { id: 's26020', name: 'Zoe Cheng', house: 'Red', shipNum: 5 },
    { id: 's26021', name: 'Marcus Yip', house: 'Green', shipNum: 4 },
    { id: 's26022', name: 'Hailey Tsang', house: 'Yellow', shipNum: 6 },
  ];

  function getFirebaseDbUrl() {
    try {
      const ov = localStorage.getItem((cfg.LOCAL_STORAGE_KEYS && cfg.LOCAL_STORAGE_KEYS.FIREBASE_URL_OVERRIDE) || 'starwarp_firebase_db_url_v1');
      if (ov && /^https:\/\//.test(ov.trim())) return ov.trim().replace(/\/+$/, '');
    } catch (e) {}
    const base = String(cfg.FIREBASE_DB_URL || '').trim().replace(/\/+$/, '');
    return /^https:\/\//.test(base) ? base : '';
  }

  function setFirebaseDbUrl(url) {
    const clean = String(url || '').trim().replace(/\/+$/, '');
    try {
      const key = (cfg.LOCAL_STORAGE_KEYS && cfg.LOCAL_STORAGE_KEYS.FIREBASE_URL_OVERRIDE) || 'starwarp_firebase_db_url_v1';
      if (clean && /^https:\/\//.test(clean)) localStorage.setItem(key, clean);
      else localStorage.removeItem(key);
    } catch (e) {}
    return clean;
  }

  function isLiveConfigured() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mp_demo') === '1') return false;
    return Boolean(getFirebaseDbUrl());
  }

  function getStageForQuestion(qNum) {
    if (qNum >= 21) return MP_STAGES[2];
    if (qNum >= 11) return MP_STAGES[1];
    return MP_STAGES[0];
  }

  function randInt(lo, hi) {
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }

  // v29.0: Raid Alien Boss definitions (HP scaled +25% from v28.0; C3 deals 2 shield damage!)
  const BOSS_DEFS = {
    1: {
      stage: 1,
      name: 'FACTOR-1',
      title: 'Orbital Disc Mothership',
      hpPerPlayer: 235, // 188 * 1.25
      minFactor: 2,
      maxFactor: 6,
      maxNum: 60,
      beamDamage: 1,
      hullColor: 0x334155,
      accentHex: 0x38bdf8,
      secondaryHex: 0xf43f5e,
      coreHex: 0xfef08a,
      beamHex: 0x22d3ee,
    },
    2: {
      stage: 2,
      name: 'DIVISOR MK.II',
      title: 'Twin-Blade Siege Warship',
      hpPerPlayer: 470, // Exactly 2x of C1 (235 * 2)
      minFactor: 4,
      maxFactor: 9,
      maxNum: 90,
      beamDamage: 1,
      hullColor: 0x1e1b4b,
      accentHex: 0xfbbf24,
      secondaryHex: 0xa855f7,
      coreHex: 0xfde047,
      beamHex: 0xf59e0b,
    },
    3: {
      stage: 3,
      name: 'PRIME OVERLORD',
      title: 'Singularity Dreadnought',
      hpPerPlayer: 705, // Exactly 3x of C1 (235 * 3)
      minFactor: 6,
      maxFactor: 12,
      maxNum: 120,
      beamDamage: 2,
      hullColor: 0x1a0b2e,
      accentHex: 0xf43f5e,
      secondaryHex: 0xf59e0b,
      coreHex: 0xffedd5,
      beamHex: 0xf43f5e,
    },
  };

  function computeBossHp(stage, initialPlayerCount) {
    const def = BOSS_DEFS[stage] || BOSS_DEFS[1];
    const n = Math.max(1, Number(initialPlayerCount) || 1);
    // Strictly based on INITIAL total players (min 2-player floor preserving exact 1x : 2x : 3x ratio!)
    return Math.round(Math.max(2, n) * def.hpPerPlayer);
  }

  // Deterministic PRNG (Mulberry32) so EVERY device in a Raid room gets the EXACT SAME dangerLanes
  // for a given (roomPin, stage, waveNum), while generating DIFFERENT local factors & numbers!
  function _hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || '0000');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function _mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function computeSharedDangerLanes(roomPin, stage, waveNum, laneCount, hpRatio, mustIncludeLane) {
    const st = Number(stage) || 1;
    // Always enforce canonical Boss lane count (C1/C2 = 6, C3 = 7) so C3 never clips to 6!
    const lanes = Math.max(4, st >= 3 ? 7 : Number(laneCount) || 6);
    const ratio = Math.max(0, Math.min(1, Number(hpRatio !== undefined ? hpRatio : 1)));
    let dangerTarget = st >= 3 ? 4 : st === 2 ? 3 : 2;
    if (ratio <= 0.33) {
      dangerTarget = Math.max(2, lanes - 2);
    } else if (ratio <= 0.66) {
      dangerTarget = Math.min(st >= 3 ? lanes - 2 : 3 + (st === 2 ? 1 : 0), Math.max(2, lanes - 2));
    }
    dangerTarget = Math.min(dangerTarget, Math.max(2, lanes - 2));

    const rng = _mulberry32(_hashSeed(`${String(roomPin || '0000').trim()}:S${st}:W${Number(waveNum) || 1}:L${lanes}`));
    const idxs = [];
    for (let i = 0; i < lanes; i++) idxs.push(i);
    for (let i = idxs.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = idxs[i];
      idxs[i] = idxs[j];
      idxs[j] = tmp;
    }
    const chosen = idxs.slice(0, dangerTarget);
    // v40.0 hidden crowd-targeting rule: ensure the most crowded student lane is targeted!
    if (Number.isInteger(mustIncludeLane) && mustIncludeLane >= 0 && mustIncludeLane < lanes) {
      if (!chosen.includes(mustIncludeLane)) {
        chosen[chosen.length - 1] = mustIncludeLane;
      }
    }
    return chosen.sort((a, b) => a - b);
  }

  function generateBossBarrageVolley(roomPin, stage, volleyIdx, laneCount) {
    const st = Number(stage) || 1;
    const lanes = Math.max(4, st >= 3 ? 7 : Number(laneCount) || 6);
    const vIdx = Math.max(1, Number(volleyIdx) || 1);
    const isFireball = st >= 3;
    const isMixedC2 = st === 2;
    const wantCount = isFireball ? 3 : 2;
    const count = Math.min(wantCount, Math.max(1, lanes - 2));
    const rng = _mulberry32(_hashSeed(`${String(roomPin || '0000').trim()}:BARRAGE:S${st}:V${vIdx}:L${lanes}`));
    const pool = [];
    for (let i = 0; i < lanes; i++) pool.push(i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const targetLanes = pool.slice(0, count).sort((a, b) => a - b);
    const isIceFlags = targetLanes.map((_, idx) =>
      isMixedC2 ? (idx === 0 ? true : idx === 1 ? false : rng() < 0.5) : false
    );
    return { targetLanes, isIceFlags, isFireball, isMixedC2, volleyIdx: vIdx };
  }

  function generateBossWave(stage, laneCount, hpRatio, fixedDangerLanes, roomPin, waveNum, mustIncludeLane) {
    const def = BOSS_DEFS[stage] || BOSS_DEFS[1];
    const st = Number(stage) || 1;
    const lanes = Math.max(4, st >= 3 ? 7 : Number(laneCount) || 6);
    let factor = randInt(def.minFactor, def.maxFactor);
    // v41.0: Multiples of 10 are too easy for the final Boss (C3 Prime Overlord) — exclude 10!
    if (st >= 3) {
      let fGuard = 0;
      while (factor === 10 && fGuard < 25) {
        fGuard++;
        factor = randInt(def.minFactor, def.maxFactor);
      }
      if (factor === 10) factor = 12;
    }
    const ratio = Math.max(0, Math.min(1, Number(hpRatio !== undefined ? hpRatio : 1)));

    // v29.0: Preview strictly 1.5s; cooldown (回氣期) reduced by 35% (×0.65) for faster tempo!
    const previewSec = 1.5;
    let dodgeSec = st >= 3 ? 3.5 : st === 2 ? 3.8 : 4.0;
    let beamSec = st >= 3 ? 1.45 : 1.25;
    let cooldownSec = st >= 3 ? 1.7 : st === 2 ? 2.2 : 2.6;
    if (ratio <= 0.33) {
      dodgeSec = st >= 3 ? 2.75 : 3.0;
      beamSec = st >= 3 ? 1.35 : 1.15;
      cooldownSec = st >= 3 ? 0.35 : 0.55;
    } else if (ratio <= 0.66) {
      dodgeSec = st >= 3 ? 3.1 : 3.45;
      beamSec = st >= 3 ? 1.4 : 1.2;
      cooldownSec = st >= 3 ? 0.9 : 1.3;
    }
    cooldownSec = Number((cooldownSec * 0.65).toFixed(2));

    // Use EXACT synced dangerLanes (from Host OR deterministic room seed) so EVERY device fires beams on the SAME lanes!
    let dangerLanes;
    if (Array.isArray(fixedDangerLanes) && fixedDangerLanes.length > 0) {
      dangerLanes = Array.from(
        new Set(fixedDangerLanes.map((x) => Number(x)).filter((x) => Number.isInteger(x) && x >= 0 && x < lanes))
      ).sort((a, b) => a - b);
      if (dangerLanes.length > lanes - 2) dangerLanes = dangerLanes.slice(0, Math.max(2, lanes - 2));
    } else {
      dangerLanes = computeSharedDangerLanes(roomPin, st, waveNum || 1, lanes, ratio, mustIncludeLane);
    }
    const dangerSet = new Set(dangerLanes);

    // Anti-cheat: EVERY device fills those SAME dangerLanes with multiples of its OWN random factor!
    const used = new Set();
    const laneNumbers = new Array(lanes).fill(0);
    const maxK = Math.max(3, Math.floor(def.maxNum / factor));
    dangerLanes.forEach((ln) => {
      let cand = factor * randInt(2, maxK);
      let g = 0;
      while (used.has(cand) && g < 40) {
        g++;
        cand = factor * randInt(1, maxK);
      }
      used.add(cand);
      laneNumbers[ln] = cand;
    });
    for (let ln = 0; ln < lanes; ln++) {
      if (dangerSet.has(ln)) continue;
      let cand = randInt(Math.max(2, factor + 1), def.maxNum);
      let g = 0;
      while ((cand % factor === 0 || used.has(cand)) && g < 60) {
        g++;
        cand = randInt(2, def.maxNum);
      }
      if (cand % factor === 0) cand += 1;
      used.add(cand);
      laneNumbers[ln] = cand;
    }

    return {
      waveNum: Number(waveNum) || 1,
      factor,
      laneNumbers,
      dangerLanes,
      previewSec,
      dodgeSec,
      beamSec,
      cooldownSec,
    };
  }

  function scaleMeteorHp(isIce, playerCount) {
    const n = Math.max(1, Number(playerCount) || 1);
    // v38.0: Sublinear sqrt scaling so large classes (15–50 players) don't get impossible bullet-sponge rocks!
    //   Normal: 1p=4, 2p=5, 5p=6, 10p=7, 20p=9, 30p=11, 50p=13
    //   Ice:    1p=6, 2p=7, 5p=9, 10p=11, 20p=13, 30p=16, 50p=19
    if (isIce) return Math.max(4, Math.round(4.0 + Math.sqrt(n) * 2.1));
    return Math.max(3, Math.round(2.6 + Math.sqrt(n) * 1.45));
  }

  function buildChoices(base, target, count) {
    const set = new Set([target]);
    const offsets = [base, -base, 1, -1, 2, -2, 3, -3, base + 1, -base + 1, 4, -4, 5, -5, base * 2];
    let guard = 0;
    while (set.size < count && guard < 90) {
      guard++;
      const off = offsets[Math.floor(Math.random() * offsets.length)];
      const cand = target + off;
      if (cand > 0 && cand !== target) set.add(cand);
    }
    while (set.size < count) {
      set.add(target + set.size * 2);
    }
    const vals = Array.from(set).sort(() => Math.random() - 0.5);
    const correctLane = vals.indexOf(target);
    return { values: vals, correctLane };
  }

  function generateMatchQuestions(mpMode) {
    const mode = mpMode === 'survive' ? 'survive' : 'coop';
    const list = [];
    for (let qNum = 1; qNum <= 30; qNum++) {
      const st = getStageForQuestion(qNum);
      const a = randInt(st.aMin, st.aMax);
      const b = randInt(st.bMin, st.bMax);
      const target = a * b;
      const { values, correctLane } = buildChoices(a, target, st.lanes);
      const meteors = [];

      if (mode === 'survive') {
        // Survive Mode v38.0: Trimmed fireball counts slightly in M2/M3 for fair dodging!
        const fbCount = st.id === 1 ? randInt(3, 4) : st.id === 2 ? randInt(3, 5) : randInt(4, 6);
        const maxUniqueLanes = Math.max(2, st.lanes - 2); // Always keep >= 2 safe lanes open
        const usedLanes = [];
        for (let i = 0; i < fbCount; i++) {
          let ln;
          if (usedLanes.length < maxUniqueLanes) {
            const free = [];
            for (let l = 0; l < st.lanes; l++) {
              if (!usedLanes.includes(l)) free.push(l);
            }
            ln = free[Math.floor(Math.random() * free.length)];
            usedLanes.push(ln);
          } else {
            ln = usedLanes[Math.floor(Math.random() * usedLanes.length)];
          }
          meteors.push({
            idx: meteors.length,
            lane: ln,
            laneSpan: 1,
            kind: 'fireball',
            indestructible: true,
            depth: Math.min(20, i * 4 + Math.random() * 2.5),
          });
        }
        list.push({
          qNum,
          stage: st.id,
          lanes: st.lanes,
          speedMult: Number((st.speedMult * 0.84).toFixed(2)),
          a,
          b,
          target,
          choices: values,
          correctLane,
          meteors,
        });
      } else {
        // Raids Mode v38.0: Balanced 2-lane boulders (M1: 3–4, M2: 3–5, M3: 4–5) + 1 flanking fireball in M3!
        const fireballLanes = new Set();
        if (st.allowFire) {
          const fbCount = 1;
          const edges = [0, st.lanes - 1].sort(() => Math.random() - 0.5);
          for (let f = 0; f < fbCount; f++) {
            const fbLane = edges[f];
            fireballLanes.add(fbLane);
            meteors.push({
              idx: meteors.length,
              lane: fbLane,
              laneSpan: 1,
              kind: 'fireball',
              indestructible: true,
              depth: 6 + f * 10 + Math.random() * 4,
            });
          }
        }

        // Valid starting lanes for 2-lane-wide boulders (lane & lane+1, never overlapping a fireball lane)
        const pairStarts = [];
        for (let l = 0; l <= st.lanes - 2; l++) {
          if (!fireballLanes.has(l) && !fireballLanes.has(l + 1)) pairStarts.push(l);
        }
        const boulderCount = st.id === 1 ? randInt(3, 4) : st.id === 2 ? randInt(3, 5) : randInt(4, 5);
        const chosenPairs = [];
        // Always bias the first boulder near the correct lane for exciting teamwork!
        const guardPairs = pairStarts.filter((p) => p === correctLane || p + 1 === correctLane);
        if (guardPairs.length && Math.random() < 0.85) {
          chosenPairs.push(guardPairs[Math.floor(Math.random() * guardPairs.length)]);
        }
        let guard = 0;
        while (chosenPairs.length < boulderCount && pairStarts.length > 0 && guard < 45) {
          guard++;
          const cand = pairStarts[Math.floor(Math.random() * pairStarts.length)];
          const sameAsLast = chosenPairs.length > 0 && chosenPairs[chosenPairs.length - 1] === cand;
          const tooClose = chosenPairs.some((cp) => Math.abs(cp - cand) <= 1);
          if ((!tooClose && !sameAsLast) || (guard > 16 && !sameAsLast) || guard > 32) {
            chosenPairs.push(cand);
          }
        }
        // v29.0: C1 = 100% normal meteors; C2 = mix of normal & ice crystal; C3 = mostly ice crystal
        const iceChance = st.id === 1 ? 0 : st.id === 2 ? 0.5 : 0.75;
        const maxDepthSpan = 32;
        const stepDepth = chosenPairs.length > 1 ? maxDepthSpan / (chosenPairs.length - 1) : 0;
        chosenPairs.forEach((ln, i) => {
          const isIce =
            st.id === 1
              ? false
              : st.id === 2
                ? (i === 0 ? true : i === 1 ? false : Math.random() < iceChance)
                : Math.random() < iceChance || (st.allowIce && i === 0);
          meteors.push({
            idx: meteors.length,
            lane: ln,
            laneSpan: 2,
            kind: isIce ? 'ice' : 'normal',
            indestructible: false,
            depth: Number((i * stepDepth + Math.random() * 2.5).toFixed(1)),
          });
        });

        list.push({
          qNum,
          stage: st.id,
          lanes: st.lanes,
          speedMult: Number((st.speedMult * 0.78).toFixed(2)),
          a,
          b,
          target,
          choices: values,
          correctLane,
          meteors,
        });
      }
    }
    return list;
  }

  function sanitizeKey(raw) {
    return String(raw || 'pilot').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 32) || 'pilot';
  }

  function generatePin() {
    return String(1000 + Math.floor(Math.random() * 9000));
  }

  class MultiplayerClient {
    constructor() {
      this.mode = 'none'; // 'live' | 'demo'
      this.role = null; // 'teacher' | 'student'
      this.pin = '';
      this.playerId = '';
      this.room = null;
      this.listeners = new Set();
      this.sse = null;
      this.pollTimer = null;
      this.botTimer = null;
      this.bc = null;
      this.localBotCounter = 0;
      this.lastSyncAt = 0;
      this.pendingHits = {};
      this.hitFlushTimer = null;
      this.pendingBossDmg = 0;
      this.bossFlushTimer = null;
    }

    onUpdate(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    _emit() {
      this.listeners.forEach((fn) => {
        try {
          fn(this.room);
        } catch (e) {}
      });
    }

    _fbUrl(path) {
      const base = getFirebaseDbUrl();
      return `${base}${path}.json`;
    }

    _openBroadcastChannel() {
      if (this.bc || typeof BroadcastChannel === 'undefined') return;
      try {
        this.bc = new BroadcastChannel('starship-multiply-mp');
        this.bc.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg || msg.pin !== this.pin || !this.room) return;
          if (msg.type === 'room_sync' && this.role === 'student') {
            this.room = msg.room;
            this._emit();
          } else if (msg.type === 'player_patch' && this.role === 'teacher') {
            this.room.players = this.room.players || {};
            this.room.players[msg.playerId] = Object.assign(
              {},
              this.room.players[msg.playerId] || {},
              msg.patch
            );
            this._emit();
            this._broadcastDemoRoom();
          } else if (msg.type === 'meteor_hit' && this.role === 'teacher') {
            this.room.meteorHits = this.room.meteorHits || {};
            const k = `${msg.qNum}_${msg.mIdx}`;
            this.room.meteorHits[k] = (this.room.meteorHits[k] || 0) + (msg.dmg || 1);
            this._emit();
            this._broadcastDemoRoom();
          }
        };
      } catch (e) {}
    }

    _broadcastDemoRoom() {
      if (this.bc && this.mode === 'demo' && this.role === 'teacher' && this.room) {
        try {
          this.bc.postMessage({ type: 'room_sync', pin: this.pin, room: this.room });
        } catch (e) {}
      }
    }

    async _fbPut(path, data) {
      const res = await fetch(this._fbUrl(path), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Firebase PUT ' + res.status);
      return res.json();
    }

    async _fbPatch(path, data) {
      const res = await fetch(this._fbUrl(path), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Firebase PATCH ' + res.status);
      return res.json();
    }

    async _fbGet(path) {
      const res = await fetch(this._fbUrl(path), { method: 'GET', cache: 'no-store' });
      if (!res.ok) throw new Error('Firebase GET ' + res.status);
      return res.json();
    }

    _startFirebaseStream() {
      this._stopStream();
      const url = this._fbUrl(`/rooms/${this.pin}`);
      if (typeof EventSource !== 'undefined') {
        try {
          const es = new EventSource(url);
          this.sse = es;
          es.addEventListener('put', (e) => {
            try {
              const payload = JSON.parse(e.data);
              this._applySsePatch(payload.path, payload.data, false);
            } catch (err) {}
          });
          es.addEventListener('patch', (e) => {
            try {
              const payload = JSON.parse(e.data);
              this._applySsePatch(payload.path, payload.data, true);
            } catch (err) {}
          });
          es.onerror = () => {
            // Keep gentle fallback polling alive if school proxy drops SSE
            if (!this.pollTimer) this._startPollFallback();
          };
        } catch (err) {
          this._startPollFallback();
        }
      } else {
        this._startPollFallback();
      }
      // Low-frequency heartbeat poll just in case SSE misses an event on iPad sleep/wake
      this.pollTimer = setInterval(async () => {
        if (!this.pin || this.mode !== 'live') return;
        try {
          const fresh = await this._fbGet(`/rooms/${this.pin}`);
          if (fresh) {
            this.room = fresh;
            this._emit();
          }
        } catch (e) {}
      }, 2500);
    }

    _startPollFallback() {
      if (this.pollTimer) clearInterval(this.pollTimer);
      this.pollTimer = setInterval(async () => {
        if (!this.pin || this.mode !== 'live') return;
        try {
          const fresh = await this._fbGet(`/rooms/${this.pin}`);
          if (fresh) {
            this.room = fresh;
            this._emit();
          }
        } catch (e) {}
      }, 450);
    }

    _applySsePatch(path, data, isPatch) {
      if (!this.room && path !== '/') return;
      if (path === '/' || !path) {
        if (isPatch && this.room && data && typeof data === 'object') {
          Object.assign(this.room, data);
        } else {
          this.room = data;
        }
        this._emit();
        return;
      }
      const parts = path.split('/').filter(Boolean);
      let cur = this.room;
      for (let i = 0; i < parts.length - 1; i++) {
        const k = parts[i];
        if (!cur[k] || typeof cur[k] !== 'object') cur[k] = {};
        cur = cur[k];
      }
      const last = parts[parts.length - 1];
      if (isPatch && cur[last] && typeof cur[last] === 'object' && data && typeof data === 'object') {
        Object.assign(cur[last], data);
      } else if (data === null) {
        delete cur[last];
      } else {
        cur[last] = data;
      }
      this._emit();
    }

    _stopStream() {
      if (this.sse) {
        try {
          this.sse.close();
        } catch (e) {}
        this.sse = null;
      }
      if (this.pollTimer) {
        clearInterval(this.pollTimer);
        this.pollTimer = null;
      }
      if (this.botTimer) {
        clearInterval(this.botTimer);
        this.botTimer = null;
      }
      if (this.hitFlushTimer) {
        clearTimeout(this.hitFlushTimer);
        this.hitFlushTimer = null;
      }
    }

    /** Teacher creates a new 4-digit PIN room! */
    async createRoom(hostInfo) {
      this.leave();
      this.role = 'teacher';
      this.pin = generatePin();
      this.playerId = sanitizeKey((hostInfo && hostInfo.id) || 'teacher_host');
      const live = isLiveConfigured();
      this.mode = live ? 'live' : 'demo';
      const mpMode = hostInfo && hostInfo.mpMode === 'survive' ? 'survive' : 'coop';

      const questions = generateMatchQuestions(mpMode);
      this.room = {
        pin: this.pin,
        mode: this.mode,
        mpMode, // 'survive' | 'coop'
        status: 'lobby', // lobby | playing | intermission | finished
        hostName: (hostInfo && hostInfo.name) || 'Teacher',
        stage: 1,
        wave: 1,
        createdAt: Date.now(),
        questions,
        players: {},
        meteorHits: {},
        hostCmd: { type: 'lobby', ts: Date.now() },
      };

      if (this.mode === 'live') {
        await this._fbPut(`/rooms/${this.pin}`, this.room);
        this._startFirebaseStream();
      } else {
        this._openBroadcastChannel();
        this._broadcastDemoRoom();
      }
      this._emit();
      return { ok: true, pin: this.pin, mode: this.mode, room: this.room };
    }

    /** Teacher switches between Survive Mode and Co-operate Mode in the lobby */
    async hostSetMode(mpMode) {
      if (!this.room || this.role !== 'teacher' || this.room.status !== 'lobby') return;
      const nextMode = mpMode === 'survive' ? 'survive' : 'coop';
      if (this.room.mpMode === nextMode) return;
      this.room.mpMode = nextMode;
      this.room.questions = generateMatchQuestions(nextMode);
      if (this.mode === 'live') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          mpMode: nextMode,
          questions: this.room.questions,
        }).catch(() => {});
      } else {
        this._broadcastDemoRoom();
      }
      this._emit();
    }

    /** Demo helper: add simulated classmates to the lobby (for testing without 50 iPads!) */
    addDemoPlayers(count) {
      if (!this.room || this.role !== 'teacher') return;
      this.room.players = this.room.players || {};
      const n = Math.min(count || 12, DEMO_ROSTER.length - this.localBotCounter);
      const maxP = cfg.MP_MAX_PLAYERS || 50;
      for (let i = 0; i < n; i++) {
        if (Object.keys(this.room.players).length >= maxP) break;
        const idx = this.localBotCounter++;
        const p = DEMO_ROSTER[idx % DEMO_ROSTER.length];
        const bid = `bot_${idx + 1}`;
        this.room.players[bid] = {
          id: bid,
          name: p.name,
          house: p.house,
          shipNum: p.shipNum,
          lane: idx % 6,
          lives: 3,
          maxLives: 3,
          score: 0,
          drone: false,
          alive: true,
          hits: 0,
          correct: 0,
          isBot: true,
          joinedAt: Date.now() + i * 80,
        };
      }
      if (this.mode === 'live') {
        this._fbPatch(`/rooms/${this.pin}/players`, this.room.players).catch(() => {});
      } else {
        this._broadcastDemoRoom();
      }
      this._emit();
    }

    /** Student joins an existing 4-digit PIN room using their selected ship! */
    async joinRoom(pin, playerInfo) {
      const cleanPin = String(pin || '').replace(/\D/g, '').slice(0, 4);
      if (cleanPin.length !== 4) return { ok: false, error: 'Please enter a 4-digit room PIN.' };

      this.leave();
      this.role = 'student';
      this.pin = cleanPin;
      this.playerId = sanitizeKey((playerInfo && playerInfo.id) || `p_${Math.floor(Math.random() * 99999)}`);
      const live = isLiveConfigured();
      this.mode = live ? 'live' : 'demo';

      const entry = {
        id: this.playerId,
        name: (playerInfo && playerInfo.name) || this.playerId,
        house: (playerInfo && playerInfo.house) || 'Blue',
        shipNum: 11,
        customParts: (playerInfo && playerInfo.customParts) || null,
        lane: 2,
        lives: 3,
        maxLives: 3,
        score: 0,
        drone: false,
        alive: true,
        hits: 0,
        correct: 0,
        isBot: false,
        joinedAt: Date.now(),
      };

      if (this.mode === 'live') {
        try {
          const existing = await this._fbGet(`/rooms/${cleanPin}`);
          if (!existing || !existing.pin) {
            this.leave();
            return { ok: false, error: `Room ${cleanPin} was not found. Check the teacher screen!` };
          }
          if (existing.status !== 'lobby') {
            this.leave();
            return { ok: false, error: `Room ${cleanPin} has already launched.` };
          }
          const currentCount = existing.players ? Object.keys(existing.players).length : 0;
          if (currentCount >= (cfg.MP_MAX_PLAYERS || 50)) {
            this.leave();
            return { ok: false, error: 'This room is full (50 pilots).' };
          }
          this.room = existing;
          this.room.players = this.room.players || {};
          this.room.players[this.playerId] = entry;
          await this._fbPut(`/rooms/${cleanPin}/players/${this.playerId}`, entry);
          this._startFirebaseStream();
          this._emit();
          return { ok: true, pin: cleanPin, mode: 'live', room: this.room };
        } catch (err) {
          this.leave();
          return { ok: false, error: 'Could not connect to room server. Check Wi-Fi.' };
        }
      }

      // Demo mode: allow testing student flow immediately (even solo without a teacher tab!)
      const questions = generateMatchQuestions();
      this.room = {
        pin: cleanPin,
        mode: 'demo',
        status: 'lobby',
        hostName: 'Teacher Demo',
        stage: 1,
        wave: 1,
        createdAt: Date.now(),
        questions,
        players: { [this.playerId]: entry },
        meteorHits: {},
        hostCmd: { type: 'lobby', ts: Date.now() },
      };
      // Populate friendly demo squadmates so the student immediately sees 70% transparent ghost ships!
      DEMO_ROSTER.slice(0, 8).forEach((p, idx) => {
        const bid = `peer_${idx + 1}`;
        this.room.players[bid] = {
          id: bid,
          name: p.name,
          house: p.house,
          shipNum: p.shipNum,
          lane: idx % 6,
          lives: 3,
          maxLives: 3,
          score: 0,
          drone: false,
          alive: true,
          hits: 0,
          correct: 0,
          isBot: true,
          joinedAt: Date.now() + idx * 50,
        };
      });
      this._openBroadcastChannel();
      this._emit();
      return { ok: true, pin: cleanPin, mode: 'demo', room: this.room };
    }

    async hostStartMatch() {
      if (!this.room || this.role !== 'teacher') return;
      const initCount = Math.max(1, this.room.players ? Object.keys(this.room.players).length : 1);
      this.room.status = 'playing';
      this.room.stage = 1;
      this.room.wave = 1;
      this.room.initialPlayerCount = initCount;
      this.room.boss = null;
      this.room.bossHits = 0;
      this.room.hostCmd = { type: 'start', ts: Date.now() };
      if (this.mode === 'live') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          status: 'playing',
          stage: 1,
          wave: 1,
          initialPlayerCount: initCount,
          boss: null,
          bossHits: 0,
          hostCmd: this.room.hostCmd,
        });
      } else {
        this._broadcastDemoRoom();
      }
      this._startDemoBotLoop();
      this._emit();
    }

    /** Demo-mode helper so student preview can launch into action right away! */
    demoStudentAutoStart() {
      if (!this.room || this.mode !== 'demo') return;
      const initCount = Math.max(1, this.room.players ? Object.keys(this.room.players).length : 1);
      this.room.status = 'playing';
      this.room.stage = 1;
      this.room.wave = 1;
      this.room.initialPlayerCount = initCount;
      this.room.boss = null;
      this.room.bossHits = 0;
      this.room.hostCmd = { type: 'start', ts: Date.now() };
      this._startDemoBotLoop();
      this._emit();
    }

    async hostSetIntermission(completedStage) {
      if (!this.room) return;
      this.room.status = 'intermission';
      this.room.stage = completedStage;
      this.room.hostCmd = { type: 'intermission', stage: completedStage, ts: Date.now() };
      if (this.mode === 'live' && this.role === 'teacher') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          status: 'intermission',
          stage: completedStage,
          hostCmd: this.room.hostCmd,
        });
      } else if (this.role === 'teacher') {
        this._broadcastDemoRoom();
      }
      this._emit();
    }

    async hostContinueNextStage(nextStage) {
      if (!this.room) return;
      const startWave = nextStage === 2 ? 11 : nextStage === 3 ? 21 : 1;
      this.room.status = 'playing';
      this.room.stage = nextStage;
      this.room.wave = startWave;
      this.room.hostCmd = { type: 'continue', stage: nextStage, wave: startWave, ts: Date.now() };
      if (this.mode === 'live' && this.role === 'teacher') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          status: 'playing',
          stage: nextStage,
          wave: startWave,
          hostCmd: this.room.hostCmd,
        });
      } else if (this.role === 'teacher') {
        this._broadcastDemoRoom();
      }
      this._emit();
    }

    async hostFinishMatch(reason) {
      if (!this.room) return;
      const finishReason = reason === 'all_drones' ? 'all_drones' : 'victory';
      this.room.status = 'finished';
      this.room.finishReason = finishReason;
      this.room.hostCmd = {
        type: 'finish',
        reason: finishReason,
        highestBossCleared: Number(this.room.highestBossCleared) || 0,
        ts: Date.now(),
      };
      if (this.botTimer) {
        clearInterval(this.botTimer);
        this.botTimer = null;
      }
      if (this.mode === 'live' && this.role === 'teacher') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          status: 'finished',
          finishReason,
          highestBossCleared: Number(this.room.highestBossCleared) || 0,
          hostCmd: this.room.hostCmd,
        });
      } else if (this.role === 'teacher') {
        this._broadcastDemoRoom();
      }
      this._emit();
    }

    updateHostWave(waveNum) {
      if (!this.room || this.role !== 'teacher') return;
      if (this.room.wave === waveNum) return;
      this.room.wave = waveNum;
      if (this.mode === 'live') {
        this._fbPatch(`/rooms/${this.pin}`, { wave: waveNum, stage: getStageForQuestion(waveNum).id }).catch(() => {});
      } else {
        this._broadcastDemoRoom();
      }
    }

    syncLocalPlayer(patch) {
      if (!this.room || this.role !== 'student' || !this.playerId) return;
      this.room.players = this.room.players || {};
      this.room.players[this.playerId] = Object.assign(
        {},
        this.room.players[this.playerId] || {},
        patch
      );
      const now = Date.now();
      if (this.mode === 'live') {
        if (now - this.lastSyncAt < 120 && !patch.force) return;
        this.lastSyncAt = now;
        const clean = Object.assign({}, patch);
        delete clean.force;
        this._fbPatch(`/rooms/${this.pin}/players/${this.playerId}`, clean).catch(() => {});
      } else if (this.bc) {
        try {
          this.bc.postMessage({ type: 'player_patch', pin: this.pin, playerId: this.playerId, patch });
        } catch (e) {}
      }
    }

    reportMeteorHit(qNum, mIdx, dmg) {
      if (!this.room || this.room.mpMode === 'survive') return;
      const key = `${qNum}_${mIdx}`;
      const d = Math.max(0.25, Number(dmg) || 1);
      this.room.meteorHits = this.room.meteorHits || {};
      this.room.meteorHits[key] = Number(((this.room.meteorHits[key] || 0) + d).toFixed(2));
      if (this.mode === 'live') {
        // Atomic-ish delta flush throttled every 160ms so 50 iPads never storm Firebase
        this.pendingHits[key] = Number(((this.pendingHits[key] || 0) + d).toFixed(2));
        if (!this.hitFlushTimer) {
          this.hitFlushTimer = setTimeout(async () => {
            const batch = Object.assign({}, this.pendingHits);
            this.pendingHits = {};
            this.hitFlushTimer = null;
            try {
              const cur = (await this._fbGet(`/rooms/${this.pin}/meteorHits`)) || {};
              const updates = {};
              Object.keys(batch).forEach((k) => {
                updates[k] = Number(((Number(cur[k]) || 0) + batch[k]).toFixed(2));
              });
              await this._fbPatch(`/rooms/${this.pin}/meteorHits`, updates);
            } catch (e) {}
          }, 160);
        }
      } else if (this.bc && this.role === 'student') {
        try {
          this.bc.postMessage({ type: 'meteor_hit', pin: this.pin, qNum, mIdx, dmg: d });
        } catch (e) {}
      }
      this._emit();
    }

    /** v21.0: Teacher Host starts a Co-op Alien Boss fight synced across all 50 iPads. */
    async hostStartBoss(stage, bossState) {
      if (!this.room) return;
      this.room.status = 'boss';
      this.room.boss = Object.assign({}, bossState);
      this.room.bossHits = 0;
      this.room.hostCmd = { type: 'boss', stage, ts: Date.now() };
      if (this.mode === 'live' && this.role === 'teacher') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          status: 'boss',
          boss: this.room.boss,
          bossHits: 0,
          hostCmd: this.room.hostCmd,
        });
      } else if (this.role === 'teacher') {
        this._broadcastDemoRoom();
      }
      this._emit();
    }

    async hostSyncBoss(bossPatch) {
      if (!this.room || !this.room.boss) return;
      this.room.boss = Object.assign({}, this.room.boss, bossPatch);
      if (this.mode === 'live' && this.role === 'teacher') {
        this._fbPatch(`/rooms/${this.pin}/boss`, bossPatch).catch(() => {});
      } else if (this.role === 'teacher') {
        this._broadcastDemoRoom();
      }
    }

    reportBossDamage(dmg) {
      if (!this.room || this.room.mpMode === 'survive') return;
      const d = Math.max(0.25, Number(dmg) || 1);
      this.room.bossHits = Number(((Number(this.room.bossHits) || 0) + d).toFixed(2));
      // v29.0: Track individual player Boss damage contribution for Raid Summary ranking!
      if (this.playerId && this.room.players && this.room.players[this.playerId]) {
        const me = this.room.players[this.playerId];
        me.bossDamage = Number(((Number(me.bossDamage) || 0) + d).toFixed(2));
      }
      if (this.mode === 'live') {
        // Batch Boss damage every 320ms so 50 iPads never spam Firebase!
        this.pendingBossDmg = Number((this.pendingBossDmg + d).toFixed(2));
        if (!this.bossFlushTimer) {
          this.bossFlushTimer = setTimeout(async () => {
            const delta = this.pendingBossDmg;
            this.pendingBossDmg = 0;
            this.bossFlushTimer = null;
            if (delta <= 0) return;
            try {
              const cur = Number(await this._fbGet(`/rooms/${this.pin}/bossHits`)) || 0;
              await this._fbPut(`/rooms/${this.pin}/bossHits`, Number((cur + delta).toFixed(2)));
              if (this.playerId && this.room && this.room.players && this.room.players[this.playerId]) {
                const totalMine = Number(this.room.players[this.playerId].bossDamage) || delta;
                await this._fbPut(`/rooms/${this.pin}/players/${this.playerId}/bossDamage`, Number(totalMine.toFixed(2)));
              }
            } catch (e) {}
          }, 320);
        }
      } else if (this.bc && this.role === 'student') {
        try {
          this.bc.postMessage({ type: 'boss_hit', pin: this.pin, playerId: this.playerId, dmg: d });
        } catch (e) {}
      }
    }

    async hostEndBoss(stage) {
      if (!this.room) return;
      const cleared = Math.max(Number(this.room.highestBossCleared) || 0, Number(stage) || 0);
      this.room.highestBossCleared = cleared;
      this.room.boss = null;
      this.room.bossHits = 0;
      this.room.hostCmd = { type: 'boss_defeat', stage, highestBossCleared: cleared, ts: Date.now() };
      if (this.mode === 'live' && this.role === 'teacher') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          highestBossCleared: cleared,
          boss: null,
          bossHits: 0,
          hostCmd: this.room.hostCmd,
        });
      } else if (this.role === 'teacher') {
        this._broadcastDemoRoom();
      }
      this._emit();
    }

    _startDemoBotLoop() {
      if (this.botTimer) clearInterval(this.botTimer);
      this.botTimer = setInterval(() => {
        if (!this.room || this.room.status !== 'playing') return;
        const players = this.room.players || {};
        const qNum = this.room.wave || 1;
        const st = getStageForQuestion(qNum);
        const q = this.room.questions && this.room.questions[qNum - 1];
        const isSurvive = this.room.mpMode === 'survive';
        const matchAge = this.room.hostCmd && this.room.hostCmd.type === 'start' ? Date.now() - (this.room.hostCmd.ts || 0) : 9999;
        const inIntro = matchAge < 3900;
        let changed = false;

        Object.values(players).forEach((p) => {
          if (!p.isBot) return;
          if (isSurvive && !p.alive && p.eliminated) return;
          changed = true;
          // Bots smoothly shift lanes toward the correct lane (or dodge fireballs!)
          if (Math.random() < 0.35 && q) {
            const steerCorrect = Math.random() < (p.drone ? 0.45 : 0.72);
            if (steerCorrect) {
              if (p.lane < q.correctLane) p.lane++;
              else if (p.lane > q.correctLane) p.lane--;
            } else {
              p.lane = Math.max(0, Math.min(st.lanes - 1, p.lane + (Math.random() < 0.5 ? -1 : 1)));
            }
          }
          // Bots fire visibly (setting fireTs spawns peer laser bolts in Teacher & Student views!)
          if (!inIntro && !isSurvive && q && q.meteors && Math.random() < (p.drone ? 0.3 : 0.36)) {
            const blastables = q.meteors.filter((m) => m.kind !== 'fireball' && !m.indestructible);
            if (blastables.length > 0) {
              const target = blastables[Math.floor(Math.random() * blastables.length)];
              const k = `${qNum}_${target.idx}`;
              const dmg = p.drone ? 0.25 : 1;
              this.room.meteorHits = this.room.meteorHits || {};
              this.room.meteorHits[k] = Number(((this.room.meteorHits[k] || 0) + dmg).toFixed(2));
              p.hits = Number(((p.hits || 0) + dmg).toFixed(2));
              p.score = (p.score || 0) + (p.drone ? 6 : 25);
              p.fireTs = Date.now() + Math.floor(Math.random() * 120);
            }
          } else if (isSurvive && Math.random() < 0.22) {
            p.fireTs = Date.now() + Math.floor(Math.random() * 120);
          }
          // Rare simulated shield loss -> Drone (Co-op) or Eliminated (Survive)
          if (!p.drone && !p.eliminated && Math.random() < (isSurvive ? 0.04 : 0.025)) {
            p.lives = Math.max(0, (p.lives || 3) - 1);
            if (p.lives <= 0) {
              p.alive = false;
              p.survivedWave = qNum;
              if (isSurvive) {
                p.eliminated = true;
              } else {
                p.drone = true;
              }
            }
          } else if (!p.drone && !p.eliminated && Math.random() < 0.14) {
            p.correct = (p.correct || 0) + 1;
            p.score = (p.score || 0) + 100;
            p.survivedWave = qNum;
          }
        });

        if (changed) {
          this._broadcastDemoRoom();
          this._emit();
        }
      }, 950);
    }

    getPlayersArray() {
      if (!this.room || !this.room.players) return [];
      return Object.values(this.room.players).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
    }

    getSummaryStats() {
      const list = this.getPlayersArray();
      const mpMode = (this.room && this.room.mpMode) || 'coop';
      const total = list.length;
      const aliveList = list.filter((p) => !p.drone && !p.eliminated && (p.lives === undefined || p.lives > 0));
      const alive = aliveList.length;
      const drones = list.filter((p) => p.drone).length;
      const eliminated = list.filter((p) => p.eliminated).length;
      const byHouse = { Red: { alive: 0, total: 0, score: 0 }, Blue: { alive: 0, total: 0, score: 0 }, Green: { alive: 0, total: 0, score: 0 }, Yellow: { alive: 0, total: 0, score: 0 } };
      let totalHits = 0;
      let totalBossDamage = 0;
      list.forEach((p) => {
        const hk = byHouse[p.house] ? p.house : 'Blue';
        byHouse[hk].total++;
        if (!p.drone && !p.eliminated && (p.lives === undefined || p.lives > 0)) byHouse[hk].alive++;
        byHouse[hk].score += Number(p.score) || 0;
        totalHits += Number(p.hits) || 0;
        totalBossDamage += Number(p.bossDamage) || 0;
      });
      const ranked = list.slice().sort((a, b) => {
        if (mpMode === 'survive') {
          const aAlive = !a.eliminated && (a.lives === undefined || a.lives > 0) ? 1 : 0;
          const bAlive = !b.eliminated && (b.lives === undefined || b.lives > 0) ? 1 : 0;
          if (bAlive !== aAlive) return bAlive - aAlive;
          const aW = Number(a.survivedWave) || 0;
          const bW = Number(b.survivedWave) || 0;
          if (bW !== aW) return bW - aW;
        } else {
          // v29.0: Raid Mode ranks by TOTAL BOSS DAMAGE contribution first, then score!
          const aDmg = Number(a.bossDamage) || 0;
          const bDmg = Number(b.bossDamage) || 0;
          if (bDmg !== aDmg) return bDmg - aDmg;
        }
        return (Number(b.score) || 0) - (Number(a.score) || 0);
      });
      return {
        mpMode,
        total,
        alive,
        drones,
        eliminated,
        allDrones: mpMode === 'coop' && total > 0 && alive === 0,
        highestBossCleared: (this.room && Number(this.room.highestBossCleared)) || 0,
        finishReason: (this.room && this.room.finishReason) || 'victory',
        survivors: aliveList,
        byHouse,
        totalHits: Math.round(totalHits),
        totalBossDamage: Math.round(totalBossDamage),
        ranked,
      };
    }

    leave() {
      this._stopStream();
      this.role = null;
      this.pin = '';
      this.room = null;
      this.localBotCounter = 0;
      this.pendingHits = {};
      this.pendingBossDmg = 0;
    }
  }

  window.STARWARP_MP = {
    MP_STAGES,
    BOSS_DEFS,
    computeBossHp,
    computeSharedDangerLanes,
    generateBossWave,
    generateBossBarrageVolley,
    getStageForQuestion,
    scaleMeteorHp,
    getFirebaseDbUrl,
    setFirebaseDbUrl,
    isLiveConfigured,
    generateMatchQuestions,
    client: new MultiplayerClient(),
  };
})();
