/**
 * Starship Multiply: Galaxy Run — Google Apps Script Backend (v7)
 *
 * Connected Google Sheet ID:
 *   1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY
 *
 * Roster Columns:
 *   - Column A: Academic Year (e.g. "2627" or "26-27")
 *   - Column B: Student ID (e.g. "s23102") — used for display & score records
 *   - Column C: Name (English Name, falls back to Col D if blank)
 *   - Column D: Secondary / Chinese Name (fallback)
 *   - Column E: Class&No. (e.g. "6C14") — Grade LEFT digit: 1-3 Beginner | 4-6 Standard
 *               Always read LIVE from roster for "Current Class &No." leaderboard column!
 *   - Column F: House Color (Blue / Green / Red / Yellow / 藍 / 綠 / 紅 / 黃 / #hex)
 *   - Column G: Student Passwords (e.g. "s23102ff") — used for LOGIN verification!
 *   - Columns H–O (8–15): Multiplication 2 .. Multiplication 9
 *               Automatically stores each student's Personal Best score per multiplicand!
 *               (Teacher may also write "PASS" or "✓" in a cell to manually mark a ship passed.)
 *
 * Score Storage Tab ("Scores"):
 *   A: Timestamp | B: StudentID | C: Ship | D: Score | E: MaxMultiple |
 *   F: CorrectCount | G: BestStreak | H: Accuracy | I: DurationSec |
 *   J: MeteorsBlasted | K: Sector | L: GradeMode | M: StudentName | N: House
 *   Note: Ship 2–9 = Classic Multiplication Ships | Ship 10 = Challenge Mode!
 *
 * Challenge Mode Unlock Rule (v7):
 *   A student unlocks Challenge Mode once ALL 8 ships (#2–#9) are PASSED, where
 *   "pass" means completing at least G1 Azure Nebula (Q1–10, correctCount >= 10)
 *   in Scores — OR having "PASS" / "✓" manually entered in Columns H–O.
 *
 * House Points Rule (v7):
 *   For EACH student and EACH ship (#2–#9 plus Challenge #10), count ONLY that
 *   student's SINGLE BEST score toward their house total.
 *
 * Optional One-Click Helper:
 *   Select `backfillColHToOFromScores` in Apps Script top bar and click Run once
 *   to populate Columns H–O with all existing Personal Best scores from "Scores".
 *
 * Deployment steps:
 *   1. Open your Google Sheet -> Extensions -> Apps Script (under sing20084219@gmail.com).
 *   2. Replace Code.gs with this script and Save.
 *   3. Deploy -> Manage deployments -> Edit -> New version -> Deploy
 *      (Execute as: Me | Who has access: Anyone).
 */

var SHEET_ID = '1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY';
var SCORES_SHEET_NAME = 'Scores';
var ROSTER_SHEET_NAME = ''; // Empty = first tab that isn't "Scores"
var CURRENT_ACADEMIC_YEAR = '2627';
var NAME_COL_1BASED = 3;      // Column C ("Name")
var GRADE_COL_1BASED = 5;     // Column E ("Class&No.")
var HOUSE_COL_1BASED = 6;     // Column F ("House")
var PASSWORD_COL_1BASED = 7;  // Column G ("Student Passwords")
var FIRST_PB_COL_1BASED = 8;  // Column H ("Multiplication 2") .. Column O (15, "Multiplication 9")
var LAST_PB_COL_1BASED = 15;  // Column O ("Multiplication 9")
var CHALLENGE_SHIP_ID = 10;   // Ship ID reserved for Challenge Mode scores

var HEADERS = [
  'Timestamp',
  'StudentID',
  'Ship',
  'Score',
  'MaxMultiple',
  'CorrectCount',
  'BestStreak',
  'Accuracy',
  'DurationSec',
  'MeteorsBlasted',
  'Sector',
  'GradeMode',
  'StudentName',
  'House',
];

function getScoresSheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SCORES_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SCORES_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < HEADERS.length) {
    for (var i = sheet.getLastColumn(); i < HEADERS.length; i++) {
      sheet.getRange(1, i + 1).setValue(HEADERS[i]);
    }
  }
  return sheet;
}

function getRosterSheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  if (ROSTER_SHEET_NAME) {
    var named = ss.getSheetByName(ROSTER_SHEET_NAME);
    if (named) return named;
  }
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    if (sheets[i].getName() !== SCORES_SHEET_NAME) {
      return sheets[i];
    }
  }
  return sheets[0];
}

function normalizeYear_(val) {
  var digits = String(val || '').replace(/\D+/g, '');
  if (digits.length === 8 && digits.indexOf('20') === 0) {
    return digits.slice(2, 4) + digits.slice(6, 8);
  }
  if (digits.length === 6 && digits.indexOf('20') === 0) {
    return digits.slice(2, 6);
  }
  return digits;
}

function normalizeHouseKey_(val) {
  var s = String(val || '').trim().toLowerCase();
  if (!s) return '';
  if (s.indexOf('blue') !== -1 || s.indexOf('藍') !== -1 || s === 'b') return 'blue';
  if (s.indexOf('green') !== -1 || s.indexOf('綠') !== -1 || s === 'g') return 'green';
  if (s.indexOf('red') !== -1 || s.indexOf('紅') !== -1 || s === 'r') return 'red';
  if (
    s.indexOf('yellow') !== -1 ||
    s.indexOf('gold') !== -1 ||
    s.indexOf('amber') !== -1 ||
    s.indexOf('黃') !== -1 ||
    s === 'y'
  ) {
    return 'yellow';
  }
  return s;
}

function parseGradeFromColE_(val) {
  if (val === null || val === undefined) return null;
  var s = String(val).trim().toUpperCase();
  if (!s) return null;

  var first = s.charAt(0);
  if (first >= '1' && first <= '6') {
    return Number(first);
  }
  var m = s.match(/^[PG]\.?\s*([1-6])/);
  if (m) return Number(m[1]);

  var zh = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6 };
  var zm = s.match(/小([一二三四五六])/);
  if (zm) return zh[zm[1]];

  return null;
}

function extractNameFromRow_(row) {
  var cIdx = NAME_COL_1BASED - 1; // Col C (idx 2)
  var cVal = cIdx < row.length ? String(row[cIdx] || '').trim() : '';
  if (cVal) return cVal;
  var dVal = row.length > 3 ? String(row[3] || '').trim() : '';
  return dVal || '';
}

function isPassOverrideCell_(val) {
  var s = String(val || '').trim().toLowerCase();
  if (!s) return false;
  return (
    s.indexOf('pass') !== -1 ||
    s === 'p' ||
    s === '✓' ||
    s === '✔' ||
    s === 'ok' ||
    s === 'yes' ||
    s === 'done'
  );
}

function parseNumericPbCell_(val) {
  if (val === null || val === undefined || val === '') return 0;
  var n = Number(String(val).replace(/,/g, '').trim());
  return isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function loadRosterMaps_(academicYear) {
  var byId = {};
  var byPw = {};
  var targetYear = normalizeYear_(academicYear || CURRENT_ACADEMIC_YEAR);
  var sheet = getRosterSheet_();
  var lastRow = sheet.getLastRow();
  var lastCol = Math.max(LAST_PB_COL_1BASED, sheet.getLastColumn());
  if (lastRow < 1) return { byId: byId, byPw: byPw };

  var data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var colEIdx = GRADE_COL_1BASED - 1;
  var colFIdx = HOUSE_COL_1BASED - 1;
  var colGIdx = PASSWORD_COL_1BASED - 1;

  for (var r = 0; r < data.length; r++) {
    var row = data[r];
    var rowIdRaw = String(row[1] || '').trim();
    var rowId = rowIdRaw.toLowerCase();
    if (!rowId || rowId === 'studentid' || rowId === 'student id' || rowId === 'id') continue;

    var rowYear = normalizeYear_(row[0]);
    var isCurrentYear = !targetYear || rowYear === targetYear;

    var colEVal = colEIdx < row.length ? row[colEIdx] : '';
    var colFVal = colFIdx < row.length ? row[colFIdx] : '';
    var colGVal = colGIdx < row.length ? row[colGIdx] : '';
    var grade = parseGradeFromColE_(colEVal);
    var mode = grade && grade >= 4 ? 'standard' : 'beginner';

    // Read Columns H–O (Multiplication 2..9) PBs & manual PASS overrides
    var shipPBs = {};
    var passedOverrides = {};
    for (var s = 2; s <= 9; s++) {
      var colIdx = FIRST_PB_COL_1BASED - 1 + (s - 2);
      var cellVal = colIdx < row.length ? row[colIdx] : '';
      var numPb = parseNumericPbCell_(cellVal);
      if (numPb > 0) shipPBs[s] = numPb;
      if (isPassOverrideCell_(cellVal)) passedOverrides[s] = true;
    }

    var rec = {
      rowNum: r + 1,
      studentId: rowIdRaw,
      studentName: extractNameFromRow_(row),
      academicYear: rowYear || targetYear,
      classValue: String(colEVal || '').trim(),
      grade: grade,
      mode: mode,
      house: String(colFVal || '').trim(),
      isCurrentYear: isCurrentYear,
      shipPBs: shipPBs,
      passedOverrides: passedOverrides,
    };

    if (!byId[rowId] || isCurrentYear) {
      byId[rowId] = rec;
    }

    var pwKey = String(colGVal || '').trim().toLowerCase();
    if (pwKey && pwKey !== 'student passwords' && pwKey !== 'password' && isCurrentYear) {
      byPw[pwKey] = rec;
    }
  }
  return { byId: byId, byPw: byPw };
}

/**
 * Computes which ships (2–9) a student has PASSED (correctCount >= 10 in Scores OR
 * manual PASS/✓ override in roster Col H–O).
 */
function getStudentPassedFromScores_(studentId, passedOverrides) {
  var passed = {};
  for (var s = 2; s <= 9; s++) {
    passed[s] = Boolean(passedOverrides && passedOverrides[s]);
  }
  var targetId = String(studentId || '').trim().toLowerCase();
  if (!targetId) return { passedShips: passed, challengeUnlocked: false };

  var sheet = getScoresSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var values = sheet.getRange(2, 2, lastRow - 1, 5).getValues(); // Col B..F
    for (var i = 0; i < values.length; i++) {
      var sid = String(values[i][0] || '').trim().toLowerCase();
      if (sid !== targetId) continue;
      var ship = Number(values[i][1] || 0);
      var correctCount = Number(values[i][4] || 0);
      if (ship >= 2 && ship <= 9 && correctCount >= 10) {
        passed[ship] = true;
      }
    }
  }

  var unlocked = true;
  for (var k = 2; k <= 9; k++) {
    if (!passed[k]) {
      unlocked = false;
      break;
    }
  }
  return { passedShips: passed, challengeUnlocked: unlocked };
}

/**
 * Writes Personal Best score into Roster Columns H–O (Multiplication 2..9) ONLY if
 * the new score exceeds the existing numeric value (preserves manual PASS/✓ labels).
 */
function updateRosterPbCell_(studentId, ship, score) {
  if (ship < 2 || ship > 9 || !isFinite(score) || score <= 0) return;
  var rounded = Math.round(score);
  var maps = loadRosterMaps_(CURRENT_ACADEMIC_YEAR);
  var rec = maps.byId[String(studentId || '').trim().toLowerCase()];
  if (!rec || !rec.isCurrentYear || !rec.rowNum) return;

  var col1Based = FIRST_PB_COL_1BASED + (ship - 2); // ship 2 -> H(8), ship 9 -> O(15)
  var sheet = getRosterSheet_();
  var cell = sheet.getRange(rec.rowNum, col1Based);
  var existingRaw = cell.getValue();

  // Never overwrite a teacher's manual "PASS"/"✓" text override
  if (isPassOverrideCell_(existingRaw)) return;

  var existingNum = parseNumericPbCell_(existingRaw);
  if (rounded > existingNum) {
    cell.setValue(rounded);
  }
}

/**
 * OPTIONAL ONE-CLICK HELPER:
 * Run manually from Apps Script editor to backfill existing best scores from "Scores"
 * into Roster Columns H–O (Multiplication 2..9) for Year 2627 students.
 */
function backfillColHToOFromScores() {
  var maps = loadRosterMaps_(CURRENT_ACADEMIC_YEAR);
  var sSheet = getScoresSheet_();
  var lastRow = sSheet.getLastRow();
  if (lastRow <= 1) return;

  var values = sSheet.getRange(2, 2, lastRow - 1, 3).getValues(); // B: StudentID, C: Ship, D: Score
  var best = {};
  for (var i = 0; i < values.length; i++) {
    var sidKey = String(values[i][0] || '').trim().toLowerCase();
    var ship = Number(values[i][1] || 0);
    var sc = Math.round(Number(values[i][2] || 0));
    if (!sidKey || ship < 2 || ship > 9 || !isFinite(sc) || sc <= 0) continue;
    var k = sidKey + '|' + ship;
    if (!best[k] || sc > best[k]) best[k] = sc;
  }

  var rSheet = getRosterSheet_();
  var updatedCount = 0;
  Object.keys(best).forEach(function (k) {
    var parts = k.split('|');
    var sidKey = parts[0];
    var ship = Number(parts[1]);
    var sc = best[k];
    var rec = maps.byId[sidKey];
    if (!rec || !rec.isCurrentYear || !rec.rowNum) return;

    var col1Based = FIRST_PB_COL_1BASED + (ship - 2);
    var cell = rSheet.getRange(rec.rowNum, col1Based);
    var existing = cell.getValue();
    if (isPassOverrideCell_(existing)) return;
    if (sc > parseNumericPbCell_(existing)) {
      cell.setValue(sc);
      updatedCount++;
    }
  });
  Logger.log('Backfill complete. Updated ' + updatedCount + ' PB cells in Col H–O.');
}

function formatLookupHit_(rec) {
  var passInfo = getStudentPassedFromScores_(rec.studentId, rec.passedOverrides);
  return {
    ok: true,
    found: true,
    studentId: rec.studentId,
    studentName: rec.studentName,
    academicYear: rec.academicYear,
    classValue: rec.classValue,
    grade: rec.grade,
    mode: rec.mode,
    house: rec.house,
    shipPBs: rec.shipPBs || {},
    passedShips: passInfo.passedShips,
    challengeUnlocked: passInfo.challengeUnlocked,
  };
}

function lookupStudentByPassword_(password, academicYear) {
  var targetPw = String(password || '').trim().toLowerCase();
  var targetYear = normalizeYear_(academicYear || CURRENT_ACADEMIC_YEAR);
  if (!targetPw) return { ok: false, found: false, error: 'Missing password' };

  var maps = loadRosterMaps_(targetYear);
  var rec = maps.byPw[targetPw];
  if (rec && rec.isCurrentYear) {
    return formatLookupHit_(rec);
  }
  return { ok: true, found: false, academicYear: targetYear };
}

function lookupStudentById_(studentId, academicYear) {
  var targetId = String(studentId || '').trim().toLowerCase();
  var targetYear = normalizeYear_(academicYear || CURRENT_ACADEMIC_YEAR);
  if (!targetId) return { ok: false, found: false, error: 'Missing studentId' };

  var maps = loadRosterMaps_(targetYear);
  var rec = maps.byId[targetId];
  if (rec && rec.isCurrentYear) {
    return formatLookupHit_(rec);
  }
  return { ok: true, found: false, studentId: targetId, academicYear: targetYear };
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(raw);

    var studentId = String(data.studentId || '').trim().slice(0, 24);
    var ship = Number(data.ship || 0);
    var score = Number(data.score || 0);
    var maxMultiple = String(data.maxMultiple || '').slice(0, 48);
    var correctCount = Number(data.correctCount || 0);
    var bestStreak = Number(data.bestStreak || 0);
    var accuracy = Number(data.accuracy || 0);
    var durationSec = Number(data.durationSec || 0);
    var meteorsBlasted = Number(data.meteorsBlasted || 0);
    var sectorReached = Number(data.sectorReached || 1);
    var gradeMode = String(data.gradeMode || 'beginner').slice(0, 16);
    var studentName = String(data.studentName || '').trim().slice(0, 64);
    var house = String(data.house || '').trim().slice(0, 32);

    var isValidShip = (ship >= 2 && ship <= 9) || ship === CHALLENGE_SHIP_ID;
    if (!studentId || !isValidShip || score < 0 || !isFinite(score)) {
      return jsonResponse_({ ok: false, error: 'Invalid score payload' });
    }

    // Backfill Name & House directly from roster if client didn't supply them
    if (!studentName || !house) {
      var info = lookupStudentById_(studentId, CURRENT_ACADEMIC_YEAR);
      if (info && info.found) {
        if (!studentName) studentName = info.studentName || '';
        if (!house) house = info.house || '';
      }
    }

    var sheet = getScoresSheet_();
    sheet.appendRow([
      new Date(),
      studentId, // Column B
      ship,
      Math.round(score),
      maxMultiple,
      Math.round(correctCount),
      Math.round(bestStreak),
      Math.round(accuracy),
      Math.round(durationSec),
      Math.round(meteorsBlasted),
      Math.round(sectorReached),
      gradeMode,
      studentName, // Column M
      house,       // Column N
    ]);

    // Update Roster Col H–O Personal Best for Classic ships (#2–#9)
    if (ship >= 2 && ship <= 9) {
      updateRosterPbCell_(studentId, ship, score);
    }

    return jsonResponse_({ ok: true });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    if (params.action === 'lookup') {
      if (params.password !== undefined) {
        return jsonResponse_(lookupStudentByPassword_(params.password, params.year));
      }
      return jsonResponse_(lookupStudentById_(params.studentId, params.year));
    }

    var shipFilter = params.ship ? Number(params.ship) : null;
    var sheet = getScoresSheet_();
    var lastRow = sheet.getLastRow();
    var rosterMaps = loadRosterMaps_(CURRENT_ACADEMIC_YEAR);
    var rosterById = rosterMaps.byId;

    if (lastRow <= 1) {
      return jsonResponse_({
        ok: true,
        scores: [],
        houseTotals: { blue: 0, green: 0, red: 0, yellow: 0 },
        passedByStudent: {},
      });
    }

    var numCols = Math.min(HEADERS.length, sheet.getLastColumn());
    var values = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();

    // Keep ONLY each student's SINGLE BEST score per ship (#2–#9 & Challenge #10)
    // Also track passed ships (correctCount >= 10) for Challenge Mode unlock!
    var bestPerStudentShip = {};
    var passedByStudent = {};

    for (var i = 0; i < values.length; i++) {
      var r = values[i];
      var sid = String(r[1] || '').trim();
      var sidKey = sid.toLowerCase();
      var ship = Number(r[2] || 0);
      var sc = Number(r[3] || 0);
      var cc = Number(r[5] || 0);
      var isValidShip = (ship >= 2 && ship <= 9) || ship === CHALLENGE_SHIP_ID;
      if (!sidKey || !isValidShip || !isFinite(sc)) continue;

      if (ship >= 2 && ship <= 9 && cc >= 10) {
        if (!passedByStudent[sidKey]) passedByStudent[sidKey] = {};
        passedByStudent[sidKey][ship] = true;
      }

      var rosterInfo = rosterById[sidKey] || null;
      var sName = String(r[12] || '').trim() || (rosterInfo ? rosterInfo.studentName : '');
      var sHouse = String(r[13] || '').trim() || (rosterInfo ? rosterInfo.house : '');
      // ALWAYS read Current Class &No. LIVE from roster Column E!
      var sClass = rosterInfo ? rosterInfo.classValue : '';
      var sGradeMode = String(r[11] || '').trim();
      if (!sGradeMode && rosterInfo) sGradeMode = rosterInfo.mode;

      var dedupeKey = sidKey + '|' + ship;
      var prev = bestPerStudentShip[dedupeKey];
      if (!prev || sc > prev.score || (sc === prev.score && cc > prev.correctCount)) {
        bestPerStudentShip[dedupeKey] = {
          timestamp: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''),
          studentId: sid,
          studentName: sName,
          classValue: sClass,
          house: sHouse,
          ship: ship,
          score: sc,
          maxMultiple: String(r[4] || ''),
          correctCount: cc,
          bestStreak: Number(r[6] || 0),
          accuracy: Number(r[7] || 0),
          durationSec: Number(r[8] || 0),
          meteorsBlasted: Number(r[9] || 0),
          sectorReached: Number(r[10] || 1),
          gradeMode: sGradeMode,
        };
      }
    }

    // Merge teacher manual PASS/✓ overrides from Col H–O
    Object.keys(rosterById).forEach(function (sidKey) {
      var rec = rosterById[sidKey];
      if (!rec || !rec.passedOverrides) return;
      for (var s = 2; s <= 9; s++) {
        if (rec.passedOverrides[s]) {
          if (!passedByStudent[sidKey]) passedByStudent[sidKey] = {};
          passedByStudent[sidKey][s] = true;
        }
      }
    });

    var houseTotals = { blue: 0, green: 0, red: 0, yellow: 0 };
    var scores = [];
    var keys = Object.keys(bestPerStudentShip);
    for (var k = 0; k < keys.length; k++) {
      var item = bestPerStudentShip[keys[k]];
      var hKey = normalizeHouseKey_(item.house);
      if (hKey && item.score > 0) {
        houseTotals[hKey] = (houseTotals[hKey] || 0) + Math.round(item.score);
      }
      if (shipFilter && item.ship !== shipFilter) continue;
      scores.push(item);
    }

    scores.sort(function (a, b) {
      return b.score - a.score;
    });

    return jsonResponse_({
      ok: true,
      scores: scores.slice(0, 700),
      houseTotals: houseTotals,
      passedByStudent: passedByStudent,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: String(err && err.message ? err.message : err),
      scores: [],
      houseTotals: { blue: 0, green: 0, red: 0, yellow: 0 },
      passedByStudent: {},
    });
  }
}
