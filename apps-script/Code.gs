/** @OnlyCurrentDoc */

/**
 * Приймач заявок з лендингу вебінару ВШО → Google Таблиця.
 * Скрипт має бути відкритий із самої таблиці: Розширення → Apps Script.
 * Розгортання: Розгорнути → Нове розгортання → Веб-застосунок,
 *   «Виконувати як»: Я, «Хто має доступ»: Усі.
 */
var SHEET_NAME = 'Реєстрації';
var DEADLINE = new Date('2026-12-21T18:00:00+02:00');

var FIELDS = [
  ['name', 'Імʼя та прізвище'],
  ['email', 'Електронна адреса'],
  ['phone', 'Контактний телефон'],
  ['gender', 'Стать'],
  ['region', 'Область'],
  ['country', 'Країна (якщо за кордоном)'],
  ['age', 'Вікова група'],
  ['usage', 'Чи користується ВШО'],
  ['duration', 'Як давно користується ВШО'],
  ['topics', 'Цікаві теми'],
  ['improve', 'Що покращити'],
  ['questions', 'Запитання експерткам УІРО'],
  ['suggestions', 'Пропозиції щодо ВШО'],
  ['consent', 'Згода на обробку даних'],
  ['page', 'Сторінка']
];

function doPost(e) {
  try {
    if (new Date() > DEADLINE) return json({ ok: false, error: 'closed' });
    var p = (e && e.parameter) || {};
    if (p.website) return json({ ok: true }); // honeypot
    if (!p.name || !p.email || !p.phone || p.consent !== 'підтверджую') {
      return json({ ok: false, error: 'invalid' });
    }
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sh = getSheet_();
      var ts = Utilities.formatDate(new Date(), 'Europe/Kyiv', 'dd.MM.yyyy HH:mm:ss');
      var row = [ts].concat(FIELDS.map(function (f) { return clean_(p[f[0]]); }));
      sh.appendRow(row);
    } finally {
      lock.releaseLock();
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json({ ok: true, service: 'vsho-webinar-registration' });
}

/** Запустіть один раз вручну, щоб надати доступ і створити заголовки. */
function setup() {
  getSheet_();
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName(SHEET_NAME);
  }
  var header = ['Час реєстрації'].concat(FIELDS.map(function (f) { return f[1]; }));
  if (sh.getLastRow() === 0) sh.appendRow(header);
  if (sh.getFrozenRows() !== 1) {
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, header.length).setFontWeight('bold').setBackground('#141B3D').setFontColor('#FFFFFF');
  }
  return sh;
}

function clean_(v) {
  v = (v == null ? '' : String(v)).slice(0, 2000);
  return /^[=+\-@]/.test(v) ? "'" + v : v; // захист від формул
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
