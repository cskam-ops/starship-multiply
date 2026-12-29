/**
 * StarWarp: Multiples Run — UI Controller & Input Binding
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
    feedbackToast: document.getElementById('feedbackToast'),
    hangarScreen: document.getElementById('hangarScreen'),
    hudScreen: document.getElementById('hudScreen'),
    shipGrid: document.getElementById('shipGrid'),
    shipDot: document.getElementById('shipDot'),
    shipTitle: document.getElementById('shipTitle'),
    shipRole: document.getElementById('shipRole'),
    studentIdInput: document.getElementById('studentIdInput'),
    loginError: document.getElementById('loginError'),
    launchBtn: document.getElementById('launchBtn'),
    openBoardBtn: document.getElementById('openBoardBtn'),
    muteBtnHangar: document.getElementById('muteBtnHangar'),
    muteBtnHud: document.getElementById('muteBtnHud'),
    exitBtn: document.getElementById('exitBtn'),
    shieldBar: document.getElementById('shieldBar'),
    hudScore: document.getElementById('hudScore'),
    streakPill: document.getElementById('streakPill'),
    hudStreak: document.getElementById('hudStreak'),
    hudEquation: document.getElementById('hudEquation'),
    hudPrev: document.getElementById('hudPrev'),
    hudTier: document.getElementById('hudTier'),
    leftBtn: document.getElementById('leftBtn'),
    rightBtn: document.getElementById('rightBtn'),
    gameOverModal: document.getElementById('gameOverModal'),
    goShipBadge: document.getElementById('goShipBadge'),
    goPlayerLabel: document.getElementById('goPlayerLabel'),
    goScore: document.getElementById('goScore'),
    goMaxMult: document.getElementById('goMaxMult'),
    goCorrect: document.getElementById('goCorrect'),
    goStreak: document.getElementById('goStreak'),
    goAccuracy: document.getElementById('goAccuracy'),
    goTime: document.getElementById('goTime'),
    goRank: document.getElementById('goRank'),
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
  let boardFilter = 'all';
  let toastTimer = null;

  try {
    const savedId = localStorage.getItem(KEYS.STUDENT_ID);
    if (savedId) el.studentIdInput.value = savedId;
    const savedShip = Number(localStorage.getItem(KEYS.SELECTED_SHIP));
    if (savedShip >= 2 && savedShip <= 9) currentShipNum = savedShip;
  } catch (e) {}

  el.sheetUrlInput.value = sheet.getEndpointUrl();

  const engine = new window.StarWarpEngine(el.canvas, {
    onHudUpdate: renderHud,
    onFeedback: showFeedback,
    onGameOver: handleGameOver,
  });

  function updateMuteIcons() {
    const icon = audio.muted ? '🔇' : '🔊';
    el.muteBtnHangar.textContent = icon;
    el.muteBtnHud.textContent = icon;
  }

  function showScreen(name) {
    el.hangarScreen.classList.toggle('active', name === 'hangar');
    el.hudScreen.classList.toggle('active', name === 'playing');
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
    el.hudEquation.textContent = `${data.base} × ${data.step} = ?`;
    el.hudPrev.textContent =
      data.prevMultiple > 0
        ? `Previous multiple: ${data.prevMultiple}`
        : `Find the first multiple of ${data.base}`;
    el.hudTier.textContent = data.tier >= 8 ? 'HYPER' : `WARP ${data.tier}`;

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

  function showFeedback(fb) {
    clearTimeout(toastTimer);
    el.feedbackToast.className = '';
    el.feedbackToast.textContent = fb.text;
    // Force reflow so rapid consecutive messages re-animate cleanly
    void el.feedbackToast.offsetWidth;
    el.feedbackToast.className = `show ${fb.type}`;

    if (fb.type === 'wrong') {
      el.hitFlash.classList.add('show');
      setTimeout(() => el.hitFlash.classList.remove('show'), 220);
    }

    toastTimer = setTimeout(() => {
      el.feedbackToast.classList.remove('show');
    }, fb.type === 'wrong' ? 1450 : 950);
  }

  function getCleanStudentId() {
    return (el.studentIdInput.value || '').trim().toUpperCase();
  }

  function startMission() {
    audio.unlock();
    const id = getCleanStudentId();
    if (!id) {
      el.loginError.textContent = 'Please enter your Student ID before launching.';
      el.studentIdInput.focus();
      return;
    }
    el.loginError.textContent = '';
    el.studentIdInput.value = id;
    try {
      localStorage.setItem(KEYS.STUDENT_ID, id);
    } catch (e) {}

    el.gameOverModal.classList.remove('active');
    el.boardModal.classList.remove('active');
    showScreen('playing');
    const hint = document.querySelector('.control-hint');
    if (hint) {
      hint.classList.remove('fade-out');
      clearTimeout(window.__starwarpHintTimer);
      window.__starwarpHintTimer = setTimeout(() => hint.classList.add('fade-out'), 4000);
    }
    audio.playLaunch();
    engine.startGame();
  }

  async function handleGameOver(summary) {
    const studentId = getCleanStudentId() || 'GUEST';
    const def = ships.find((s) => s.num === summary.ship) || ships[0];

    el.goShipBadge.textContent = `#${def.num} ${def.name}`;
    el.goPlayerLabel.textContent = `Pilot ${studentId}`;
    el.goScore.textContent = summary.score.toLocaleString();
    el.goMaxMult.textContent = summary.maxMultiple;
    el.goCorrect.textContent = String(summary.correctCount);
    el.goStreak.textContent = `${summary.bestStreak}×`;
    el.goAccuracy.textContent = `${summary.accuracy}%`;
    el.goTime.textContent = `${summary.durationSec}s`;
    el.goRank.textContent = '...';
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
      timestamp: new Date().toISOString(),
    };

    const result = await sheet.submitScore(payload);
    if (result.source === 'sheet') {
      el.syncStatusPill.className = 'sync-pill live';
      el.syncStatusPill.textContent = result.message;
      el.goRank.textContent = 'Sheet ✓';
    } else if (result.ok) {
      el.syncStatusPill.className = 'sync-pill';
      el.syncStatusPill.textContent = result.message;
      el.goRank.textContent = 'Local ✓';
    } else {
      el.syncStatusPill.className = 'sync-pill warn';
      el.syncStatusPill.textContent = result.message;
      el.goRank.textContent = 'Offline';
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
          currentId && String(r.studentId).trim().toUpperCase() === currentId;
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

    [el.muteBtnHangar, el.muteBtnHud].forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.toggleMute();
        updateMuteIcons();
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
    });

    // Responsive thumb buttons (pointerdown reacts instantly with zero iPad 300ms click delay)
    const bindSteerBtn = (btn, dir) => {
      const fire = (e) => {
        e.preventDefault();
        e.stopPropagation();
        audio.unlock();
        btn.classList.add('pressed');
        engine.moveLane(dir);
        setTimeout(() => btn.classList.remove('pressed'), 120);
      };
      btn.addEventListener('pointerdown', fire);
    };
    bindSteerBtn(el.leftBtn, -1);
    bindSteerBtn(el.rightBtn, 1);

    // Swipe left/right AND quick tap left/right half on canvas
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

    // Keyboard support for desktop testing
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
      }
    });
  }

  // Prevent iOS Safari pinch/double-tap zoom interfering with gameplay
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  buildShipGrid();
  buildBoardFilters();
  selectShip(currentShipNum);
  updateMuteIcons();
  bindControls();
})();
