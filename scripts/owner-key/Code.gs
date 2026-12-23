/**
 * PaiVate owner-key check. Lives inside the owner's private Google Sheet
 * (Extensions > Apps Script) and compares a typed key with cell A1 of the
 * first sheet. The sheet stays private: this only ever answers yes or no.
 *
 * Deploy > New deployment > Web app > Execute as: Me > Access: Anyone.
 */
var MAX_WRONG = 10; // wrong keys allowed per hour, for everyone together
var WINDOW_SECONDS = 3600;

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return reply('busy');
  try {
    var cache = CacheService.getScriptCache();
    var wrong = Number(cache.get('wrong') || 0);
    if (wrong >= MAX_WRONG) return reply('busy');

    var typed = '';
    try {
      typed = String(JSON.parse(e.postData.contents).key || '').trim();
    } catch (err) {
      typed = '';
    }
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var expected = String(sheet.getRange('A1').getDisplayValue()).trim();

    if (expected.length >= 8 && digest(typed) === digest(expected)) {
      return reply('ok');
    }
    cache.put('wrong', String(wrong + 1), WINDOW_SECONDS);
    return reply('wrong');
  } finally {
    lock.releaseLock();
  }
}

function digest(text) {
  return Utilities.base64Encode(
    Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      text,
      Utilities.Charset.UTF_8
    )
  );
}

function reply(result) {
  return ContentService.createTextOutput(
    JSON.stringify({ result: result })
  ).setMimeType(ContentService.MimeType.JSON);
}
