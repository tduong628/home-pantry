/**
 * Home Pantry Reorder — Google Apps Script Web App
 * Owner account: thangduong.ns@gmail.com  (home / personal use)
 * Mirrors the salon Supply Reorder backend, adapted for a home grocery pantry.
 *
 *   doGet()  -> ?action=list  -> JSON reorder list;  ?action=markOrdered/unorder -> status writes
 *   doPost() -> receives item + optional photo (base64), saves image to Drive, appends a Sheet row.
 *   setup()  -> creates the Sheet + photo folder, stores IDs in ScriptProperties, writes header row.
 *               Run ONCE (this is what triggers the OAuth consent).
 *
 * CORS: the static GitHub Pages front-end POSTs Content-Type "text/plain" (a "simple" request,
 * no preflight). doGet list/markOrdered are plain GET fetches (GAS returns permissive CORS for GET).
 */

// ---- CONFIG --------------------------------------------------------------
var PANTRY_NAME = 'Home Pantry';
var TZ = 'America/New_York';
// --------------------------------------------------------------------------

var SHEET_TITLE  = PANTRY_NAME + ' — Reorder';
var FOLDER_TITLE = PANTRY_NAME + ' — Photos';

// Category keys mirror catalog.js (kebab-case). Stored as-is; front-end localizes labels.
var CATEGORY_KEYS = [
  'rice-noodles','sauces-condiments','spices-aromatics','produce-herbs',
  'meat-seafood','dairy-eggs','pantry-dry-goods','frozen','beverages',
  'snacks-sweets','household-cleaning','baby-kids','other'
];

var HEADERS = ['Timestamp', 'Category', 'Item (EN)', 'Item (VI)', 'Qty / Notes',
               'Urgency', 'Storage', 'Photo', 'Photo Link', 'Status', 'Submitted By', 'Photo URL'];

// ---- Web app entry points ------------------------------------------------

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'list') return listJson_(e);
  if (e && e.parameter && (e.parameter.action === 'markOrdered' || e.parameter.action === 'unorder')) return markStatus_(e);
  // Front-end is hosted on GitHub Pages; this endpoint is data-only. Return a tiny status page.
  return HtmlService.createHtmlOutput(
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<div style="font-family:system-ui;padding:2rem;text-align:center">' +
    '<h2>🍚 ' + PANTRY_NAME + ' — data endpoint</h2>' +
    '<p>This is the backend. Open the app on GitHub Pages.</p></div>'
  ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getConfig() {
  return { pantryName: PANTRY_NAME, categories: CATEGORY_KEYS };
}

/**
 * Core save routine. data = { category, itemEn, itemVi, qty, urgency, storage, notes,
 * submittedBy, imageBase64, mimeType }. Returns a plain object.
 */
function submitItem(data) {
  data = data || {};
  var ids = ensureStore_();
  var folder = DriveApp.getFolderById(ids.folderId);
  var sheet  = SpreadsheetApp.openById(ids.sheetId).getSheetByName('Pantry');

  var now = new Date();
  var stamp = Utilities.formatDate(now, TZ, 'yyyy-MM-dd HH:mm');
  var category = (data.category || 'other').toString();
  var safeCat = category.replace(/[^a-zA-Z0-9]+/g, '-');

  var photoFormula = '';
  var photoLink = '';
  if (data.imageBase64) {
    var mime = data.mimeType || 'image/jpeg';
    var ext = mime.indexOf('png') > -1 ? 'png' : 'jpg';
    var bytes = Utilities.base64Decode(data.imageBase64.replace(/^data:[^,]+,/, ''));
    var blob = Utilities.newBlob(bytes, mime, safeCat + '_' + stamp.replace(/[: ]/g, '') + '.' + ext);
    var file = folder.createFile(blob);
    try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (shareErr) {}
    var fileId = file.getId();
    photoLink = file.getUrl();
    photoFormula = 'https://lh3.googleusercontent.com/d/' + fileId;
  }

  var notes = data.notes ? (data.qty ? data.qty + ' — ' + data.notes : data.notes) : (data.qty || '');
  var row = sheet.getLastRow() + 1;
  sheet.appendRow([
    stamp, category, data.itemEn || '', data.itemVi || '', notes,
    data.urgency || 'Normal', data.storage || '', '', '', 'Need to reorder',
    data.submittedBy || 'Home'
  ]);

  if (photoLink) {
    sheet.getRange(row, 9).setFormula('=HYPERLINK("' + photoLink + '","📷 View photo")');
  }
  if (photoFormula) {
    var placed = false;
    for (var attempt = 0; attempt < 2 && !placed; attempt++) {
      try {
        var img = SpreadsheetApp.newCellImage().setSourceUrl(photoFormula).setAltTextTitle(category).build();
        sheet.getRange(row, 8).setValue(img);
        placed = true;
      } catch (imgErr) { Utilities.sleep(1500); }
    }
    sheet.setRowHeight(row, 90);
    try { sheet.getRange(row, 12).setValue(photoFormula); } catch (colErr) {}
  }
  return { ok: true, row: row, category: category };
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    return jsonOut_(submitItem(data));
  } catch (err) {
    return jsonOut_({ ok: false, error: err.toString() });
  }
}

// ---- Setup / storage -----------------------------------------------------

function setup() {
  var ids = ensureStore_();
  Logger.log('Sheet:  https://docs.google.com/spreadsheets/d/' + ids.sheetId);
  Logger.log('Folder: https://drive.google.com/drive/folders/' + ids.folderId);
  Logger.log('Web app: deploy as web app (Execute as Me, Anyone), then copy /exec URL.');
  return ids;
}

function ensureStore_() {
  var props = PropertiesService.getScriptProperties();
  var sheetId = props.getProperty('SHEET_ID');
  var folderId = props.getProperty('FOLDER_ID');

  if (!folderId) {
    var existing = DriveApp.getFoldersByName(FOLDER_TITLE);
    var folder = existing.hasNext() ? existing.next() : DriveApp.createFolder(FOLDER_TITLE);
    folderId = folder.getId();
    props.setProperty('FOLDER_ID', folderId);
  }

  if (!sheetId) {
    var ss = SpreadsheetApp.create(SHEET_TITLE);
    var sh = ss.getActiveSheet();
    sh.setName('Pantry');
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
      .setFontWeight('bold').setBackground('#3d2817').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.setColumnWidth(8, 90);   // Photo
    sh.setColumnWidth(1, 130);  // Timestamp
    sh.setColumnWidth(2, 150);  // Category
    sheetId = ss.getId();
    props.setProperty('SHEET_ID', sheetId);
  }
  return { sheetId: sheetId, folderId: folderId };
}

function getLinks() {
  var ids = ensureStore_();
  return {
    sheet: 'https://docs.google.com/spreadsheets/d/' + ids.sheetId,
    folder: 'https://drive.google.com/drive/folders/' + ids.folderId
  };
}

/** Read endpoint for the live reorder list. GET ?action=list [&callback=fn for JSONP]. */
function listJson_(e) {
  var ids = ensureStore_();
  var sheet = SpreadsheetApp.openById(ids.sheetId).getSheetByName('Pantry');
  var last = sheet.getLastRow();
  var items = [];
  if (last > 1) {
    var vals = sheet.getRange(2, 1, last - 1, 12).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (!r[1] && !r[2] && !r[3]) continue;
      items.push({
        row: i + 2,
        ts: r[0] ? String(r[0]) : '',
        category: r[1] || 'other',
        itemEn: r[2] || '',
        itemVi: r[3] || '',
        notes: r[4] || '',
        urgency: r[5] || 'Normal',
        storage: r[6] || '',
        status: r[9] || 'Need to reorder',
        by: r[10] || '',
        photo: r[11] || ''
      });
    }
    items.reverse();
  }
  var payload = { ok: true, pantryName: PANTRY_NAME, count: items.length, items: items };
  var json = JSON.stringify(payload);
  var cb = (e && e.parameter) ? e.parameter.callback : null;
  if (cb) return ContentService.createTextOutput(cb + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/** GET ?action=markOrdered&row=N -> Status "Ordered"; ?action=unorder&row=N -> "Need to reorder". */
function markStatus_(e) {
  var newStatus = (e.parameter.action === 'unorder') ? 'Need to reorder' : 'Ordered';
  var row = parseInt(e.parameter.row, 10);
  var resp;
  try {
    var ids = ensureStore_();
    var sheet = SpreadsheetApp.openById(ids.sheetId).getSheetByName('Pantry');
    if (row >= 2 && row <= sheet.getLastRow()) {
      sheet.getRange(row, 10).setValue(newStatus); // col 10 = Status
      resp = { ok: true, row: row, status: newStatus };
    } else {
      resp = { ok: false, error: 'row out of range' };
    }
  } catch (err) { resp = { ok: false, error: err.toString() }; }
  var json = JSON.stringify(resp);
  var cb = (e && e.parameter) ? e.parameter.callback : null;
  if (cb) return ContentService.createTextOutput(cb + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
