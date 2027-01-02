/**
 * StarWarp: Multiples Run — Configuration (v4)
 */
window.STARWARP_CONFIG = {
  GOOGLE_SHEET_ID: '1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY',
  GOOGLE_SHEET_URL:
    'https://docs.google.com/spreadsheets/d/1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY/edit?gid=0#gid=0',
  SHEET_WEB_APP_URL:
    'https://script.google.com/macros/s/AKfycby0n_Wt4kdvA-hD7KNrdGgWJiLuP-RoSXYKvlJeRtF9xGljX4jPT8WK3vlUwnGsuPBodg/exec',
  CURRENT_ACADEMIC_YEAR: '2627',
  LAUNCH_RESET_EPOCH: 'v42_launch_2027',
  MAX_LIVES: 3,
  MAX_PIXEL_RATIO: 1.75,
  LANE_WIDTH: 3.3,
  BASE_SPEED: 20,
  SPEED_STEP: 0.75,
  MAX_BASE_SPEED: 38,
  BEGINNER_SPEED_FACTOR: 0.8, // Primary 1-3: 20% slower
  STANDARD_SPEED_FACTOR: 1.0, // Primary 4-6: normal speed
  SECTOR_SPEED_FACTORS: [1.0, 1.1, 1.21, 1.28], // G1(1-10): 1x, G2(11-20): +10%, G3(21-30): +21%, G4(31+): +28%
  CHALLENGE_SPEED_FACTORS: [1.1, 1.15, 1.2, 1.25], // S1(1-10): 1.1x, S2(11-20): 1.15x, S3(21-30): 1.2x, S4(31+): 1.25x
  // Live Firebase Realtime Database URL for classroom multiplayer (Singapore asia-southeast1)
  FIREBASE_DB_URL: 'https://starship-multiply-default-rtdb.asia-southeast1.firebasedatabase.app',
  MP_MAX_PLAYERS: 50,
  MP_STAGES: [
    { id: 1, code: 'M1', name: 'M1 · Nebula Vanguard', qFrom: 1, qTo: 10, lanes: 6, speedMult: 1.0, aMin: 2, aMax: 9, bMin: 2, bMax: 9, minMeteors: 3, maxMeteors: 4, allowIce: false, allowFire: false },
    { id: 2, code: 'M2', name: 'M2 · Crystal Gauntlet', qFrom: 11, qTo: 20, lanes: 6, speedMult: 0.98, aMin: 6, aMax: 9, bMin: 2, bMax: 12, minMeteors: 3, maxMeteors: 5, allowIce: true, allowFire: false },
    { id: 3, code: 'M3', name: 'M3 · Singularity Storm', qFrom: 21, qTo: 30, lanes: 7, speedMult: 1.04, aMin: 6, aMax: 9, bMin: 2, bMax: 12, minMeteors: 4, maxMeteors: 5, allowIce: true, allowFire: true },
  ],
  GATE_SPAWN_Z: -118,
  LOCAL_STORAGE_KEYS: {
    STUDENT_ID: 'starwarp_student_id_v1',
    SELECTED_SHIP: 'starwarp_selected_ship_v1',
    MUTED: 'starwarp_muted_v1',
    BGM_MUTED: 'starwarp_bgm_muted_v1',
    GRADE_MODE: 'starwarp_grade_mode_v2',
    SCORES: 'starwarp_local_scores_v1',
    SHEET_URL_OVERRIDE: 'starwarp_sheet_webapp_url_v1',
    FIREBASE_URL_OVERRIDE: 'starwarp_firebase_db_url_v1',
  },
};
