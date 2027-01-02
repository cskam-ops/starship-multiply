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

  // v42.0: One-time pre-launch localStorage reset for all student devices (preserves Teacher keys, audio mute & endpoint overrides)
  (function runLaunchResetIfNeeded() {
    const epoch = cfg && cfg.LAUNCH_RESET_EPOCH;
    if (!epoch) return;
    try {
      if (localStorage.getItem('starship_launch_epoch') === epoch) return;
      const toRemove = [
        KEYS.SCORES,
        KEYS.STUDENT_ID,
        KEYS.SELECTED_SHIP,
        KEYS.GRADE_MODE,
      ];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k.toLowerCase().includes('teacher')) continue;
        if (
          k.startsWith('starship_tut_v1_') ||
          k.startsWith('starship_seen_unlocks_v1_') ||
          k.startsWith('starship_inv_v1_') ||
          k.startsWith('starship_cadet_prog_v1_')
        ) {
          toRemove.push(k);
        }
      }
      toRemove.forEach((k) => {
        if (!k) return;
        try {
          localStorage.removeItem(k);
        } catch (e) {}
      });
      localStorage.setItem('starship_launch_epoch', epoch);
    } catch (e) {}
  })();

  function _cadetProgKey(id) {
    return `starship_cadet_prog_v1_${String(id || 'cadet').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_')}`;
  }
  function _readCadetProg(id) {
    if (!id || !sheet.isCadetId || !sheet.isCadetId(id)) return { passedShips: {}, byShip: {}, challengeBest: null };
    try {
      const raw = localStorage.getItem(_cadetProgKey(id));
      const d = raw ? JSON.parse(raw) : null;
      if (d && typeof d === 'object') {
        return {
          passedShips: d.passedShips && typeof d.passedShips === 'object' ? d.passedShips : {},
          byShip: d.byShip && typeof d.byShip === 'object' ? d.byShip : {},
          challengeBest: d.challengeBest || null,
        };
      }
    } catch (e) {}
    return { passedShips: {}, byShip: {}, challengeBest: null };
  }
  function _recordCadetProg(id, summary, isChallenge) {
    if (!id || !sheet.isCadetId || !sheet.isCadetId(id)) return;
    const prog = _readCadetProg(id);
    const sNum = Number(summary.ship);
    const sc = Number(summary.score) || 0;
    const rec = { ship: sNum, score: sc, correctCount: Number(summary.correctCount) || 0 };
    if (isChallenge) {
      if (!prog.challengeBest || sc > Number(prog.challengeBest.score || 0)) prog.challengeBest = rec;
    } else if (sNum >= 2 && sNum <= 9) {
      if (rec.correctCount >= 10) prog.passedShips[sNum] = true;
      if (!prog.byShip[sNum] || sc > Number(prog.byShip[sNum].score || 0)) prog.byShip[sNum] = rec;
    }
    try {
      localStorage.setItem(_cadetProgKey(id), JSON.stringify(prog));
    } catch (e) {}
  }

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
  const ARMORY_UI_ORDER = [2, 3, 4, 5, 10, 11, 6, 7, 8, 9]; // Matches 3D Iron Man semi-circle 1:1!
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
    onMpMeteorHit: (qNum, mIdx, dmg) => {
      if (window.STARWARP_MP && window.STARWARP_MP.client) {
        window.STARWARP_MP.client.reportMeteorHit(qNum, mIdx, dmg);
      }
    },
    onMpPlayerSync: (patch) => {
      if (window.STARWARP_MP && window.STARWARP_MP.client) {
        window.STARWARP_MP.client.syncLocalPlayer(patch);
      }
    },
    onMpHostWave: (waveNum) => {
      if (window.STARWARP_MP && window.STARWARP_MP.client) {
        window.STARWARP_MP.client.updateHostWave(waveNum);
      }
    },
    onMpStageComplete: (stage) => {
      handleMpStageComplete(stage);
    },
    onMpMatchComplete: () => {
      handleMpMatchComplete();
    },
    onMpDroneEnter: () => {
      const pill = document.getElementById('mpHudAlivePill');
      if (pill) {
        pill.style.display = 'inline-flex';
        pill.classList.remove('is-eliminated');
        pill.classList.add('is-drone');
        pill.textContent = 'ASSISTING DRONE · 1 SHIELD';
      }
      if (el.controlHint) {
        el.controlHint.classList.remove('fade-out', 'survive-hint');
        el.controlHint.classList.add('drone-hint');
        el.controlHint.textContent = 'WHITE DRONE ACTIVE (¼ DMG) · 1 Shield! Hit = 7s Redeploy!';
      }
    },
    onMpDroneFreeze: (sec) => {
      const b = document.getElementById('droneFreezeBanner');
      const sub = document.getElementById('droneFreezeSub');
      if (!b) return;
      if (sec > 0) {
        b.style.display = 'block';
        if (sub) sub.textContent = `New drone ready in ${sec.toFixed(1)}s...`;
      } else {
        b.style.display = 'none';
      }
    },
    onMpDroneFreezeTick: (sec) => {
      const b = document.getElementById('droneFreezeBanner');
      const sub = document.getElementById('droneFreezeSub');
      if (b && sec > 0) {
        b.style.display = 'block';
        if (sub) sub.textContent = `New drone ready in ${Math.max(0, sec).toFixed(1)}s...`;
      }
    },
    onMpBossUi: (ui) => {
      renderMpBossUi(ui);
    },
    onMpBossBeamGlare: (stage, durSec) => {
      triggerBossBeamGlare(stage, durSec);
    },
    onMpBossHit: (dmg) => {
      if (window.STARWARP_MP && window.STARWARP_MP.client) {
        window.STARWARP_MP.client.reportBossDamage(dmg);
      }
      engine.applyLocalBossDamage(dmg);
    },
    onMpHostBossStart: (stage, bossState) => {
      if (window.STARWARP_MP && window.STARWARP_MP.client) {
        window.STARWARP_MP.client.hostStartBoss(stage, bossState);
      }
    },
    onMpHostBossSync: (patch) => {
      if (window.STARWARP_MP && window.STARWARP_MP.client) {
        window.STARWARP_MP.client.hostSyncBoss(patch);
      }
    },
    onMpHostBossEnd: (stage) => {
      if (window.STARWARP_MP && window.STARWARP_MP.client) {
        window.STARWARP_MP.client.hostEndBoss(stage);
      }
    },
    onMpBossDefeated: async (stage) => {
      const st = Number(stage) || 0;
      if (st > mpHighestBossCleared) mpHighestBossCleared = st;
      if (st >= 3) {
        handleMpMatchComplete('victory');
      } else {
        handleMpStageComplete(st);
      }
    },
    onMpEliminated: (waveNum) => {
      const pill = document.getElementById('mpHudAlivePill');
      if (pill) {
        pill.style.display = 'inline-flex';
        pill.classList.remove('is-drone');
        pill.classList.add('is-eliminated');
        pill.textContent = `ELIMINATED · Q${waveNum}`;
      }
      if (el.controlHint) {
        el.controlHint.classList.remove('fade-out', 'drone-hint');
        el.controlHint.classList.add('survive-hint');
        el.controlHint.textContent = `ELIMINATED AT Q${waveNum} · Spectating remaining survivors!`;
      }
    },
    onMpNameTags: (tags) => {
      renderMpNameTags(tags);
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

  const customApi = window.STARWARP_CUSTOM;
  const urlCustom = new URLSearchParams(window.location.search).get('custom') === '1';

  function isCustomBayUnlocked() {
    // v19.0: Custom Bay is unlocked from day 1 for ALL students!
    return true;
  }

  function isShipUnlocked(shipNum) {
    if (shipNum === 11) return isCustomBayUnlocked();
    if (verifiedIsTeacher || urlChallenge) return true;
    return Boolean(unlockState && unlockState.unlockedMap && unlockState.unlockedMap[shipNum]);
  }

  function isChallengeUnlocked() {
    return isShipUnlocked(10);
  }

  function updateLaunchControls() {
    const unlocked = isShipUnlocked(currentShipNum);
    const onCustomBay = currentShipNum === 11;
    if (el.hangarScreen) {
      el.hangarScreen.classList.toggle('custom-bay-selected', onCustomBay);
    }
    const customBtn = document.getElementById('openCustomLabBtn');
    if (customBtn) {
      customBtn.style.display = 'none';
    }
    if (el.hostMultiplayerBtn) {
      el.hostMultiplayerBtn.style.display = verifiedIsTeacher ? 'inline-flex' : 'none';
      el.hostMultiplayerBtn.textContent = 'HOST';
    }
    if (el.joinMultiplayerBtn) {
      el.joinMultiplayerBtn.style.display = 'inline-flex';
      el.joinMultiplayerBtn.textContent = verifiedIsTeacher ? 'JOIN' : 'JOIN MULTIPLAYER';
    }
    if (el.launchBtn) {
      el.launchBtn.classList.toggle('btn-custom-mode', onCustomBay);
      if (onCustomBay) {
        el.launchBtn.classList.remove('launch-locked');
        el.launchBtn.textContent = 'CUSTOM SPACECRAFT';
      } else if (unlocked) {
        el.launchBtn.classList.remove('launch-locked');
        el.launchBtn.textContent =
          currentShipNum === 10
            ? 'LAUNCH UNIT X ▶'
            : 'LAUNCH MISSION ▶';
      } else {
        el.launchBtn.classList.add('launch-locked');
        el.launchBtn.textContent = '🔒 LOCKED';
      }
    }
  }

  function updateChallengeButton() {
    const safeMap = Object.assign({}, unlockState.unlockedMap, { 11: true });
    engine.setShipUnlocks(safeMap, unlockState.reasonMap, passedState.passed || {});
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

  /* ================= v14.0: CLASSROOM MULTIPLAYER UI CONTROLLER ================= */
  const mp = window.STARWARP_MP;
  const mpEl = {
    nameOverlay: document.getElementById('mpNameOverlay'),
    alivePill: document.getElementById('mpHudAlivePill'),
    hostLobby: document.getElementById('mpHostLobby'),
    hostPin: document.getElementById('mpHostPin'),
    hostModeBadge: document.getElementById('mpHostModeBadge'),
    hostStagePreview: document.getElementById('mpHostStagePreview'),
    hostCount: document.getElementById('mpHostCount'),
    modeCoopBtn: document.getElementById('mpModeCoopBtn'),
    modeSurviveBtn: document.getElementById('mpModeSurviveBtn'),
    modeDesc: document.getElementById('mpModeDesc'),
    hostGrid: document.getElementById('mpHostPlayerGrid'),
    hostCloseBtn: document.getElementById('mpHostCloseBtn'),
    hostAddBotsBtn: document.getElementById('mpHostAddBotsBtn'),
    hostStartBtn: document.getElementById('mpHostStartBtn'),
    joinModal: document.getElementById('mpJoinModal'),
    joinShipChip: document.getElementById('mpJoinShipChip'),
    joinPinInput: document.getElementById('mpJoinPinInput'),
    joinError: document.getElementById('mpJoinError'),
    joinCancelBtn: document.getElementById('mpJoinCancelBtn'),
    joinSubmitBtn: document.getElementById('mpJoinSubmitBtn'),
    waitModal: document.getElementById('mpStudentWait'),
    waitPin: document.getElementById('mpWaitPin'),
    waitModeBadge: document.getElementById('mpWaitModeBadge'),
    waitPilotChip: document.getElementById('mpWaitPilotChip'),
    waitStatus: document.getElementById('mpWaitStatus'),
    waitCount: document.getElementById('mpWaitCount'),
    waitLeaveBtn: document.getElementById('mpWaitLeaveBtn'),
    waitDemoStartBtn: document.getElementById('mpWaitDemoStartBtn'),
    intModal: document.getElementById('mpIntermissionModal'),
    intTitle: document.getElementById('mpIntTitle'),
    intBadge: document.getElementById('mpIntBadge'),
    intAlive: document.getElementById('mpIntAlive'),
    intDrones: document.getElementById('mpIntDrones'),
    intDronesLbl: document.getElementById('mpIntDronesLbl'),
    intHits: document.getElementById('mpIntHits'),
    intHitsLbl: document.getElementById('mpIntHitsLbl'),
    intSurvivorsWrap: document.getElementById('mpIntSurvivorsWrap'),
    intSurvivors: document.getElementById('mpIntSurvivors'),
    intHouses: document.getElementById('mpIntHouses'),
    intWaitText: document.getElementById('mpIntWaitText'),
    intEndBtn: document.getElementById('mpIntEndBtn'),
    intContinueBtn: document.getElementById('mpIntContinueBtn'),
    sumModal: document.getElementById('mpSummaryModal'),
    sumEyebrow: document.getElementById('mpSumEyebrow'),
    sumTitle: document.getElementById('mpSumTitle'),
    sumBadge: document.getElementById('mpSumBadge'),
    sumMvpCard: document.getElementById('mpSumMvpCard'),
    sumAlive: document.getElementById('mpSumAlive'),
    sumDrones: document.getElementById('mpSumDrones'),
    sumDronesLbl: document.getElementById('mpSumDronesLbl'),
    sumHits: document.getElementById('mpSumHits'),
    sumHitsLbl: document.getElementById('mpSumHitsLbl'),
    sumSurvivorsWrap: document.getElementById('mpSumSurvivorsWrap'),
    sumSurvivors: document.getElementById('mpSumSurvivors'),
    sumHouses: document.getElementById('mpSumHouses'),
    sumPodiumLbl: document.getElementById('mpSumPodiumLbl'),
    sumPodium: document.getElementById('mpSumPodium'),
    sumBackBtn: document.getElementById('mpSumBackBtn'),
    fbInput: document.getElementById('firebaseUrlInput'),
    fbSaveBtn: document.getElementById('saveFirebaseUrlBtn'),
    fbBadge: document.getElementById('firebaseStatusBadge'),
    bossPanel: document.getElementById('bossHudPanel'),
    bossEyebrow: document.getElementById('bossHudEyebrow'),
    bossName: document.getElementById('bossHudName'),
    bossHpText: document.getElementById('bossHudHpText'),
    bossHpFill: document.getElementById('bossHudHpFill'),
    bossAlert: document.getElementById('bossAlertStrip'),
    droneFreezeBanner: document.getElementById('droneFreezeBanner'),
  };
  let mpLastCmdTs = 0;
  let mpSelectedMode = 'coop'; // 'coop' | 'survive'
  let mpHighestBossCleared = 0;
  let mpRaidDropQueued = false;
  let mpMatchFinished = false;
  const pendingHangarDrops = [];

  function queueHangarDrop(drop) {
    if (!drop) return;
    pendingHangarDrops.push(drop);
  }

  function flushPendingHangarDrops() {
    const dropModalEl = document.getElementById('dailyDropModal');
    if (dropModalEl && dropModalEl.classList.contains('active')) return true;
    if (!pendingHangarDrops.length) return false;
    if (!el.hangarScreen || !el.hangarScreen.classList.contains('active')) return true;
    if (ucEl.overlay && ucEl.overlay.classList.contains('active')) return true;
    if (el.gameOverModal && el.gameOverModal.classList.contains('active')) return true;
    if (mpEl.sumModal && mpEl.sumModal.classList.contains('active')) return true;
    const next = pendingHangarDrops.shift();
    if (next && window.__openDailyDropModal) {
      setTimeout(() => window.__openDailyDropModal(next), 380);
      return true;
    }
    return false;
  }

  async function maybeQueueRaidProgressDrop(stageCleared) {
    if (mpRaidDropQueued || verifiedIsTeacher) return;
    const st = Math.max(0, Number(stageCleared) || 0);
    if (st < 1) return;
    if (!customApi || !customApi.inventory || !customApi.inventory.grantBossVictoryDrop) return;
    mpRaidDropQueued = true;
    const drop = await customApi.inventory.grantBossVictoryDrop(false, st);
    if (drop) queueHangarDrop(drop);
  }

  function renderMpBossUi(ui) {
    if (!mpEl.bossPanel) return;
    if (!ui) {
      mpEl.bossPanel.style.display = 'none';
      if (el.hudScreen) el.hudScreen.classList.remove('boss-active');
      return;
    }
    if (el.hudScreen) el.hudScreen.classList.add('boss-active');
    mpEl.bossPanel.style.display = 'flex';
    mpEl.bossPanel.className = `boss-hud-panel stage-${ui.stage || 1}`;
    const bStage = Number(ui.stage) || 1;
    if (bStage > 0 && bStage !== lastCmdBossStage) {
      lastCmdBossStage = bStage;
      showCommanderLine({
        eyebrow: `★ BOSS ALERT · ${ui.name || `C${bStage} BOSS`} ★`,
        message: 'Check the multiples the boss will shoot and dodge onto the safe lanes!',
        durationMs: 4400,
        pos: 'bottom',
      });
    }
    const dmgTag = (ui.beamDamage || 1) >= 2 ? ' · ⚡ 2× SHIELD DMG' : '';
    const dmgShort = (ui.beamDamage || 1) >= 2 ? ' · ⚡ 2× DMG' : '';
    if (mpEl.bossEyebrow) mpEl.bossEyebrow.textContent = `★ ALIEN BOSS · C${ui.stage || 1}${dmgTag} ★`;
    if (mpEl.bossName) mpEl.bossName.textContent = ui.name || 'BOSS';
    const hp = Math.max(0, Number(ui.hp) || 0);
    const maxHp = Math.max(1, Number(ui.maxHp) || 1);
    const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    if (mpEl.bossHpText) {
      mpEl.bossHpText.textContent =
        ui.phase === 'barrage'
          ? `${hp.toLocaleString()} / ${maxHp.toLocaleString()} HP · 🛡 SHIELDED`
          : `${hp.toLocaleString()} / ${maxHp.toLocaleString()} HP`;
    }
    if (mpEl.bossHpFill) {
      mpEl.bossHpFill.style.width = `${pct.toFixed(1)}%`;
      mpEl.bossHpFill.classList.toggle('danger', pct <= 35);
    }
    if (mpEl.bossAlert) {
      const f = ui.factor || 2;
      const t = (Number(ui.timer) || 0).toFixed(1);
      mpEl.bossAlert.className = `boss-alert-strip phase-${ui.phase || 'preview'}`;
      if (ui.phase === 'barrage') {
        const st = Number(ui.stage) || 1;
        mpEl.bossAlert.textContent =
          st >= 3
            ? `🛡 BOSS IMMUNE · 🔥 4-LANE FIREBALL VOLLEY! DODGE! · ${t}s`
            : st === 2
              ? `🛡 BOSS IMMUNE · ❄ 3-LANE ICE & METEOR VOLLEY! · ${t}s`
              : `🛡 BOSS IMMUNE · ☄ 3-LANE METEOR VOLLEY! · ${t}s`;
      } else if (ui.phase === 'preview') {
        mpEl.bossAlert.textContent = `⚠ TARGET FACTOR: ${f} (${t}s)${dmgShort}`;
      } else if (ui.phase === 'dodge') {
        mpEl.bossAlert.textContent = `⚠ DODGE MULTIPLES OF ${f}! · ${t}s${dmgShort}`;
      } else if (ui.phase === 'beam') {
        mpEl.bossAlert.textContent = `⚡ ENERGY BEAM! MULTIPLES OF ${f}!${dmgShort}`;
      } else {
        mpEl.bossAlert.textContent = `🔥 FIRE AT ${ui.name || 'THE BOSS'}! · ${t}s`;
      }
    }
    if (el.controlHint && !engine.mpIsDrone && !engine.mpEliminated) {
      el.controlHint.textContent = 'BOSS BATTLE! Tap anywhere to FIRE · Avoid multiples of the Boss factor!';
    }
  }

  let bossBeamGlareTimer = null;
  function triggerBossBeamGlare() {
    // v35.0: Radial spread glare removed per teacher feedback; Three.js beamDimScene cleanly dims everything else!
    const glare = document.getElementById('bossBeamGlare');
    if (bossBeamGlareTimer) {
      clearTimeout(bossBeamGlareTimer);
      bossBeamGlareTimer = null;
    }
    if (glare) {
      glare.classList.remove('glare-burst', 'glare-sustain', 'glare-stage-1', 'glare-stage-2', 'glare-stage-3');
    }
  }

  function getShipThumbHtml(shipNum, houseName, clsName, customParts) {
    if (!engine || !engine.getShipThumbDataUrl) return '';
    const url = engine.getShipThumbDataUrl(shipNum, houseName, customParts);
    if (!url) return '';
    return `<img class="${clsName}" src="${url}" alt="" />`;
  }

  function applyMpModeUi(mode) {
    const isSurvive = mode === 'survive';
    mpSelectedMode = isSurvive ? 'survive' : 'coop';
    if (mpEl.modeCoopBtn) mpEl.modeCoopBtn.classList.toggle('active', !isSurvive);
    if (mpEl.modeSurviveBtn) mpEl.modeSurviveBtn.classList.toggle('active', isSurvive);
    if (mpEl.hostStagePreview) {
      mpEl.hostStagePreview.textContent = isSurvive
        ? 'Survive · M1 (6L · 0.84×) → M2 (6L · 0.92×) → M3 (7L · 1.01×)'
        : 'Raids · M1 (6L · 0.68×) → BOSS → M2 (6L · 0.75×) → BOSS → M3 (7L · 0.82×) → BOSS';
    }
    if (mpEl.modeDesc) {
      mpEl.modeDesc.textContent = isSurvive
        ? 'All rocks are blazing fireballs! Fire freely to spark ricochets, dodge left/right, and be the last standing.'
        : 'Team up in Raids! Blast 2-lane rocks & battle Alien Bosses (FACTOR-1 / DIVISOR MK.II / PRIME OVERLORD). Defeat a Boss to revive all Drones & restore +1 shield.';
    }
    if (mpEl.waitModeBadge) {
      mpEl.waitModeBadge.className = isSurvive ? 'mp-wait-mode-badge survive' : 'mp-wait-mode-badge coop';
      mpEl.waitModeBadge.textContent = isSurvive
        ? 'SURVIVE MODE · DODGE FIREBALLS!'
        : 'RAIDS MODE · ROCKS & ALIEN BOSSES!';
    }
  }

  function renderMpSurvivors(wrapEl, listEl, survivors) {
    if (!wrapEl || !listEl) return;
    if (!survivors || !survivors.length) {
      wrapEl.style.display = 'none';
      listEl.innerHTML = '';
      return;
    }
    wrapEl.style.display = 'block';
    listEl.innerHTML = survivors
      .slice(0, 24)
      .map((p) => {
        const hs = houseStyleFor(p.house);
        return `<span class="mp-survivor-chip" style="background:${hs.bg};color:${hs.text};">${escapeHtml(p.name || p.id)}</span>`;
      })
      .join('');
  }

  function houseStyleFor(houseName) {
    const t = sheet.resolveHouse(houseName || 'Blue');
    return {
      bg: t ? t.bg : 'rgba(37, 99, 235, 0.85)',
      text: t ? t.text : '#f8fafc',
      key: t ? t.key : 'blue',
    };
  }

  function renderMpHouseGrid(targetEl, byHouse) {
    if (!targetEl) return;
    targetEl.innerHTML = ['Red', 'Blue', 'Green', 'Yellow']
      .map((hName) => {
        const hs = houseStyleFor(hName);
        const st = (byHouse && byHouse[hName]) || { alive: 0, total: 0, score: 0 };
        return `<div class="mp-house-card" style="background:${hs.bg};color:${hs.text};">
          <span>${hName.toUpperCase()}</span>
          <strong>${st.alive}/${st.total} · ${st.score.toLocaleString()}</strong>
        </div>`;
      })
      .join('');
  }

  function renderMpHouseBars(targetEl, byHouse) {
    if (!targetEl) return;
    const rows = ['Red', 'Blue', 'Green', 'Yellow'].map((hName) => ({
      hName,
      hs: houseStyleFor(hName),
      st: (byHouse && byHouse[hName]) || { alive: 0, total: 0, score: 0 },
    }));
    const maxScore = Math.max(1, ...rows.map((r) => r.st.score || 0));
    rows.sort((a, b) => (b.st.score || 0) - (a.st.score || 0));
    targetEl.innerHTML = rows
      .map(({ hName, hs, st }) => {
        const pct = st.score > 0 ? Math.max(8, Math.round((st.score / maxScore) * 100)) : 0;
        return `<div class="mr-house-bar-row">
          <div class="mr-house-fill" style="width:${pct}%;background:${hs.bg};"></div>
          <div class="mr-house-bar-content">
            <span><span class="mr-house-dot" style="background:${hs.bg};"></span>${hName.toUpperCase()} <small style="opacity:.72;">(${st.alive}/${st.total})</small></span>
            <span>${(st.score || 0).toLocaleString()} pts</span>
          </div>
        </div>`;
      })
      .join('');
  }

  function renderMpNameTags(tags) {
    if (!mpEl.nameOverlay) return;
    if (!tags || !tags.length) {
      if (mpEl.nameOverlay.innerHTML) mpEl.nameOverlay.innerHTML = '';
      return;
    }
    mpEl.nameOverlay.innerHTML = tags
      .slice(0, 50)
      .map((t) => {
        const hCls = `house-${String(t.house || 'blue').toLowerCase()}`;
        const dCls = t.drone ? ' is-drone' : '';
        const lbl = t.drone ? `${escapeHtml(t.name)} · DRONE` : escapeHtml(t.name);
        return `<div class="mp-name-tag ${hCls}${dCls}" style="left:${t.x}px;top:${t.y}px;">${lbl}</div>`;
      })
      .join('');
  }

  function renderMpHostLobby(room) {
    if (!room || !mp) return;
    const players = mp.client.getPlayersArray();
    applyMpModeUi(room.mpMode || mpSelectedMode || 'coop');
    if (mpEl.hostPin) mpEl.hostPin.textContent = room.pin || '----';
    if (mpEl.hostModeBadge) {
      mpEl.hostModeBadge.className = room.mode === 'live' ? 'sync-pill live' : 'sync-pill';
      mpEl.hostModeBadge.textContent = room.mode === 'live' ? 'FIREBASE LIVE' : 'DEMO FLEET';
    }
    if (mpEl.hostCount) mpEl.hostCount.textContent = String(players.length);
    if (mpEl.hostGrid) {
      if (!players.length) {
        mpEl.hostGrid.innerHTML = '<div class="mp-empty-hint">Waiting for students to join with the 4-digit PIN...</div>';
      } else {
        mpEl.hostGrid.innerHTML = players
          .map((p) => {
            const hs = houseStyleFor(p.house);
            const sNum = Number(p.shipNum) || 2;
            const sGlyph = sNum === 10 ? 'X' : sNum === 11 ? 'C' : `#${sNum}`;
            const thumb = getShipThumbHtml(sNum, p.house, 'mp-lobby-thumb', p.customParts);
            return `<div class="mp-player-chip" style="background:${hs.bg};color:${hs.text};">
              ${thumb}
              <span>${escapeHtml(p.name || p.id)}</span>
              <span class="mp-ship-mini">${sGlyph}</span>
            </div>`;
          })
          .join('');
      }
    }
  }

  function closeAllMpModals() {
    [mpEl.hostLobby, mpEl.joinModal, mpEl.waitModal, mpEl.intModal, mpEl.sumModal].forEach((m) => {
      if (m) m.classList.remove('active');
    });
  }

  function showMpIntermission(stageNum) {
    if (!mp) return;
    const stats = mp.client.getSummaryStats();
    const isSurvive = stats.mpMode === 'survive';
    const isTeacher = mp.client.role === 'teacher';
    const nextStage = stageNum + 1;
    if (mpEl.intTitle) mpEl.intTitle.textContent = `M${stageNum} Complete · ${isSurvive ? 'Survive' : 'Raids'}`;
    if (mpEl.intBadge) mpEl.intBadge.textContent = `NEXT: M${nextStage}`;
    if (mpEl.intAlive) mpEl.intAlive.textContent = `${stats.alive}/${stats.total}`;
    if (mpEl.intDrones) mpEl.intDrones.textContent = String(isSurvive ? stats.eliminated : stats.drones);
    if (mpEl.intDronesLbl) mpEl.intDronesLbl.textContent = isSurvive ? 'Eliminated' : 'Assisting Drones';
    if (mpEl.intHits) mpEl.intHits.textContent = isSurvive ? `${stats.alive}` : stats.totalHits.toLocaleString();
    if (mpEl.intHitsLbl) mpEl.intHitsLbl.textContent = isSurvive ? 'Still Standing' : 'Team Hits';
    renderMpSurvivors(mpEl.intSurvivorsWrap, mpEl.intSurvivors, isSurvive ? stats.survivors : []);
    renderMpHouseGrid(mpEl.intHouses, stats.byHouse);
    if (mpEl.intContinueBtn) {
      mpEl.intContinueBtn.style.display = isTeacher ? 'inline-flex' : 'none';
      mpEl.intContinueBtn.textContent = `CONTINUE TO M${nextStage} ▶`;
      mpEl.intContinueBtn.dataset.nextStage = String(nextStage);
    }
    if (mpEl.intEndBtn) mpEl.intEndBtn.style.display = isTeacher ? 'inline-flex' : 'none';
    if (mpEl.intWaitText) mpEl.intWaitText.style.display = isTeacher ? 'none' : 'block';
    if (mpEl.intModal) mpEl.intModal.classList.add('active');
  }

  function showMpFinalSummary(reasonOverride) {
    if (!mp) return;
    const stats = mp.client.getSummaryStats();
    const isSurvive = stats.mpMode === 'survive';
    const isAllDrones = !isSurvive && (stats.allDrones || stats.finishReason === 'all_drones' || reasonOverride === 'all_drones');
    const clearedStage = Math.max(mpHighestBossCleared, Number(stats.highestBossCleared) || 0);
    mpMatchFinished = true;
    engine.mpPaused = true;
    if (engine.clearHazardsForIntermission) engine.clearHazardsForIntermission();
    closeAllMpModals();
    if (!isSurvive && clearedStage >= 1) {
      maybeQueueRaidProgressDrop(clearedStage);
    }
    if (mpEl.sumEyebrow) {
      mpEl.sumEyebrow.textContent = isSurvive
        ? '★ SURVIVAL DEBRIEFING ★'
        : isAllDrones
          ? '⚠ ALL PILOTS IN DRONES · GAME OVER ⚠'
          : '★ RAID SQUAD VICTORY ★';
    }
    if (mpEl.sumTitle) {
      mpEl.sumTitle.textContent = isAllDrones ? 'GAME OVER' : 'MISSION REPORT';
    }
    if (mpEl.sumBadge) {
      mpEl.sumBadge.textContent = isSurvive
        ? 'SURVIVE · M1–M3'
        : clearedStage >= 1
          ? `RAIDS · C${clearedStage} CLEARED`
          : 'RAIDS · M1–M3';
    }
    if (mpEl.sumPodiumLbl) {
      mpEl.sumPodiumLbl.textContent = isSurvive ? 'FLIGHT ROSTER' : 'BOSS CONTRIBUTION RANKING';
    }

    if (mpEl.sumMvpCard) {
      const mvp = stats.ranked && stats.ranked[0];
      if (mvp) {
        const hs = houseStyleFor(mvp.house);
        const sNum = !isSurvive && mvp.drone ? 0 : Number(mvp.shipNum) || 2;
        const thumb = getShipThumbHtml(sNum, mvp.house, 'mr-mvp-ship', mvp.customParts);
        const mvpTag = isSurvive ? '🏆 LAST STANDING CHAMPION' : '🏆 TOP BOSS DAMAGE MVP';
        const mvpVal = isSurvive
          ? (Number(mvp.score) || 0).toLocaleString()
          : `${Math.round(Number(mvp.bossDamage) || 0).toLocaleString()} DMG`;
        mpEl.sumMvpCard.style.display = 'flex';
        mpEl.sumMvpCard.style.background = hs.bg;
        mpEl.sumMvpCard.style.color = hs.text;
        mpEl.sumMvpCard.innerHTML = `${thumb}
          <div class="mr-mvp-meta">
            <span class="mr-mvp-tag">${mvpTag}</span>
            <div class="mr-mvp-name">${escapeHtml(mvp.name || mvp.id)}</div>
          </div>
          <div class="mr-mvp-score">${mvpVal}</div>`;
      } else {
        mpEl.sumMvpCard.style.display = 'none';
      }
    }

    if (mpEl.sumAlive) mpEl.sumAlive.textContent = `${stats.alive}/${stats.total}`;
    if (mpEl.sumDrones) mpEl.sumDrones.textContent = String(isSurvive ? stats.eliminated : stats.drones);
    if (mpEl.sumDronesLbl) mpEl.sumDronesLbl.textContent = isSurvive ? 'ELIMINATED' : 'ASSISTING DRONES';
    if (mpEl.sumHits) {
      mpEl.sumHits.textContent = isSurvive
        ? `${stats.survivors.length}`
        : stats.totalBossDamage.toLocaleString();
    }
    if (mpEl.sumHitsLbl) mpEl.sumHitsLbl.textContent = isSurvive ? 'LAST STANDING' : 'BOSS DAMAGE';
    renderMpSurvivors(mpEl.sumSurvivorsWrap, mpEl.sumSurvivors, isSurvive ? stats.survivors : []);
    renderMpHouseBars(mpEl.sumHouses, stats.byHouse);

    if (mpEl.sumPodium) {
      const medals = ['🥇', '🥈', '🥉'];
      mpEl.sumPodium.innerHTML = stats.ranked
        .slice(0, 12)
        .map((p, i) => {
          const hs = houseStyleFor(p.house);
          const sNum = !isSurvive && p.drone ? 0 : Number(p.shipNum) || 2;
          const thumb = getShipThumbHtml(sNum, p.house, 'mr-row-ship', p.customParts);
          const medal = medals[i] || `#${i + 1}`;
          const badge = isSurvive
            ? p.alive !== false && !p.eliminated
              ? '<span class="wave-badge">SURVIVED</span>'
              : `<span class="wave-badge">OUT Q${p.survivedWave || 1}</span>`
            : p.drone
              ? '<span class="wave-badge">DRONE</span>'
              : '';
          const rightText = isSurvive
            ? (Number(p.score) || 0).toLocaleString()
            : `${Math.round(Number(p.bossDamage) || 0).toLocaleString()} DMG`;
          return `<li class="mp-podium-row" style="background:${hs.bg};color:${hs.text};">
            <span class="left"><span class="mr-medal">${medal}</span>${thumb}<span>${escapeHtml(p.name || p.id)}</span>${badge}</span>
            <span>${rightText}</span>
          </li>`;
        })
        .join('');
    }
    if (mpEl.sumModal) mpEl.sumModal.classList.add('active');
    renderMpNameTags([]);
    const rawName = String(verifiedStudentName || '').trim();
    const who =
      rawName && rawName === rawName.toUpperCase() && /[A-Z]{2}/.test(rawName)
        ? rawName.toLowerCase().replace(/\b[a-z]/g, (ch) => ch.toUpperCase())
        : rawName || verifiedStudentId || 'Pilot';
    const raidMsg = isSurvive
      ? `Great flying, ${who}! You faced the fireball storm and represented your House with pride!`
      : isAllDrones
        ? `Brave effort, ${who}! Your squad pushed through ${clearedStage >= 1 ? `Boss C${clearedStage}` : 'the Raid waves'}. Regroup and strike again!`
        : clearedStage >= 3
          ? `Outstanding victory, ${who}! Your team defeated the Prime Overlord together — the galaxy is safe!`
          : `Awesome teamwork, ${who}! Great job blasting meteors and damaging the Boss together!`;
    setTimeout(() => {
      showCommanderLine({
        eyebrow: isSurvive ? '★ SURVIVAL DEBRIEFING ★' : isAllDrones ? '★ SQUAD ENCOURAGEMENT ★' : '★ RAID VICTORY DEBRIEF ★',
        message: raidMsg,
        durationMs: 8500,
        pos: 'bottom',
      });
    }, 320);
  }

  function handleMpStageComplete(stageNum) {
    if (!mp || !mp.client.room) return;
    engine.mpPaused = true;
    if (engine.clearHazardsForIntermission) engine.clearHazardsForIntermission();
    if (mp.client.role === 'teacher') {
      mp.client.hostSetIntermission(stageNum);
    }
    showMpIntermission(stageNum);
  }

  function handleMpMatchComplete(reason) {
    if (!mp || !mp.client.room) return;
    if (mpMatchFinished) return;
    mpMatchFinished = true;
    engine.mpPaused = true;
    if (engine.clearHazardsForIntermission) engine.clearHazardsForIntermission();
    const finalReason = reason === 'all_drones' ? 'all_drones' : 'victory';
    if (mp.client.role === 'teacher') {
      mp.client.hostFinishMatch(finalReason);
    }
    showMpFinalSummary(finalReason);
  }

  function launchMpGameplay(room) {
    if (!room || !mp) return;
    const mode = room.mpMode === 'survive' ? 'survive' : 'coop';
    const isSurvive = mode === 'survive';
    mpHighestBossCleared = Number(room.highestBossCleared) || 0;
    mpRaidDropQueued = false;
    mpMatchFinished = false;
    closeAllMpModals();
    showScreen('playing');
    const isTeacher = mp.client.role === 'teacher';
    if (el.leftBtn) el.leftBtn.style.visibility = isTeacher ? 'hidden' : 'visible';
    if (el.rightBtn) el.rightBtn.style.visibility = isTeacher ? 'hidden' : 'visible';
    if (mpEl.alivePill) {
      const startTotal = mp.client.getPlayersArray().length;
      mpEl.alivePill.classList.remove('is-drone', 'is-eliminated');
      mpEl.alivePill.textContent = `${startTotal}/${startTotal} ALIVE`;
      mpEl.alivePill.style.display = 'inline-flex';
    }
    if (el.controlHint) {
      el.controlHint.classList.remove('fade-out', 'drone-hint', 'survive-hint');
      if (isSurvive && !isTeacher) el.controlHint.classList.add('survive-hint');
      el.controlHint.textContent = isTeacher
        ? `ROOM ${room.pin} · ${isSurvive ? 'SURVIVE' : 'RAIDS'} Macro Fleet View`
        : isSurvive
          ? 'SURVIVE MODE · Dodge fireballs! (Shots ricochet!)'
          : 'RAIDS MODE · Tap anywhere to FIRE at 2-lane rocks! · ◀ ▶ to steer';
    }
    const mpShipNum = 11; // v20.0: Custom ship is the only choice in ALL multiplayer modes!
    engine.startMultiplayerGame({
      role: mp.client.role,
      mpMode: mode,
      localPlayerId: mp.client.playerId,
      roomPin: room.pin || '',
      shipNum: mpShipNum,
      customParts: customApi ? customApi.inventory.getSnapshot() : null,
      questions: room.questions,
      players: mp.client.getPlayersArray(),
      initialPlayerCount: room.initialPlayerCount || mp.client.getPlayersArray().length,
    });
    renderMpBossUi(null);
    lastCmdBossStage = 0;
    showCommanderLine({
      eyebrow: isSurvive ? '★ SURVIVE MISSION BRIEFING ★' : '★ RAID MISSION BRIEFING ★',
      message: pickMissionBriefing(isSurvive ? 'survive' : 'coop', 0),
      durationMs: 4400,
      pos: 'bottom',
    });
    if (mpEl.droneFreezeBanner) mpEl.droneFreezeBanner.style.display = 'none';
  }

  if (mp) {
    mp.client.onUpdate((room) => {
      if (!room) return;
      const players = mp.client.getPlayersArray();
      if (room.highestBossCleared && Number(room.highestBossCleared) > mpHighestBossCleared) {
        mpHighestBossCleared = Number(room.highestBossCleared);
      }
      if (room.mpMode) applyMpModeUi(room.mpMode);
      if (mpEl.waitCount) mpEl.waitCount.textContent = String(players.length);
      if (mp.client.role === 'teacher' && mpEl.hostLobby && mpEl.hostLobby.classList.contains('active')) {
        renderMpHostLobby(room);
      }
      if (engine.mpActive) {
        if (mp.client.role === 'teacher' && engine.syncTeacherCatchUp) {
          engine.syncTeacherCatchUp(room);
        }
        engine.updateMpPeers(players);
        engine.syncMpMeteorHits(room.meteorHits || {});
        if (room.bossHits !== undefined && engine.mpBoss && engine.mpBoss.active) {
          engine.syncRemoteBossHits(room.bossHits);
        }
        if (room.boss && engine.mpBoss && engine.mpBoss.active && mp.client.role === 'student') {
          engine.syncRemoteBossWave(room.boss);
        }
        const st = mp.client.getSummaryStats();
        if (mpEl.alivePill) {
          mpEl.alivePill.style.display = 'inline-flex';
          if (engine.mpEliminated) {
            mpEl.alivePill.classList.remove('is-drone');
            mpEl.alivePill.classList.add('is-eliminated');
            mpEl.alivePill.textContent = `ELIMINATED · Q${engine.step}`;
          } else if (engine.mpIsDrone) {
            mpEl.alivePill.classList.remove('is-eliminated');
            mpEl.alivePill.classList.add('is-drone');
            mpEl.alivePill.textContent =
              engine.droneFreezeTimer > 0
                ? `REDEPLOYING · ${engine.droneFreezeTimer.toFixed(1)}s`
                : 'ASSISTING DRONE · 1 SHIELD';
          } else {
            mpEl.alivePill.classList.remove('is-drone', 'is-eliminated');
            mpEl.alivePill.textContent = `${st.alive}/${st.total} ALIVE`;
          }
        }
        // v29.0: In Raid Mode, when ALL players turn into drones -> Game Over (still awards progress-based drop!)
        if (!mpMatchFinished && st.allDrones && room.status !== 'waiting' && room.status !== 'finished') {
          if (mp.client.role === 'teacher' || mp.client.mode === 'demo') {
            handleMpMatchComplete('all_drones');
          }
        }
      }
      const cmd = room.hostCmd;
      if (cmd && cmd.ts && cmd.ts > mpLastCmdTs) {
        mpLastCmdTs = cmd.ts;
        if (cmd.highestBossCleared && Number(cmd.highestBossCleared) > mpHighestBossCleared) {
          mpHighestBossCleared = Number(cmd.highestBossCleared);
        }
        if (cmd.type === 'start' && !engine.mpActive && mp.client.role === 'student') {
          launchMpGameplay(room);
        } else if (cmd.type === 'boss' && engine.mpActive && mp.client.role === 'student') {
          if (!engine.mpBoss || !engine.mpBoss.active) {
            engine.startMpBoss(Number(cmd.stage) || 1, room.boss || null);
          }
        } else if (cmd.type === 'boss_defeat' && engine.mpActive && mp.client.role === 'student') {
          if (engine.mpBoss && engine.mpBoss.active && !engine.mpBoss.defeating) {
            engine.applyLocalBossDamage(999999);
          }
        } else if (cmd.type === 'continue' && engine.mpActive) {
          if (mpEl.intModal) mpEl.intModal.classList.remove('active');
          engine.resumeMpStage(Number(cmd.stage) || 2);
        } else if (cmd.type === 'intermission' && engine.mpActive && mp.client.role === 'student') {
          engine.mpPaused = true;
          if (engine.clearHazardsForIntermission) engine.clearHazardsForIntermission();
          showMpIntermission(Number(cmd.stage) || 1);
        } else if (cmd.type === 'finish' && engine.mpActive) {
          if (engine.clearHazardsForIntermission) engine.clearHazardsForIntermission();
          showMpFinalSummary(cmd.reason);
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (!engine.mpActive || mp.client.role !== 'teacher') return;
      const room = mp.client.room;
      if (room && engine.syncTeacherCatchUp) {
        engine.syncTeacherCatchUp(room);
        if (room.hostCmd && room.hostCmd.type === 'intermission') {
          showMpIntermission(Number(room.hostCmd.stage) || engine.mpStage || 1);
        }
      }
    });
  }

  function refreshFirebaseBadge() {
    if (!mp || !mpEl.fbBadge || !mpEl.fbInput) return;
    const url = mp.getFirebaseDbUrl();
    mpEl.fbInput.value = url;
    mpEl.fbBadge.className = url ? 'sync-pill live' : 'sync-pill';
    mpEl.fbBadge.textContent = url ? 'Live Connected' : 'Demo Mode';
  }
  refreshFirebaseBadge();

  if (mpEl.fbSaveBtn) {
    mpEl.fbSaveBtn.addEventListener('click', () => {
      if (!mp || !mpEl.fbInput) return;
      mp.setFirebaseDbUrl(mpEl.fbInput.value);
      refreshFirebaseBadge();
      audio.playTap();
    });
  }

  [mpEl.modeCoopBtn, mpEl.modeSurviveBtn].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('click', async () => {
      if (!mp) return;
      audio.playTap();
      const mode = btn.dataset.mpMode === 'survive' ? 'survive' : 'coop';
      applyMpModeUi(mode);
      if (mp.client.room && mp.client.role === 'teacher' && mp.client.hostSetMode) {
        await mp.client.hostSetMode(mode);
        renderMpHostLobby(mp.client.room);
      }
    });
  });

  async function showHostMultiplayerModal() {
    if (!mp) return;
    audio.unlock();
    audio.playTap();
    mpLastCmdTs = 0;
    const res = await mp.client.createRoom({
      id: verifiedStudentId || 'Teacher1',
      name: verifiedStudentName || 'Teacher',
      mpMode: mpSelectedMode,
    });
    if (res && res.ok) {
      renderMpHostLobby(res.room);
      if (mpEl.hostAddBotsBtn) {
        mpEl.hostAddBotsBtn.style.display = 'inline-flex';
      }
      if (mpEl.hostLobby) mpEl.hostLobby.classList.add('active');
    }
  }

  function getMpChosenShip() {
    // v20.0: Custom Bay starship is the ONLY choice in ALL multiplayer modes!
    return 11;
  }

  function showJoinMultiplayerModal() {
    if (!mp) return;
    audio.unlock();
    audio.playTap();
    if (mpEl.joinShipChip) {
      mpEl.joinShipChip.textContent = 'CUSTOM · Custom Forge';
    }
    if (mpEl.joinError) mpEl.joinError.textContent = '';
    if (mpEl.joinPinInput) {
      mpEl.joinPinInput.value = '';
      setTimeout(() => mpEl.joinPinInput.focus(), 100);
    }
    if (mpEl.joinModal) mpEl.joinModal.classList.add('active');
  }

  if (mpEl.hostCloseBtn) {
    mpEl.hostCloseBtn.addEventListener('click', () => {
      audio.playTap();
      if (mp) mp.client.leave();
      closeAllMpModals();
    });
  }
  if (mpEl.hostAddBotsBtn) {
    mpEl.hostAddBotsBtn.addEventListener('click', () => {
      audio.playTap();
      if (mp) mp.client.addDemoPlayers(12);
    });
  }
  if (mpEl.hostStartBtn) {
    mpEl.hostStartBtn.addEventListener('click', async () => {
      if (!mp || !mp.client.room) return;
      audio.playLaunch();
      if (!mp.client.getPlayersArray().length) {
        mp.client.addDemoPlayers(6);
      }
      await mp.client.hostStartMatch();
      launchMpGameplay(mp.client.room);
    });
  }
  if (mpEl.joinCancelBtn) {
    mpEl.joinCancelBtn.addEventListener('click', () => {
      audio.playTap();
      if (mpEl.joinModal) mpEl.joinModal.classList.remove('active');
    });
  }
  if (mpEl.joinSubmitBtn) {
    mpEl.joinSubmitBtn.addEventListener('click', async () => {
      if (!mp) return;
      audio.unlock();
      audio.playTap();
      const pin = (mpEl.joinPinInput && mpEl.joinPinInput.value) || '';
      const chosen = getMpChosenShip();
      mpLastCmdTs = 0;
      const res = await mp.client.joinRoom(pin, {
        id: verifiedStudentId || 's26003',
        name: verifiedStudentName || verifiedStudentId || 'Pilot',
        house: verifiedHouse || 'Blue',
        shipNum: 11,
        customParts: customApi ? customApi.inventory.getSnapshot() : null,
      });
      if (!res || !res.ok) {
        if (mpEl.joinError) mpEl.joinError.textContent = (res && res.error) || 'Could not join room.';
        audio.playWrong();
        return;
      }
      if (mpEl.joinModal) mpEl.joinModal.classList.remove('active');
      if (mpEl.waitPin) mpEl.waitPin.textContent = res.pin;
      const hs = houseStyleFor(verifiedHouse || 'Blue');
      if (mpEl.waitPilotChip) {
        mpEl.waitPilotChip.textContent = `${verifiedStudentName || verifiedStudentId} · CUSTOM`;
        mpEl.waitPilotChip.style.background = hs.bg;
        mpEl.waitPilotChip.style.color = hs.text;
      }
      if (mpEl.waitDemoStartBtn) {
        mpEl.waitDemoStartBtn.style.display = res.mode === 'demo' ? 'inline-flex' : 'none';
      }
      if (mpEl.waitModal) mpEl.waitModal.classList.add('active');
    });
  }
  if (mpEl.waitLeaveBtn) {
    mpEl.waitLeaveBtn.addEventListener('click', () => {
      audio.playTap();
      if (mp) mp.client.leave();
      closeAllMpModals();
    });
  }
  if (mpEl.waitDemoStartBtn) {
    mpEl.waitDemoStartBtn.addEventListener('click', () => {
      if (!mp || !mp.client.room) return;
      audio.playLaunch();
      mp.client.demoStudentAutoStart();
      launchMpGameplay(mp.client.room);
    });
  }
  if (mpEl.intContinueBtn) {
    mpEl.intContinueBtn.addEventListener('click', async () => {
      if (!mp) return;
      audio.playLaunch();
      const ns = Number(mpEl.intContinueBtn.dataset.nextStage) || 2;
      if (mpEl.intModal) mpEl.intModal.classList.remove('active');
      await mp.client.hostContinueNextStage(ns);
      engine.resumeMpStage(ns);
    });
  }
  if (mpEl.intEndBtn) {
    mpEl.intEndBtn.addEventListener('click', () => {
      audio.playTap();
      handleMpMatchComplete();
    });
  }
  if (mpEl.sumBackBtn) {
    mpEl.sumBackBtn.addEventListener('click', () => {
      audio.playTap();
      closeAllMpModals();
      if (mp) mp.client.leave();
      engine.stopMultiplayerGame();
      if (el.leftBtn) el.leftBtn.style.visibility = 'visible';
      if (el.rightBtn) el.rightBtn.style.visibility = 'visible';
      if (mpEl.alivePill) {
        mpEl.alivePill.style.display = 'none';
        mpEl.alivePill.classList.remove('is-drone', 'is-eliminated');
      }
      if (el.controlHint) {
        el.controlHint.classList.remove('drone-hint', 'survive-hint');
      }
      renderMpBossUi(null);
      if (mpEl.droneFreezeBanner) mpEl.droneFreezeBanner.style.display = 'none';
      engine.setMode('hangar');
      enterHangar();
    });
  }

  function renderPilotProfile() {
    pilotRecords = sheet.getPersonalRecordsByShip(cachedScores, verifiedStudentId);
    const sidKey = String(verifiedStudentId || '').trim().toLowerCase();
    const isCadet = Boolean(sheet.isCadetId && sheet.isCadetId(verifiedStudentId));
    const cadetProg = isCadet ? _readCadetProg(verifiedStudentId) : null;
    if (isCadet && cadetProg) {
      let played = 0;
      let total = 0;
      for (let s = 2; s <= 9; s++) {
        if (cadetProg.byShip[s]) {
          if (!pilotRecords.byShip[s] || Number(cadetProg.byShip[s].score || 0) > Number(pilotRecords.byShip[s].score || 0)) {
            pilotRecords.byShip[s] = cadetProg.byShip[s];
          }
        }
        if (pilotRecords.byShip[s]) {
          played += 1;
          total += Number(pilotRecords.byShip[s].score || 0);
        }
      }
      if (cadetProg.challengeBest && (!pilotRecords.challengeBest || Number(cadetProg.challengeBest.score || 0) > Number(pilotRecords.challengeBest.score || 0))) {
        pilotRecords.challengeBest = cadetProg.challengeBest;
      }
      pilotRecords.playedCount = played;
      pilotRecords.totalBestScore = total;
    }
    const mergedServerPassed = Object.assign(
      {},
      passedByStudentMap && sidKey ? passedByStudentMap[sidKey] : {},
      cadetProg ? cadetProg.passedShips : {},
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

      if (sNum === 11) {
        btn.classList.remove('tier-locked', 'locked-x');
        btn.classList.add('open-custom');
        const pbEl = btn.querySelector('.ship-pb');
        const gateEl = btn.querySelector('.ship-gate-tag');
        const inv = customApi && customApi.inventory;
        const tot = inv ? inv.getTotalPartsCount() : 92;
        const owned = inv ? inv.getTotalOwnedCount() : 4;
        if (pbEl) {
          pbEl.className = 'ship-pb best';
          pbEl.textContent = verifiedIsTeacher ? `ALL ${tot}` : `${owned}/${tot}`;
        }
        if (gateEl) gateEl.textContent = 'BUILD';
        return;
      }

      if (sNum === 10) {
        const hasChallengeBest = Boolean(pilotRecords.challengeBest);
        btn.classList.toggle('locked-x', !unlocked);
        btn.classList.toggle('passed', unlocked && (hasChallengeBest || verifiedIsTeacher));
        btn.classList.toggle('not-passed', unlocked && !hasChallengeBest && !verifiedIsTeacher);
        btn.classList.toggle('newly-unlocked', Boolean(unlocked && !hasChallengeBest && !verifiedIsTeacher));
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
      const isStarter = sNum === 2 || sNum === 5;
      btn.classList.toggle('passed', unlocked && isPassed);
      btn.classList.toggle('not-passed', unlocked && !isPassed);
      btn.classList.toggle(
        'newly-unlocked',
        Boolean(unlocked && !isStarter && !rec && !isPassed && !verifiedIsTeacher)
      );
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

    if (currentShipNum === 11) {
      const cnt = customApi && customApi.inventory ? customApi.inventory.getTotalOwnedCount() : 4;
      const tot = customApi && customApi.inventory ? customApi.inventory.getTotalPartsCount() : 92;
      el.shipPbBadge.className = 'ship-pb-pill status-passed';
      el.shipPbBadge.textContent = `✦ ${cnt}/${tot} Parts`;
      if (el.gradeCheckBadge) {
        el.gradeCheckBadge.textContent = 'Custom Forge · Tap CUSTOM BAY to swap parts!';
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

  // ---- v35.0: Space Commander M Holographic Comms & Classic Spotlight Tutorial ----
  let cmdTimer = null;
  let lastCmdBossStage = 0;

  function getCommanderHouseKey() {
    const key =
      verifiedHouseTheme && verifiedHouseTheme.key
        ? String(verifiedHouseTheme.key).toLowerCase()
        : 'blue';
    return ['blue', 'green', 'red', 'yellow', 'purple'].includes(key) ? key : 'blue';
  }

  function getCommanderName() {
    const MAP = {
      red: 'COMMANDER K',
      yellow: 'COMMANDER M',
      green: 'COMMANDER G',
      blue: 'COMMANDER L',
      purple: 'COMMANDER M',
    };
    return MAP[getCommanderHouseKey()] || 'COMMANDER M';
  }

  let lastBriefIdx = -1;
  function pickMissionBriefing(mode, num) {
    const n = num || 2;
    const pools = {
      classic: [
        `Lock onto the multiples of ${n} and chart a course deep into the galaxy!`,
        `Target the wormholes showing multiples of ${n} — let's see how far you can fly!`,
        `Trust your math instincts! Steer through every multiple of ${n} and break your record!`,
        `Engines hot! Follow the trail of ${n}'s multiples and explore uncharted star systems!`,
        `Eyes sharp, pilot — only multiples of ${n} open the safe warp gates ahead!`,
        `Power up your lasers and guide your ship through the multiples of ${n}!`,
        `Ready for liftoff! Chase down every multiple of ${n} and claim glory for your House!`,
      ],
      challenge: [
        'Unstable Void sectors ahead! Stay sharp, blast meteors, and clear every multiple wave!',
        'Alert! Random equations incoming — trust your speed and conquer the Purple Void!',
        'Maximum difficulty engaged! Solve fast, dodge clean, and push past Sector 4!',
      ],
      coop: [
        'Find the alien mother ship and beat it together! Blast the 2-lane rocks!',
        'Squadron Raid launched! Team up to shatter the boulders and bring down the Boss!',
        'Stay coordinated, pilots — cover every lane and strike the alien mothership!',
      ],
      survive: [
        'Fireball storm incoming! Dodge cleanly and outlast the fleet!',
        'No shielding against fireballs — sharp reflexes win Survival Mode!',
        'Stay calm under fire! Keep weaving through the right wormholes to survive!',
      ],
    };
    const arr = pools[mode] || pools.classic;
    let idx = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && idx === lastBriefIdx) idx = (idx + 1) % arr.length;
    lastBriefIdx = idx;
    return arr[idx];
  }

  function getCommanderPortraitUrl() {
    return `./assets/commander-m-${getCommanderHouseKey()}.png?v=41.0`;
  }

  function hideCommanderLine() {
    const banner = document.getElementById('commanderBanner');
    const nextBtn = document.getElementById('cmdBannerNextBtn');
    if (cmdTimer) {
      clearTimeout(cmdTimer);
      cmdTimer = null;
    }
    if (nextBtn) {
      nextBtn.style.display = 'none';
      nextBtn.onclick = null;
    }
    if (banner) banner.style.display = 'none';
  }

  function showCommanderLine(opts) {
    if (!opts || !opts.message) return;
    const banner = document.getElementById('commanderBanner');
    const img = document.getElementById('cmdBannerImg');
    const eyebrow = document.getElementById('cmdBannerEyebrow');
    const nameEl = document.getElementById('cmdBannerName');
    const msg = document.getElementById('cmdBannerMsg');
    const skipBtn = document.getElementById('tutSkipBtn');
    const nextBtn = document.getElementById('cmdBannerNextBtn');
    const closeBtn = document.getElementById('cmdBannerClose');
    if (!banner || !img || !msg) return;
    if (cmdTimer) {
      clearTimeout(cmdTimer);
      cmdTimer = null;
    }
    img.src = getCommanderPortraitUrl();
    img.alt = getCommanderName();
    if (nameEl) nameEl.textContent = getCommanderName();
    if (eyebrow) eyebrow.textContent = opts.eyebrow || '★ STARFLEET TRANSMISSION ★';
    msg.textContent = opts.message;
    const posCls =
      opts.pos === 'hangar'
        ? ' pos-hangar'
        : opts.pos === 'unlock'
          ? ' pos-unlock'
          : opts.pos === 'lab'
            ? ' pos-lab'
            : '';
    banner.className = 'cmd-comms-banner' + posCls;
    banner.style.display = 'flex';
    if (skipBtn) skipBtn.style.display = opts.showSkip ? 'inline-flex' : 'none';
    if (nextBtn) {
      if (opts.nextLabel && typeof opts.onNext === 'function') {
        nextBtn.textContent = opts.nextLabel;
        nextBtn.style.display = 'inline-flex';
        nextBtn.onclick = (ev) => {
          ev.stopPropagation();
          audio.unlock();
          audio.playTap();
          opts.onNext();
        };
      } else {
        nextBtn.style.display = 'none';
        nextBtn.onclick = null;
      }
    }
    if (closeBtn) closeBtn.style.display = opts.sticky ? 'none' : 'inline-flex';
    banner.style.animation = 'none';
    void banner.offsetWidth;
    banner.style.animation = '';
    if (!opts.sticky) {
      const dur = Math.max(2400, Number(opts.durationMs) || 4600);
      cmdTimer = setTimeout(() => {
        banner.style.display = 'none';
        cmdTimer = null;
      }, dur);
    }
  }

  function buildCommanderDebrief(summary, isChallenge) {
    const acc = Number(summary.accuracy) || 0;
    const streak = Number(summary.bestStreak) || 0;
    const meteors = Number(summary.meteorsBlasted) || 0;
    const score = Number(summary.score) || 0;
    const sec = summary.sectorReached || 1;
    const loc = isChallenge ? `Void S${sec}` : `Galaxy ${sec}`;
    if (score >= 7000) {
      return `Extraordinary command! ${streak}× best streak and ${acc}% accuracy all the way to ${loc}! Starfleet salutes you!`;
    }
    if (acc >= 90 && (summary.correctCount || 0) >= 8) {
      return `Sharpshooter precision at ${acc}% accuracy! You blasted ${meteors} meteors and reached ${loc}. Keep climbing!`;
    }
    if (streak >= 10) {
      return `Unstoppable ${streak}× streak! You held the line cleanly through ${loc} with ${meteors} meteors cleared!`;
    }
    if ((summary.correctCount || 0) >= 10) {
      return `Mission cleared to ${loc} with ${summary.correctCount} correct gates! One more run to push your record higher!`;
    }
    return `Good warm-up, pilot! Focus on your multiples and tap meteors early — you'll smash ${loc} on your next launch!`;
  }

  const cmdCloseBtn = document.getElementById('cmdBannerClose');
  if (cmdCloseBtn) {
    cmdCloseBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      hideCommanderLine();
    });
  }

  // ---- Classic Spotlight Interactive First-Time Player Tutorial ----
  const TUT = (function () {
    const layer = document.getElementById('tutSpotlightLayer');
    const pTop = document.getElementById('tutPaneTop');
    const pBot = document.getElementById('tutPaneBot');
    const pLeft = document.getElementById('tutPaneLeft');
    const pRight = document.getElementById('tutPaneRight');
    const ring = document.getElementById('tutRing');
    const skipBtn = document.getElementById('tutSkipBtn');

    let step = 'done';
    let pollTimer = null;
    let activeTargetGetter = null;
    let activePad = 8;
    let forcedDemo = false;

    function storageKey() {
      const id = String(verifiedStudentId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_');
      return `starship_tut_v1_${id}`;
    }

    function readStep() {
      try {
        return localStorage.getItem(storageKey()) || '';
      } catch (e) {
        return 'done';
      }
    }

    function saveStep(val) {
      step = val;
      try {
        if (!forcedDemo) localStorage.setItem(storageKey(), val);
      } catch (e) {}
    }

    function clearSpotlight() {
      activeTargetGetter = null;
      if (layer) layer.style.display = 'none';
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (engine && engine.setTutorialPaused) engine.setTutorialPaused(false);
    }

    function positionSpotlight(rect, pad) {
      if (!layer || !pTop || !pBot || !pLeft || !pRight || !ring || !rect) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const p = pad !== undefined ? pad : 8;
      const x1 = Math.max(0, Math.round(rect.left - p));
      const y1 = Math.max(0, Math.round(rect.top - p));
      const x2 = Math.min(vw, Math.round(rect.right + p));
      const y2 = Math.min(vh, Math.round(rect.bottom + p));

      layer.style.display = 'block';
      pTop.style.cssText = `left:0;top:0;width:${vw}px;height:${y1}px;`;
      pBot.style.cssText = `left:0;top:${y2}px;width:${vw}px;height:${Math.max(0, vh - y2)}px;`;
      pLeft.style.cssText = `left:0;top:${y1}px;width:${x1}px;height:${Math.max(0, y2 - y1)}px;`;
      pRight.style.cssText = `left:${x2}px;top:${y1}px;width:${Math.max(0, vw - x2)}px;height:${Math.max(0, y2 - y1)}px;`;
      ring.style.cssText = `left:${x1}px;top:${y1}px;width:${Math.max(0, x2 - x1)}px;height:${Math.max(0, y2 - y1)}px;`;
    }

    function showStepSpotlight(getRect, pad, msg, eyebrow, pos) {
      activeTargetGetter = getRect;
      activePad = pad !== undefined ? pad : 8;
      const r = getRect();
      if (r) positionSpotlight(r, activePad);
      showCommanderLine({
        eyebrow: eyebrow || '★ CADET TRAINING ★',
        message: msg,
        sticky: true,
        showSkip: true,
        pos: pos || 'hangar',
      });
    }

    window.addEventListener('resize', () => {
      if (activeTargetGetter && layer && layer.style.display === 'block') {
        const r = activeTargetGetter();
        if (r) positionSpotlight(r, activePad);
      }
    });

    function finishAll() {
      clearSpotlight();
      saveStep('done');
      showCommanderLine({
        eyebrow: '★ TRAINING COMPLETE ★',
        message: 'Fantastic job! You are ready to explore the galaxy and beat every record!',
        durationMs: 4500,
        pos: 'lab',
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        audio.unlock();
        audio.playTap();
        clearSpotlight();
        if (el.hangarScreen) el.hangarScreen.classList.remove('tut-welcome-intro');
        saveStep('done');
        hideCommanderLine();
      });
    }

    // Capture Left & Right arrow taps step-by-step during steering tutorial!
    const leftBtnEl = document.getElementById('leftBtn');
    const rightBtnEl = document.getElementById('rightBtn');
    if (leftBtnEl) {
      leftBtnEl.addEventListener(
        'pointerdown',
        () => {
          if (step === 'steer_left' && engine && engine.mode === 'playing') {
            if (engine.setTutorialPaused) engine.setTutorialPaused(false);
            clearSpotlight();
            hideCommanderLine();
            saveStep('steer_right');
            setTimeout(() => {
              if (step !== 'steer_right' || !engine || engine.mode !== 'playing') return;
              if (engine.setTutorialPaused) engine.setTutorialPaused(true);
              showStepSpotlight(
                () => {
                  const rb = document.getElementById('rightBtn');
                  return rb ? rb.getBoundingClientRect() : null;
                },
                10,
                'Great move! Now tap the RIGHT arrow (▶) to steer right!',
                '★ STEP 4 · STEER RIGHT ★',
                'bottom'
              );
            }, 340);
          }
        },
        true
      );
    }
    if (rightBtnEl) {
      rightBtnEl.addEventListener(
        'pointerdown',
        () => {
          if (step === 'steer_right' && engine && engine.mode === 'playing') {
            if (engine.setTutorialPaused) engine.setTutorialPaused(false);
            clearSpotlight();
            hideCommanderLine();
            saveStep('wormhole');
            watchForWormhole();
          }
        },
        true
      );
    }

    function advanceOpenTutorialStep(fireOnShoot) {
      if (!engine || engine.mode !== 'playing') return false;
      if (step === 'wormhole') {
        clearSpotlight();
        hideCommanderLine();
        saveStep('shoot');
        watchForMeteor();
        return true;
      }
      if (step === 'shoot') {
        clearSpotlight();
        hideCommanderLine();
        saveStep('encourage');
        if (engine.setTutorialPaused) engine.setTutorialPaused(false);
        if (fireOnShoot && engine.fireLaser) {
          engine.fireLaser();
        }
        return true;
      }
      return false;
    }

    // Allow tapping ANYWHERE outside the Commander card / Skip button during 'wormhole' or 'shoot' so kids never get stuck!
    document.addEventListener(
      'pointerdown',
      (ev) => {
        if (!engine || engine.mode !== 'playing') return;
        const tgt = ev.target;
        if (tgt && tgt.closest && tgt.closest('.cmd-comms-card')) return;
        if (step === 'wormhole') {
          if (tgt && tgt.closest && tgt.closest('button')) return;
          advanceOpenTutorialStep(false);
          return;
        }
        if (step === 'shoot') {
          if (tgt && tgt.closest && tgt.closest('button')) return;
          ev.stopPropagation();
          advanceOpenTutorialStep(true);
        }
      },
      true
    );

    window.addEventListener('keydown', (ev) => {
      if (!engine || engine.mode !== 'playing') return;
      if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
        if (step === 'steer_left' && leftBtnEl) {
          leftBtnEl.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        }
      } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        if (step === 'steer_right' && rightBtnEl) {
          rightBtnEl.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        }
      } else if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') {
        if (step === 'wormhole') {
          ev.preventDefault();
          advanceOpenTutorialStep(false);
        } else if (step === 'shoot') {
          ev.preventDefault();
          advanceOpenTutorialStep(true);
        }
      }
    });

    function watchForIntroEnd() {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (step !== 'steer_left' || !engine || engine.mode !== 'playing') return;
        if (!engine.isIntroActive || !engine.isIntroActive()) {
          clearInterval(pollTimer);
          pollTimer = null;
          if (engine.setTutorialPaused) engine.setTutorialPaused(true);
          showStepSpotlight(
            () => {
              const lb = document.getElementById('leftBtn');
              return lb ? lb.getBoundingClientRect() : null;
            },
            10,
            'First, tap the LEFT arrow (◀) to steer your ship left!',
            '★ STEP 3 · STEER LEFT ★',
            'bottom'
          );
        }
      }, 150);
    }

    function watchForWormhole() {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (step !== 'wormhole' || !engine || engine.mode !== 'playing') {
          clearInterval(pollTimer);
          pollTimer = null;
          return;
        }
        const info = engine.getActiveWaveInfo ? engine.getActiveWaveInfo() : null;
        if (info && info.step >= 2) {
          clearInterval(pollTimer);
          pollTimer = null;
          saveStep('shoot');
          watchForMeteor();
          return;
        }
        if (info && info.z >= -60 && info.z <= -10) {
          clearInterval(pollTimer);
          pollTimer = null;
          const b = info.base || 2;
          const s = info.step || 1;
          const ans = info.target || b * s;
          if (engine.setTutorialPaused) engine.setTutorialPaused(true);
          showStepSpotlight(
            () => {
              const pr = engine.getCorrectPortalScreenRect ? engine.getCorrectPortalScreenRect() : null;
              return pr || {
                left: window.innerWidth * 0.42,
                right: window.innerWidth * 0.58,
                top: window.innerHeight * 0.28,
                bottom: window.innerHeight * 0.52,
              };
            },
            8,
            `Look! ${b} × ${s} = ${ans}! Fly through the ${ans} wormhole — tap anywhere to continue!`,
            '★ STEP 5 · ENTER WORMHOLE ★',
            'bottom'
          );
        }
      }, 100);
    }

    function watchForMeteor() {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (step !== 'shoot' || !engine || engine.mode !== 'playing') {
          clearInterval(pollTimer);
          pollTimer = null;
          return;
        }
        const info = engine.getActiveWaveInfo ? engine.getActiveWaveInfo() : null;
        if (info && info.step >= 3) {
          // Player already moved past Wave 2 — advance cleanly with banner hidden!
          clearInterval(pollTimer);
          pollTimer = null;
          hideCommanderLine();
          saveStep('encourage');
          return;
        }
        const mr = engine.getFirstMeteorScreenRect ? engine.getFirstMeteorScreenRect() : null;
        if (mr) {
          clearInterval(pollTimer);
          pollTimer = null;
          if (engine.setTutorialPaused) engine.setTutorialPaused(true);
          showStepSpotlight(
            () => {
              const r = engine.getFirstMeteorScreenRect ? engine.getFirstMeteorScreenRect() : null;
              return r || {
                left: window.innerWidth * 0.40,
                right: window.innerWidth * 0.60,
                top: window.innerHeight * 0.34,
                bottom: window.innerHeight * 0.62,
              };
            },
            14,
            'Meteor ahead! Tap anywhere to FIRE your laser and blast it!',
            '★ STEP 6 · LASER FIRE ★',
            'bottom'
          );
        }
      }, 100);
    }

    function setWelcomeUiHidden(hidden) {
      if (el.hangarScreen) {
        el.hangarScreen.classList.toggle('tut-welcome-intro', Boolean(hidden));
      }
    }

    function pilotDisplayName() {
      const raw = String(verifiedStudentName || '').trim();
      if (raw) {
        // Convert ALL-CAPS sheet names (e.g. "SUNG LUCIEN KAI LOK") into warm Title Case
        if (raw === raw.toUpperCase() && /[A-Z]{2}/.test(raw)) {
          return raw
            .toLowerCase()
            .replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
        }
        return raw;
      }
      const id = String(verifiedStudentId || '').trim();
      return id || 'Pilot';
    }

    function showPick2Step() {
      setWelcomeUiHidden(false);
      saveStep('pick2');
      const who = pilotDisplayName();
      setTimeout(() => {
        if (step !== 'pick2' || isAnyDropBlocking()) return;
        showStepSpotlight(
          () => {
            const card = document.querySelector('.ship-chip[data-ship="2"]');
            return card ? card.getBoundingClientRect() : null;
          },
          8,
          `Ready for takeoff, ${who}? Tap MULTIPLE 2 to pick your first starship!`,
          '★ STEP 1 · PICK SHIP ★',
          'hangar'
        );
      }, 280);
    }

    function showWelcomeSlide(slideIdx) {
      const who = pilotDisplayName();
      const cmdTitle = getCommanderName()
        .toLowerCase()
        .replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
      setWelcomeUiHidden(true);

      if (slideIdx === 0) {
        saveStep('welcome');
        showCommanderLine({
          eyebrow: '★ CMS NOVA · TRANSMISSION ★',
          message: `Welcome aboard the CMS Nova, ${who}! I'm ${cmdTitle} — great to have you on the crew.`,
          sticky: true,
          showSkip: true,
          nextLabel: 'NEXT ▶',
          onNext: () => showWelcomeSlide(1),
          pos: 'hangar',
        });
      } else if (slideIdx === 1) {
        saveStep('welcome');
        showCommanderLine({
          eyebrow: '★ CMS NOVA · HANGAR BAY ★',
          message: 'This is our main hangar — where you report for duty, pick your starship, upgrade your gear, and launch into deep space.',
          sticky: true,
          showSkip: true,
          nextLabel: 'NEXT ▶',
          onNext: () => showWelcomeSlide(2),
          pos: 'hangar',
        });
      } else {
        saveStep('welcome');
        showCommanderLine({
          eyebrow: '★ MISSION BRIEFING ★',
          message: 'Your mission: explore uncharted galaxies, fly through the right multiple wormholes, and stop the alien threats ahead!',
          sticky: true,
          showSkip: true,
          nextLabel: "LET'S GO! ▶",
          onNext: () => showPick2Step(),
          pos: 'hangar',
        });
      }
    }

    function isAnyDropBlocking() {
      const dm = document.getElementById('dailyDropModal');
      if (dm && dm.classList.contains('active')) return true;
      return Array.isArray(pendingHangarDrops) && pendingHangarDrops.length > 0;
    }

    function enterHangarCheck(forceDemo) {
      forcedDemo = Boolean(forceDemo);
      if (verifiedIsTeacher && !forcedDemo) {
        setWelcomeUiHidden(false);
        step = 'done';
        return false;
      }
      const saved = forcedDemo ? '' : readStep();
      if (saved === 'done') {
        setWelcomeUiHidden(false);
        step = 'done';
        return false;
      }
      // Never pop the tutorial spotlight on top of an unopened Rainbow Wormhole drop crate!
      if (isAnyDropBlocking()) {
        setWelcomeUiHidden(false);
        step = saved || 'wait_skin';
        return false;
      }
      const hasNewSkin =
        customApi && customApi.inventory && customApi.inventory.data &&
        Array.isArray(customApi.inventory.data.owned) &&
        customApi.inventory.data.owned.length > 4;

      if (!saved || saved === 'welcome') {
        saveStep('welcome');
        setWelcomeUiHidden(true);
        setTimeout(() => {
          if (step !== 'welcome' || isAnyDropBlocking()) {
            setWelcomeUiHidden(false);
            return;
          }
          showWelcomeSlide(0);
        }, 420);
        return true;
      }
      setWelcomeUiHidden(false);
      if (saved === 'pick2') {
        setTimeout(() => {
          if (step !== 'pick2' || isAnyDropBlocking()) return;
          showPick2Step();
        }, 420);
        return true;
      }
      if (saved === 'launch') {
        setTimeout(() => {
          if (step !== 'launch' || isAnyDropBlocking()) return;
          showStepSpotlight(
            () => {
              const b = document.getElementById('launchBtn');
              return b ? b.getBoundingClientRect() : null;
            },
            10,
            'Great choice! Tap LAUNCH MISSION to begin your flight!',
            '★ STEP 2 · LAUNCH ★',
            'hangar'
          );
        }, 380);
        return true;
      }
      if ((saved === 'wait_skin' || saved === 'equip_bay') && hasNewSkin) {
        saveStep('equip_bay');
        setTimeout(() => {
          if (step !== 'equip_bay' || isAnyDropBlocking()) return;
          showStepSpotlight(
            () => {
              const card = document.querySelector('.ship-chip[data-ship="11"]');
              return card ? card.getBoundingClientRect() : null;
            },
            8,
            'You won a new ship skin! Tap CUSTOM BAY C to equip it on your ship!',
            '★ FINAL STEP · HANGAR ★',
            'hangar'
          );
        }, 480);
        return true;
      }
      step = saved;
      return false;
    }

    function onShipSelected(shipNum) {
      if (step === 'pick2' && Number(shipNum) === 2) {
        saveStep('launch');
        setTimeout(() => {
          showStepSpotlight(
            () => {
              const b = document.getElementById('launchBtn');
              return b ? b.getBoundingClientRect() : null;
            },
            10,
            'Awesome! Now tap LAUNCH MISSION to start your training flight!',
            '★ STEP 2 · LAUNCH ★',
            'hangar'
          );
        }, 120);
      } else if (step === 'equip_bay' && Number(shipNum) === 11) {
        setTimeout(() => {
          showStepSpotlight(
            () => {
              const b = document.getElementById('launchBtn');
              return b ? b.getBoundingClientRect() : null;
            },
            10,
            'Now tap CUSTOM SPACECRAFT to open the Assembly Lab!',
            '★ FINAL STEP · OPEN LAB ★',
            'hangar'
          );
        }, 120);
      }
    }

    function onMissionLaunched() {
      if (step === 'launch') {
        clearSpotlight();
        saveStep('steer_left');
        watchForIntroEnd();
      }
    }

    function onCorrectCount(correctCount) {
      if (step === 'encourage' && Number(correctCount) >= 10) {
        saveStep('wait_skin');
        showCommanderLine({
          eyebrow: '★ WAY TO GO! ★',
          message: 'Brilliant flying! You cleared 10 gates — now go as far as you can in Multiple 2!',
          durationMs: 4800,
          pos: 'bottom',
        });
      }
    }

    function onGameOver(summary) {
      if (step && step !== 'done' && step !== 'wait_skin' && step !== 'equip_bay') {
        clearSpotlight();
        hideCommanderLine();
      }
      if (step === 'encourage' || (step === 'shoot' && summary && summary.correctCount > 0)) {
        saveStep('wait_skin');
      }
    }

    function onDropClaimed() {
      if (step === 'wait_skin' || step === 'encourage') {
        saveStep('equip_bay');
        setTimeout(() => {
          showStepSpotlight(
            () => {
              const card = document.querySelector('.ship-chip[data-ship="11"]');
              return card ? card.getBoundingClientRect() : null;
            },
            8,
            'You earned a brand-new skin! Tap CUSTOM BAY C to equip it on your ship!',
            '★ FINAL STEP · CUSTOMIZE ★',
            'hangar'
          );
        }, 420);
      }
    }

    function onCustomLabOpened() {
      if (step === 'equip_bay') {
        saveStep('equip_part');
        setTimeout(() => {
          showStepSpotlight(
            () => {
              const cards = Array.from(document.querySelectorAll('#customPartsGrid .custom-part-card:not(.locked)'));
              const nonStarter = cards.find((c) => !c.classList.contains('equipped')) || cards[0];
              return nonStarter ? nonStarter.getBoundingClientRect() : null;
            },
            6,
            'Tap your new ship part on the right to equip it — training complete!',
            '★ FINAL STEP · EQUIP SKIN ★',
            'lab'
          );
        }, 280);
      }
    }

    function onPartEquipped() {
      if (step === 'equip_part') {
        finishAll();
      }
    }

    return {
      enterHangarCheck,
      onShipSelected,
      onMissionLaunched,
      onCorrectCount,
      onGameOver,
      onDropClaimed,
      onCustomLabOpened,
      onPartEquipped,
      getStep: () => step,
    };
  })();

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
    TUT.onShipSelected(num);

    const def =
      window.STARWARP_SHIPS.getEffectiveDef
        ? window.STARWARP_SHIPS.getEffectiveDef(num, verifiedHouseTheme)
        : ships.find((s) => s.num === num) || ships[0];
    el.shipDot.style.background = def.glow;
    el.shipDot.style.boxShadow = `0 0 10px ${def.glow}`;
    if (num === 11) {
      el.shipTitle.textContent = 'CUSTOM BAY · Forge';
      el.shipRole.textContent = 'Your Self-Assembled 3D Starship';
      el.shipDot.style.background = '#22d3ee';
      el.shipDot.style.boxShadow = '0 0 10px #22d3ee';
    } else if (num === 10) {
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
      const isCustom = sNum === 11;
      const s = isUlt
        ? chDef
        : isCustom
          ? { num: 11, name: 'Custom Bay', glow: '#22d3ee' }
          : ships.find((d) => d.num === sNum) || ships[0];
      const stars = isUlt || isCustom ? 0 : SHIP_DIFFICULTY[s.num] || 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ship-chip' + (isUlt ? ' unit-x' : '') + (isCustom ? ' custom-c' : '');
      btn.dataset.ship = String(s.num);
      btn.style.setProperty('--ship-color', s.glow);
      btn.innerHTML = `
        <span class="ship-new-tag" aria-label="Newly Unlocked">NEW</span>
        <span class="ship-pass-badge" title="${isUlt ? 'Unlocked' : isCustom ? 'Open' : 'G1 Passed'}">${isCustom ? '⚙' : '✓'}</span>
        <span class="num" style="color:${s.glow};">${isUlt ? 'X' : isCustom ? 'C' : s.num}</span>
        <span class="ship-stars" aria-label="${isUlt ? 'Apex Flagship' : isCustom ? 'Custom Forge' : `Difficulty ${stars} of 3`}">${isUlt ? '✦✦✦' : isCustom ? 'CUSTOM' : '★'.repeat(stars)}</span>
        <span class="mini-name">${s.name}</span>
        <span class="ship-pb new">${isUlt ? 'LOCKED' : isCustom ? '4/92' : 'NEW'}</span>
        <span class="ship-gate-tag">${isCustom ? 'BUILD' : ''}</span>
      `;
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        if (isCustom && currentShipNum === 11 && window.__openCustomLab) {
          window.__openCustomLab();
          return;
        }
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
    if (data && data.correctCount !== undefined) TUT.onCorrectCount(data.correctCount);
    const isMp = Boolean(data.mpActive);
    const isChallenge = data.gameMode === 'challenge';
    el.hudScreen.classList.toggle('challenge-mode', isChallenge);
    el.hudScore.textContent = isMp && data.mpRole === 'teacher' ? 'HOST' : data.score.toLocaleString();
    const laneTxt = data.laneCount >= 4 ? ` · ${data.laneCount}-LANE` : '';
    const prefix = data.sectorPrefix || (isChallenge ? 'S' : 'G');
    el.hudSector.textContent = `${prefix}${data.sector} · ${data.sectorName.split(' ')[0].toUpperCase()}${laneTxt}`;
    el.hudModeBadge.textContent = isMp
      ? data.mpRole === 'teacher'
        ? 'TEACHER MACRO'
        : data.mpIsDrone
          ? 'SUPPORT DRONE'
          : 'MULTIPLAYER'
      : isChallenge
        ? `CHALLENGE · ${data.gradeLabel}`
        : data.gradeMode === 'beginner'
          ? `${data.gradeLabel} · BEG`
          : `${data.gradeLabel} · STD`;

    if (isMp) {
      el.hudMissionLabel.textContent = `Multiplayer M${data.mpStage || 1} · Question ${Math.min(30, data.step)}`;
      el.hudEquation.textContent = `${data.qA} × ${data.qB} = ?`;
      el.hudPrev.textContent = '';
      el.hudPrev.style.display = 'none';
    } else if (isChallenge) {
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

  const ucEl = {
    overlay: document.getElementById('unlockCelebrateBar'),
    eyebrow: document.getElementById('ucEyebrow'),
    title: document.getElementById('ucTitle'),
    counter: document.getElementById('ucCounter'),
    nextBtn: document.getElementById('ucNextBtn'),
  };
  let ucQueue = [];
  let ucIndex = 0;

  function _seenUnlocksKey() {
    const id = (verifiedStudentId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '_');
    return `starship_seen_unlocks_v1_${id}`;
  }

  function _readSeenUnlocks() {
    try {
      const raw = localStorage.getItem(_seenUnlocksKey());
      const arr = raw ? JSON.parse(raw) : null;
      return Array.isArray(arr) ? new Set(arr.map(Number)) : new Set([2, 5, 11]);
    } catch (e) {
      return new Set([2, 5, 11]);
    }
  }

  function _saveSeenUnlocks(set) {
    try {
      localStorage.setItem(_seenUnlocksKey(), JSON.stringify(Array.from(set)));
    } catch (e) {}
  }

  function _shipUnlockLabel(shipNum) {
    if (shipNum === 10) return 'UNIT X · OMEGA-X';
    const d = ships.find((s) => s.num === shipNum);
    return d ? `SHIP #${d.num} · ${d.name.toUpperCase()}` : `SHIP #${shipNum}`;
  }

  function _showUnlockStep() {
    if (!ucEl.overlay || ucIndex >= ucQueue.length) {
      if (ucEl.overlay) ucEl.overlay.style.display = 'none';
      if (el.hangarScreen) el.hangarScreen.classList.remove('unlock-celebrating');
      updateChallengeButton();
      flushPendingHangarDrops();
      return;
    }
    const shipNum = ucQueue[ucIndex];
    if (el.hangarScreen) el.hangarScreen.classList.add('unlock-celebrating');
    ucEl.overlay.style.display = 'flex';
    if (ucEl.eyebrow) {
      ucEl.eyebrow.textContent = shipNum === 10 ? '★ CHALLENGE MODE UNLOCKED ★' : '★ NEW STARSHIP UNLOCKED ★';
    }
    if (ucEl.title) ucEl.title.textContent = `${_shipUnlockLabel(shipNum)} IS UNLOCKED!`;
    if (ucEl.counter) ucEl.counter.textContent = `${ucIndex + 1} / ${ucQueue.length}`;
    if (ucEl.nextBtn) ucEl.nextBtn.textContent = ucIndex + 1 < ucQueue.length ? 'NEXT ▶' : 'AWESOME!';

    // Rotate to bay with laser jail briefly shut, then retract laser jail & revive full vibrant color!
    if (engine.previewUnlockReveal) engine.previewUnlockReveal(shipNum);
    showCommanderLine({
      eyebrow: shipNum === 10 ? '★ APEX AUTHORIZATION ★' : '★ PILOT QUALIFICATION ★',
      message:
        shipNum === 10
          ? 'Impressive flying! You are now qualified to pilot Omega-X in Challenge Mode!'
          : `Well done, pilot! You are now qualified to pilot ${_shipUnlockLabel(shipNum)}!`,
      durationMs: 4800,
      pos: 'unlock',
    });
    setTimeout(() => {
      audio.playTierUp();
      if (engine.releaseUnlockReveal) engine.releaseUnlockReveal(shipNum);
    }, 420);
  }

  if (ucEl.nextBtn) {
    ucEl.nextBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playTap();
      const finished = ucQueue[ucIndex];
      const seen = _readSeenUnlocks();
      if (finished) seen.add(finished);
      _saveSeenUnlocks(seen);
      ucIndex += 1;
      _showUnlockStep();
    });
  }

  function checkAndPlayUnlockCelebrations() {
    if (!ucEl.overlay || verifiedIsTeacher) return false;
    const demoUnlock = new URLSearchParams(window.location.search).get('demo_unlock') === '1';
    const seen = _readSeenUnlocks();
    const candidates = [3, 4, 9, 6, 7, 8, 10];
    const pending = demoUnlock
      ? candidates.filter((n) => isShipUnlocked(n))
      : candidates.filter((n) => isShipUnlocked(n) && !seen.has(n));
    if (!pending.length) return false;
    ucQueue = pending;
    ucIndex = 0;
    setTimeout(_showUnlockStep, 450);
    return true;
  }

  function enterHangar(animateGate) {
    hideVerifyOverlay();
    el.gameOverModal.classList.remove('active');
    el.boardModal.classList.remove('active');
    engine.setHangarOverview(false);
    renderPilotProfile();
    if (window.__loadCustomInventory) window.__loadCustomInventory();
    showScreen('hangar');
    if (animateGate) {
      openHangarGate();
    } else if (el.hangarGate) {
      el.hangarGate.classList.add('open');
    }
    audio.startHangarBgm();
    const playingUnlocks = checkAndPlayUnlockCelebrations();
    if (!playingUnlocks) {
      const hasDrops = flushPendingHangarDrops();
      const tutActive = hasDrops ? false : TUT.enterHangarCheck(false);
      if (!hasDrops && !tutActive && animateGate && verifiedStudentId) {
        const who = verifiedStudentName || verifiedStudentId;
        setTimeout(() => {
          showCommanderLine({
            eyebrow: '★ WELCOME ABOARD ★',
            message: `Welcome back, ${who}! Ready to report for your next mission?`,
            durationMs: 4600,
            pos: 'hangar',
          });
        }, 900);
      }
    }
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

  function beginGameplay(gameMode, skipTakeoff, useCustomAppearance) {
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
    const visualTakeoffNum = useCustomAppearance ? 11 : checkNum;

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
      const isTutLaunch = TUT.getStep() === 'launch' && activeGameMode === 'classic';
      engine.startGame(urlStep, activeGameMode, Boolean(useCustomAppearance), isTutLaunch);
      if (isTutLaunch) {
        TUT.onMissionLaunched();
      } else {
        showCommanderLine({
          eyebrow: activeGameMode === 'challenge' ? '★ CHALLENGE BRIEFING ★' : `★ MISSION OBJECTIVE · MULTIPLES OF ${checkNum} ★`,
          message: pickMissionBriefing(activeGameMode === 'challenge' ? 'challenge' : 'classic', checkNum),
          durationMs: 4400,
          pos: 'bottom',
        });
      }
    };

    if (!skipTakeoff && engine.mode === 'hangar' && el.hangarScreen.classList.contains('active')) {
      el.gameOverModal.classList.remove('active');
      el.boardModal.classList.remove('active');
      hideVerifyOverlay();
      el.hangarScreen.classList.add('launching');
      engine.triggerTakeoff(visualTakeoffNum, startNow);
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
    TUT.onGameOver(summary);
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
    const goPortrait = document.getElementById('goShipPortrait');
    if (goPortrait && engine && engine.getShipThumbDataUrl) {
      const portraitNum =
        Number(summary.visualShip) === 11 || Number(summary.ship) === 11
          ? 11
          : isChallenge
            ? 10
            : modelNum;
      const thumbUrl = engine.getShipThumbDataUrl(
        portraitNum,
        house || (verifiedIsTeacher ? 'Purple' : 'Blue'),
        portraitNum === 11 && customApi ? customApi.inventory.getSnapshot() : null
      );
      if (thumbUrl) {
        goPortrait.src = thumbUrl;
        goPortrait.style.display = 'block';
      } else {
        goPortrait.style.display = 'none';
      }
    }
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
    const goCmdBox = document.getElementById('goCommanderBox');
    const goCmdImg = document.getElementById('goCmdImg');
    const goCmdTag = document.getElementById('goCmdTag');
    const goCmdText = document.getElementById('goCmdText');
    if (goCmdBox && goCmdImg && goCmdText) {
      goCmdImg.src = getCommanderPortraitUrl();
      goCmdImg.alt = getCommanderName();
      if (goCmdTag) goCmdTag.textContent = `★ ${getCommanderName()}`;
      goCmdText.textContent = buildCommanderDebrief(summary, isChallenge);
      goCmdBox.style.display = 'flex';
    }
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

    const isCadet = Boolean(sheet.isCadetId && sheet.isCadetId(studentId));
    const prevShipBest =
      !isChallenge && pilotRecords && pilotRecords.byShip && pilotRecords.byShip[Number(summary.ship)]
        ? Number(pilotRecords.byShip[Number(summary.ship)].score) || 0
        : 0;
    const isNewClassicPb = !isChallenge && summary.score > 0 && summary.score > prevShipBest;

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
    if (isCadet) {
      _recordCadetProg(studentId, summary, isChallenge);
      if (!isChallenge && Number(summary.correctCount) >= 10 && Number(summary.ship) >= 2 && Number(summary.ship) <= 9) {
        serverPassedShips[Number(summary.ship)] = true;
      }
      renderPilotProfile();
    } else {
      refreshScoresCache();
    }

    // v19.0: Award Supply Crate on Challenge Mode (daily/PB/first clear) OR first-time pass on any ship #2-#9 (correctCount >= 10)!
    if (customApi && customApi.inventory) {
      let drop = null;
      if (isChallenge) {
        drop = await customApi.inventory.grantChallengeProgress(
          summary.score,
          summary.sectorReached || 1,
          false
        );
      } else if (Number(summary.correctCount) >= 10 && Number(summary.ship) >= 2 && Number(summary.ship) <= 9) {
        drop = await customApi.inventory.grantFirstClearDrop(
          Number(summary.ship),
          summary.sectorReached || 1,
          isNewClassicPb
        );
      }
      if (drop) {
        queueHangarDrop(drop);
        if (el.syncStatusPill && el.syncStatusPill.textContent) {
          el.syncStatusPill.textContent += ' · 🎁 Crate ready in Hangar!';
        }
      }
      if (window.__syncCustomBayLocks) window.__syncCustomBayLocks();
      updateShipCardRecords();
    }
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

    function openShipChoiceModal(shipNum) {
      const isChal = shipNum === 10;
      const mode = isChal ? 'challenge' : 'classic';
      if (!isChal && TUT && TUT.getStep && TUT.getStep() === 'launch') {
        beginGameplay('classic', false, false);
        return;
      }
      const modal = document.getElementById('shipChoiceModal');
      if (!modal) {
        beginGameplay(mode, false, false);
        return;
      }
      modal.dataset.mode = mode;
      const def = ships.find((d) => d.num === shipNum) || { num: 10, name: 'Omega-X' };
      const titleEl = document.getElementById('shipChoiceTitle');
      const defName = document.getElementById('choiceDefaultName');
      const custName = document.getElementById('choiceCustomName');
      const defImg = document.getElementById('choiceDefaultImg');
      const custImg = document.getElementById('choiceCustomImg');
      const hName = verifiedHouse || (verifiedIsTeacher ? 'Purple' : 'Blue');

      if (titleEl) titleEl.textContent = isChal ? 'Challenge · Unit X' : `Multiples of ${def.num}`;
      if (defName) defName.textContent = isChal ? 'X · Omega-X' : `#${def.num} ${def.name}`;
      if (custName) custName.textContent = 'Custom Forge';
      if (engine && engine.getShipThumbDataUrl) {
        const dUrl = engine.getShipThumbDataUrl(def.num, hName, null);
        const cUrl = engine.getShipThumbDataUrl(
          11,
          hName,
          customApi && customApi.inventory ? customApi.inventory.getSnapshot() : null
        );
        if (defImg) defImg.src = dUrl || '';
        if (custImg) custImg.src = cUrl || '';
      }
      modal.classList.add('active');
    }

    const scModal = document.getElementById('shipChoiceModal');
    const scDefault = document.getElementById('choiceDefaultBtn');
    const scCustom = document.getElementById('choiceCustomBtn');
    const scEdit = document.getElementById('choiceEditCustomBtn');
    const scCancel = document.getElementById('choiceCancelBtn');
    if (scDefault) {
      scDefault.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        const mode = scModal && scModal.dataset.mode === 'challenge' ? 'challenge' : 'classic';
        if (scModal) scModal.classList.remove('active');
        beginGameplay(mode, false, false);
      });
    }
    if (scCustom) {
      scCustom.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        const mode = scModal && scModal.dataset.mode === 'challenge' ? 'challenge' : 'classic';
        if (scModal) scModal.classList.remove('active');
        beginGameplay(mode, false, true);
      });
    }
    if (scEdit) {
      scEdit.addEventListener('click', () => {
        audio.unlock();
        audio.playTap();
        if (scModal) scModal.classList.remove('active');
        if (window.__openCustomLab) window.__openCustomLab();
      });
    }
    if (scCancel) {
      scCancel.addEventListener('click', () => {
        audio.playTap();
        if (scModal) scModal.classList.remove('active');
      });
    }

    el.launchBtn.addEventListener('click', () => {
      audio.unlock();
      if (currentShipNum === 11) {
        audio.playTap();
        if (window.__openCustomLab) window.__openCustomLab();
        return;
      }
      if (!isShipUnlocked(currentShipNum)) {
        showShipLockedModal(currentShipNum);
        return;
      }
      audio.playTap();
      openShipChoiceModal(currentShipNum);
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
      if (mp && mp.client.room) mp.client.leave();
      engine.stopMultiplayerGame();
      closeAllMpModals();
      if (el.leftBtn) el.leftBtn.style.visibility = 'visible';
      if (el.rightBtn) el.rightBtn.style.visibility = 'visible';
      if (mpEl.alivePill) {
        mpEl.alivePill.style.display = 'none';
        mpEl.alivePill.classList.remove('is-drone', 'is-eliminated');
      }
      if (el.controlHint) {
        el.controlHint.classList.remove('drone-hint', 'survive-hint');
      }
      if (mpEl.nameOverlay) mpEl.nameOverlay.innerHTML = '';
      renderMpBossUi(null);
      if (mpEl.droneFreezeBanner) mpEl.droneFreezeBanner.style.display = 'none';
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
      if (engine.mode !== 'playing' || engine.tutorialPaused) return;
      audio.unlock();
      startX = e.clientX;
      startY = e.clientY;
      didSwipe = false;
      engine.fireLaser();
      if (!fireInterval) {
        fireInterval = setInterval(() => {
          if (engine.mode === 'playing' && !engine.tutorialPaused && !didSwipe) engine.fireLaser();
        }, 185);
      }
    });

    el.canvas.addEventListener('pointermove', (e) => {
      if (engine.mode !== 'playing' || engine.tutorialPaused || startX === null) return;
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
      if (engine.mode !== 'playing' || engine.tutorialPaused) return;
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

  // Auto-landscape support for mobile phones:
  // - Android Chrome/PWA: locks directly to landscape via Screen Orientation API on first tap.
  // - iPhone Safari: Apple blocks programmatic orientation lock, so CSS shows the sleek #rotatePrompt card.
  function tryLockLandscape() {
    const isPhoneSize = Math.min(window.innerWidth, window.innerHeight) <= 760;
    if (!isPhoneSize) return;
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      screen.orientation.lock('landscape').catch(() => {});
    }
  }
  const rotatePromptEl = document.getElementById('rotatePrompt');
  const rotateDismissBtn = document.getElementById('rotateDismissBtn');
  if (rotateDismissBtn && rotatePromptEl) {
    rotateDismissBtn.addEventListener('click', () => {
      rotatePromptEl.classList.add('dismissed');
      tryLockLandscape();
    });
  }
  window.addEventListener('pointerdown', tryLockLandscape, { once: true, passive: true });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => window.dispatchEvent(new Event('resize')), 140);
  });

  /* ================= v17.0: CUSTOM BAY (56 PARTS) & DAILY SUPPLY CRATE CONTROLLER ================= */
  (function initCustomBayController() {
    if (!customApi) return;
    const inv = customApi.inventory;
    let activeSlot = 'hull';
    let colorScope = 'part'; // 'part' | 'all'
    let pendingDrop = null;

    const cEl = {
      openBtn: document.getElementById('openCustomLabBtn'),
      modal: document.getElementById('customBayModal'),
      closeBtn: document.getElementById('customCloseBtn'),
      ownedBadge: document.getElementById('customOwnedBadge'),
      dustBadge: document.getElementById('customDustBadge'),
      testDropBtn: document.getElementById('customTestDropBtn'),
      grid: document.getElementById('customPartsGrid'),
      hint: document.getElementById('customHintText'),
      flyBtn: document.getElementById('customEquipFlyBtn'),
      ccScopePartBtn: document.getElementById('ccScopePartBtn'),
      ccScopeAllBtn: document.getElementById('ccScopeAllBtn'),
      ccSwatches: document.getElementById('ccSwatches'),
      dropModal: document.getElementById('dailyDropModal'),
      dropEyebrow: document.getElementById('dropEyebrow'),
      dropTitle: document.getElementById('dropTitle'),
      dropOpenBtn: document.getElementById('dropOpenBtn'),
      dropRevealWrap: document.getElementById('dropRevealWrap'),
      dropRarityBadge: document.getElementById('dropRarityBadge'),
      dropPartThumb: document.getElementById('dropPartThumb'),
      dropPartName: document.getElementById('dropPartName'),
      dropPartSlot: document.getElementById('dropPartSlot'),
      dropDustNote: document.getElementById('dropDustNote'),
      dropActions: document.getElementById('dropActions'),
      dropCloseBtn: document.getElementById('dropCloseBtn'),
      dropEquipBtn: document.getElementById('dropEquipBtn'),
    };

    const forceStudentPreview = new URLSearchParams(window.location.search).get('preview_student') === '1';

    function syncCustomBayLocks() {
      inv.setUnlockAll(Boolean(verifiedIsTeacher && !forceStudentPreview));
      const unlocked = isCustomBayUnlocked();
      const b11 = engine.armoryBayMap && engine.armoryBayMap[11];
      if (b11) {
        b11.locked = !unlocked;
        if (b11.ironGate) b11.ironGate.visible = !unlocked;
        if (engine._applyBaySilhouette) engine._applyBaySilhouette(b11);
      }
      updateLaunchControls();
      if (cEl.testDropBtn) {
        const isDemo = new URLSearchParams(window.location.search).get('mp_demo') === '1';
        cEl.testDropBtn.style.display = verifiedIsTeacher || isDemo ? 'inline-flex' : 'none';
      }
    }

    async function loadCustomInventory() {
      inv.setUnlockAll(Boolean(verifiedIsTeacher && !forceStudentPreview));
      await inv.load(verifiedStudentId || (verifiedIsTeacher ? 'Teacher1' : 'guest'));
      inv.setUnlockAll(Boolean(verifiedIsTeacher && !forceStudentPreview));
      if (engine.setCustomEquipped) engine.setCustomEquipped(inv.getSnapshot());
      syncCustomBayLocks();
      if (cEl.modal && cEl.modal.classList.contains('active')) {
        renderColorBar();
        renderPartsGrid();
      }
    }

    function renderColorBar() {
      if (!cEl.ccSwatches) return;
      if (cEl.ccScopePartBtn) {
        cEl.ccScopePartBtn.classList.toggle('active', colorScope === 'part');
        cEl.ccScopePartBtn.textContent = activeSlot === 'aura' ? 'THIS POD' : `THIS ${activeSlot.toUpperCase()}`;
      }
      if (cEl.ccScopeAllBtn) cEl.ccScopeAllBtn.classList.toggle('active', colorScope === 'all');

      const palette = customApi.SKIN_COLOR_PALETTE || [];
      const curColors = customApi.normalizeColors(inv.data.colors);
      const activeHex = colorScope === 'all' ? curColors.all : curColors[activeSlot];
      const hTheme = verifiedHouseTheme || { primary: '#38bdf8', glow: '#60a5fa' };
      const houseBg = hTheme.primary || '#38bdf8';

      cEl.ccSwatches.innerHTML =
        palette
          .map((sw) => {
            const isHouse = sw.hex === null;
            const isActive = isHouse ? !activeHex : activeHex === sw.hex;
            const style = isHouse
              ? `background:linear-gradient(135deg,${houseBg},${hTheme.glow || houseBg});`
              : `background:${sw.hex};`;
            return `<button type="button" class="cc-swatch${isHouse ? ' house-btn' : ''}${isActive ? ' active' : ''}" data-color="${sw.hex || ''}" title="${sw.label}" aria-label="${sw.label}" style="${style}">${isHouse ? 'HOUSE' : ''}</button>`;
          })
          .join('') +
        `<label class="cc-picker-wrap" title="Custom Color" aria-label="Pick Custom Color"><input id="ccCustomColorInput" type="color" value="${activeHex || houseBg}" /></label>`;

      const applyPaint = async (hexVal) => {
        const scope = colorScope === 'all' ? 'all' : activeSlot;
        await inv.setColor(scope, hexVal || null);
        if (engine.setCustomEquipped) engine.setCustomEquipped(inv.getSnapshot());
        if (cEl.hint) {
          cEl.hint.textContent = hexVal
            ? `Painted ${scope === 'all' ? 'ALL parts' : scope.toUpperCase()} (${hexVal.toUpperCase()})!`
            : `Reset ${scope === 'all' ? 'ALL parts' : scope.toUpperCase()} to House Color!`;
        }
        renderColorBar();
        renderPartsGrid();
      };

      cEl.ccSwatches.querySelectorAll('[data-color]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.unlock();
          audio.playTap();
          applyPaint(btn.dataset.color || null);
        });
      });
      const colorInput = document.getElementById('ccCustomColorInput');
      if (colorInput) {
        colorInput.addEventListener('change', () => {
          audio.unlock();
          audio.playTap();
          applyPaint(colorInput.value);
        });
      }
    }

    if (cEl.ccScopePartBtn) {
      cEl.ccScopePartBtn.addEventListener('click', () => {
        audio.playTap();
        colorScope = 'part';
        renderColorBar();
      });
    }
    if (cEl.ccScopeAllBtn) {
      cEl.ccScopeAllBtn.addEventListener('click', () => {
        audio.playTap();
        colorScope = 'all';
        renderColorBar();
      });
    }

    function renderPartsGrid() {
      if (!cEl.grid) return;
      inv.setUnlockAll(Boolean(verifiedIsTeacher && !forceStudentPreview));
      if (cEl.ownedBadge) {
        cEl.ownedBadge.textContent = `${inv.getTotalOwnedCount()} / ${inv.getTotalPartsCount()} PARTS`;
      }
      if (cEl.dustBadge) {
        cEl.dustBadge.textContent = verifiedIsTeacher && !forceStudentPreview
          ? '★ ALL UNLOCKED'
          : `✦ ${inv.data.dust.toLocaleString()} DUST`;
      }
      if (cEl.hint && inv.syncStatus === 'denied') {
        cEl.hint.textContent = '⚠ Cloud sync blocked (Firebase Rules need /inventory write access) — saved locally on this device only.';
      }
      const thumbHouse = verifiedHouse || (verifiedIsTeacher ? 'Purple' : 'Blue');
      const list = customApi.PARTS_BY_SLOT[activeSlot] || [];
      cEl.grid.innerHTML = list
        .map((p) => {
          const rm = customApi.RARITY_META[p.rarity];
          const owned = inv.isOwned(p.id);
          const equipped = inv.data.equipped[activeSlot] === p.id;
          const canCraft = !owned && inv.data.dust >= rm.craftCost;
          const cls = [
            'custom-part-card',
            `rarity-${p.rarity}`,
            equipped ? 'equipped' : '',
            !owned ? 'locked' : '',
          ]
            .filter(Boolean)
            .join(' ');
          const statusCls = equipped ? 'cp-status equipped' : !owned && canCraft ? 'cp-status craft' : 'cp-status';
          const statusTxt = equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `✦ ${rm.craftCost}`;
          const displayName = owned ? p.name : '????';
          const imgUrl = engine && engine.getCustomPartThumbDataUrl
            ? engine.getCustomPartThumbDataUrl(p.id, thumbHouse, inv.data.colors)
            : '';
          const thumbHtml = imgUrl
            ? `<div class="cp-thumb-wrap"><img class="cp-thumb${owned ? '' : ' locked-sil'}" src="${imgUrl}" alt="" />${owned ? '' : '<span class="cp-qmark">?</span>'}</div>`
            : '';
          return `<button type="button" class="${cls}" data-part-id="${p.id}">
            <span class="cp-rarity" style="color:${rm.color};">${rm.label}</span>
            ${thumbHtml}
            <span class="cp-name">${escapeHtml(displayName)}</span>
            <span class="${statusCls}">${statusTxt}</span>
          </button>`;
        })
        .join('');

      cEl.grid.querySelectorAll('[data-part-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const pid = btn.dataset.partId;
          const part = customApi.PART_MAP[pid];
          if (!part) return;
          audio.unlock();
          if (inv.isOwned(pid)) {
            audio.playTap();
            await inv.equip(pid);
            if (engine.setCustomEquipped) engine.setCustomEquipped(inv.getSnapshot());
            if (cEl.hint) cEl.hint.textContent = `Equipped ${part.name}! Live preview updated on Bay C.`;
            renderPartsGrid();
            TUT.onPartEquipped();
          } else {
            const res = await inv.craft(pid);
            if (res.ok) {
              audio.playTierUp();
              if (engine.setCustomEquipped) engine.setCustomEquipped(inv.getSnapshot());
              if (cEl.hint) cEl.hint.textContent = `Unlocked & equipped ${part.name}!`;
              renderPartsGrid();
            } else {
              audio.playWrong();
              if (cEl.hint) cEl.hint.textContent = `Locked ???? (${part.rarity.toUpperCase()}) — ${res.reason}. Win Challenge Mode for Daily Drops!`;
            }
          }
        });
      });
    }

    function openCustomLab() {
      audio.unlock();
      audio.playTap();
      currentShipNum = 11;
      engine.setShip(11);
      engine.setHangarOverview(false);
      if (engine.setCustomLabMode) engine.setCustomLabMode(true);
      if (engine.setCustomEquipped) engine.setCustomEquipped(inv.getSnapshot());
      syncCustomBayLocks();
      renderColorBar();
      renderPartsGrid();
      if (el.hangarScreen) el.hangarScreen.classList.add('custom-lab-open');
      if (cEl.modal) cEl.modal.classList.add('active');
      TUT.onCustomLabOpened();
    }

    function closeCustomLab() {
      if (engine.setCustomLabMode) engine.setCustomLabMode(false);
      if (el.hangarScreen) el.hangarScreen.classList.remove('custom-lab-open');
      if (cEl.modal) cEl.modal.classList.remove('active');
      updateLaunchControls();
      updateSelectedShipPb();
      updateShipCardRecords();
    }

    // Hand-gesture orbit (touch drag / mouse drag), 2-finger pinch zoom, wheel zoom & reset button on Left 2/3 showcase
    (function wireCustomOrbitGestures() {
      const zone = document.getElementById('customOrbitZone');
      const resetBtn = document.getElementById('customResetViewBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          audio.unlock();
          audio.playTap();
          if (engine.adjustCustomLabView) engine.adjustCustomLabView({ reset: true });
        });
      }
      if (!zone) return;
      const pointers = new Map();
      let lastPinchDist = null;
      const isUiBtn = (target) => Boolean(target && target.closest && target.closest('button, .custom-lab-stats, .custom-orbit-hint'));

      zone.addEventListener('pointerdown', (ev) => {
        if (isUiBtn(ev.target)) return;
        pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (zone.setPointerCapture) {
          try { zone.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        if (pointers.size === 2) {
          const pts = Array.from(pointers.values());
          lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        }
      });

      zone.addEventListener('pointermove', (ev) => {
        if (!pointers.has(ev.pointerId)) return;
        const prev = pointers.get(ev.pointerId);
        const dx = ev.clientX - prev.x;
        const dy = ev.clientY - prev.y;
        pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

        if (pointers.size === 1) {
          if (engine.adjustCustomLabView) {
            engine.adjustCustomLabView({ dYaw: dx * 0.009, dPitch: dy * 0.0065 });
          }
        } else if (pointers.size === 2) {
          const pts = Array.from(pointers.values());
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          if (lastPinchDist !== null && engine.adjustCustomLabView) {
            engine.adjustCustomLabView({ dZoom: (lastPinchDist - dist) * 0.018 });
          }
          lastPinchDist = dist;
        }
      });

      const endPtr = (ev) => {
        pointers.delete(ev.pointerId);
        if (pointers.size < 2) lastPinchDist = null;
      };
      zone.addEventListener('pointerup', endPtr);
      zone.addEventListener('pointercancel', endPtr);
      zone.addEventListener('pointerleave', endPtr);

      zone.addEventListener(
        'wheel',
        (ev) => {
          if (!engine.adjustCustomLabView) return;
          ev.preventDefault();
          engine.adjustCustomLabView({ dZoom: ev.deltaY * 0.006 });
        },
        { passive: false }
      );
    })();

    function openDailyDropModal(drop) {
      if (!drop || !cEl.dropModal) return;
      pendingDrop = drop;
      if (cEl.dropEyebrow) {
        if (drop.isBossReward) {
          const st = Number(drop.bossStageCleared) || 3;
          cEl.dropEyebrow.textContent =
            st >= 3
              ? '★ PRIME OVERLORD VICTORY DROP ★'
              : st === 2
                ? '★ C2 DIVISOR MK.II RAID DROP ★'
                : '★ C1 FACTOR-1 RAID DROP ★';
        } else {
          cEl.dropEyebrow.textContent = drop.isFirstClear
            ? drop.clearedShipNum === 10
              ? '★ UNIT X FIRST CLEAR CRATE ★'
              : `★ SHIP #${drop.clearedShipNum} FIRST CLEAR CRATE ★`
            : drop.upgradedByPb
              ? '★ NEW RECORD BONUS CRATE ★'
              : '★ DAILY SUPPLY CRATE ★';
        }
      }
      if (cEl.dropTitle) {
        const st = Number(drop.bossStageCleared) || 3;
        cEl.dropTitle.textContent = drop.isBossReward
          ? `RAID C${st} · RAINBOW WORMHOLE`
          : `SECTOR S${drop.sectorReached || 1} DROP`;
      }
      if (cEl.dropOpenBtn) cEl.dropOpenBtn.style.display = 'flex';
      if (cEl.dropRevealWrap) cEl.dropRevealWrap.style.display = 'none';
      if (cEl.dropActions) cEl.dropActions.style.display = 'none';
      cEl.dropModal.classList.add('active');
    }

    function revealPendingDrop() {
      if (!pendingDrop) return;
      audio.playTierUp();
      const { part, rarityMeta, isDuplicate, dustGained } = pendingDrop;
      if (cEl.dropOpenBtn) cEl.dropOpenBtn.style.display = 'none';
      if (cEl.dropRarityBadge) {
        cEl.dropRarityBadge.textContent = rarityMeta.label;
        cEl.dropRarityBadge.style.background = rarityMeta.bg;
        cEl.dropRarityBadge.style.borderColor = rarityMeta.border;
      }
      if (cEl.dropPartThumb && engine.getShipThumbDataUrl) {
        const previewEq = customApi.snapshotEquipped(
          Object.assign({}, inv.data.equipped, { [part.slot]: part.id }),
          inv.data.colors
        );
        const thumbUrl = engine.getShipThumbDataUrl(11, verifiedHouse || 'Blue', previewEq);
        cEl.dropPartThumb.src = thumbUrl;
      }
      if (cEl.dropPartName) cEl.dropPartName.textContent = part.name;
      if (cEl.dropPartSlot) {
        cEl.dropPartSlot.textContent = `${part.slot.toUpperCase()} · ${isDuplicate ? 'DUPLICATE' : 'NEW UNLOCK!'}`;
      }
      if (cEl.dropDustNote) {
        if (isDuplicate) {
          cEl.dropDustNote.style.display = 'inline-block';
          cEl.dropDustNote.textContent = `Converted to +${dustGained} ✦ Star Dust!`;
        } else {
          cEl.dropDustNote.style.display = 'none';
        }
      }
      if (cEl.dropRevealWrap) cEl.dropRevealWrap.style.display = 'flex';
      if (cEl.dropActions) cEl.dropActions.style.display = 'flex';
    }

    if (cEl.openBtn) cEl.openBtn.addEventListener('click', openCustomLab);
    if (cEl.closeBtn) cEl.closeBtn.addEventListener('click', () => { audio.playTap(); closeCustomLab(); });
    if (cEl.flyBtn) {
      cEl.flyBtn.addEventListener('click', () => {
        audio.playLaunch();
        closeCustomLab();
        currentShipNum = 11;
        engine.setShip(11);
        updateLaunchControls();
      });
    }
    if (cEl.testDropBtn) {
      cEl.testDropBtn.addEventListener('click', async () => {
        audio.unlock();
        audio.playTap();
        const drop = await inv.grantChallengeProgress(9999, 4, true);
        if (drop) openDailyDropModal(drop);
        renderPartsGrid();
      });
    }
    if (cEl.dropOpenBtn) cEl.dropOpenBtn.addEventListener('click', revealPendingDrop);
    if (cEl.dropCloseBtn) cEl.dropCloseBtn.addEventListener('click', () => {
      audio.playTap();
      if (cEl.dropModal) cEl.dropModal.classList.remove('active');
      const moreDrops = flushPendingHangarDrops();
      if (!moreDrops) {
        TUT.onDropClaimed();
      }
    });
    if (cEl.dropEquipBtn) {
      cEl.dropEquipBtn.addEventListener('click', async () => {
        audio.playTap();
        if (pendingDrop && pendingDrop.part) {
          activeSlot = pendingDrop.part.slot;
          document.querySelectorAll('.custom-slot-tab').forEach((t) => {
            t.classList.toggle('active', t.dataset.slot === activeSlot);
          });
          await inv.equip(pendingDrop.part.id);
          if (engine.setCustomEquipped) engine.setCustomEquipped(inv.getSnapshot());
        }
        if (cEl.dropModal) cEl.dropModal.classList.remove('active');
        if (el.gameOverModal) el.gameOverModal.classList.remove('active');
        if (el.boardModal) el.boardModal.classList.remove('active');
        if (el.hangarGate) el.hangarGate.classList.add('open');
        engine.setMode('hangar');
        showScreen('hangar');
        audio.startHangarBgm();
        renderPilotProfile();
        openCustomLab();
        TUT.onPartEquipped();
      });
    }

    document.querySelectorAll('.custom-slot-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        audio.playTap();
        activeSlot = tab.dataset.slot || 'hull';
        document.querySelectorAll('.custom-slot-tab').forEach((t) => {
          t.classList.toggle('active', t.dataset.slot === activeSlot);
        });
        renderColorBar();
        renderPartsGrid();
      });
    });

    window.__loadCustomInventory = loadCustomInventory;
    window.__syncCustomBayLocks = syncCustomBayLocks;
    window.__openCustomLab = openCustomLab;
    window.__openDailyDropModal = openDailyDropModal;
    syncCustomBayLocks();
  })();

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

  // QA shortcut: ?mp_demo=1&demo_boss=1 (&stage=1|2|3) jumps straight into a live Co-op Boss battle
  if (params.get('mp_demo') === '1' && params.get('demo_boss') === '1' && mp) {
    window.__starshipDemoEngine = engine;
    const bossStage = Math.max(1, Math.min(3, Number(params.get('stage')) || 1));
    setTimeout(async () => {
      try {
        if (el.splashScreen) el.splashScreen.style.display = 'none';
        if (el.posterScreen) el.posterScreen.style.display = 'none';
        if (el.hangarGate) el.hangarGate.classList.add('open');
        verifiedStudentId = 's26003';
        verifiedStudentName = 'Alex (Demo)';
        verifiedHouse = 'Blue';
        verifiedIsTeacher = false;
        await mp.client.createRoom({ id: 'Teacher1', name: 'Teacher', mpMode: 'coop' });
        mp.client.addDemoPlayers(8);
        mp.client.role = 'student';
        mp.client.playerId = 's26003';
        mp.client.room.players = mp.client.room.players || {};
        mp.client.room.players.s26003 = {
          id: 's26003',
          name: 'Alex (Demo)',
          house: 'Blue',
          shipNum: 11,
          lane: 2,
          alive: true,
          lives: 3,
          score: 0,
        };
        mp.client.room.initialPlayerCount = mp.client.getPlayersArray().length;
        launchMpGameplay(mp.client.room);
        engine.intro = null;
        engine.step = bossStage * 10;
        const hpFrac = Number(params.get('demo_boss_hp'));
        if (hpFrac > 0 && hpFrac < 1 && mp.computeBossHp) {
          const maxHp = mp.computeBossHp(bossStage, mp.client.room.initialPlayerCount || 9);
          engine.startMpBoss(bossStage, { maxHp, hp: Math.max(10, Math.round(maxHp * hpFrac)) });
        } else {
          engine.startMpBoss(bossStage);
        }
        if (params.get('demo_boss_barrage') === '1' && engine.startBossBarrageNow) {
          engine.startBossBarrageNow();
        } else if (params.get('demo_boss_beam') === '1' && engine.fireBossBeamNow) {
          engine.fireBossBeamNow();
        }
        if (engine._emitHud) engine._emitHud();
      } catch (err) {
        console.error('demo_boss error:', err);
      }
    }, 350);
  }

  // QA shortcut: ?mp_demo=1&demo_custom_lab=1 (&slot=wings|engine&part=wings_r5) opens Custom Bay Lab with all 88 parts
  if (params.get('mp_demo') === '1' && params.get('demo_custom_lab') === '1' && customApi) {
    setTimeout(() => {
      try {
        if (el.splashScreen) el.splashScreen.style.display = 'none';
        if (el.posterScreen) el.posterScreen.style.display = 'none';
        if (el.hangarGate) el.hangarGate.classList.add('open');
        verifiedStudentId = 'TeacherDemo';
        verifiedStudentName = 'Pilot Demo';
        const houseParam = params.get('house') || 'Blue';
        verifiedHouse = houseParam;
        verifiedHouseTheme =
          houseParam.toLowerCase() === 'purple' && sheet && sheet.TEACHER_THEME
            ? sheet.TEACHER_THEME
            : sheet && sheet.resolveHouse
            ? sheet.resolveHouse(houseParam)
            : { primary: '#2563eb', secondary: '#60a5fa', glow: '#38bdf8', label: houseParam };
        verifiedIsTeacher = true;
        customApi.inventory.setUnlockAll(true);
        const wPart = params.get('part');
        if (wPart && customApi.PART_MAP[wPart]) {
          customApi.inventory.data.equipped[customApi.PART_MAP[wPart].slot] = wPart;
        }
        const ePart = params.get('engine');
        if (ePart && customApi.PART_MAP[ePart]) {
          customApi.inventory.data.equipped.engine = ePart;
        }
        const hPart = params.get('hull');
        if (hPart && customApi.PART_MAP[hPart]) {
          customApi.inventory.data.equipped.hull = hPart;
        }
        const aPart = params.get('aura');
        if (aPart && customApi.PART_MAP[aPart]) {
          customApi.inventory.data.equipped.aura = aPart;
        }
        const cParam = params.get('color');
        if (cParam && customApi.inventory.data && customApi.inventory.data.colors) {
          customApi.inventory.data.colors = {
            all: cParam === 'house' ? null : cParam,
            hull: null,
            wings: null,
            engine: null,
            aura: null,
          };
        }
        applyHouseUiVars(verifiedHouseTheme);
        engine.setHouseColor(verifiedHouseTheme);
        engine.setMode('hangar');
        showScreen('hangar');
        selectShip(11);
        const slotParam = params.get('slot');
        if (slotParam) {
          const btn = document.querySelector(`.custom-slot-tab[data-slot="${slotParam}"]`);
          if (btn) btn.click();
        }
        if (params.get('demo_no_lab') !== '1' && window.__openCustomLab) {
          window.__openCustomLab();
        }
        if (params.get('demo_cmd') === '1') {
          showCommanderLine({
            eyebrow: '★ WELCOME ABOARD ★',
            message: 'Welcome back, Pilot Demo! Ready to report for your next mission?',
            durationMs: 25000,
            pos: 'hangar',
          });
        } else if (params.get('demo_cmd') === 'gameplay') {
          showScreen('playing');
          showCommanderLine({
            eyebrow: '★ MISSION OBJECTIVE · MULTIPLES OF 9 ★',
            message: pickMissionBriefing('classic', 9),
            durationMs: 25000,
            pos: 'bottom',
          });
        } else if (params.get('demo_tutorial') === '1') {
          TUT.enterHangarCheck(true);
        }
      } catch (err) {
        console.error('demo_custom_lab error:', err);
      }
    }, 380);
  }
})();
