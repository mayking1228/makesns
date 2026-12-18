/**
 * MakeSNS feature requests → Google Sheet.
 * Paste into Extensions → Apps Script of the sheet that should receive requests,
 * replace SECRET with the value printed by deploy/setup-feedback.sh, then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * Only the makesns.com server knows SECRET; browsers never call this directly.
 */
const SECRET = 'PASTE_SECRET_HERE';
const SHEET_NAME = '기능 요청';

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (SECRET.length < 16 || data.secret !== SECRET) return text_('forbidden');
    const sheet = sheet_();
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet.appendRow([
        clean_(data.created_at, 40),
        clean_(data.lang, 10),
        clean_(data.page, 100),
        clean_(data.message, 1000),
        '', // 상태: 메모용 칸
      ]);
    } finally {
      lock.releaseLock();
    }
    return text_('ok');
  } catch (error) {
    return text_('error');
  }
}

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(['받은 시각(UTC)', '언어', '페이지', '요청 내용', '상태']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Text only: a leading = + - @ would otherwise run as a spreadsheet formula.
function clean_(value, max) {
  const text = String(value == null ? '' : value).slice(0, max);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function text_(value) {
  return ContentService.createTextOutput(value).setMimeType(ContentService.MimeType.TEXT);
}
