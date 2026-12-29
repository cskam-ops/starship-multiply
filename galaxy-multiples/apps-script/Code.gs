/**
 * StarWarp: Multiples Run — Google Apps Script Backend
 *
 * Connected Google Sheet ID:
 *   1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY
 *
 * Setup steps:
 *   1. Open your Google Sheet -> Extensions -> Apps Script.
 *   2. Replace the default Code.gs content with this script and Save.
 *   3. Click Deploy -> New deployment -> Select type: Web app.
 *      - Execute as: Me
 *      - Who has access: Anyone
 *   4. Authorize access, then copy the generated /exec URL.
 *   5. Paste that URL into SHEET_WEB_APP_URL in config.js (before uploading to GitHub Pages).
 */

var SHEET_ID = '1dW_zpdh75_vUJlMq73UsLiht_QYeXpoEk7BeWe71dWY';
var SHEET_NAME = 'Scores';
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
];

function getTargetSheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    // Use the first tab if it is empty or rename it only if blank
    var first = ss.getSheets()[0];
    if (first && first.getLastRow() === 0) {
      sheet = first;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Handles score submission from the game (POST text/plain JSON to avoid Safari CORS preflight).
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(raw);

    var studentId = String(data.studentId || '').trim().slice(0, 24).toUpperCase();
    var ship = Number(data.ship || 0);
    var score = Number(data.score || 0);
    var maxMultiple = String(data.maxMultiple || '').slice(0, 32);
    var correctCount = Number(data.correctCount || 0);
    var bestStreak = Number(data.bestStreak || 0);
    var accuracy = Number(data.accuracy || 0);
    var durationSec = Number(data.durationSec || 0);

    if (!studentId || ship < 2 || ship > 9 || score < 0 || !isFinite(score)) {
      return jsonResponse_({ ok: false, error: 'Invalid score payload' });
    }

    var sheet = getTargetSheet_();
    sheet.appendRow([
      new Date(),
      studentId,
      ship,
      Math.round(score),
      maxMultiple,
      Math.round(correctCount),
      Math.round(bestStreak),
      Math.round(accuracy),
      Math.round(durationSec),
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
 * Returns top 50 scores for the in-game Scoreboard.
 * Optional query param: ?ship=7
 */
function doGet(e) {
  try {
    var shipFilter =
      e && e.parameter && e.parameter.ship ? Number(e.parameter.ship) : null;
    var sheet = getTargetSheet_();
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonResponse_({ ok: true, scores: [] });
    }

    var values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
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
      });
    }

    scores.sort(function (a, b) {
      return b.score - a.score;
    });

    return jsonResponse_({ ok: true, scores: scores.slice(0, 50) });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: String(err && err.message ? err.message : err),
      scores: [],
    });
  }
}
