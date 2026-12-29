/**
 * StarWarp: Multiples Run — Configuration
 *
 * 1) Deploy apps-script/Code.gs inside your Google Sheet as a Web App
 *    (Execute as: Me | Who has access: Anyone).
 * 2) Paste the generated /exec URL into SHEET_WEB_APP_URL below.
 */
window.STARWARP_CONFIG = {
  GOOGLE_SHEET_ID: '1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY',
  GOOGLE_SHEET_URL:
    'https://docs.google.com/spreadsheets/d/1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY/edit?gid=0#gid=0',
  SHEET_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycby0n_Wt4kdvA-hD7KNrdGgWJiLuP-RoSXYKvlJeRtF9xGljX4jPT8WK3vlUwnGsuPBodg/exec',
  MAX_LIVES: 3,
  MAX_PIXEL_RATIO: 1.5,
  LANE_WIDTH: 3.3,
  BASE_SPEED: 20,
  SPEED_STEP: 1.65,
  MAX_SPEED: 52,
  GATE_SPAWN_Z: -118,
  LOCAL_STORAGE_KEYS: {
    STUDENT_ID: 'starwarp_student_id_v1',
    SELECTED_SHIP: 'starwarp_selected_ship_v1',
    MUTED: 'starwarp_muted_v1',
    SCORES: 'starwarp_local_scores_v1',
    SHEET_URL_OVERRIDE: 'starwarp_sheet_webapp_url_v1',
  },
};
