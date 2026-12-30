/**
 * Starship Multiply: Galaxy Run — Google Apps Script Backend (v5)
 *
 * Connected Google Sheet ID:
 *   1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY
 *
 * Roster Verification Rules:
 *   - Column A: Academic Year (e.g. "26-27" or "2026-2027" or "2627")
 *   - Column B: Student ID (e.g. "s26007", "s27001")
 *   - Column C / D (auto-detected by header): Student Name
 *     (Set NAME_COL_1BASED below to 3 or 4 if you want to pin a specific column.)
 *   - Column E: Class / Grade (checks LEFT character: 1, 2, 3 -> Beginner | 4, 5, 6 -> Standard)
 *   - Column F: House Color (e.g. "Blue", "Green", "Red", "Yellow", "藍", "綠", "紅", "黃", or "#hex")
 *
 * Score Storage Tab ("Scores"):
 *   A: Timestamp | B: StudentID | C: Ship | D: Score | E: MaxMultiple |
 *   F: CorrectCount | G: BestStreak | H: Accuracy | I: DurationSec |
 *   J: MeteorsBlasted | K: Sector | L: GradeMode | M: StudentName | N: House
 *
 * Deployment steps:
 *   1. Open your Google Sheet -> Extensions -> Apps Script.
 *   2. Replace Code.gs with this script and Save.
 *   3. Deploy -> Manage deployments -> Edit -> New version -> Deploy
 *      (Execute as: Me | Who has access: Anyone).
 */

var SHEET_ID = '1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY';
var SCORES_SHEET_NAME = 'Scores';
var ROSTER_SHEET_NAME = ''; // Empty = first tab that isn't "Scores"
var CURRENT_ACADEMIC_YEAR = '2627';
var NAME_COL_1BASED = 0;  // 0 = auto-detect from Row 1 headers (falls back to Col D / Col C)
var GRADE_COL_1BASED = 5; // Column E!
var HOUSE_COL_1BASED = 6; // Column F!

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

/**
 * Checks LEFT character of Column E for 1,2,3,4,5,6.
 * Also tolerates "P1".."P6" if a cell ever has a leading P/G.
 */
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

/**
 * Auto-detects Student Name column index (0-based) from Row 1 headers.
 * Prefers English Name if both Chinese and English columns exist; otherwise falls back to Col D / Col C.
 */
function detectNameColIdx_(headerRow) {
  if (NAME_COL_1BASED > 0) return NAME_COL_1BASED - 1;
  var engIdx = -1;
  var anyNameIdx = -1;
  for (var c = 0; c < headerRow.length; c++) {
    if (c === 0 || c === 1 || c === GRADE_COL_1BASED - 1 || c === HOUSE_COL_1BASED - 1) continue;
    var h = String(headerRow[c] || '').trim().toLowerCase();
    if (!h) continue;
    if (h.indexOf('id') !== -1 || h.indexOf('year') !== -1 || h.indexOf('house') !== -1 || h.indexOf('color') !== -1 || h.indexOf('colour') !== -1) {
      continue;
    }
    if (h.indexOf('eng') !== -1 || h.indexOf('英文') !== -1) {
      engIdx = c;
    }
    if (anyNameIdx === -1 && (h.indexOf('name') !== -1 || h.indexOf('姓名') !== -1 || h.indexOf('中文') !== -1 || h.indexOf('名') !== -1)) {
      anyNameIdx = c;
    }
  }
  if (engIdx !== -1) return engIdx;
  if (anyNameIdx !== -1) return anyNameIdx;
  return -1; // fallback per-row to Col D (3) or Col C (2)
}

function extractNameFromRow_(row, detectedIdx) {
  if (detectedIdx >= 0 && detectedIdx < row.length) {
    var v = String(row[detectedIdx] || '').trim();
    if (v) return v;
  }
  // Safe fallback: prefer Col D (idx 3), then Col C (idx 2)
  var dVal = row.length > 3 ? String(row[3] || '').trim() : '';
  var cVal = row.length > 2 ? String(row[2] || '').trim() : '';
  if (dVal && cVal) return dVal; // usually Col C = Chinese or Surname, Col D = English name
  return dVal || cVal || '';
}

function buildRosterMap_(academicYear) {
  var map = {};
  var targetYear = normalizeYear_(academicYear || CURRENT_ACADEMIC_YEAR);
  var sheet = getRosterSheet_();
  var lastRow = sheet.getLastRow();
  var lastCol = Math.max(HOUSE_COL_1BASED, sheet.getLastColumn());
  if (lastRow < 1) return map;

  var data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var nameIdx = detectNameColIdx_(data[0] || []);
  var colEIdx = GRADE_COL_1BASED - 1;
  var colFIdx = HOUSE_COL_1BASED - 1;

  for (var r = 0; r < data.length; r++) {
    var row = data[r];
    var rowIdRaw = String(row[1] || '').trim();
    var rowId = rowIdRaw.toLowerCase();
    if (!rowId || rowId === 'studentid' || rowId === 'student id' || rowId === 'id') continue;

    var rowYear = normalizeYear_(row[0]);
    var isCurrentYear = !targetYear || rowYear === targetYear;
    if (map[rowId] && !isCurrentYear) continue; // never overwrite current year with older year

    var colEVal = colEIdx < row.length ? row[colEIdx] : '';
    var colFVal = colFIdx < row.length ? row[colFIdx] : '';
    var grade = parseGradeFromColE_(colEVal);
    var mode = grade && grade >= 4 ? 'standard' : 'beginner';

    map[rowId] = {
      studentId: rowIdRaw,
      studentName: extractNameFromRow_(row, nameIdx),
      academicYear: rowYear || targetYear,
      classValue: String(colEVal || '').trim(),
      grade: grade,
      mode: mode,
      house: String(colFVal || '').trim(),
      isCurrentYear: isCurrentYear,
    };
  }
  return map;
}

function lookupStudent_(studentId, academicYear) {
  var targetId = String(studentId || '').trim().toLowerCase();
  var targetYear = normalizeYear_(academicYear || CURRENT_ACADEMIC_YEAR);
  if (!targetId) return { ok: false, found: false, error: 'Missing studentId' };

  var rosterMap = buildRosterMap_(targetYear);
  var rec = rosterMap[targetId];
  if (rec && rec.isCurrentYear) {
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
    };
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
    var maxMultiple = String(data.maxMultiple || '').slice(0, 32);
    var correctCount = Number(data.correctCount || 0);
    var bestStreak = Number(data.bestStreak || 0);
    var accuracy = Number(data.accuracy || 0);
    var durationSec = Number(data.durationSec || 0);
    var meteorsBlasted = Number(data.meteorsBlasted || 0);
    var sectorReached = Number(data.sectorReached || 1);
    var gradeMode = String(data.gradeMode || 'beginner').slice(0, 16);
    var studentName = String(data.studentName || '').trim().slice(0, 64);
    var house = String(data.house || '').trim().slice(0, 32);

    if (!studentId || ship < 2 || ship > 9 || score < 0 || !isFinite(score)) {
      return jsonResponse_({ ok: false, error: 'Invalid score payload' });
    }

    // Backfill Name & House directly from roster if client didn't supply them
    if (!studentName || !house) {
      var info = lookupStudent_(studentId, CURRENT_ACADEMIC_YEAR);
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
      return jsonResponse_(lookupStudent_(params.studentId, params.year));
    }

    var shipFilter = params.ship ? Number(params.ship) : null;
    var sheet = getScoresSheet_();
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonResponse_({
        ok: true,
        scores: [],
        houseTotals: { blue: 0, green: 0, red: 0, yellow: 0 },
      });
    }

    var rosterMap = buildRosterMap_(CURRENT_ACADEMIC_YEAR);
    var numCols = Math.min(HEADERS.length, sheet.getLastColumn());
    var values = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();
    var scores = [];
    var houseTotals = { blue: 0, green: 0, red: 0, yellow: 0 };

    for (var i = 0; i < values.length; i++) {
      var r = values[i];
      var sid = String(r[1] || '').trim();
      var sidKey = sid.toLowerCase();
      var ship = Number(r[2] || 0);
      var sc = Number(r[3] || 0);

      var rosterInfo = rosterMap[sidKey] || null;
      var sName = String(r[12] || '').trim() || (rosterInfo ? rosterInfo.studentName : '');
      var sHouse = String(r[13] || '').trim() || (rosterInfo ? rosterInfo.house : '');

      // Accumulate house totals across ALL score rows (even outside Top 300)
      var hKey = normalizeHouseKey_(sHouse);
      if (hKey && isFinite(sc) && sc > 0) {
        houseTotals[hKey] = (houseTotals[hKey] || 0) + Math.round(sc);
      }

      if (shipFilter && ship !== shipFilter) continue;
      scores.push({
        timestamp: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''),
        studentId: sid,
        studentName: sName,
        house: sHouse,
        ship: ship,
        score: sc,
        maxMultiple: String(r[4] || ''),
        correctCount: Number(r[5] || 0),
        bestStreak: Number(r[6] || 0),
        accuracy: Number(r[7] || 0),
        durationSec: Number(r[8] || 0),
        meteorsBlasted: Number(r[9] || 0),
        sectorReached: Number(r[10] || 1),
        gradeMode: String(r[11] || ''),
      });
    }

    scores.sort(function (a, b) {
      return b.score - a.score;
    });

    return jsonResponse_({
      ok: true,
      scores: scores.slice(0, 300),
      houseTotals: houseTotals,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: String(err && err.message ? err.message : err),
      scores: [],
      houseTotals: { blue: 0, green: 0, red: 0, yellow: 0 },
    });
  }
}
