/**
 * StarWarp: Multiples Run — Google Apps Script Backend (v4)
 *
 * Connected Google Sheet ID:
 *   1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY
 *
 * Roster Verification Rules:
 *   - Column A: Academic Year (e.g. "26-27" or "2026-2027")
 *   - Column B: Student ID (e.g. "s26007", "s27001")
 *   - Column E: Class / Grade (checks LEFT character: 1, 2, 3 -> Beginner | 4, 5, 6 -> Standard)
 *
 * Score Storage Tab ("Scores"):
 *   A: Timestamp | B: StudentID | C: Ship | D: Score | E: MaxMultiple |
 *   F: CorrectCount | G: BestStreak | H: Accuracy | I: DurationSec |
 *   J: MeteorsBlasted | K: Sector | L: GradeMode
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
var GRADE_COL_1BASED = 5; // Column E!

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
  // Convert 20262027 -> 2627, 202627 -> 2627, keep 2627 as 2627
  if (digits.length === 8 && digits.indexOf('20') === 0) {
    return digits.slice(2, 4) + digits.slice(6, 8);
  }
  if (digits.length === 6 && digits.indexOf('20') === 0) {
    return digits.slice(2, 6);
  }
  return digits;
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

function lookupStudent_(studentId, academicYear) {
  var targetId = String(studentId || '').trim().toLowerCase();
  var targetYear = normalizeYear_(academicYear || CURRENT_ACADEMIC_YEAR);
  if (!targetId) return { ok: false, found: false, error: 'Missing studentId' };

  var sheet = getRosterSheet_();
  var lastRow = sheet.getLastRow();
  var lastCol = Math.max(GRADE_COL_1BASED, sheet.getLastColumn());
  if (lastRow < 1) return { ok: true, found: false };

  var data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var colEIdx = GRADE_COL_1BASED - 1; // index 4

  for (var r = 0; r < data.length; r++) {
    var row = data[r];
    var rowYear = normalizeYear_(row[0]); // Column A
    var rowId = String(row[1] || '').trim().toLowerCase(); // Column B

    if (rowId === targetId && (!targetYear || rowYear === targetYear)) {
      var colEVal = colEIdx < row.length ? row[colEIdx] : '';
      var grade = parseGradeFromColE_(colEVal);
      var mode = grade && grade >= 4 ? 'standard' : 'beginner';
      return {
        ok: true,
        found: true,
        studentId: String(row[1] || '').trim(),
        academicYear: rowYear || targetYear,
        classValue: String(colEVal || '').trim(),
        grade: grade,
        mode: mode,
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
