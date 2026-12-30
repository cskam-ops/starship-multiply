/**
 * Starship Multiply: Galaxy Run — Google Apps Script Backend (v6)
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
 *
 * Score Storage Tab ("Scores"):
 *   A: Timestamp | B: StudentID | C: Ship | D: Score | E: MaxMultiple |
 *   F: CorrectCount | G: BestStreak | H: Accuracy | I: DurationSec |
 *   J: MeteorsBlasted | K: Sector | L: GradeMode | M: StudentName | N: House
 *
 * House Points Rule (v6):
 *   For EACH student and EACH multiplicand (ship #2-#9), count ONLY that student's
 *   SINGLE BEST score toward their house total.
 *
 * Leaderboard Rule (v6):
 *   Return best record per (StudentID, Ship) — frontend further deduplicates per StudentID
 *   when viewing "All Ships" so no student ever appears twice in any leaderboard.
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
var NAME_COL_1BASED = 3;     // Column C ("Name")
var GRADE_COL_1BASED = 5;    // Column E ("Class&No.")
var HOUSE_COL_1BASED = 6;    // Column F ("House")
var PASSWORD_COL_1BASED = 7; // Column G ("Student Passwords")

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

function extractNameFromRow_(row) {
  var cIdx = NAME_COL_1BASED - 1; // Col C (idx 2)
  var cVal = cIdx < row.length ? String(row[cIdx] || '').trim() : '';
  if (cVal) return cVal;
  var dVal = row.length > 3 ? String(row[3] || '').trim() : '';
  return dVal || '';
}

function loadRosterMaps_(academicYear) {
  var byId = {};
  var byPw = {};
  var targetYear = normalizeYear_(academicYear || CURRENT_ACADEMIC_YEAR);
  var sheet = getRosterSheet_();
  var lastRow = sheet.getLastRow();
  var lastCol = Math.max(PASSWORD_COL_1BASED, sheet.getLastColumn());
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

    var rec = {
      studentId: rowIdRaw,
      studentName: extractNameFromRow_(row),
      academicYear: rowYear || targetYear,
      classValue: String(colEVal || '').trim(),
      grade: grade,
      mode: mode,
      house: String(colFVal || '').trim(),
      isCurrentYear: isCurrentYear,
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

function formatLookupHit_(rec) {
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
    if (lastRow <= 1) {
      return jsonResponse_({
        ok: true,
        scores: [],
        houseTotals: { blue: 0, green: 0, red: 0, yellow: 0 },
      });
    }

    var rosterMaps = loadRosterMaps_(CURRENT_ACADEMIC_YEAR);
    var rosterById = rosterMaps.byId;
    var numCols = Math.min(HEADERS.length, sheet.getLastColumn());
    var values = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();

    // Keep ONLY each student's SINGLE BEST score for EACH multiplicand (ship #2-#9)!
    var bestPerStudentShip = {};

    for (var i = 0; i < values.length; i++) {
      var r = values[i];
      var sid = String(r[1] || '').trim();
      var sidKey = sid.toLowerCase();
      var ship = Number(r[2] || 0);
      var sc = Number(r[3] || 0);
      if (!sidKey || ship < 2 || ship > 9 || !isFinite(sc)) continue;

      var rosterInfo = rosterById[sidKey] || null;
      var sName = String(r[12] || '').trim() || (rosterInfo ? rosterInfo.studentName : '');
      var sHouse = String(r[13] || '').trim() || (rosterInfo ? rosterInfo.house : '');
      // ALWAYS read Current Class &No. LIVE from roster Column E!
      var sClass = rosterInfo ? rosterInfo.classValue : '';
      var sGradeMode = String(r[11] || '').trim();
      if (!sGradeMode && rosterInfo) sGradeMode = rosterInfo.mode;

      var dedupeKey = sidKey + '|' + ship;
      var prev = bestPerStudentShip[dedupeKey];
      if (!prev || sc > prev.score) {
        bestPerStudentShip[dedupeKey] = {
          timestamp: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''),
          studentId: sid,
          studentName: sName,
          classValue: sClass,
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
          gradeMode: sGradeMode,
        };
      }
    }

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
      scores: scores.slice(0, 600),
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
