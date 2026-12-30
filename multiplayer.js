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
    { id: 1, code: 'M1', name: 'M1 · Nebula Vanguard', qFrom: 1, qTo: 10, lanes: 6, speedMult: 1.0, aMin: 2, aMax: 9, bMin: 2, bMax: 9, minMeteors: 3, maxMeteors: 5, allowIce: false, allowFire: false },
    { id: 2, code: 'M2', name: 'M2 · Crystal Gauntlet', qFrom: 11, qTo: 20, lanes: 6, speedMult: 1.1, aMin: 6, aMax: 9, bMin: 2, bMax: 12, minMeteors: 5, maxMeteors: 7, allowIce: true, allowFire: false },
    { id: 3, code: 'M3', name: 'M3 · Singularity Storm', qFrom: 21, qTo: 30, lanes: 7, speedMult: 1.2, aMin: 6, aMax: 9, bMin: 2, bMax: 12, minMeteors: 5, maxMeteors: 7, allowIce: true, allowFire: true },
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

  function scaleMeteorHp(isIce, playerCount) {
    const n = Math.max(1, Number(playerCount) || 1);
    if (isIce) return Math.max(2, Math.round(2 + n * 0.72));
    return Math.max(1, Math.round(1 + n * 0.42));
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

  function generateMatchQuestions() {
    const list = [];
    for (let qNum = 1; qNum <= 30; qNum++) {
      const st = getStageForQuestion(qNum);
      const a = randInt(st.aMin, st.aMax);
      const b = randInt(st.bMin, st.bMax);
      const target = a * b;
      const { values, correctLane } = buildChoices(a, target, st.lanes);
      const count = randInt(st.minMeteors, st.maxMeteors);

      // Build lane-separated meteor layout (fireballs NEVER share a lane with normal/ice meteors!)
      const meteors = [];
      const fireballLanes = new Set();
      if (st.allowFire) {
        const fbCount = randInt(1, 2);
        const avail = [];
        for (let l = 0; l < st.lanes; l++) avail.push(l);
        while (fireballLanes.size < fbCount && avail.length > 0) {
          const pickIdx = Math.floor(Math.random() * avail.length);
          const ln = avail.splice(pickIdx, 1)[0];
          fireballLanes.add(ln);
          meteors.push({
            idx: meteors.length,
            lane: ln,
            kind: 'fireball',
            depth: 10 + Math.random() * 24,
          });
        }
      }

      const blastableLanes = [];
      for (let l = 0; l < st.lanes; l++) {
        if (!fireballLanes.has(l)) blastableLanes.push(l);
      }
      if (!blastableLanes.length) blastableLanes.push(correctLane);

      // Place at least 1 blastable meteor across varied lanes (preferring safe/correct coverage)
      const wantNormal = Math.max(2, count - meteors.length);
      for (let i = 0; i < wantNormal; i++) {
        const ln = blastableLanes[(i + Math.floor(Math.random() * blastableLanes.length)) % blastableLanes.length];
        const isIce = Boolean(st.allowIce && Math.random() < 0.36);
        meteors.push({
          idx: meteors.length,
          lane: ln,
          kind: isIce ? 'ice' : 'normal',
          depth: 6 + (i * 8.5) + Math.random() * 4.5,
        });
      }

      list.push({
        qNum,
        stage: st.id,
        lanes: st.lanes,
        speedMult: st.speedMult,
        a,
        b,
        target,
        choices: values,
        correctLane,
        meteors,
      });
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

      const questions = generateMatchQuestions();
      this.room = {
        pin: this.pin,
        mode: this.mode,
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
        shipNum: Number((playerInfo && playerInfo.shipNum) || 2),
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
      this.room.status = 'playing';
      this.room.stage = 1;
      this.room.wave = 1;
      this.room.hostCmd = { type: 'start', ts: Date.now() };
      if (this.mode === 'live') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          status: 'playing',
          stage: 1,
          wave: 1,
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
      this.room.status = 'playing';
      this.room.stage = 1;
      this.room.wave = 1;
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

    async hostFinishMatch() {
      if (!this.room) return;
      this.room.status = 'finished';
      this.room.hostCmd = { type: 'finish', ts: Date.now() };
      if (this.botTimer) {
        clearInterval(this.botTimer);
        this.botTimer = null;
      }
      if (this.mode === 'live' && this.role === 'teacher') {
        await this._fbPatch(`/rooms/${this.pin}`, {
          status: 'finished',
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
      if (!this.room) return;
      const key = `${qNum}_${mIdx}`;
      const d = Math.max(1, Number(dmg) || 1);
      this.room.meteorHits = this.room.meteorHits || {};
      this.room.meteorHits[key] = (this.room.meteorHits[key] || 0) + d;
      if (this.mode === 'live') {
        // Atomic-ish delta flush throttled every 160ms so 50 iPads never storm Firebase
        this.pendingHits[key] = (this.pendingHits[key] || 0) + d;
        if (!this.hitFlushTimer) {
          this.hitFlushTimer = setTimeout(async () => {
            const batch = Object.assign({}, this.pendingHits);
            this.pendingHits = {};
            this.hitFlushTimer = null;
            try {
              const cur = (await this._fbGet(`/rooms/${this.pin}/meteorHits`)) || {};
              const updates = {};
              Object.keys(batch).forEach((k) => {
                updates[k] = (Number(cur[k]) || 0) + batch[k];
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

    _startDemoBotLoop() {
      if (this.botTimer) clearInterval(this.botTimer);
      this.botTimer = setInterval(() => {
        if (!this.room || this.room.status !== 'playing') return;
        const players = this.room.players || {};
        const qNum = this.room.wave || 1;
        const st = getStageForQuestion(qNum);
        const q = this.room.questions && this.room.questions[qNum - 1];
        let changed = false;

        Object.values(players).forEach((p) => {
          if (!p.isBot) return;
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
          // Bots help shoot cooperative rocks!
          if (q && q.meteors && Math.random() < (p.drone ? 0.4 : 0.55)) {
            const blastables = q.meteors.filter((m) => m.kind !== 'fireball');
            if (blastables.length > 0) {
              const target = blastables[Math.floor(Math.random() * blastables.length)];
              const k = `${qNum}_${target.idx}`;
              this.room.meteorHits = this.room.meteorHits || {};
              this.room.meteorHits[k] = (this.room.meteorHits[k] || 0) + 1;
              p.hits = (p.hits || 0) + 1;
              p.score = (p.score || 0) + 25;
            }
          }
          // Rare simulated shield loss -> Support Drone transition so host sees ASSIST badges!
          if (!p.drone && Math.random() < 0.025) {
            p.lives = Math.max(0, (p.lives || 3) - 1);
            if (p.lives <= 0) {
              p.drone = true;
              p.alive = false;
            }
          } else if (!p.drone && Math.random() < 0.14) {
            p.correct = (p.correct || 0) + 1;
            p.score = (p.score || 0) + 100;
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
      const total = list.length;
      const alive = list.filter((p) => !p.drone && p.lives > 0).length;
      const drones = list.filter((p) => p.drone).length;
      const byHouse = { Red: { alive: 0, total: 0, score: 0 }, Blue: { alive: 0, total: 0, score: 0 }, Green: { alive: 0, total: 0, score: 0 }, Yellow: { alive: 0, total: 0, score: 0 } };
      let totalHits = 0;
      list.forEach((p) => {
        const hk = byHouse[p.house] ? p.house : 'Blue';
        byHouse[hk].total++;
        if (!p.drone && p.lives > 0) byHouse[hk].alive++;
        byHouse[hk].score += Number(p.score) || 0;
        totalHits += Number(p.hits) || 0;
      });
      const ranked = list.slice().sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
      return { total, alive, drones, byHouse, totalHits, ranked };
    }

    leave() {
      this._stopStream();
      this.role = null;
      this.pin = '';
      this.room = null;
      this.localBotCounter = 0;
      this.pendingHits = {};
    }
  }

  window.STARWARP_MP = {
    MP_STAGES,
    getStageForQuestion,
    scaleMeteorHp,
    getFirebaseDbUrl,
    setFirebaseDbUrl,
    isLiveConfigured,
    generateMatchQuestions,
    client: new MultiplayerClient(),
  };
})();
