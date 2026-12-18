/** @OnlyCurrentDoc */
// MakeSNS 기능 요청 → 이 시트의 '기능 요청' 탭에 한 줄씩 추가합니다.
// 붙여 넣을 때 이 첫 줄부터 전부 복사하세요. @OnlyCurrentDoc이 없으면 Google이
// 시트 전체 권한으로 보고 "This app is blocked"로 막을 수 있습니다.
// SECRET에는 deploy/setup-feedback.sh가 출력한 값을 넣고, 배포는
// 웹 앱(실행: 나, 액세스: 모든 사용자). 브라우저는 이 주소를 직접 부르지 않습니다.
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
