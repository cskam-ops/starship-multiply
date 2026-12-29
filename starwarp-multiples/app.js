/**
 * StarWarp: Multiples Run — UI Controller & Input Binding (v2)
 */
(function () {
  const cfg = window.STARWARP_CONFIG;
  const KEYS = cfg.LOCAL_STORAGE_KEYS;
  const ships = window.STARWARP_SHIPS.DEFS;
  const audio = window.STARWARP_AUDIO;
  const sheet = window.STARWARP_SHEET;

  const el = {
    canvas: document.getElementById('gameCanvas'),
    hitFlash: document.getElementById('hitFlash'),
    warpFlash: document.getElementById('warpFlash'),
    feedbackToast: document.getElementById('feedbackToast'),
    hangarScreen: document.getElementById('hangarScreen'),
    hudScreen: document.getElementById('hudScreen'),
    shipGrid: document.getElementById('shipGrid'),
    shipDot: document.getElementById('shipDot'),
    shipTitle: document.getElementById('shipTitle'),
    shipRole: document.getElementById('shipRole'),
    modeBeginnerBtn: document.getElementById('modeBeginnerBtn'),
    modeStandardBtn: document.getElementById('modeStandardBtn'),
    gradeCheckBadge: document.getElementById('gradeCheckBadge'),
    studentIdInput: document.getElementById('studentIdInput'),
    loginError: document.getElementById('loginError'),
    launchBtn: document.getElementById('launchBtn'),
    openBoardBtn: document.getElementById('openBoardBtn'),
    bgmBtnHangar: document.getElementById('bgmBtnHangar'),
    bgmBtnHud: document.getElementById('bgmBtnHud'),
    muteBtnHangar: document.getElementById('muteBtnHangar'),
    muteBtnHud: document.getElementById('muteBtnHud'),
    exitBtn: document.getElementById('exitBtn'),
    shieldBar: document.getElementById('shieldBar'),
    hudScore: document.getElementById('hudScore'),
    streakPill: document.getElementById('streakPill'),
    hudStreak: document.getElementById('hudStreak'),
    hudMissionLabel: document.getElementById('hudMissionLabel'),
    hudEquation: document.getElementById('hudEquation'),
    hudPrev: document.getElementById('hudPrev'),
    hudSector: document.getElementById('hudSector'),
    hudModeBadge: document.getElementById('hudModeBadge'),
    leftBtn: document.getElementById('leftBtn'),
    rightBtn: document.getElementById('rightBtn'),
    fireBtn: document.getElementById('fireBtn'),
    controlHint: document.getElementById('controlHint'),
    gameOverModal: document.getElementById('gameOverModal'),
    goShipBadge: document.getElementById('goShipBadge'),
    goPlayerLabel: document.getElementById('goPlayerLabel'),
    goScore: document.getElementById('goScore'),
    goMaxMult: document.getElementById('goMaxMult'),
    goCorrect: document.getElementById('goCorrect'),
    goMeteors: document.getElementById('goMeteors'),
    goStreak: document.getElementById('goStreak'),
    goAccuracy: document.getElementById('goAccuracy'),
    goSector: document.getElementById('goSector'),
    syncStatusPill: document.getElementById('syncStatusPill'),
    playAgainBtn: document.getElementById('playAgainBtn'),
    changeShipBtn: document.getElementById('changeShipBtn'),
    goBoardBtn: document.getElementById('goBoardBtn'),
    boardModal: document.getElementById('boardModal'),
    boardSourceBadge: document.getElementById('boardSourceBadge'),
    boardFilters: document.getElementById('boardFilters'),
    pbBanner: document.getElementById('pbBanner'),
    pbId: document.getElementById('pbId'),
    pbScore: document.getElementById('pbScore'),
    pbDetail: document.getElementById('pbDetail'),
    boardBody: document.getElementById('boardBody'),
    refreshBoardBtn: document.getElementById('refreshBoardBtn'),
    closeBoardBtn: document.getElementById('closeBoardBtn'),
    sheetUrlInput: document.getElementById('sheetUrlInput'),
    saveSheetUrlBtn: document.getElementById('saveSheetUrlBtn'),
  };

  let currentShipNum = 2;
  let currentGradeMode = 'beginner';
  let currentGradeLabel = 'P1–P3';
  let boardFilter = 'all';
  let toastTimer = null;
  let lookupSeq = 0;

  try {
    const savedId = localStorage.getItem(KEYS.STUDENT_ID);
    if (savedId) el.studentIdInput.value = savedId;
    const savedShip = Number(localStorage.getItem(KEYS.SELECTED_SHIP));
    if (savedShip >= 2 && savedShip <= 9) currentShipNum = savedShip;
    const savedMode = localStorage.getItem(KEYS.GRADE_MODE);
    if (savedMode === 'standard' || savedMode === 'beginner') currentGradeMode = savedMode;
  } catch (e) {}

  el.sheetUrlInput.value = sheet.getEndpointUrl();

  const engine = new window.StarWarpEngine(el.canvas, {
    onHudUpdate: renderHud,
    onFeedback: showFeedback,
    onWarpFlash: triggerWarpFlash,
    onGameOver: handleGameOver,
  });

  function updateAudioIcons() {
    const sfxIcon = audio.muted ? '🔇' : '🔊';
    el.muteBtnHangar.textContent = sfxIcon;
    el.muteBtnHud.textContent = sfxIcon;
    el.muteBtnHangar.classList.toggle('muted-off', audio.muted);
    el.muteBtnHud.classList.toggle('muted-off', audio.muted);

    const bgmIcon = audio.bgmMuted ? '🎵' : '🎶';
    el.bgmBtnHangar.textContent = bgmIcon;
    el.bgmBtnHud.textContent = bgmIcon;
    el.bgmBtnHangar.classList.toggle('muted-off', audio.bgmMuted);
    el.bgmBtnHud.classList.toggle('muted-off', audio.bgmMuted);
  }

  function showScreen(name) {
    el.hangarScreen.classList.toggle('active', name === 'hangar');
    el.hudScreen.classList.toggle('active', name === 'playing');
  }

  function setGradeMode(mode, label, badgeText, foundInSheet) {
    currentGradeMode = mode === 'standard' ? 'standard' : 'beginner';
    currentGradeLabel = label || (currentGradeMode === 'beginner' ? 'P1–P3' : 'P4–P6');
    engine.setGradeMode(currentGradeMode, currentGradeLabel);

    el.modeBeginnerBtn.classList.toggle('active', currentGradeMode === 'beginner');
    el.modeStandardBtn.classList.toggle('active', currentGradeMode === 'standard');
    try {
      localStorage.setItem(KEYS.GRADE_MODE, currentGradeMode);
    } catch (e) {}

    if (badgeText) {
      el.gradeCheckBadge.textContent = badgeText;
      el.gradeCheckBadge.classList.toggle('found', Boolean(foundInSheet));
    }
  }

  async function runRosterLookup(studentId) {
    const clean = (studentId || '').trim();
    if (!clean) {
      el.gradeCheckBadge.textContent = 'Auto-checks Year 26–27 Sheet';
      el.gradeCheckBadge.classList.remove('found');
      return;
    }
    if (!sheet.isLiveSheetConnected()) {
      el.gradeCheckBadge.textContent = 'Manual mode (Sheet URL not set)';
      el.gradeCheckBadge.classList.remove('found');
      return;
    }

    const seq = ++lookupSeq;
    el.gradeCheckBadge.textContent = 'Checking grade...';
    el.gradeCheckBadge.classList.remove('found');

    const res = await sheet.lookupStudent(clean);
    if (seq !== lookupSeq) return; // stale response

    if (res.found && res.grade) {
      const modeName = res.mode === 'standard' ? 'Standard' : 'Beginner';
      setGradeMode(
        res.mode,
        `P${res.grade}`,
        `Matched: P${res.grade} · ${modeName} (${res.academicYear})`,
        true
      );
    } else if (res.source === 'sheet' && res.ok) {
      el.gradeCheckBadge.textContent = `ID not in 26–27 roster (manual mode)`;
      el.gradeCheckBadge.classList.remove('found');
    } else {
      el.gradeCheckBadge.textContent = `Offline · using selected mode`;
      el.gradeCheckBadge.classList.remove('found');
    }
  }

  function selectShip(num) {
    currentShipNum = num;
    engine.setShip(num);
    try {
      localStorage.setItem(KEYS.SELECTED_SHIP, String(num));
    } catch (e) {}

    const def = ships.find((s) => s.num === num) || ships[0];
    el.shipDot.style.background = def.glow;
    el.shipDot.style.boxShadow = `0 0 10px ${def.glow}`;
    el.shipTitle.textContent = `#${def.num} ${def.name}`;
    el.shipRole.textContent = `${def.role} · Multiples of ${def.num}`;

    el.shipGrid.querySelectorAll('.ship-chip').forEach((btn) => {
      btn.classList.toggle('selected', Number(btn.dataset.ship) === num);
    });
  }

  function buildShipGrid() {
    el.shipGrid.innerHTML = '';
    ships.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ship-chip';
      btn.dataset.ship = String(s.num);
      btn.style.setProperty('--ship-color', s.glow);
      btn.innerHTML = `
        <span class="num" style="color:${s.glow};">${s.num}</span>
        <span class="mini-name">${s.name}</span>
      `;
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        selectShip(s.num);
      });
      el.shipGrid.appendChild(btn);
    });
  }

  function buildBoardFilters() {
    el.boardFilters.innerHTML = '';
    const items = [{ value: 'all', label: 'All Ships' }].concat(
      ships.map((s) => ({ value: String(s.num), label: `#${s.num} ${s.name}` }))
    );
    items.forEach((item) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'filter-chip' + (boardFilter === item.value ? ' active' : '');
      chip.dataset.filter = item.value;
      chip.textContent = item.label;
      chip.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        boardFilter = item.value;
        el.boardFilters.querySelectorAll('.filter-chip').forEach((c) => {
          c.classList.toggle('active', c.dataset.filter === boardFilter);
        });
        loadScoreboard();
      });
      el.boardFilters.appendChild(chip);
    });
  }

  function renderHud(data) {
    el.hudScore.textContent = data.score.toLocaleString();
    el.hudSector.textContent = `G${data.sector} · ${data.sectorName.split(' ')[0].toUpperCase()}`;
    el.hudModeBadge.textContent =
      data.gradeMode === 'beginner' ? `${data.gradeLabel} · BEG` : `${data.gradeLabel} · STD`;

    // Beginner (P1-P3) keeps "7 × 3 = ?"; Standard (P4-P6) uses "Multiples of 7" without formula!
    if (data.gradeMode === 'beginner') {
      el.hudMissionLabel.textContent = 'Enter Next Multiple';
      el.hudEquation.textContent = `${data.base} × ${data.step} = ?`;
      el.hudPrev.textContent =
        data.prevMultiple > 0
          ? `Previous multiple: ${data.prevMultiple}`
          : `Find the first multiple of ${data.base}`;
    } else {
      el.hudMissionLabel.textContent = 'Galaxy Mission';
      el.hudEquation.textContent = `Multiples of ${data.base}`;
      el.hudPrev.textContent =
        data.prevMultiple > 0
          ? `Last entered: ${data.prevMultiple} · Next!`
          : `Start with the smallest multiple`;
    }

    if (data.streak >= 2) {
      el.streakPill.style.display = 'inline-flex';
      el.hudStreak.textContent = `${data.streak}×`;
    } else {
      el.streakPill.style.display = 'none';
    }

    el.shieldBar.innerHTML = '';
    for (let i = 0; i < data.maxLives; i++) {
      const pip = document.createElement('span');
      pip.className = 'shield-pip' + (i >= data.lives ? ' lost' : '');
      pip.textContent = '◆';
      el.shieldBar.appendChild(pip);
    }
  }

  function triggerWarpFlash(colorHex) {
    if (colorHex === 0xf97316) {
      el.warpFlash.style.background =
        'radial-gradient(circle, rgba(255,247,237,0.82) 0%, rgba(249,115,22,0.5) 40%, rgba(190,18,60,0) 78%)';
    } else {
      el.warpFlash.style.background =
        'radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(52,211,153,0.48) 38%, rgba(14,165,233,0) 76%)';
    }
    el.warpFlash.classList.add('show');
    setTimeout(() => el.warpFlash.classList.remove('show'), 95);
  }

  function showFeedback(fb) {
    clearTimeout(toastTimer);
    el.feedbackToast.className = '';
    el.feedbackToast.textContent = fb.text;
    void el.feedbackToast.offsetWidth;
    el.feedbackToast.className = `show ${fb.type}`;

    if (fb.type === 'wrong') {
      el.hitFlash.classList.add('show');
      setTimeout(() => el.hitFlash.classList.remove('show'), 240);
    }

    const duration = fb.type === 'sector' ? 1900 : fb.type === 'wrong' ? 1450 : fb.type === 'blast' ? 680 : 950;
    toastTimer = setTimeout(() => {
      el.feedbackToast.classList.remove('show');
    }, duration);
  }

  function getCleanStudentId() {
    return (el.studentIdInput.value || '').trim();
  }

  async function startMission() {
    audio.unlock();
    const id = getCleanStudentId();
    if (!id) {
      el.loginError.textContent = 'Please enter your Student ID (e.g. s26007).';
      el.studentIdInput.focus();
      return;
    }
    el.loginError.textContent = '';
    el.studentIdInput.value = id;
    try {
      localStorage.setItem(KEYS.STUDENT_ID, id);
    } catch (e) {}

    // If connected to Google Sheet, quickly verify grade before launching
    if (sheet.isLiveSheetConnected()) {
      el.launchBtn.disabled = true;
      el.launchBtn.textContent = 'CHECKING...';
      try {
        await Promise.race([
          runRosterLookup(id),
          new Promise((resolve) => setTimeout(resolve, 2500)),
        ]);
      } finally {
        el.launchBtn.disabled = false;
        el.launchBtn.textContent = 'LAUNCH ▶';
      }
    }

    el.gameOverModal.classList.remove('active');
    el.boardModal.classList.remove('active');
    showScreen('playing');
    if (el.controlHint) {
      el.controlHint.classList.remove('fade-out');
      clearTimeout(window.__starwarpHintTimer);
      window.__starwarpHintTimer = setTimeout(() => el.controlHint.classList.add('fade-out'), 5000);
    }
    audio.playLaunch();
    engine.startGame();
  }

  async function handleGameOver(summary) {
    const studentId = getCleanStudentId() || 'guest';
    const def = ships.find((s) => s.num === summary.ship) || ships[0];

    el.goShipBadge.textContent = `#${def.num} ${def.name}`;
    el.goPlayerLabel.textContent = `Pilot ${studentId} · ${currentGradeLabel}`;
    el.goScore.textContent = summary.score.toLocaleString();
    el.goMaxMult.textContent = summary.maxMultiple;
    el.goCorrect.textContent = String(summary.correctCount);
    el.goMeteors.textContent = String(summary.meteorsBlasted || 0);
    el.goStreak.textContent = `${summary.bestStreak}×`;
    el.goAccuracy.textContent = `${summary.accuracy}%`;
    el.goSector.textContent = `Galaxy ${summary.sectorReached || 1}`;
    el.syncStatusPill.className = 'sync-pill';
    el.syncStatusPill.textContent = 'Saving score...';
    el.gameOverModal.classList.add('active');

    const payload = {
      studentId,
      ship: summary.ship,
      score: summary.score,
      maxMultiple: summary.maxMultiple,
      correctCount: summary.correctCount,
      bestStreak: summary.bestStreak,
      accuracy: summary.accuracy,
      durationSec: summary.durationSec,
      meteorsBlasted: summary.meteorsBlasted || 0,
      sectorReached: summary.sectorReached || 1,
      gradeMode: summary.gradeMode || currentGradeMode,
      timestamp: new Date().toISOString(),
    };

    const result = await sheet.submitScore(payload);
    if (result.source === 'sheet') {
      el.syncStatusPill.className = 'sync-pill live';
      el.syncStatusPill.textContent = result.message;
    } else if (result.ok) {
      el.syncStatusPill.className = 'sync-pill';
      el.syncStatusPill.textContent = result.message;
    } else {
      el.syncStatusPill.className = 'sync-pill warn';
      el.syncStatusPill.textContent = result.message;
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  async function loadScoreboard() {
    el.boardBody.innerHTML = '<tr><td colspan="7" class="empty-state">Loading scores...</td></tr>';
    const res = await sheet.fetchScores(boardFilter);

    if (res.source === 'sheet') {
      el.boardSourceBadge.className = 'sync-pill live';
      el.boardSourceBadge.textContent = 'Google Sheet Live';
    } else {
      el.boardSourceBadge.className = res.ok ? 'sync-pill' : 'sync-pill warn';
      el.boardSourceBadge.textContent = res.ok ? 'Local Storage' : 'Offline Fallback';
    }

    const currentId = getCleanStudentId();
    const pb = sheet.getPersonalBest(res.scores, currentId);
    if (pb && currentId) {
      el.pbBanner.style.display = 'flex';
      el.pbId.textContent = currentId;
      el.pbScore.textContent = pb.score.toLocaleString();
      el.pbDetail.textContent = `Ship #${pb.ship} · ${pb.maxMultiple}`;
    } else {
      el.pbBanner.style.display = 'none';
    }

    if (!res.scores.length) {
      el.boardBody.innerHTML =
        '<tr><td colspan="7" class="empty-state">No scores yet. Launch a mission to claim Rank #1!</td></tr>';
      return;
    }

    const rowsHtml = res.scores
      .slice(0, 50)
      .map((r, i) => {
        const rank = i + 1;
        const rankCls = rank <= 3 ? ` r${rank}` : '';
        const isMe =
          currentId &&
          String(r.studentId).trim().toLowerCase() === currentId.toLowerCase();
        const shipDef = ships.find((s) => s.num === Number(r.ship));
        const shipLabel = shipDef ? `#${shipDef.num} ${shipDef.name}` : `#${r.ship}`;
        return `
          <tr class="${isMe ? 'me-row' : ''}">
            <td><span class="rank-badge${rankCls}">${rank}</span></td>
            <td>${escapeHtml(r.studentId)}</td>
            <td style="color:${shipDef ? shipDef.glow : '#e0f2fe'};font-weight:700;">${escapeHtml(shipLabel)}</td>
            <td><strong>${Number(r.score).toLocaleString()}</strong></td>
            <td>${escapeHtml(r.maxMultiple)}</td>
            <td>${Number(r.bestStreak)}×</td>
            <td>${Number(r.accuracy)}%</td>
          </tr>
        `;
      })
      .join('');

    el.boardBody.innerHTML = rowsHtml;
  }

  function openScoreboard() {
    audio.unlock();
    audio.playTap();
    el.boardModal.classList.add('active');
    loadScoreboard();
  }

  function bindControls() {
    el.launchBtn.addEventListener('click', startMission);
    el.studentIdInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        el.studentIdInput.blur();
        startMission();
      }
    });
    el.studentIdInput.addEventListener('blur', () => runRosterLookup(getCleanStudentId()));

    el.modeBeginnerBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      setGradeMode('beginner', 'P1–P3', 'Manual: P1–P3 Beginner (20% slower)', false);
    });
    el.modeStandardBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      setGradeMode('standard', 'P4–P6', 'Manual: P4–P6 Standard', false);
    });

    [el.muteBtnHangar, el.muteBtnHud].forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.toggleMute();
        updateAudioIcons();
      });
    });

    [el.bgmBtnHangar, el.bgmBtnHud].forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.toggleBgm();
        updateAudioIcons();
      });
    });

    el.exitBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      engine.setMode('hangar');
      showScreen('hangar');
    });

    el.playAgainBtn.addEventListener('click', startMission);
    el.changeShipBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      el.gameOverModal.classList.remove('active');
      engine.setMode('hangar');
      showScreen('hangar');
    });

    el.openBoardBtn.addEventListener('click', openScoreboard);
    el.goBoardBtn.addEventListener('click', openScoreboard);
    el.refreshBoardBtn.addEventListener('click', () => {
      audio.playTap();
      loadScoreboard();
    });
    el.closeBoardBtn.addEventListener('click', () => {
      audio.playTap();
      el.boardModal.classList.remove('active');
    });

    el.saveSheetUrlBtn.addEventListener('click', async () => {
      sheet.setEndpointUrlOverride(el.sheetUrlInput.value);
      await loadScoreboard();
      runRosterLookup(getCleanStudentId());
    });

    // Instant thumb steering
    const bindSteerBtn = (btn, dir) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        audio.unlock();
        btn.classList.add('pressed');
        engine.moveLane(dir);
        setTimeout(() => btn.classList.remove('pressed'), 120);
      });
    };
    bindSteerBtn(el.leftBtn, -1);
    bindSteerBtn(el.rightBtn, 1);

    // Ergonomic FIRE button with hold-to-rapid-fire on iPad
    let fireInterval = null;
    const stopFire = () => {
      el.fireBtn.classList.remove('pressed');
      if (fireInterval) {
        clearInterval(fireInterval);
        fireInterval = null;
      }
    };
    el.fireBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      audio.unlock();
      el.fireBtn.classList.add('pressed');
      engine.fireLaser();
      if (!fireInterval) {
        fireInterval = setInterval(() => engine.fireLaser(), 180);
      }
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((evt) => {
      el.fireBtn.addEventListener(evt, stopFire);
    });

    // Swipe left/right AND tap lane on canvas
    let startX = null;
    let startY = null;
    let didSwipe = false;

    el.canvas.addEventListener('pointerdown', (e) => {
      if (engine.mode !== 'playing') return;
      audio.unlock();
      startX = e.clientX;
      startY = e.clientY;
      didSwipe = false;
    });

    el.canvas.addEventListener('pointermove', (e) => {
      if (engine.mode !== 'playing' || startX === null) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!didSwipe && Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
        didSwipe = true;
        engine.moveLane(dx > 0 ? 1 : -1);
        startX = e.clientX;
      }
    });

    el.canvas.addEventListener('pointerup', (e) => {
      if (engine.mode !== 'playing' || startX === null) return;
      if (!didSwipe) {
        const w = window.innerWidth;
        const frac = e.clientX / Math.max(1, w);
        if (frac < 0.34) engine.setLaneDirect(0);
        else if (frac > 0.66) engine.setLaneDirect(2);
        else engine.setLaneDirect(1);
      }
      startX = null;
      startY = null;
    });

    // Keyboard controls for desktop testing
    window.addEventListener('keydown', (e) => {
      if (engine.mode !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        audio.unlock();
        engine.moveLane(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        audio.unlock();
        engine.moveLane(1);
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        audio.unlock();
        el.fireBtn.classList.add('pressed');
        engine.fireLaser();
        setTimeout(() => el.fireBtn.classList.remove('pressed'), 100);
      }
    });
  }

  document.addEventListener('gesturestart', (e) => e.preventDefault());

  buildShipGrid();
  buildBoardFilters();
  selectShip(currentShipNum);
  setGradeMode(currentGradeMode, currentGradeLabel, null, false);
  updateAudioIcons();
  bindControls();
  if (getCleanStudentId()) runRosterLookup(getCleanStudentId());
})();
