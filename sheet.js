/**
 * Starship Multiply: Galaxy Run — Google Sheets, House Colors & Local Scoreboard Client (v4)
 */
(function () {
  const cfg = window.STARWARP_CONFIG;
  const KEYS = cfg.LOCAL_STORAGE_KEYS;

  // Exact house colors sampled from the school's house color sample image
  // + vivid uiColor tuned for dark Ramp menu number badges
  const HOUSE_ORDER = ['blue', 'green', 'red', 'yellow'];
  const HOUSE_PALETTE = {
    blue: {
      key: 'blue',
      label: 'Blue',
      bg: '#1e099f',
      uiColor: '#60a5fa',
      text: '#ffffff',
      textShadow: '0 1px 2px rgba(0, 0, 0, 0.35)',
      primary: '#2c18c4',
      secondary: '#60a5fa',
      accent: '#e0f2fe',
      glow: '#38bdf8',
      cockpit: '#0b1854',
    },
    green: {
      key: 'green',
      label: 'Green',
      bg: '#13750d',
      uiColor: '#4ade80',
      text: '#ffffff',
      textShadow: '0 1px 2px rgba(0, 0, 0, 0.35)',
      primary: '#168f10',
      secondary: '#6ee7b7',
      accent: '#ecfdf5',
      glow: '#4ade80',
      cockpit: '#052e16',
    },
    red: {
      key: 'red',
      label: 'Red',
      bg: '#a10f0f',
      uiColor: '#f87171',
      text: '#ffffff',
      textShadow: '0 1px 2px rgba(0, 0, 0, 0.35)',
      primary: '#c21414',
      secondary: '#fca5a5',
      accent: '#fef2f2',
      glow: '#fb7185',
      cockpit: '#450a0a',
    },
    yellow: {
      key: 'yellow',
      label: 'Yellow',
      bg: '#dfb400',
      uiColor: '#fde047',
      text: '#ffffff',
      textShadow: '0 1px 2px rgba(0, 0, 0, 0.72), 0 0 5px rgba(92, 58, 0, 0.55)',
      primary: '#e6bc00',
      secondary: '#fef08a',
      accent: '#fefce8',
      glow: '#fde047',
      cockpit: '#422006',
    },
  };

  // Dedicated Royal Purple theme for Teacher accounts (not part of 4-house totals!)
  const TEACHER_THEME = {
    key: 'purple',
    label: 'Purple',
    bg: '#581c87',
    uiColor: '#d8b4fe',
    text: '#ffffff',
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.45)',
    primary: '#6d28d9',
    secondary: '#e879f9',
    accent: '#fef08a',
    glow: '#c084fc',
    cockpit: '#1e0538',
  };

  const SHIP_TIER_MAP = {
    2: 1, 5: 1,
    3: 2, 4: 2, 9: 2,
    6: 3, 7: 3, 8: 3,
    10: 4, // Ultimate Challenge Ship Omega-X
  };

  function joinNums(nums) {
    if (!nums.length) return '';
    const labels = nums.map((n) => `×${n}`);
    if (labels.length === 1) return labels[0];
    if (labels.length === 2) return `${labels[0]} & ${labels[1]}`;
    return `${labels.slice(0, -1).join(', ')} & ${labels[labels.length - 1]}`;
  }

  /**
   * Star-tier unlock progression:
   * - 1★ (#2, #5): always unlocked
   * - 2★ (#3, #4, #9): requires passing ALL 1★ (#2, #5)
   * - 3★ (#6, #7, #8): requires passing ALL 1★ & 2★
   * - Unit X / Challenge (10): requires passing ALL 1★, 2★ & 3★
   * Teachers automatically unlock every ship & Unit X.
   */
  function computeStarUnlockState(passedMap, isTeacher) {
    const p = passedMap || {};
    const unlockedMap = {};
    const reasonMap = {};

    const t1 = [2, 5];
    const t2 = [3, 4, 9];
    const t3 = [6, 7, 8];

    const missing1 = t1.filter((n) => !p[n]);
    const missing2 = t2.filter((n) => !p[n]);
    const missing3 = t3.filter((n) => !p[n]);

    const t1Done = isTeacher || missing1.length === 0;
    const t2Done = isTeacher || (t1Done && missing2.length === 0);
    const t3Done = isTeacher || (t2Done && missing3.length === 0);

    t1.forEach((n) => {
      unlockedMap[n] = true;
      reasonMap[n] = '';
    });
    t2.forEach((n) => {
      unlockedMap[n] = t1Done;
      reasonMap[n] = t1Done ? '' : `Unlock by passing 1★ (${joinNums(missing1)})`;
    });
    t3.forEach((n) => {
      unlockedMap[n] = t2Done;
      reasonMap[n] = t2Done
        ? ''
        : missing1.length > 0
          ? `Unlock by passing 1★ (${joinNums(missing1)}) then 2★`
          : `Unlock by passing 2★ (${joinNums(missing2)})`;
    });
    unlockedMap[10] = t3Done;
    reasonMap[10] = t3Done
      ? ''
      : missing1.length > 0
        ? `Unlock by passing 1★, 2★ & 3★ ships`
        : missing2.length > 0
          ? `Unlock by passing 2★ (${joinNums(missing2)}) then 3★`
          : `Unlock by passing 3★ (${joinNums(missing3)})`;

    return { unlockedMap, reasonMap, tierDone: { 1: t1Done, 2: t2Done, 3: t3Done }, challengeUnlocked: t3Done };
  }

  function adjustHex(hex, factor) {
    const m = /^#([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
    const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  function resolveHouse(rawHouse) {
    const raw = String(rawHouse || '').trim();
    if (!raw) return null;
    const s = raw.toLowerCase();

    if (s.includes('blue') || s.includes('藍') || s === 'b') return HOUSE_PALETTE.blue;
    if (s.includes('green') || s.includes('綠') || s === 'g') return HOUSE_PALETTE.green;
    if (s.includes('red') || s.includes('紅') || s === 'r') return HOUSE_PALETTE.red;
    if (s.includes('yellow') || s.includes('gold') || s.includes('amber') || s.includes('黃') || s === 'y') {
      return HOUSE_PALETTE.yellow;
    }

    const extras = {
      purple: { bg: '#6b21a8', uiColor: '#c084fc', label: 'Purple' },
      violet: { bg: '#6d28d9', uiColor: '#a78bfa', label: 'Violet' },
      orange: { bg: '#c2410c', uiColor: '#fb923c', label: 'Orange' },
      pink: { bg: '#be185d', uiColor: '#f472b6', label: 'Pink' },
      cyan: { bg: '#0e7490', uiColor: '#22d3ee', label: 'Cyan' },
    };
    for (const k of Object.keys(extras)) {
      if (s.includes(k)) {
        const bg = extras[k].bg;
        return {
          key: k,
          label: raw,
          bg,
          uiColor: extras[k].uiColor,
          text: '#ffffff',
          textShadow: '0 1px 2px rgba(0, 0, 0, 0.4)',
          primary: adjustHex(bg, 1.15),
          secondary: adjustHex(bg, 1.55),
          accent: '#f8fafc',
          glow: adjustHex(bg, 1.7),
          cockpit: adjustHex(bg, 0.42),
        };
      }
    }

    if (/^#[0-9a-f]{6}$/i.test(raw)) {
      const hex = raw.toLowerCase();
      return {
        key: hex,
        label: raw.toUpperCase(),
        bg: hex,
        uiColor: adjustHex(hex, 1.45),
        text: '#ffffff',
        textShadow: '0 1px 3px rgba(0, 0, 0, 0.45)',
        primary: adjustHex(hex, 1.18),
        secondary: adjustHex(hex, 1.55),
        accent: '#f8fafc',
        glow: adjustHex(hex, 1.75),
        cockpit: adjustHex(hex, 0.4),
      };
    }

    return null;
  }

  const CHALLENGE_SHIP_ID = 10;

  function isTeacherId(id) {
    return String(id || '').trim().toLowerCase().includes('teacher');
  }

  function isCadetId(id) {
    return String(id || '').trim().toLowerCase().includes('cadet');
  }

  function isUnrankedId(id) {
    return isTeacherId(id) || isCadetId(id);
  }

  /**
   * Accumulate house totals counting ONLY EACH student's BEST score per ship (#2–#9 + Challenge #10).
   * Teacher and Cadet test accounts are always excluded.
   */
  function computeHouseTotals(scores) {
    const totals = { blue: 0, green: 0, red: 0, yellow: 0 };
    if (!Array.isArray(scores)) return totals;
    const bestPerStudentShip = {};
    for (const r of scores) {
      const sidKey = String(r.studentId || '').trim().toLowerCase();
      if (!sidKey || isUnrankedId(sidKey)) continue;
      const ship = Number(r.ship || 0);
      const sc = Number(r.score || 0);
      const validShip = (ship >= 2 && ship <= 9) || ship === CHALLENGE_SHIP_ID;
      if (!validShip || !isFinite(sc) || sc <= 0) continue;
      const key = `${sidKey}|${ship}`;
      if (!bestPerStudentShip[key] || sc > bestPerStudentShip[key].score) {
        bestPerStudentShip[key] = { house: r.house, score: Math.round(sc) };
      }
    }
    for (const key of Object.keys(bestPerStudentShip)) {
      const item = bestPerStudentShip[key];
      const h = resolveHouse(item.house);
      if (h) {
        totals[h.key] = (totals[h.key] || 0) + item.score;
      }
    }
    return totals;
  }

  /**
   * Keep ONLY each student's single best score from a filtered score array (no duplicates!).
   */
  function dedupeBestPerStudent(rows) {
    const byStudent = {};
    if (!Array.isArray(rows)) return [];
    for (const r of rows) {
      const key = String(r.studentId || '').trim().toLowerCase();
      if (!key) continue;
      const sc = Number(r.score || 0);
      if (!byStudent[key] || sc > Number(byStudent[key].score || 0)) {
        byStudent[key] = r;
      }
    }
    return Object.values(byStudent).sort((a, b) => Number(b.score || 0) - Number(a.score || 0));
  }

  function getEndpointUrl() {
    try {
      const override = (localStorage.getItem(KEYS.SHEET_URL_OVERRIDE) || '').trim();
      if (override) return override;
    } catch (e) {}
    return (cfg.SHEET_WEB_APP_URL || '').trim();
  }

  function setEndpointUrlOverride(url) {
    try {
      const clean = (url || '').trim();
      if (clean) localStorage.setItem(KEYS.SHEET_URL_OVERRIDE, clean);
      else localStorage.removeItem(KEYS.SHEET_URL_OVERRIDE);
    } catch (e) {}
  }

  function isLiveSheetConnected() {
    const url = getEndpointUrl();
    return Boolean(url && /^https:\/\/script\.google\.com\//.test(url));
  }

  function readLocalScores() {
    try {
      const raw = localStorage.getItem(KEYS.SCORES);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeLocalScore(entry) {
    try {
      const list = readLocalScores();
      list.push(entry);
      list.sort((a, b) => Number(b.score || 0) - Number(a.score || 0));
      localStorage.setItem(KEYS.SCORES, JSON.stringify(list.slice(0, 120)));
    } catch (e) {}
  }

  function normalizeRow(row) {
    return {
      studentId: String(row.studentId || row.StudentID || row.student_id || 'guest').trim(),
      studentName: String(row.studentName || row.StudentName || row.name || '').trim(),
      classValue: String(row.classValue || row.classNo || row.Class || '').trim(),
      house: String(row.house || row.House || row.houseColor || '').trim(),
      ship: Number(row.ship || row.Ship || 2),
      score: Number(row.score || row.Score || 0),
      maxMultiple: String(row.maxMultiple || row.MaxMultiple || '-'),
      correctCount: Number(row.correctCount || row.CorrectCount || 0),
      bestStreak: Number(row.bestStreak || row.BestStreak || 0),
      accuracy: Number(row.accuracy !== undefined ? row.accuracy : row.Accuracy || 0),
      durationSec: Number(row.durationSec || row.DurationSec || 0),
      meteorsBlasted: Number(row.meteorsBlasted || row.MeteorsBlasted || 0),
      sectorReached: Number(row.sectorReached || row.Sector || 1),
      gradeMode: String(row.gradeMode || row.GradeMode || ''),
      timestamp: row.timestamp || row.Timestamp || new Date().toISOString(),
    };
  }

  /**
   * Verify student login via Column G password against Year 26-27 roster!
   * Returns StudentID, Name, Current Class&No., Grade Mode, and House Color.
   */
  async function lookupByPassword(password) {
    const cleanPw = String(password || '').trim();
    if (!cleanPw) return { ok: false, found: false };

    const url = getEndpointUrl();
    if (!url || !/^https:\/\/script\.google\.com\//.test(url)) {
      return { ok: true, found: false, source: 'local' };
    }

    try {
      const sep = url.includes('?') ? '&' : '?';
      const query = `${sep}action=lookup&password=${encodeURIComponent(cleanPw)}&year=${encodeURIComponent(
        cfg.CURRENT_ACADEMIC_YEAR || '2627'
      )}`;
      const res = await fetch(url + query, { method: 'GET', cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      return {
        ok: Boolean(data && data.ok !== false),
        found: Boolean(data && data.found),
        source: 'sheet',
        studentId: data.studentId || '',
        studentName: String(data.studentName || '').trim(),
        house: String(data.house || '').trim(),
        classValue: String(data.classValue || '').trim(),
        grade: data.grade ? Number(data.grade) : null,
        mode: data.mode === 'standard' ? 'standard' : 'beginner',
        academicYear: data.academicYear || cfg.CURRENT_ACADEMIC_YEAR,
        shipPBs: data.shipPBs && typeof data.shipPBs === 'object' ? data.shipPBs : {},
        passedShips: data.passedShips && typeof data.passedShips === 'object' ? data.passedShips : {},
        challengeUnlocked: Boolean(data.challengeUnlocked || isTeacherId(data.studentId) || data.isTeacher),
        isTeacher: Boolean(data.isTeacher || isTeacherId(data.studentId)),
      };
    } catch (err) {
      return { ok: false, found: false, source: 'local', error: err.message || 'network' };
    }
  }

  async function submitScore(entry) {
    const normalized = normalizeRow(entry);
    if (isTeacherId(normalized.studentId)) {
      return {
        ok: true,
        source: 'teacher',
        message: 'Teacher Mode · Score not recorded on leaderboard.',
      };
    }
    if (isCadetId(normalized.studentId)) {
      return {
        ok: true,
        source: 'cadet',
        message: 'Cadet Test Mode · Score not recorded on leaderboard.',
      };
    }
    writeLocalScore(normalized);

    const url = getEndpointUrl();
    if (!url || !/^https:\/\/script\.google\.com\//.test(url)) {
      return {
        ok: true,
        source: 'local',
        message: 'Saved locally (Command uplink offline).',
      };
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(normalized),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json().catch(() => ({ ok: true }));
      return {
        ok: data && data.ok !== false,
        source: 'sheet',
        message: 'Synced to Starfleet Leaderboard!',
      };
    } catch (err) {
      return {
        ok: false,
        source: 'local',
        message: 'Saved on this iPad (Sync pending: ' + (err.message || 'network') + ').',
      };
    }
  }

  async function fetchScores(shipFilter) {
    const filterNum = shipFilter && shipFilter !== 'all' ? Number(shipFilter) : null;
    const url = getEndpointUrl();

    if (url && /^https:\/\/script\.google\.com\//.test(url)) {
      try {
        const sep = url.includes('?') ? '&' : '?';
        const query = filterNum ? `${sep}ship=${encodeURIComponent(filterNum)}` : '';
        const res = await fetch(url + query, { method: 'GET', cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const rows = Array.isArray(data) ? data : data.scores || [];
        const hadUnranked = rows.some((r) => isUnrankedId(r.studentId || r.StudentID || r.student_id));
        const normalized = rows.map(normalizeRow).filter((r) => !isUnrankedId(r.studentId));
        normalized.sort((a, b) => b.score - a.score);
        // Always compute best-per-(student, multiplicand) houseTotals and exclude Teacher/Cadet accounts!
        const houseTotals =
          !hadUnranked && data && data.houseTotals && typeof data.houseTotals === 'object'
            ? data.houseTotals
            : computeHouseTotals(normalized);
        return {
          ok: true,
          source: 'sheet',
          scores: filterNum ? normalized.filter((r) => r.ship === filterNum) : normalized,
          houseTotals,
          passedByStudent:
            data && data.passedByStudent && typeof data.passedByStudent === 'object'
              ? data.passedByStudent
              : {},
        };
      } catch (err) {
        const fallback = readLocalScores()
          .map(normalizeRow)
          .filter((r) => !isUnrankedId(r.studentId));
        fallback.sort((a, b) => b.score - a.score);
        return {
          ok: false,
          source: 'local',
          error: err.message || 'Unable to reach Starfleet Command',
          scores: filterNum ? fallback.filter((r) => r.ship === filterNum) : fallback,
          houseTotals: computeHouseTotals(fallback),
          passedByStudent: {},
        };
      }
    }

    const local = readLocalScores()
      .map(normalizeRow)
      .filter((r) => !isUnrankedId(r.studentId));
    local.sort((a, b) => b.score - a.score);
    return {
      ok: true,
      source: 'local',
      scores: filterNum ? local.filter((r) => r.ship === filterNum) : local,
      houseTotals: computeHouseTotals(local),
      passedByStudent: {},
    };
  }

  function getPersonalBest(scores, studentId) {
    if (!studentId) return null;
    const target = String(studentId).trim().toLowerCase();
    let best = null;
    for (const r of scores) {
      if (String(r.studentId).trim().toLowerCase() === target) {
        if (!best || r.score > best.score) best = r;
      }
    }
    return best;
  }

  /**
   * Computes which ships (#2–#9) a student has passed (correctCount >= 10, i.e., finished G1 Azure Nebula),
   * merging server-side passedShips (which also includes Col H–O manual PASS/✓ overrides).
   */
  function computePassedShips(scores, studentId, serverPassedShips) {
    const passed = {};
    for (let s = 2; s <= 9; s++) {
      passed[s] = Boolean(serverPassedShips && serverPassedShips[s]);
    }
    const target = String(studentId || '').trim().toLowerCase();
    if (target) {
      const combined = (Array.isArray(scores) ? scores : []).concat(
        readLocalScores().map(normalizeRow)
      );
      for (const r of combined) {
        if (String(r.studentId || '').trim().toLowerCase() !== target) continue;
        const sNum = Number(r.ship);
        const cc = Number(r.correctCount || 0);
        if (sNum >= 2 && sNum <= 9 && cc >= 10) {
          passed[sNum] = true;
        }
      }
    }
    let passedCount = 0;
    const missing = [];
    for (let s = 2; s <= 9; s++) {
      if (passed[s]) passedCount += 1;
      else missing.push(s);
    }
    return {
      passed,
      passedCount,
      missing,
      challengeUnlocked: passedCount === 8,
    };
  }

  function getPersonalRecordsByShip(scores, studentId) {
    const byShip = {};
    let challengeBest = null;
    let playedCount = 0;
    let totalBestScore = 0;
    if (!studentId) return { byShip, challengeBest, playedCount, totalBestScore };

    const target = String(studentId).trim().toLowerCase();
    const combined = (Array.isArray(scores) ? scores : []).concat(
      readLocalScores().map(normalizeRow)
    );

    for (const r of combined) {
      if (String(r.studentId || '').trim().toLowerCase() !== target) continue;
      const sNum = Number(r.ship);
      if (sNum === CHALLENGE_SHIP_ID) {
        if (!challengeBest || Number(r.score || 0) > Number(challengeBest.score || 0)) {
          challengeBest = r;
        }
        continue;
      }
      if (sNum < 2 || sNum > 9) continue;
      if (!byShip[sNum] || Number(r.score || 0) > Number(byShip[sNum].score || 0)) {
        byShip[sNum] = r;
      }
    }

    for (let s = 2; s <= 9; s++) {
      if (byShip[s]) {
        playedCount += 1;
        totalBestScore += Number(byShip[s].score || 0);
      }
    }

    return { byShip, challengeBest, playedCount, totalBestScore };
  }

  window.STARWARP_SHEET = {
    CHALLENGE_SHIP_ID,
    isTeacherId,
    isCadetId,
    isUnrankedId,
    TEACHER_THEME,
    SHIP_TIER_MAP,
    computeStarUnlockState,
    HOUSE_ORDER,
    HOUSE_PALETTE,
    resolveHouse,
    computeHouseTotals,
    dedupeBestPerStudent,
    computePassedShips,
    getEndpointUrl,
    setEndpointUrlOverride,
    isLiveSheetConnected,
    lookupByPassword,
    lookupStudent: lookupByPassword, // alias for backwards compatibility
    submitScore,
    fetchScores,
    getPersonalBest,
    getPersonalRecordsByShip,
  };
})();
