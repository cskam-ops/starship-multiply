/**
 * StarWarp: Multiples Run — UI Controller & Input Binding (v4)
 * - C.M.S. Arcade entering logo splash screen on load
 * - Strict Google Sheet verification (Year 26-27 Col A, Student ID Col B, Grade Col E)
 *   with orbital loading spinner and ACCESS DENIED screen for unknown IDs
 * - Correct popup: "Correct!" / "2 × 2 = 4"
 * - Tap ANY empty area of screen to fire lasers; ◀ ▶ buttons to steer (3 or 5 lanes)
 * - Homepage Top 10 Honor Roll separated into P1-P3 and P4-P6 per multiple
 */
(function () {
  const cfg = window.STARWARP_CONFIG;
  const KEYS = cfg.LOCAL_STORAGE_KEYS;
  const ships = window.STARWARP_SHIPS.DEFS;
  const audio = window.STARWARP_AUDIO;
  const sheet = window.STARWARP_SHEET;

  const el = {
    splashScreen: document.getElementById('splashScreen'),
    posterScreen: document.getElementById('posterScreen'),
    pressStartBtn: document.getElementById('pressStartBtn'),
    canvas: document.getElementById('gameCanvas'),
    hitFlash: document.getElementById('hitFlash'),
    warpFlash: document.getElementById('warpFlash'),
    lightspeedOverlay: document.getElementById('lightspeedOverlay'),
    speedUpBanner: document.getElementById('speedUpBanner'),
    speedUpSub: document.getElementById('speedUpSub'),
    feedbackToast: document.getElementById('feedbackToast'),
    hangarGate: document.getElementById('hangarGate'),
    gateStatusLabel: document.getElementById('gateStatusLabel'),
    verifyOverlay: document.getElementById('verifyOverlay'),
    verifyCard: document.getElementById('verifyCard'),
    verifySpinner: document.getElementById('verifySpinner'),
    verifyIcon: document.getElementById('verifyIcon'),
    verifyTitle: document.getElementById('verifyTitle'),
    verifySub: document.getElementById('verifySub'),
    verifyActions: document.getElementById('verifyActions'),
    verifyRetryBtn: document.getElementById('verifyRetryBtn'),
    verifyCloseBtn: document.getElementById('verifyCloseBtn'),
    loginScreen: document.getElementById('loginScreen'),
    loginSubmitBtn: document.getElementById('loginSubmitBtn'),
    openBoardBtnLogin: document.getElementById('openBoardBtnLogin'),
    bgmBtnLogin: document.getElementById('bgmBtnLogin'),
    muteBtnLogin: document.getElementById('muteBtnLogin'),
    hangarScreen: document.getElementById('hangarScreen'),
    hudScreen: document.getElementById('hudScreen'),
    pilotIdText: document.getElementById('pilotIdText'),
    pilotNameText: document.getElementById('pilotNameText'),
    pilotHouseBadge: document.getElementById('pilotHouseBadge'),
    pilotGradePill: document.getElementById('pilotGradePill'),
    pilotShipsStat: document.getElementById('pilotShipsStat'),
    pilotTotalStat: document.getElementById('pilotTotalStat'),
    switchPilotBtn: document.getElementById('switchPilotBtn'),
    shipGrid: document.getElementById('shipGrid'),
    shipDot: document.getElementById('shipDot'),
    shipTitle: document.getElementById('shipTitle'),
    shipRole: document.getElementById('shipRole'),
    shipPbBadge: document.getElementById('shipPbBadge'),
    gradeCheckBadge: document.getElementById('gradeCheckBadge'),
    studentIdInput: document.getElementById('studentIdInput'),
    pwToggleBtn: document.getElementById('pwToggleBtn'),
    loginError: document.getElementById('loginError'),
    hostMultiplayerBtn: document.getElementById('hostMultiplayerBtn'),
    joinMultiplayerBtn: document.getElementById('joinMultiplayerBtn'),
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
    controlHint: document.getElementById('controlHint'),
    hbTitle: document.getElementById('hbTitle'),
    hbHouseTotals: document.getElementById('hbHouseTotals'),
    homeBoardPanel: document.getElementById('homeBoardPanel'),
    hbRefreshBtn: document.getElementById('hbRefreshBtn'),
    hbToggleBtn: document.getElementById('hbToggleBtn'),
    hbTabBeg: document.getElementById('hbTabBeg'),
    hbTabStd: document.getElementById('hbTabStd'),
    hbList: document.getElementById('hbList'),
    gameOverModal: document.getElementById('gameOverModal'),
    goShipBadge: document.getElementById('goShipBadge'),
    goPlayerLabel: document.getElementById('goPlayerLabel'),
    goScore: document.getElementById('goScore'),
    goRankBadge: document.getElementById('goRankBadge'),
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
    modalHouseTotals: document.getElementById('modalHouseTotals'),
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
  let verifiedStudentId = '';
  let verifiedStudentName = '';
  let verifiedHouse = '';
  let verifiedHouseTheme = null;
  let verifiedClassValue = '';
  let hbBand = 'beginner';
  let modalBand = 'beginner';
  let boardFilter = 'all';
  let cachedScores = [];
  let cachedHouseTotals = { blue: 0, green: 0, red: 0, yellow: 0 };
  let pilotRecords = { byShip: {}, challengeBest: null, playedCount: 0, totalBestScore: 0 };
  let serverPassedShips = {};
  let passedByStudentMap = {};
  let passedState = { passed: {}, passedCount: 0, missing: [2, 3, 4, 5, 6, 7, 8, 9], challengeUnlocked: false };
  let unlockState = {
    unlockedMap: { 2: true, 5: true, 3: false, 4: false, 9: false, 6: false, 7: false, 8: false, 10: false },
    reasonMap: {},
    tierDone: { 1: false, 2: false, 3: false },
    challengeUnlocked: false,
  };
  let activeGameMode = 'classic';
  let verifiedIsTeacher = false;
  let classicShipNum = 2;
  let toastTimer = null;
  let lookupSeq = 0;

  try {
    const savedShip = Number(localStorage.getItem(KEYS.SELECTED_SHIP));
    if (savedShip >= 2 && savedShip <= 9) {
      currentShipNum = savedShip;
      classicShipNum = savedShip;
    }
    const savedMode = localStorage.getItem(KEYS.GRADE_MODE);
    if (savedMode === 'standard' || savedMode === 'beginner') currentGradeMode = savedMode;
  } catch (e) {}

  // Optional teacher/dev preview flags: ?mode=standard & ?step=31 & ?house=red & ?challenge=1 & ?teacher=1 & ?pass1=1
  const params = new URLSearchParams(window.location.search);
  const urlMode = params.get('mode');
  const urlStep = Number(params.get('step')) || 1;
  const urlHouse = (params.get('house') || '').trim();
  const urlName = (params.get('name') || '').trim();
  const urlChallenge = params.get('challenge') === '1';
  const urlTeacher = params.get('teacher') === '1';
  const urlPass1 = params.get('pass1') === '1';
  const ARMORY_UI_ORDER = [2, 3, 4, 5, 10, 6, 7, 8, 9]; // Matches 3D Iron Man semi-circle 1:1!
  if (urlMode === 'standard' || urlMode === 'beginner') {
    currentGradeMode = urlMode;
    currentGradeLabel = urlMode === 'standard' ? 'P4–P6' : 'P1–P3';
  }

  el.sheetUrlInput.value = sheet.getEndpointUrl();

  const engine = new window.StarWarpEngine(el.canvas, {
    onHudUpdate: renderHud,
    onFeedback: showFeedback,
    onWarpFlash: triggerWarpFlash,
    onLightspeedStart: handleLightspeedStart,
    onLightspeedFlash: handleLightspeedFlash,
    onLightspeedEnd: handleLightspeedEnd,
    onGameOver: handleGameOver,
    onSelectShip: (shipNum) => {
      if (!el.hangarScreen || !el.hangarScreen.classList.contains('active')) return;
      if (el.hangarScreen.classList.contains('launching')) return;
      audio.unlock();
      audio.playTap();
      selectShip(shipNum);
    },
  });

  function initSplash() {
    let splashDismissed = false;
    let posterDismissed = false;

    const dismissPoster = () => {
      if (posterDismissed || !el.posterScreen) return;
      posterDismissed = true;
      audio.unlock();
      audio.playTap();
      audio.startHangarBgm();
      el.posterScreen.classList.add('fade-out');
      setTimeout(() => {
        el.posterScreen.style.display = 'none';
      }, 560);
    };

    if (el.posterScreen) {
      el.posterScreen.addEventListener('click', dismissPoster);
      el.posterScreen.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          dismissPoster();
        }
      });
    }
    if (el.pressStartBtn) {
      el.pressStartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dismissPoster();
      });
    }

    if (!el.splashScreen) {
      if (el.posterScreen) el.posterScreen.classList.add('revealed');
      return;
    }

    const dismissSplash = () => {
      if (splashDismissed) return;
      splashDismissed = true;
      el.splashScreen.classList.add('fade-out');
      if (el.posterScreen) el.posterScreen.classList.add('revealed');
      setTimeout(() => {
        el.splashScreen.style.display = 'none';
      }, 680);
    };
    const autoTimer = setTimeout(dismissSplash, 2300);
    const allowSkipAt = performance.now() + 380;
    el.splashScreen.addEventListener('click', () => {
      if (performance.now() >= allowSkipAt) {
        clearTimeout(autoTimer);
        dismissSplash();
      }
    });
  }

  function ordinal(n) {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    const mod10 = n % 10;
    if (mod10 === 1) return `${n}st`;
    if (mod10 === 2) return `${n}nd`;
    if (mod10 === 3) return `${n}rd`;
    return `${n}th`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function rowMatchesBand(row, band) {
    const m = String(row.gradeMode || '').toLowerCase();
    if (band === 'standard') {
      if (m === 'standard') return true;
      if (m === 'beginner') return false;
      return /^([4-6])[A-Z]/i.test(String(row.studentId || ''));
    } else {
      if (m === 'beginner') return true;
      if (m === 'standard') return false;
      return !/^([4-6])[A-Z]/i.test(String(row.studentId || ''));
    }
  }

  function updateAudioIcons() {
    const sfxIcon = audio.muted ? '🔇' : '🔊';
    [el.muteBtnLogin, el.muteBtnHangar, el.muteBtnHud].forEach((btn) => {
      if (!btn) return;
      btn.textContent = sfxIcon;
      btn.classList.toggle('muted-off', audio.muted);
    });

    const bgmIcon = audio.bgmMuted ? '🎵' : '🎶';
    [el.bgmBtnLogin, el.bgmBtnHangar, el.bgmBtnHud].forEach((btn) => {
      if (!btn) return;
      btn.textContent = bgmIcon;
      btn.classList.toggle('muted-off', audio.bgmMuted);
    });
  }

  function showScreen(name) {
    if (el.loginScreen) el.loginScreen.classList.toggle('active', name === 'login');
    el.hangarScreen.classList.toggle('active', name === 'hangar');
    el.hudScreen.classList.toggle('active', name === 'playing');
  }

  function isShipUnlocked(shipNum) {
    if (verifiedIsTeacher || urlChallenge) return true;
    return Boolean(unlockState && unlockState.unlockedMap && unlockState.unlockedMap[shipNum]);
  }

  function isChallengeUnlocked() {
    return isShipUnlocked(10);
  }

  function updateLaunchControls() {
    const unlocked = isShipUnlocked(currentShipNum);
    if (el.hostMultiplayerBtn) {
      el.hostMultiplayerBtn.style.display = verifiedIsTeacher ? 'inline-flex' : 'none';
    }
    if (el.joinMultiplayerBtn) {
      el.joinMultiplayerBtn.style.display = verifiedIsTeacher ? 'none' : 'inline-flex';
    }
    if (el.launchBtn) {
      if (unlocked) {
        el.launchBtn.classList.remove('launch-locked');
        el.launchBtn.textContent =
          currentShipNum === 10 ? 'LAUNCH UNIT X ▶' : 'LAUNCH MISSION ▶';
      } else {
        el.launchBtn.classList.add('launch-locked');
        el.launchBtn.textContent = '🔒 LOCKED';
      }
    }
  }

  function updateChallengeButton() {
    engine.setShipUnlocks(unlockState.unlockedMap, unlockState.reasonMap, passedState.passed || {});
    updateLaunchControls();
  }

  function showShipLockedModal(shipNum) {
    const label = shipNum === 10 ? 'UNIT X · OMEGA-X' : `SHIP #${shipNum}`;
    const reason =
      (unlockState.reasonMap && unlockState.reasonMap[shipNum]) ||
      'Pass earlier star-tier ships (G1 Azure Nebula, 10+ correct) to open this bay!';
    setVerifyState('locked-info', `${label} LOCKED`, reason);
    el.verifyIcon.textContent = '🔒';
    el.verifyRetryBtn.style.display = 'none';
    el.verifyCloseBtn.textContent = 'Got It';
  }

  function showChallengeLockedModal() {
    showShipLockedModal(10);
  }

  function showHostMultiplayerModal() {
    setVerifyState(
      'locked-info',
      'MULTIPLAYER HOST ROOM',
      'Teacher Hosting Mode is ready for the upcoming multiplayer update!\nSoon you will be able to generate a room code and view up to 50 students flying live on your screen.'
    );
    el.verifyIcon.textContent = '🌐';
    el.verifyRetryBtn.style.display = 'none';
    el.verifyCloseBtn.textContent = 'Got It';
  }

  function showJoinMultiplayerModal() {
    setVerifyState(
      'locked-info',
      'JOIN MULTIPLAYER MISSION',
      'Student Multiplayer Join Mode is coming soon!\nWhen your teacher hosts a room, enter the room code here to race together.'
    );
    el.verifyIcon.textContent = '🤝';
    el.verifyRetryBtn.style.display = 'none';
    el.verifyCloseBtn.textContent = 'Got It';
  }

  function renderPilotProfile() {
    pilotRecords = sheet.getPersonalRecordsByShip(cachedScores, verifiedStudentId);
    const sidKey = String(verifiedStudentId || '').trim().toLowerCase();
    const mergedServerPassed = Object.assign(
      {},
      passedByStudentMap && sidKey ? passedByStudentMap[sidKey] : {},
      serverPassedShips || {}
    );
    passedState = sheet.computePassedShips(cachedScores, verifiedStudentId, mergedServerPassed);
    if (verifiedIsTeacher || urlChallenge) {
      const allPassed = {};
      for (let s = 2; s <= 9; s++) allPassed[s] = true;
      passedState = { passed: allPassed, passedCount: 8, missing: [], challengeUnlocked: true };
    }
    unlockState = sheet.computeStarUnlockState(passedState.passed, verifiedIsTeacher || urlChallenge);

    if (el.pilotIdText) el.pilotIdText.textContent = verifiedStudentId || '—';
    if (el.pilotNameText) {
      if (verifiedStudentName) {
        el.pilotNameText.style.display = 'block';
        el.pilotNameText.textContent = verifiedStudentName;
        el.pilotNameText.title = verifiedStudentName;
      } else {
        el.pilotNameText.style.display = 'none';
        el.pilotNameText.textContent = '';
      }
    }
    if (el.pilotHouseBadge) {
      if (verifiedIsTeacher) {
        el.pilotHouseBadge.style.display = 'inline-flex';
        el.pilotHouseBadge.className = 'house-badge-pill teacher-badge-pill';
        el.pilotHouseBadge.textContent = '★ TEACHER';
        el.pilotHouseBadge.style.background = '';
        el.pilotHouseBadge.style.color = '';
        el.pilotHouseBadge.style.textShadow = '';
      } else if (verifiedHouseTheme) {
        el.pilotHouseBadge.style.display = 'inline-flex';
        el.pilotHouseBadge.className = 'house-badge-pill';
        el.pilotHouseBadge.textContent = `${verifiedHouseTheme.label} House`;
        el.pilotHouseBadge.style.background = verifiedHouseTheme.bg;
        el.pilotHouseBadge.style.color = verifiedHouseTheme.text;
        el.pilotHouseBadge.style.textShadow = verifiedHouseTheme.textShadow || '';
      } else {
        el.pilotHouseBadge.style.display = 'none';
      }
    }
    if (el.pilotGradePill) {
      if (verifiedIsTeacher) {
        el.pilotGradePill.textContent = 'Unranked · All Open';
      } else {
        const modeName = currentGradeMode === 'standard' ? 'Standard' : 'Beginner';
        const clsPart = verifiedClassValue ? ` · ${verifiedClassValue}` : '';
        el.pilotGradePill.textContent = `${currentGradeLabel}${clsPart} (${modeName})`;
      }
    }
    if (el.pilotShipsStat) el.pilotShipsStat.textContent = verifiedIsTeacher ? 'ALL' : `${pilotRecords.playedCount}/8`;
    if (el.pilotTotalStat) el.pilotTotalStat.textContent = verifiedIsTeacher ? '—' : pilotRecords.totalBestScore.toLocaleString();
    updateShipCardRecords();
    updateSelectedShipPb();
    updateChallengeButton();
  }

  function updateShipCardRecords() {
    if (!el.shipGrid) return;
    el.shipGrid.querySelectorAll('.ship-chip').forEach((btn) => {
      const sNum = Number(btn.dataset.ship);
      const unlocked = isShipUnlocked(sNum);
      btn.classList.toggle('tier-locked', !unlocked);

      if (sNum === 10) {
        const hasChallengeBest = Boolean(pilotRecords.challengeBest);
        btn.classList.toggle('locked-x', !unlocked);
        btn.classList.toggle('passed', unlocked && (hasChallengeBest || verifiedIsTeacher));
        btn.classList.toggle('not-passed', unlocked && !hasChallengeBest && !verifiedIsTeacher);
        const pbEl = btn.querySelector('.ship-pb');
        if (pbEl) {
          if (!unlocked) {
            pbEl.className = 'ship-pb new';
            pbEl.textContent = 'LOCKED';
          } else if (hasChallengeBest) {
            pbEl.className = 'ship-pb best';
            pbEl.textContent = `★ ${Number(pilotRecords.challengeBest.score).toLocaleString()}`;
          } else {
            pbEl.className = verifiedIsTeacher ? 'ship-pb best' : 'ship-pb try-now';
            pbEl.textContent = verifiedIsTeacher ? 'APEX READY' : 'TRY NOW';
          }
        }
        return;
      }

      const rec = pilotRecords.byShip[sNum];
      const isPassed = Boolean(verifiedIsTeacher || (passedState.passed && passedState.passed[sNum]));
      btn.classList.toggle('passed', unlocked && isPassed);
      btn.classList.toggle('not-passed', unlocked && !isPassed);
      const pbEl = btn.querySelector('.ship-pb');
      const gateEl = btn.querySelector('.ship-gate-tag');
      if (!unlocked) {
        btn.classList.remove('played');
        if (pbEl) {
          pbEl.className = 'ship-pb new';
          pbEl.textContent = 'LOCKED';
        }
        if (gateEl) gateEl.textContent = '';
      } else if (isPassed) {
        btn.classList.add('played');
        if (pbEl) {
          pbEl.className = 'ship-pb best';
          pbEl.textContent = rec ? `★ ${Number(rec.score).toLocaleString()}` : 'PASSED';
        }
        if (gateEl) {
          const shortGate = rec
            ? String(rec.maxMultiple || '').replace(/^\d+\s*×\s*/, '×').split('=')[0].trim()
            : '';
          gateEl.textContent = shortGate && shortGate !== '-' ? `PASSED · ${shortGate}` : 'PASSED';
        }
      } else if (rec) {
        btn.classList.add('played');
        if (pbEl) {
          pbEl.className = 'ship-pb played-unpassed';
          pbEl.textContent = `★ ${Number(rec.score).toLocaleString()}`;
        }
        if (gateEl) {
          const shortGate = String(rec.maxMultiple || '').replace(/^\d+\s*×\s*/, '×').split('=')[0].trim();
          gateEl.textContent = shortGate && shortGate !== '-' ? `Try ${shortGate}` : 'RETRY';
        }
      } else {
        btn.classList.remove('played');
        if (pbEl) {
          pbEl.className = 'ship-pb try-now';
          pbEl.textContent = 'TRY NOW';
        }
        if (gateEl) gateEl.textContent = 'NOT TRIED';
      }
    });
  }

  function updateSelectedShipPb() {
    if (!el.shipPbBadge) return;
    const unlocked = isShipUnlocked(currentShipNum);
    if (!unlocked) {
      el.shipPbBadge.className = 'ship-pb-pill locked-tip';
      el.shipPbBadge.textContent = `🔒 ${(unlockState.reasonMap && unlockState.reasonMap[currentShipNum]) || 'Locked'}`;
      if (el.gradeCheckBadge) {
        el.gradeCheckBadge.textContent = `🔒 ${(unlockState.reasonMap && unlockState.reasonMap[currentShipNum]) || 'Pass earlier tier to unlock'}`;
      }
      return;
    }

    if (currentShipNum === 10) {
      el.shipPbBadge.className = pilotRecords.challengeBest ? 'ship-pb-pill status-passed' : 'ship-pb-pill status-new';
      el.shipPbBadge.textContent = pilotRecords.challengeBest
        ? `★ Best: ${Number(pilotRecords.challengeBest.score).toLocaleString()}`
        : 'Challenge Ready';
      if (el.gradeCheckBadge) {
        el.gradeCheckBadge.textContent = verifiedIsTeacher
          ? 'Teacher Mode · Unit X Ready'
          : 'Unit X selected · Challenge Mode';
      }
      return;
    }
    const rec = pilotRecords.byShip[currentShipNum];
    const isPassed = Boolean(verifiedIsTeacher || (passedState.passed && passedState.passed[currentShipNum]));
    if (isPassed) {
      el.shipPbBadge.className = 'ship-pb-pill status-passed';
      el.shipPbBadge.textContent = rec
        ? `✓ PASSED · ${Number(rec.score).toLocaleString()} (${rec.maxMultiple})`
        : '✓ PASSED';
    } else if (rec) {
      el.shipPbBadge.className = 'ship-pb-pill has-pb';
      el.shipPbBadge.textContent = `Best: ${Number(rec.score).toLocaleString()} (${rec.maxMultiple})`;
    } else {
      el.shipPbBadge.className = 'ship-pb-pill status-new';
      el.shipPbBadge.textContent = 'Not Tried Yet';
    }
    if (el.gradeCheckBadge) {
      el.gradeCheckBadge.textContent = verifiedIsTeacher
        ? 'Teacher Mode · All Bays Open'
        : isPassed
          ? `Ship #${currentShipNum} Passed · Replay for higher PB!`
          : `Ready to launch Ship #${currentShipNum}`;
    }
  }

  function setVerifyState(state, title, sub) {
    el.verifyOverlay.classList.add('active');
    el.verifyCard.className =
      'verify-card' +
      (state === 'denied'
        ? ' denied'
        : state === 'granted'
          ? ' granted'
          : state === 'locked-info'
            ? ' locked-info'
            : '');
    el.verifyTitle.textContent = title;
    el.verifySub.textContent = sub;
    el.verifyRetryBtn.style.display = '';
    el.verifyCloseBtn.textContent = 'Cancel';

    if (state === 'loading') {
      el.verifySpinner.style.display = 'block';
      el.verifyIcon.style.display = 'none';
      el.verifyActions.style.display = 'none';
    } else if (state === 'granted') {
      el.verifySpinner.style.display = 'none';
      el.verifyIcon.style.display = 'flex';
      el.verifyIcon.className = 'verify-icon granted';
      el.verifyIcon.textContent = '✓';
      el.verifyActions.style.display = 'none';
    } else if (state === 'locked-info') {
      el.verifySpinner.style.display = 'none';
      el.verifyIcon.style.display = 'flex';
      el.verifyIcon.className = 'verify-icon locked-info';
      el.verifyIcon.textContent = '🔒';
      el.verifyActions.style.display = 'flex';
    } else {
      el.verifySpinner.style.display = 'none';
      el.verifyIcon.style.display = 'flex';
      el.verifyIcon.className = 'verify-icon denied';
      el.verifyIcon.textContent = '✕';
      el.verifyActions.style.display = 'flex';
    }
  }

  function hideVerifyOverlay() {
    el.verifyOverlay.classList.remove('active');
  }

  function setGradeMode(mode, label, badgeText, foundInSheet) {
    currentGradeMode = mode === 'standard' ? 'standard' : 'beginner';
    currentGradeLabel = label || (currentGradeMode === 'beginner' ? 'P1–P3' : 'P4–P6');
    engine.setGradeMode(currentGradeMode, currentGradeLabel);
    try {
      localStorage.setItem(KEYS.GRADE_MODE, currentGradeMode);
    } catch (e) {}

    if (badgeText && el.gradeCheckBadge) {
      el.gradeCheckBadge.textContent = badgeText;
      el.gradeCheckBadge.classList.toggle('found', Boolean(foundInSheet));
    }
  }

  function updateHomeBoardTabs() {
    el.hbTabBeg.classList.toggle('active', hbBand === 'beginner');
    el.hbTabStd.classList.toggle('active', hbBand === 'standard');
  }

  function renderHouseTotalsStrip(container) {
    if (!container) return;
    const order = sheet.HOUSE_ORDER || ['blue', 'green', 'red', 'yellow'];
    const palette = sheet.HOUSE_PALETTE || {};
    const totals = cachedHouseTotals || {};
    let maxVal = 0;
    for (const k of order) {
      const v = Number(totals[k] || 0);
      if (v > maxVal) maxVal = v;
    }

    container.innerHTML = order
      .map((k) => {
        const p = palette[k];
        if (!p) return '';
        const val = Number(totals[k] || 0);
        const isLeader = maxVal > 0 && val === maxVal;
        return `
          <div class="ht-card${isLeader ? ' leader' : ''}" style="background:${p.bg};color:${p.text};text-shadow:${p.textShadow};">
            <span class="ht-label">${isLeader ? '👑 ' : ''}${escapeHtml(p.label)}</span>
            <span class="ht-val">${val.toLocaleString()}</span>
          </div>
        `;
      })
      .join('');
  }

  const SHIP_DIFFICULTY = {
    2: 1,
    5: 1,
    3: 2,
    4: 2,
    9: 2,
    6: 3,
    7: 3,
    8: 3,
  };

  function updateShipCardColors() {
    if (!el.shipGrid) return;
    el.shipGrid.querySelectorAll('.ship-chip').forEach((btn) => {
      const sNum = Number(btn.dataset.ship);
      if (sNum === 10) return; // Preserve Unit X signature gold/magenta glow!
      const baseDef = ships.find((s) => s.num === sNum) || ships[0];
      const chipColor =
        verifiedHouseTheme && (verifiedHouseTheme.uiColor || verifiedHouseTheme.glow)
          ? verifiedHouseTheme.uiColor || verifiedHouseTheme.glow
          : baseDef.glow;
      btn.style.setProperty('--ship-color', chipColor);
      const numEl = btn.querySelector('.num');
      if (numEl) {
        numEl.style.color = chipColor;
        numEl.style.textShadow = `0 0 12px ${chipColor}66`;
      }
    });
  }

  const HOUSE_UI_PALETTES = {
    blue: {
      primary: '#2563eb', bright: '#60a5fa', soft: 'rgba(59, 130, 246, 0.24)',
      deep: 'rgba(15, 31, 75, 0.76)', border: 'rgba(96, 165, 250, 0.6)', glow: 'rgba(59, 130, 246, 0.5)',
      btnGrad: 'linear-gradient(135deg, #2563eb, #0284c7)', btnHover: 'linear-gradient(135deg, #3b82f6, #0ea5e9)', btnText: '#f8fafc',
    },
    red: {
      primary: '#dc2626', bright: '#f87171', soft: 'rgba(239, 68, 68, 0.24)',
      deep: 'rgba(69, 10, 10, 0.78)', border: 'rgba(248, 113, 113, 0.62)', glow: 'rgba(239, 68, 68, 0.5)',
      btnGrad: 'linear-gradient(135deg, #dc2626, #b91c1c)', btnHover: 'linear-gradient(135deg, #ef4444, #dc2626)', btnText: '#fff1f2',
    },
    green: {
      primary: '#16a34a', bright: '#4ade80', soft: 'rgba(34, 197, 94, 0.24)',
      deep: 'rgba(5, 46, 22, 0.78)', border: 'rgba(74, 222, 128, 0.62)', glow: 'rgba(34, 197, 94, 0.5)',
      btnGrad: 'linear-gradient(135deg, #16a34a, #059669)', btnHover: 'linear-gradient(135deg, #22c55e, #10b981)', btnText: '#ecfdf5',
    },
    yellow: {
      primary: '#ca8a04', bright: '#fde047', soft: 'rgba(250, 204, 21, 0.24)',
      deep: 'rgba(66, 32, 6, 0.78)', border: 'rgba(253, 224, 71, 0.66)', glow: 'rgba(250, 204, 21, 0.48)',
      btnGrad: 'linear-gradient(135deg, #eab308, #f59e0b)', btnHover: 'linear-gradient(135deg, #facc15, #fbbf24)', btnText: '#1e1b04',
    },
    purple: {
      primary: '#9333ea', bright: '#e879f9', soft: 'rgba(192, 132, 252, 0.26)',
      deep: 'rgba(46, 16, 101, 0.78)', border: 'rgba(232, 121, 249, 0.64)', glow: 'rgba(192, 38, 211, 0.52)',
      btnGrad: 'linear-gradient(135deg, #7e22ce, #c026d3)', btnHover: 'linear-gradient(135deg, #9333ea, #d946ef)', btnText: '#fdf4ff',
    },
  };

  function applyHouseUiVars(theme) {
    const key = theme && theme.key ? String(theme.key).toLowerCase() : 'blue';
    const p = HOUSE_UI_PALETTES[key] || HOUSE_UI_PALETTES.blue;
    const targets = [document.documentElement, el.hangarScreen].filter(Boolean);
    targets.forEach((node) => {
      node.style.setProperty('--house-primary', p.primary);
      node.style.setProperty('--house-bright', p.bright);
      node.style.setProperty('--house-soft', p.soft);
      node.style.setProperty('--house-deep', p.deep);
      node.style.setProperty('--house-border', p.border);
      node.style.setProperty('--house-glow', p.glow);
      node.style.setProperty('--house-btn-grad', p.btnGrad);
      node.style.setProperty('--house-btn-hover', p.btnHover);
      node.style.setProperty('--house-btn-text', p.btnText);
    });
  }

  function applyHouseColorToEngine(houseRaw) {
    if (houseRaw === '__TEACHER_PURPLE__' || verifiedIsTeacher) {
      verifiedHouse = 'Purple';
      verifiedHouseTheme = sheet.TEACHER_THEME || sheet.resolveHouse('purple');
    } else {
      verifiedHouse = String(houseRaw || '').trim();
      verifiedHouseTheme = sheet.resolveHouse(verifiedHouse);
    }
    applyHouseUiVars(verifiedHouseTheme);
    engine.setHouseColor(verifiedHouseTheme);
    updateShipCardColors();
    selectShip(currentShipNum);
  }

  function renderHomeBoard() {
    const isUlt = currentShipNum === 10;
    el.hbTitle.textContent = isUlt ? 'Challenge · Unit X' : `Multiples of ${currentShipNum}`;
    renderHouseTotalsStrip(el.hbHouseTotals);
    const matching = cachedScores.filter(
      (r) => Number(r.ship) === currentShipNum && rowMatchesBand(r, hbBand)
    );
    // Keep ONLY each student's SINGLE BEST record (no duplicate students!)
    const filtered = sheet.dedupeBestPerStudent(matching).slice(0, 10);

    if (!filtered.length) {
      const lbl = hbBand === 'beginner' ? 'P1–P3' : 'P4–P6';
      const targetTxt = isUlt ? 'Challenge' : `×${currentShipNum}`;
      el.hbList.innerHTML = `<li class="hb-empty">No ${lbl} scores yet for ${targetTxt}. Be #1!</li>`;
      return;
    }

    const me = String(verifiedStudentId || '').trim().toLowerCase();
    el.hbList.innerHTML = filtered
      .map((r, i) => {
        const rank = i + 1;
        const hTheme = sheet.resolveHouse(r.house);
        const isMe = me && String(r.studentId || '').trim().toLowerCase() === me;
        const cls =
          (rank <= 3 ? ` top${rank}` : '') +
          (hTheme ? ' house-row' : '') +
          (isMe ? ' me' : '');
        const styleAttr = hTheme
          ? ` style="background:${hTheme.bg};color:${hTheme.text};text-shadow:${hTheme.textShadow};"`
          : '';
        const nameText = r.studentName || '—';
        const isLong = nameText.length > 16;
        const classText = r.classValue || '—';
        const houseLabel = hTheme ? hTheme.label : r.house || '—';
        return `
          <li class="hb-item${cls}"${styleAttr}>
            <span class="hb-rank">${rank}</span>
            <span class="hb-id" title="${escapeHtml(r.studentId)}">${escapeHtml(r.studentId)}</span>
            <span class="hb-name${isLong ? ' long-name' : ''}" title="${escapeHtml(nameText)}">${escapeHtml(nameText)}</span>
            <span class="hb-class" title="${escapeHtml(classText)}">${escapeHtml(classText)}</span>
            <span class="hb-house-cell">${escapeHtml(houseLabel)}</span>
            <span class="hb-score">${Number(r.score).toLocaleString()}</span>
          </li>
        `;
      })
      .join('');
  }

  async function refreshScoresCache() {
    const res = await sheet.fetchScores('all');
    cachedScores = res.scores || [];
    cachedHouseTotals = res.houseTotals || sheet.computeHouseTotals(cachedScores);
    passedByStudentMap = res.passedByStudent || {};
    renderPilotProfile();
    renderHomeBoard();
    renderHouseTotalsStrip(el.modalHouseTotals);
    return res;
  }

  function selectShip(num) {
    currentShipNum = num;
    if (num >= 2 && num <= 9) {
      classicShipNum = num;
      try {
        localStorage.setItem(KEYS.SELECTED_SHIP, String(num));
      } catch (e) {}
    }
    engine.setShip(num);

    const def =
      window.STARWARP_SHIPS.getEffectiveDef
        ? window.STARWARP_SHIPS.getEffectiveDef(num, verifiedHouseTheme)
        : ships.find((s) => s.num === num) || ships[0];
    el.shipDot.style.background = def.glow;
    el.shipDot.style.boxShadow = `0 0 10px ${def.glow}`;
    if (num === 10) {
      el.shipTitle.textContent = `UNIT X · ${def.name}`;
      el.shipRole.textContent = `✦ APEX · ${def.role} · Purple Void Challenge`;
    } else {
      el.shipTitle.textContent = `#${def.num} ${def.name}`;
      const houseSuffix = verifiedHouseTheme && !verifiedIsTeacher ? ` · ${verifiedHouseTheme.label} House` : '';
      const starCount = SHIP_DIFFICULTY[def.num] || 1;
      el.shipRole.textContent = `${'★'.repeat(starCount)} · ${def.role} · Multiples of ${def.num}${houseSuffix}`;
    }

    el.shipGrid.querySelectorAll('.ship-chip').forEach((btn) => {
      btn.classList.toggle('selected', Number(btn.dataset.ship) === num);
    });
    updateSelectedShipPb();
    updateLaunchControls();
    renderHomeBoard();
  }

  function buildShipGrid() {
    el.shipGrid.innerHTML = '';
    const chDef = window.STARWARP_SHIPS.CHALLENGE_SHIP || { num: 10, code: 'X', name: 'Omega-X', glow: '#f0abfc' };
    ARMORY_UI_ORDER.forEach((sNum) => {
      const isUlt = sNum === 10;
      const s = isUlt ? chDef : ships.find((d) => d.num === sNum) || ships[0];
      const stars = isUlt ? 0 : SHIP_DIFFICULTY[s.num] || 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ship-chip' + (isUlt ? ' unit-x' : '');
      btn.dataset.ship = String(s.num);
      btn.style.setProperty('--ship-color', s.glow);
      btn.innerHTML = `
        <span class="ship-pass-badge" title="${isUlt ? 'Unlocked' : 'G1 Passed'}">✓</span>
        <span class="num" style="color:${s.glow};">${isUlt ? 'X' : s.num}</span>
        <span class="ship-stars" aria-label="${isUlt ? 'Apex Flagship' : `Difficulty ${stars} of 3`}">${isUlt ? '✦✦✦' : '★'.repeat(stars)}</span>
        <span class="mini-name">${s.name}</span>
        <span class="ship-pb new">${isUlt ? 'LOCKED' : 'NEW'}</span>
        <span class="ship-gate-tag"></span>
      `;
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        selectShip(s.num);
      });
      el.shipGrid.appendChild(btn);
    });
    updateShipCardColors();
    updateShipCardRecords();
  }

  function buildBoardFilters() {
    el.boardFilters.innerHTML = '';
    const items = [{ value: 'all', label: 'All Ships' }]
      .concat(ships.map((s) => ({ value: String(s.num), label: `#${s.num} ${s.name}` })))
      .concat([{ value: String(sheet.CHALLENGE_SHIP_ID || 10), label: '⚡ Challenge', extraClass: 'challenge-filter-chip' }]);
    items.forEach((item) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className =
        'filter-chip' +
        (item.extraClass ? ` ${item.extraClass}` : '') +
        (boardFilter === item.value ? ' active' : '');
      chip.dataset.filter = item.value;
      chip.textContent = item.label;
      chip.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        boardFilter = item.value;
        el.boardFilters.querySelectorAll('.filter-chip').forEach((c) => {
          c.classList.toggle('active', c.dataset.filter === boardFilter);
        });
        renderModalScoreboard(null);
      });
      el.boardFilters.appendChild(chip);
    });
  }

  function renderHud(data) {
    const isChallenge = data.gameMode === 'challenge';
    el.hudScreen.classList.toggle('challenge-mode', isChallenge);
    el.hudScore.textContent = data.score.toLocaleString();
    const laneTxt = data.laneCount >= 4 ? ` · ${data.laneCount}-LANE` : '';
    const prefix = data.sectorPrefix || (isChallenge ? 'S' : 'G');
    el.hudSector.textContent = `${prefix}${data.sector} · ${data.sectorName.split(' ')[0].toUpperCase()}${laneTxt}`;
    el.hudModeBadge.textContent = isChallenge
      ? `CHALLENGE · ${data.gradeLabel}`
      : data.gradeMode === 'beginner'
        ? `${data.gradeLabel} · BEG`
        : `${data.gradeLabel} · STD`;

    if (isChallenge) {
      el.hudMissionLabel.textContent = `Challenge S${data.sector} · Question ${data.step}`;
      el.hudEquation.textContent = `${data.qA} × ${data.qB} = ?`;
      el.hudPrev.textContent = '';
      el.hudPrev.style.display = 'none';
    } else if (data.gradeMode === 'beginner') {
      el.hudMissionLabel.textContent = 'Enter Next Multiple';
      el.hudEquation.textContent = `${data.base} × ${data.step} = ?`;
      el.hudPrev.style.display = '';
      el.hudPrev.textContent =
        data.prevMultiple > 0
          ? `Previous multiple: ${data.prevMultiple}`
          : `Find the first multiple of ${data.base}`;
    } else {
      el.hudMissionLabel.textContent = 'Galaxy Mission';
      el.hudEquation.innerHTML = `<span class="ord-big">${ordinal(data.step)}</span> <span class="ord-small">multiple of ${data.base}</span>`;
      el.hudPrev.style.display = '';
      el.hudPrev.textContent =
        data.prevMultiple > 0 ? `Previous: ${data.prevMultiple}` : `Start of ${data.base} multiples`;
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
    if (colorHex === 0xfbbf24 || colorHex === 0xf97316) {
      el.warpFlash.style.background =
        'radial-gradient(circle, rgba(255,247,237,0.82) 0%, rgba(249,115,22,0.5) 40%, rgba(190,18,60,0) 78%)';
    } else if (activeGameMode === 'challenge' || colorHex === 0xc084fc || colorHex === 0xd946ef) {
      el.warpFlash.style.background =
        'radial-gradient(circle, rgba(255,255,255,0.82) 0%, rgba(217,70,239,0.54) 38%, rgba(126,34,206,0) 76%)';
    } else {
      el.warpFlash.style.background =
        'radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(52,211,153,0.48) 38%, rgba(14,165,233,0) 76%)';
    }
    el.warpFlash.classList.add('show');
    setTimeout(() => el.warpFlash.classList.remove('show'), 95);
  }

  function handleLightspeedStart(info) {
    if (el.feedbackToast) el.feedbackToast.classList.remove('show');
    if (el.speedUpSub && info && info.sub) el.speedUpSub.textContent = info.sub;
    if (el.lightspeedOverlay) {
      el.lightspeedOverlay.className = 'charge';
    }
    if (el.speedUpBanner) {
      el.speedUpBanner.classList.add('show');
    }
  }

  function handleLightspeedFlash() {
    if (el.lightspeedOverlay) {
      el.lightspeedOverlay.className = 'peak';
      setTimeout(() => {
        if (el.lightspeedOverlay.className === 'peak') {
          el.lightspeedOverlay.className = 'fade';
        }
      }, 340);
    }
  }

  function handleLightspeedEnd() {
    if (el.lightspeedOverlay) el.lightspeedOverlay.className = '';
    if (el.speedUpBanner) el.speedUpBanner.classList.remove('show');
  }

  function showFeedback(fb) {
    clearTimeout(toastTimer);
    el.feedbackToast.className = '';
    if (fb.scoreText) {
      el.feedbackToast.innerHTML =
        `<div class="fb-top">${escapeHtml(fb.scoreText)}</div>` +
        (fb.subText ? `<div class="fb-sub">${escapeHtml(fb.subText)}</div>` : '');
    } else {
      el.feedbackToast.textContent = fb.text || '';
    }
    void el.feedbackToast.offsetWidth;
    el.feedbackToast.className = `show ${fb.type}`;

    if (fb.type === 'wrong') {
      el.hitFlash.classList.add('show');
      setTimeout(() => el.hitFlash.classList.remove('show'), 240);
    }

    const duration =
      fb.type === 'sector' ? 2400 : fb.type === 'wrong' ? 1450 : fb.type === 'blast' || fb.type === 'immune' ? 720 : 1050;
    toastTimer = setTimeout(() => {
      el.feedbackToast.classList.remove('show');
    }, duration);
  }

  function getCleanStudentId() {
    return (verifiedStudentId || el.studentIdInput.value || '').trim();
  }

  function openHangarGate() {
    if (!el.hangarGate) return;
    if (el.gateStatusLabel) el.gateStatusLabel.textContent = 'ACCESS GRANTED · OPENING BAY 01';
    el.hangarGate.classList.add('unlocking');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.hangarGate.classList.add('open');
      });
    });
  }

  function closeHangarGate() {
    if (!el.hangarGate) return;
    el.hangarGate.classList.remove('open');
    el.hangarGate.classList.remove('unlocking');
    if (el.gateStatusLabel) el.gateStatusLabel.textContent = 'LAUNCH BAY 01 · SEALED';
  }

  function enterHangar(animateGate) {
    hideVerifyOverlay();
    el.gameOverModal.classList.remove('active');
    el.boardModal.classList.remove('active');
    engine.setHangarOverview(false);
    renderPilotProfile();
    showScreen('hangar');
    if (animateGate) {
      openHangarGate();
    } else if (el.hangarGate) {
      el.hangarGate.classList.add('open');
    }
    audio.startHangarBgm();
  }

  function handleSwitchPilot() {
    audio.unlock();
    audio.playTap();
    verifiedStudentId = '';
    verifiedStudentName = '';
    verifiedHouse = '';
    verifiedHouseTheme = null;
    verifiedClassValue = '';
    verifiedIsTeacher = false;
    serverPassedShips = {};
    activeGameMode = 'classic';
    pilotRecords = { byShip: {}, challengeBest: null, playedCount: 0, totalBestScore: 0 };
    passedState = { passed: {}, passedCount: 0, missing: [2, 3, 4, 5, 6, 7, 8, 9], challengeUnlocked: false };
    el.studentIdInput.value = '';
    el.studentIdInput.type = 'password';
    if (el.pwToggleBtn) {
      el.pwToggleBtn.classList.remove('showing');
      el.pwToggleBtn.setAttribute('aria-label', 'Show password');
    }
    el.loginError.textContent = '';
    el.gameOverModal.classList.remove('active');
    el.boardModal.classList.remove('active');
    engine.setHouseColor(null);
    updateShipCardColors();
    engine.setHangarOverview(true);
    engine.setMode('hangar');
    selectShip(classicShipNum || 2);
    updateShipCardRecords();
    updateSelectedShipPb();
    updateChallengeButton();
    closeHangarGate();
    showScreen('login');
    setTimeout(() => el.studentIdInput.focus(), 180);
  }

  function beginGameplay(gameMode, skipTakeoff) {
    if (!verifiedStudentId && !urlMode) {
      showScreen('login');
      return;
    }
    const targetMode = gameMode === 'challenge' || currentShipNum === 10 ? 'challenge' : 'classic';
    const checkNum = targetMode === 'challenge' ? 10 : currentShipNum;
    if (!isShipUnlocked(checkNum)) {
      showShipLockedModal(checkNum);
      return;
    }

    const startNow = () => {
      activeGameMode = targetMode;
      el.hangarScreen.classList.remove('launching');
      el.gameOverModal.classList.remove('active');
      el.boardModal.classList.remove('active');
      hideVerifyOverlay();
      showScreen('playing');
      if (el.controlHint) {
        el.controlHint.classList.remove('fade-out');
        clearTimeout(window.__starwarpHintTimer);
        window.__starwarpHintTimer = setTimeout(() => el.controlHint.classList.add('fade-out'), 5000);
      }
      engine.startGame(urlStep, activeGameMode);
    };

    if (!skipTakeoff && engine.mode === 'hangar' && el.hangarScreen.classList.contains('active')) {
      el.gameOverModal.classList.remove('active');
      el.boardModal.classList.remove('active');
      hideVerifyOverlay();
      el.hangarScreen.classList.add('launching');
      engine.triggerTakeoff(checkNum, startNow);
    } else {
      audio.playLaunch();
      startNow();
    }
  }

  async function handlePilotLogin() {
    audio.unlock();
    audio.startHangarBgm();
    const pw = (el.studentIdInput.value || '').trim();
    if (!pw) {
      el.loginError.textContent = 'Please enter your Password.';
      el.studentIdInput.focus();
      return;
    }
    el.loginError.textContent = '';

    // Teacher URL preview mode enters Hangar immediately without Sheet deny gate
    if (urlMode) {
      verifiedIsTeacher = urlTeacher;
      verifiedStudentId = urlTeacher ? 'Teacher1' : 's26003';
      verifiedStudentName = urlName || (urlTeacher ? 'Jimmy Kam' : 'Alexander Christopher Wong');
      verifiedClassValue = urlTeacher ? '7A1' : urlMode === 'standard' ? '6C14' : '2A22';
      serverPassedShips =
        urlChallenge || urlTeacher
          ? { 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true }
          : urlPass1
            ? { 2: true, 5: true }
            : {};
      applyHouseColorToEngine(urlTeacher ? '__TEACHER_PURPLE__' : urlHouse || 'red');
      setGradeMode(
        urlMode,
        urlTeacher ? 'Teacher' : urlMode === 'standard' ? 'P4–P6' : 'P1–P3',
        urlTeacher ? 'Teacher Mode · All Ships & Unit X Unlocked · Score not ranked' : 'Preview Mode',
        true
      );
      hbBand = currentGradeMode;
      updateHomeBoardTabs();
      await refreshScoresCache();
      enterHangar(true);
      return;
    }

    if (!sheet.isLiveSheetConnected()) {
      setVerifyState(
        'denied',
        'VERIFICATION UNAVAILABLE',
        'Command uplink is not configured yet.'
      );
      audio.playWrong();
      return;
    }

    setVerifyState(
      'loading',
      'Verifying Pilot Identity...',
      'Connecting to Starfleet Command...'
    );

    let res;
    try {
      res = await Promise.race([
        sheet.lookupByPassword(pw),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 9000)),
      ]);
    } catch (err) {
      setVerifyState(
        'denied',
        'CONNECTION TIMEOUT',
        'Could not reach Starfleet Command. Please check Wi-Fi and try again.'
      );
      audio.playWrong();
      return;
    }

    if (!res || !res.ok || res.source !== 'sheet') {
      setVerifyState(
        'denied',
        'VERIFICATION FAILED',
        'Unable to verify pilot credentials. Please try again.'
      );
      audio.playWrong();
      return;
    }

    if (!res.found) {
      verifiedStudentId = '';
      verifiedStudentName = '';
      verifiedHouse = '';
      verifiedHouseTheme = null;
      verifiedClassValue = '';
      verifiedIsTeacher = false;
      serverPassedShips = {};
      engine.setHouseColor(null);
      updateShipCardColors();
      setVerifyState(
        'denied',
        'ACCESS DENIED',
        'Passcode not recognized by Starfleet Command. Please check and try again.'
      );
      audio.playWrong();
      return;
    }

    // Verified! Detect Teacher accounts ("Teacher1", "Teacher2", etc.) -> Purple theme!
    verifiedStudentId = res.studentId || '';
    verifiedStudentName = res.studentName || '';
    verifiedClassValue = res.classValue || '';
    verifiedIsTeacher = Boolean(res.isTeacher || (sheet.isTeacherId && sheet.isTeacherId(verifiedStudentId)));
    serverPassedShips = verifiedIsTeacher
      ? { 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true }
      : res.passedShips || {};
    applyHouseColorToEngine(verifiedIsTeacher ? '__TEACHER_PURPLE__' : res.house || '');
    const modeName = verifiedIsTeacher ? 'Teacher Mode' : res.mode === 'standard' ? 'Standard Mode' : 'Beginner Mode';
    const clsPart = verifiedClassValue ? ` (${verifiedClassValue})` : '';
    const gLabel = verifiedIsTeacher ? 'Teacher' : res.grade ? `P${res.grade}` : res.mode === 'standard' ? 'P4–P6' : 'P1–P3';
    const housePart = verifiedIsTeacher ? ' · Purple Armory' : verifiedHouseTheme ? ` · ${verifiedHouseTheme.label} House` : '';
    setGradeMode(
      verifiedIsTeacher ? 'standard' : res.mode,
      gLabel,
      verifiedIsTeacher
        ? 'Teacher Mode · All Ships & Unit X Unlocked · Score not ranked'
        : `Ready for launch · ${gLabel}${clsPart}${housePart} (${modeName})`,
      true
    );
    hbBand = verifiedIsTeacher ? 'standard' : res.mode;
    updateHomeBoardTabs();

    setVerifyState('loading', 'Loading Pilot Profile...', `Fetching personal records for ${verifiedStudentName || verifiedStudentId}`);
    await refreshScoresCache();

    const welcomeName = verifiedStudentName ? `${verifiedStudentName} (${verifiedStudentId})` : verifiedStudentId;
    setVerifyState('granted', 'WELCOME, ' + welcomeName, `${gLabel}${clsPart}${housePart} · ${modeName}`);
    audio.playTierUp();
    setTimeout(() => {
      enterHangar(true);
    }, 680);
  }

  function getPilotRank(score, isChallenge) {
    const s = Number(score) || 0;
    if (isChallenge) {
      if (s >= 10000) return { icon: '👑', label: 'Quantum Legend', bg: 'linear-gradient(135deg, rgba(168,85,247,0.55), rgba(234,179,8,0.45))', border: '#fde047' };
      if (s >= 6500) return { icon: '🌌', label: 'Void Commander', bg: 'linear-gradient(135deg, rgba(147,51,234,0.5), rgba(236,72,153,0.4))', border: '#f0abfc' };
      if (s >= 4000) return { icon: '⚡', label: 'Hypernova Ace', bg: 'linear-gradient(135deg, rgba(126,34,206,0.48), rgba(56,189,248,0.38))', border: '#c084fc' };
      if (s >= 2200) return { icon: '🚀', label: 'Galaxy Traveller', bg: 'linear-gradient(135deg, rgba(79,70,229,0.45), rgba(14,165,233,0.38))', border: '#7dd3fc' };
      if (s >= 1000) return { icon: '🛸', label: 'Void Explorer', bg: 'linear-gradient(135deg, rgba(88,28,135,0.48), rgba(59,130,246,0.32))', border: '#a78bfa' };
      return { icon: '🌟', label: 'Void Challenger', bg: 'linear-gradient(135deg, rgba(55,48,163,0.42), rgba(15,23,42,0.5))', border: '#94a3b8' };
    }
    if (s >= 10000) return { icon: '👑', label: 'Cosmic Legend', bg: 'linear-gradient(135deg, rgba(234,179,8,0.48), rgba(249,115,22,0.42))', border: '#fde047' };
    if (s >= 7000) return { icon: '🌠', label: 'Supernova Commander', bg: 'linear-gradient(135deg, rgba(236,72,153,0.45), rgba(139,92,246,0.42))', border: '#f0abfc' };
    if (s >= 4500) return { icon: '⚡', label: 'Starship Captain', bg: 'linear-gradient(135deg, rgba(14,165,233,0.45), rgba(16,185,129,0.38))', border: '#6ee7b7' };
    if (s >= 2800) return { icon: '🧭', label: 'Nebula Navigator', bg: 'linear-gradient(135deg, rgba(56,189,248,0.4), rgba(99,102,241,0.38))', border: '#7dd3fc' };
    if (s >= 1500) return { icon: '🚀', label: 'Galaxy Traveller', bg: 'linear-gradient(135deg, rgba(99,102,241,0.42), rgba(14,165,233,0.34))', border: '#93c5fd' };
    if (s >= 700) return { icon: '☄️', label: 'Meteor Hunter', bg: 'linear-gradient(135deg, rgba(245,158,11,0.32), rgba(59,130,246,0.28))', border: '#fcd34d' };
    if (s >= 250) return { icon: '🛰️', label: 'Space Scout', bg: 'linear-gradient(135deg, rgba(30,64,175,0.38), rgba(15,23,42,0.5))', border: '#94a3b8' };
    return { icon: '🌟', label: 'Star Cadet', bg: 'linear-gradient(135deg, rgba(51,65,85,0.55), rgba(15,23,42,0.55))', border: '#64748b' };
  }

  async function handleGameOver(summary) {
    const studentId = verifiedStudentId || getCleanStudentId() || 'guest';
    const studentName = verifiedStudentName || '';
    const house = verifiedHouse || '';
    const isChallenge = summary.gameMode === 'challenge' || Number(summary.ship) === (sheet.CHALLENGE_SHIP_ID || 10);
    const modelNum = summary.shipModel || (isChallenge ? currentShipNum : summary.ship);
    const def =
      window.STARWARP_SHIPS.getEffectiveDef
        ? window.STARWARP_SHIPS.getEffectiveDef(modelNum, verifiedHouseTheme)
        : ships.find((s) => s.num === modelNum) || ships[0];

    el.goShipBadge.textContent = isChallenge ? '⚡ UNIT X · Omega-X' : `#${def.num} ${def.name}`;
    const nameLabel = studentName ? `${studentName} (${studentId})` : `Pilot ${studentId}`;
    const houseLabel = verifiedHouseTheme ? ` · ${verifiedHouseTheme.label} House` : '';
    el.goPlayerLabel.textContent = `${nameLabel}${houseLabel} · ${currentGradeLabel}`;
    el.goScore.textContent = summary.score.toLocaleString();
    if (el.goRankBadge) {
      const rank = getPilotRank(summary.score, isChallenge);
      el.goRankBadge.textContent = `${rank.icon} ${rank.label}`;
      el.goRankBadge.style.background = rank.bg;
      el.goRankBadge.style.borderColor = rank.border;
      el.goRankBadge.style.display = 'inline-flex';
    }
    el.goMaxMult.textContent = summary.maxMultiple;
    el.goCorrect.textContent = String(summary.correctCount);
    el.goMeteors.textContent = String(summary.meteorsBlasted || 0);
    el.goStreak.textContent = `${summary.bestStreak}×`;
    el.goAccuracy.textContent = `${summary.accuracy}%`;
    el.goSector.textContent = isChallenge ? `Void S${summary.sectorReached || 1}` : `Galaxy ${summary.sectorReached || 1}`;
    el.syncStatusPill.className = 'sync-pill';
    el.syncStatusPill.textContent = 'Saving score...';
    el.gameOverModal.classList.add('active');

    const payload = {
      studentId,
      studentName,
      house,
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

    if (verifiedIsTeacher || (sheet.isTeacherId && sheet.isTeacherId(studentId))) {
      el.syncStatusPill.className = 'sync-pill';
      el.syncStatusPill.textContent = 'Teacher Mode · Score not recorded on leaderboard';
      return;
    }

    if (urlMode || urlStep > 1) {
      el.syncStatusPill.className = 'sync-pill';
      el.syncStatusPill.textContent = 'Preview mode (score not recorded)';
      return;
    }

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
    refreshScoresCache();
  }

  function renderModalScoreboard(meta) {
    if (meta) {
      if (meta.source === 'sheet') {
        el.boardSourceBadge.className = 'sync-pill live';
        el.boardSourceBadge.textContent = 'Starfleet Live';
      } else {
        el.boardSourceBadge.className = meta.ok ? 'sync-pill' : 'sync-pill warn';
        el.boardSourceBadge.textContent = meta.ok ? 'Local Storage' : 'Offline Fallback';
      }
    }

    renderHouseTotalsStrip(el.modalHouseTotals);

    const filterNum = boardFilter !== 'all' ? Number(boardFilter) : null;
    const matching = cachedScores.filter(
      (r) => rowMatchesBand(r, modalBand) && (!filterNum || Number(r.ship) === filterNum)
    );
    // Keep ONLY each student's SINGLE BEST score (no duplicate students!)
    const rows = sheet.dedupeBestPerStudent(matching);

    const currentId = getCleanStudentId();
    const pb = sheet.getPersonalBest(rows, currentId);
    if (pb && currentId) {
      el.pbBanner.style.display = 'flex';
      el.pbId.textContent = verifiedStudentName ? `${verifiedStudentName} (${currentId})` : currentId;
      el.pbScore.textContent = pb.score.toLocaleString();
      el.pbDetail.textContent =
        Number(pb.ship) === (sheet.CHALLENGE_SHIP_ID || 10)
          ? `⚡ Challenge · ${pb.maxMultiple}`
          : `Ship #${pb.ship} · ${pb.maxMultiple}`;
    } else {
      el.pbBanner.style.display = 'none';
    }

    if (!rows.length) {
      const bandLabel = modalBand === 'beginner' ? 'P1–P3' : 'P4–P6';
      el.boardBody.innerHTML = `<tr><td colspan="10" class="empty-state">No ${bandLabel} scores yet. Launch a mission to claim Rank #1!</td></tr>`;
      return;
    }

    el.boardBody.innerHTML = rows
      .slice(0, 10)
      .map((r, i) => {
        const rank = i + 1;
        const rankCls = rank <= 3 ? ` r${rank}` : '';
        const hTheme = sheet.resolveHouse(r.house);
        const isMe =
          currentId &&
          String(r.studentId).trim().toLowerCase() === currentId.toLowerCase();
        const isChallengeRow = Number(r.ship) === (sheet.CHALLENGE_SHIP_ID || 10);
        const shipDef = !isChallengeRow ? ships.find((s) => s.num === Number(r.ship)) : null;
        const shipLabel = isChallengeRow ? '⚡ Challenge' : shipDef ? `#${shipDef.num} ${shipDef.name}` : `#${r.ship}`;
        const nameText = r.studentName || '—';
        const isLong = nameText.length > 18;
        const classText = r.classValue || '—';
        const houseLabel = hTheme ? hTheme.label : r.house || '—';
        const rowCls = (hTheme ? 'house-row' : '') + (isMe ? ' me-row' : '');
        const rowStyle = hTheme
          ? ` style="background:${hTheme.bg};color:${hTheme.text};text-shadow:${hTheme.textShadow};"`
          : '';
        return `
          <tr class="${rowCls.trim()}"${rowStyle}>
            <td><span class="rank-badge${rankCls}">${rank}</span></td>
            <td><strong>${escapeHtml(r.studentId)}</strong></td>
            <td class="name-cell"><div class="name-flex${isLong ? ' long-name' : ''}" title="${escapeHtml(nameText)}">${escapeHtml(nameText)}</div></td>
            <td class="class-cell">${escapeHtml(classText)}</td>
            <td><span class="house-chip-inline">${escapeHtml(houseLabel)}</span></td>
            <td><span class="ship-cell-badge">${escapeHtml(shipLabel)}</span></td>
            <td><strong>${Number(r.score).toLocaleString()}</strong></td>
            <td>${escapeHtml(r.maxMultiple)}</td>
            <td>${Number(r.bestStreak)}×</td>
            <td>${Number(r.accuracy)}%</td>
          </tr>
        `;
      })
      .join('');
  }

  async function loadScoreboard() {
    el.boardBody.innerHTML = '<tr><td colspan="10" class="empty-state">Loading scores...</td></tr>';
    const meta = await refreshScoresCache();
    renderModalScoreboard(meta);
  }

  function openScoreboard() {
    audio.unlock();
    audio.playTap();
    modalBand = currentGradeMode;
    document.querySelectorAll('[data-modal-band]').forEach((b) => {
      b.classList.toggle('active', b.dataset.modalBand === modalBand);
    });
    el.boardModal.classList.add('active');
    loadScoreboard();
  }

  function bindControls() {
    if (el.pwToggleBtn) {
      el.pwToggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const isPw = el.studentIdInput.type === 'password';
        el.studentIdInput.type = isPw ? 'text' : 'password';
        el.pwToggleBtn.classList.toggle('showing', isPw);
        el.pwToggleBtn.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');
        el.studentIdInput.focus();
      });
    }
    if (el.loginSubmitBtn) {
      el.loginSubmitBtn.addEventListener('click', handlePilotLogin);
    }
    el.studentIdInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        el.studentIdInput.blur();
        handlePilotLogin();
      }
    });

    if (el.switchPilotBtn) {
      el.switchPilotBtn.addEventListener('click', handleSwitchPilot);
    }

    if (el.hostMultiplayerBtn) {
      el.hostMultiplayerBtn.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        showHostMultiplayerModal();
      });
    }

    if (el.joinMultiplayerBtn) {
      el.joinMultiplayerBtn.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        showJoinMultiplayerModal();
      });
    }

    el.launchBtn.addEventListener('click', () => {
      audio.unlock();
      beginGameplay(currentShipNum === 10 ? 'challenge' : 'classic');
    });

    el.verifyRetryBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      hideVerifyOverlay();
      el.studentIdInput.focus();
      el.studentIdInput.select();
    });
    el.verifyCloseBtn.addEventListener('click', () => {
      audio.playTap();
      hideVerifyOverlay();
    });

    el.hbTabBeg.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      hbBand = 'beginner';
      updateHomeBoardTabs();
      renderHomeBoard();
    });
    el.hbTabStd.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      hbBand = 'standard';
      updateHomeBoardTabs();
      renderHomeBoard();
    });
    el.hbRefreshBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      refreshScoresCache();
    });
    if (el.hbToggleBtn && el.homeBoardPanel) {
      el.hbToggleBtn.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        const isCollapsed = el.homeBoardPanel.classList.toggle('collapsed');
        el.hbToggleBtn.textContent = isCollapsed ? '▸' : '▾';
      });
    }

    document.querySelectorAll('[data-modal-band]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        modalBand = btn.dataset.modalBand;
        document.querySelectorAll('[data-modal-band]').forEach((b) => {
          b.classList.toggle('active', b.dataset.modalBand === modalBand);
        });
        renderModalScoreboard(null);
      });
    });

    [el.muteBtnLogin, el.muteBtnHangar, el.muteBtnHud].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.toggleMute();
        updateAudioIcons();
      });
    });

    [el.bgmBtnLogin, el.bgmBtnHangar, el.bgmBtnHud].forEach((btn) => {
      if (!btn) return;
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
      enterHangar();
      refreshScoresCache();
    });

    el.playAgainBtn.addEventListener('click', () => {
      audio.unlock();
      beginGameplay(activeGameMode);
    });
    el.changeShipBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      el.gameOverModal.classList.remove('active');
      engine.setMode('hangar');
      enterHangar();
      refreshScoresCache();
    });

    if (el.openBoardBtnLogin) el.openBoardBtnLogin.addEventListener('click', openScoreboard);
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

    let startX = null;
    let startY = null;
    let didSwipe = false;
    let fireInterval = null;

    const stopCanvasFire = () => {
      if (fireInterval) {
        clearInterval(fireInterval);
        fireInterval = null;
      }
      startX = null;
      startY = null;
    };

    el.canvas.addEventListener('pointerdown', (e) => {
      if (engine.mode !== 'playing') return;
      audio.unlock();
      startX = e.clientX;
      startY = e.clientY;
      didSwipe = false;
      engine.fireLaser();
      if (!fireInterval) {
        fireInterval = setInterval(() => {
          if (engine.mode === 'playing' && !didSwipe) engine.fireLaser();
        }, 185);
      }
    });

    el.canvas.addEventListener('pointermove', (e) => {
      if (engine.mode !== 'playing' || startX === null) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!didSwipe && Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy)) {
        didSwipe = true;
        engine.moveLane(dx > 0 ? 1 : -1);
        startX = e.clientX;
      }
    });

    ['pointerup', 'pointercancel', 'pointerleave'].forEach((evt) => {
      el.canvas.addEventListener(evt, stopCanvasFire);
    });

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
        engine.fireLaser();
      }
    });
  }

  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // Unlock & start dreamy ambient Hangar BGM on first interaction (iPad Safari autoplay safe)
  const startHangarAudioOnce = () => {
    if (engine.mode === 'hangar') {
      audio.startHangarBgm();
    }
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
      window.removeEventListener(evt, startHangarAudioOnce);
    });
  };
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, startHangarAudioOnce, { passive: true });
  });

  initSplash();
  buildShipGrid();
  buildBoardFilters();
  selectShip(currentShipNum);
  setGradeMode(currentGradeMode, currentGradeLabel, null, false);
  updateHomeBoardTabs();
  updateAudioIcons();
  bindControls();
  refreshScoresCache();
  // Attempt gentle start immediately (works on browsers that permit autoplay)
  audio.startHangarBgm();
})();
