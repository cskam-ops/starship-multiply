/**
 * StarWarp: Multiples Run — Google Sheets & Local Scoreboard Client (v2)
 */
(function () {
  const cfg = window.STARWARP_CONFIG;
  const KEYS = cfg.LOCAL_STORAGE_KEYS;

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
   * Cross-check student grade from Google Sheet roster
   * (Column A = 26-27 academic year, Column B = Student ID like s26007).
   */
  async function lookupStudent(studentId) {
    const cleanId = String(studentId || '').trim();
    if (!cleanId) return { ok: false, found: false };

    const url = getEndpointUrl();
    if (!url || !/^https:\/\/script\.google\.com\//.test(url)) {
      return { ok: true, found: false, source: 'local' };
    }

    try {
      const sep = url.includes('?') ? '&' : '?';
      const query = `${sep}action=lookup&studentId=${encodeURIComponent(cleanId)}&year=${encodeURIComponent(
        cfg.CURRENT_ACADEMIC_YEAR || '26-27'
      )}`;
      const res = await fetch(url + query, { method: 'GET', cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      return {
        ok: Boolean(data && data.ok !== false),
        found: Boolean(data && data.found),
        source: 'sheet',
        studentId: data.studentId || cleanId,
        classValue: data.classValue || '',
        grade: data.grade ? Number(data.grade) : null,
        mode: data.mode === 'standard' ? 'standard' : 'beginner',
        academicYear: data.academicYear || cfg.CURRENT_ACADEMIC_YEAR,
      };
    } catch (err) {
      return { ok: false, found: false, source: 'local', error: err.message || 'network' };
    }
  }

  async function submitScore(entry) {
    const normalized = normalizeRow(entry);
    writeLocalScore(normalized);

    const url = getEndpointUrl();
    if (!url || !/^https:\/\/script\.google\.com\//.test(url)) {
      return {
        ok: true,
        source: 'local',
        message: 'Saved locally (Google Sheet Web App URL not configured yet).',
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
        message: 'Synced to Google Sheet!',
      };
    } catch (err) {
      return {
        ok: false,
        source: 'local',
        message: 'Saved on this iPad (Sheet sync failed: ' + (err.message || 'network') + ').',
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
        const normalized = rows.map(normalizeRow);
        normalized.sort((a, b) => b.score - a.score);
        return {
          ok: true,
          source: 'sheet',
          scores: filterNum ? normalized.filter((r) => r.ship === filterNum) : normalized,
        };
      } catch (err) {
        const fallback = readLocalScores().map(normalizeRow);
        fallback.sort((a, b) => b.score - a.score);
        return {
          ok: false,
          source: 'local',
          error: err.message || 'Unable to load Google Sheet',
          scores: filterNum ? fallback.filter((r) => r.ship === filterNum) : fallback,
        };
      }
    }

    const local = readLocalScores().map(normalizeRow);
    local.sort((a, b) => b.score - a.score);
    return {
      ok: true,
      source: 'local',
      scores: filterNum ? local.filter((r) => r.ship === filterNum) : local,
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

  function getPersonalRecordsByShip(scores, studentId) {
    const byShip = {};
    let playedCount = 0;
    let totalBestScore = 0;
    if (!studentId) return { byShip, playedCount, totalBestScore };

    const target = String(studentId).trim().toLowerCase();
    const combined = (Array.isArray(scores) ? scores : []).concat(
      readLocalScores().map(normalizeRow)
    );

    for (const r of combined) {
      if (String(r.studentId || '').trim().toLowerCase() !== target) continue;
      const sNum = Number(r.ship);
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

    return { byShip, playedCount, totalBestScore };
  }

  window.STARWARP_SHEET = {
    getEndpointUrl,
    setEndpointUrlOverride,
    isLiveSheetConnected,
    lookupStudent,
    submitScore,
    fetchScores,
    getPersonalBest,
    getPersonalRecordsByShip,
  };
})();
