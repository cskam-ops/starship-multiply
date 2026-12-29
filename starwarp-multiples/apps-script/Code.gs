/**
 * StarWarp: Multiples Run — Google Apps Script Backend (v2)
 *
 * Connected Google Sheet ID:
 *   1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY
 *
 * Roster Lookup Rules:
 *   - Column A: Academic Year (e.g. "26-27" or "2026-2027")
 *   - Column B: Student ID (e.g. "s26007")
 *   - Grade Column: auto-detected from headers (Grade/Level/Class/Form/年級/班別)
 *     or by scanning the row for P1-P6, Primary 1-6, G1-G6, or 1A-6Z.
 *     (You can also hardcode GRADE_COL_1BASED below if desired.)
 *
 * Score Storage Tab ("Scores"):
 *   Column A: Timestamp | Column B: StudentID | C: Ship | D: Score | E: MaxMultiple |
 *   F: CorrectCount | G: BestStreak | H: Accuracy | I: DurationSec | J: MeteorsBlasted |
 *   K: Sector | L: GradeMode
 *
 * Deployment steps:
 *   1. Open your Google Sheet -> Extensions -> Apps Script.
 *   2. Replace Code.gs with this script and Save.
 *   3. Deploy -> Manage deployments -> Edit -> New version (or New deployment -> Web app:
 *      Execute as: Me | Who has access: Anyone).
 *   4. Paste the /exec URL into config.js -> SHEET_WEB_APP_URL.
 */

var SHEET_ID = '1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY';
var SCORES_SHEET_NAME = 'Scores';
var ROSTER_SHEET_NAME = ''; // Leave empty to use the first tab in the spreadsheet
var CURRENT_ACADEMIC_YEAR = '26-27';
var GRADE_COL_1BASED = 0; // 0 = auto-detect; or set e.g. 3 for Column C, 4 for Column D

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
    // Safely append any new v2 column headers without overwriting existing data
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
  // Use the first tab that isn't the Scores tab
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    if (sheets[i].getName() !== SCORES_SHEET_NAME) {
      return sheets[i];
    }
  }
  return sheets[0];
}

function normalizeYear_(val) {
  var s = String(val || '').trim().replace(/\s+/g, '').replace(/\//g, '-');
  // Normalize 2026-2027 or 2026-27 -> 26-27
  s = s.replace(/^20(\d{2})-20(\d{2})$/, '$1-$2').replace(/^20(\d{2})-(\d{2})$/, '$1-$2');
  return s;
}

function parseGradeNumber_(val) {
  if (val === null || val === undefined) return null;
  var s = String(val).trim().toUpperCase();
  if (!s) return null;

  // Match "P1".."P6", "P.2", "PRIMARY 3", "GRADE 4", "G5", "小六" (Chinese numerals optional)
  var m = s.match(/(?:PRIMARY|GRADE|LEVEL|YEAR|P|G)\.?\s*([1-6])\b/);
  if (m) return Number(m[1]);

  // Match Hong Kong class codes like "1A", "2B", "3C", "4D", "5E", "6F"
  var cls = s.match(/^([1-6])\s*[A-Z]$/);
  if (cls) return Number(cls[1]);

  // Pure digit 1-6
  if (/^[1-6]$/.test(s)) return Number(s);

  // Chinese primary grades 小一..小六
  var zh = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6 };
  var zm = s.match(/小([一二三四五六])/);
  if (zm) return zh[zm[1]];

  return null;
}

function findGradeColIndex_(headers) {
  if (GRADE_COL_1BASED >= 1) return GRADE_COL_1BASED - 1;
  var kw = ['grade', 'level', 'class', 'form', 'primary', 'yr', '年級', '級別', '班別'];
  for (var c = 2; c < headers.length; c++) {
    var h = String(headers[c] || '').trim().toLowerCase();
    for (var k = 0; k < kw.length; k++) {
      if (h.indexOf(kw[k]) !== -1) return c;
    }
  }
  return -1;
}

function lookupStudent_(studentId, academicYear) {
  var targetId = String(studentId || '').trim().toLowerCase();
  var targetYear = normalizeYear_(academicYear || CURRENT_ACADEMIC_YEAR);
  if (!targetId) return { ok: false, found: false, error: 'Missing studentId' };

  var sheet = getRosterSheet_();
  var lastRow = sheet.getLastRow();
  var lastCol = Math.max(2, sheet.getLastColumn());
  if (lastRow < 1) return { ok: true, found: false };

  var data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var headers = data[0] || [];
  var gradeCol = findGradeColIndex_(headers);

  for (var r = 0; r < data.length; r++) {
    var row = data[r];
    var rowYear = normalizeYear_(row[0]);
    var rowId = String(row[1] || '').trim().toLowerCase();

    if (rowId === targetId && (!targetYear || !rowYear || rowYear === targetYear)) {
      var grade = null;
      if (gradeCol >= 0 && gradeCol < row.length) {
        grade = parseGradeNumber_(row[gradeCol]);
      }
      if (!grade) {
        // Fallback: scan remaining columns (C..end) for grade/class token
        for (var c = 2; c < row.length; c++) {
          var parsed = parseGradeNumber_(row[c]);
          if (parsed) {
            grade = parsed;
            break;
          }
        }
      }
      var mode = grade && grade >= 4 ? 'standard' : 'beginner';
      return {
        ok: true,
        found: true,
        studentId: String(row[1] || '').trim(),
        academicYear: rowYear || targetYear,
        grade: grade,
        mode: grade ? mode : 'beginner',
      };
    }
  }

  return { ok: true, found: false, studentId: targetId, academicYear: targetYear };
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Handles score submission (Column B = StudentID).
 */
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

    if (!studentId || ship < 2 || ship > 9 || score < 0 || !isFinite(score)) {
      return jsonResponse_({ ok: false, error: 'Invalid score payload' });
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

/**
 * Supports:
 *   GET ?action=lookup&studentId=s26007&year=26-27  -> Roster grade lookup
 *   GET ?ship=7                                     -> Top 50 leaderboard
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    if (params.action === 'lookup') {
      return jsonResponse_(lookupStudent_(params.studentId, params.year));
    }

    var shipFilter = params.ship ? Number(params.ship) : null;
    var sheet = getScoresSheet_();
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return jsonResponse_({ ok: true, scores: [] });

    var numCols = Math.min(HEADERS.length, sheet.getLastColumn());
    var values = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();
    var scores = [];
    for (var i = 0; i < values.length; i++) {
      var r = values[i];
      var ship = Number(r[2] || 0);
      if (shipFilter && ship !== shipFilter) continue;
      scores.push({
        timestamp: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''),
        studentId: String(r[1] || ''),
        ship: ship,
        score: Number(r[3] || 0),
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

    return jsonResponse_({ ok: true, scores: scores.slice(0, 300) });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: String(err && err.message ? err.message : err),
      scores: [],
    });
  }
}
