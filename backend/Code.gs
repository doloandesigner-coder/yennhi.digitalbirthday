/**
 * BACK-END THIỆP YẾN NHI (Google Apps Script, gắn vào 1 Google Sheet)
 * Cùng "hợp đồng" với thiệp Gia Bảo:
 *   GET  ?action=config&callback=__cfg   -> JSONP  __cfg({ok:true,config:{...}})
 *   POST (JSON, no-cors)                 -> ghi 1 dòng RSVP vào sheet "RSVP"
 *   GET  ?action=list&key=ADMIN_KEY      -> JSON danh sách khách (có callback thì JSONP)
 *   GET  ?action=admin&key=ADMIN_KEY     -> trang HTML xem danh sách + tổng kết
 *
 * CÁCH CÀI: xem hướng dẫn trong chat. Chạy hàm setup() 1 lần rồi Deploy > Web app.
 */

var SHEET_RSVP = 'RSVP';
var SHEET_CFG = 'Config';
var FONT_LIST = ['Bellwethers', 'Bango', 'Brunette', 'Aphrodite', 'Quicksand', 'Playfair Display', 'Dancing Script', 'Baloo 2'];
var RSVP_HEAD = ['Thời gian', 'Tên khách', 'Tham dự', 'Số khách', 'Lời nhắn', 'Thiết bị'];

/* Bảng biến nạp vào sheet Config lần đầu: [Khóa, Giá trị, Font, Ghi chú]
 * - Khóa bắt đầu bằng t_  = chữ trên thiệp. Giá trị trống = dùng chữ mặc định/tự động của thiệp.
 * - Font trống = dùng font mặc định của thiệp.
 * - Font hợp lệ: Bellwethers, Bango, Brunette, Aphrodite, Quicksand, Playfair Display, Dancing Script, Baloo 2
 *   (hoặc tên font hệ thống bất kỳ). */
var DEFAULTS = [
  ['baby', 'Yến Nhi', '', 'Tên bé'],
  ['nick', 'Bé Gạo', '', 'Biệt danh'],
  ['zodiac', '', '', 'Con giáp (để trống nếu không dùng)'],
  ['birth', '2025-03-05', '', 'Ngày sinh yyyy-mm-dd'],
  ['party', '2027-01-10T18:00:00', '', 'Giờ tiệc yyyy-mm-ddThh:mm:ss'],
  ['eventTitle', '', '', 'Để trống = tự động Thôi Nôi / Sinh Nhật'],
  ['welcomeTime', '', '', 'Giờ đón khách, ví dụ 17h30 (để trống = ẩn)'],
  ['venue', 'THIỆP CƯỚI ĐỖ LOAN', '', 'Tên địa điểm'],
  ['addr', 'B01 Võ Văn Tần - Phú Tài - Phường Bình Thuận - Tỉnh Lâm Đồng', '', 'Địa chỉ'],
  ['mapQuery', 'Thiệp Cưới Đỗ Loan, B01 Võ Văn Tần, Phú Tài, Bình Thuận, Lâm Đồng', '', 'Từ khóa bản đồ'],
  ['mapsUrl', '', '', 'Link Google Maps (nếu muốn thay link tự tạo)'],
  ['closingLine', '', '', 'Lời kết cuối thiệp, dùng {babyName} để chèn tên bé'],
  ['bank_name', '', '', 'Ngân hàng'],
  ['bank_no', '', '', 'Số tài khoản'],
  ['bank_holder', '', '', 'Chủ tài khoản'],
  ['bank_qr', '', '', 'Link ảnh QR'],
  ['photo_1', '', '', 'Link ảnh tháng 1'], ['photo_2', '', '', 'Ảnh tháng 2'], ['photo_3', '', '', 'Ảnh tháng 3'],
  ['photo_4', '', '', 'Ảnh tháng 4'], ['photo_5', '', '', 'Ảnh tháng 5'], ['photo_6', '', '', 'Ảnh tháng 6'],
  ['photo_7', '', '', 'Ảnh tháng 7'], ['photo_8', '', '', 'Ảnh tháng 8'], ['photo_9', '', '', 'Ảnh tháng 9'],
  ['photo_10', '', '', 'Ảnh tháng 10'], ['photo_11', '', '', 'Ảnh tháng 11'], ['photo_12', '', '', 'Ảnh tháng 12'],
  ['note_1', 'Chào thế giới', '', 'Ghi chú dưới ảnh tháng 1'], ['note_2', 'Nụ cười đầu tiên', '', 'Tháng 2'],
  ['note_3', 'Biết lẫy', '', 'Tháng 3'], ['note_4', 'Cười khanh khách', '', 'Tháng 4'],
  ['note_5', 'Tập ngồi', '', 'Tháng 5'], ['note_6', 'Ăn dặm', '', 'Tháng 6'],
  ['note_7', 'Biết bò', '', 'Tháng 7'], ['note_8', 'Bập bẹ', '', 'Tháng 8'],
  ['note_9', 'Tập đứng', '', 'Tháng 9'], ['note_10', 'Vịn đi', '', 'Tháng 10'],
  ['note_11', 'Vỗ tay', '', 'Tháng 11'], ['note_12', 'Tròn 1 tuổi', '', 'Tháng 12'],
  /* ---- CHỮ + FONT TRÊN THIỆP ---- */
  ['t_cover_top', 'Bạn có lời mời từ gia đình', '', 'Trang bìa: dòng trên phong bì'],
  ['t_cover_nick', '', 'Bango', 'Trang bìa: biệt danh (chỉ đổi font; chữ lấy từ nick)'],
  ['t_cover_bottom', 'Click vào để mở thiệp', '', 'Trang bìa: dòng dưới phong bì'],
  ['t_title_1', '', 'Bellwethers', 'Tiêu đề: chữ "Mừng" (trống = tự động theo tuổi bé)'],
  ['t_title_2', '', 'Bango', 'Tiêu đề: chữ "THÔI" (trống = tự động)'],
  ['t_title_3', '', 'Bango', 'Tiêu đề: chữ "NÔI" (trống = tự động)'],
  ['t_title_name', '', 'Aphrodite', 'Tiêu đề: tên bé (trống = lấy từ baby). Đổi chữ/font có thể phải chỉnh lại vị trí'],
  ['t_title_nick', '', 'Brunette', 'Tiêu đề: biệt danh (trống = lấy từ nick)'],
  ['t_gallery_title', 'Hành trình 12 tháng đầu đời của bé', 'Brunette', 'Tiêu đề phần ảnh 12 tháng'],
  ['t_gallery_lead', 'Cùng ngắm bé yêu lớn lên từng tháng nhé', '', 'Dòng phụ phần ảnh'],
  ['t_invite', 'Trân trọng kính mời Quý Khách đến tham dự', 'Brunette', 'Lời mời'],
  ['t_date_label_1', 'Vào lúc', '', 'Nhãn giờ'],
  ['t_date_main', '', '', 'Dòng giờ - thứ (chỉ đổi font)'],
  ['t_date_label_2', 'Ngày', '', 'Nhãn ngày'],
  ['t_date_num', '', '', 'Số ngày/tháng/năm (chỉ đổi font)'],
  ['t_countdown_title', 'Cùng đếm ngược đến ngày vui', 'Brunette', 'Tiêu đề đếm ngược'],
  ['t_place_title', 'Địa điểm tổ chức tiệc', 'Brunette', 'Tiêu đề địa điểm'],
  ['t_place_lead', 'Rất mong được đón bạn tại', '', 'Dòng phụ địa điểm'],
  ['t_rsvp_title', 'Bạn sẽ đến chứ?', 'Brunette', 'Tiêu đề xác nhận'],
  ['t_rsvp_lead', 'Vui lòng xác nhận để gia đình chuẩn bị chu đáo nhé', '', 'Dòng phụ xác nhận'],
  ['t_rsvp_btn', '🧸 Xác nhận tham dự', '', 'Chữ trên nút xác nhận'],
  ['t_popup_title', 'Xác nhận tham dự', 'Brunette', 'Tiêu đề cửa sổ xác nhận'],
  ['t_closing', '', 'Brunette', 'Lời kết cuối thiệp (chỉ đổi font; chữ sửa ở closingLine)']
];

/* ============ CÀI ĐẶT (chạy 1 lần) ============ */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var r = ss.getSheetByName(SHEET_RSVP) || ss.insertSheet(SHEET_RSVP);
  if (r.getLastRow() === 0) {
    r.appendRow(RSVP_HEAD);
    r.setFrozenRows(1);
    r.getRange(1, 1, 1, RSVP_HEAD.length).setFontWeight('bold').setBackground('#ffe3ea');
  }

  var c = ss.getSheetByName(SHEET_CFG) || ss.insertSheet(SHEET_CFG);
  if (c.getLastRow() === 0) {
    c.appendRow(['Khóa', 'Giá trị', 'Font', 'Ghi chú']);
    c.setFrozenRows(1);
    c.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#ffe3ea');
    c.getRange(2, 1, DEFAULTS.length, 4).setValues(DEFAULTS);
    c.setColumnWidth(1, 150); c.setColumnWidth(2, 420); c.setColumnWidth(3, 130); c.setColumnWidth(4, 340);
  }
  /* cột B là văn bản thuần để Sheet không tự đổi ngày/giờ */
  c.getRange(2, 2, Math.max(c.getMaxRows() - 1, 1), 1).setNumberFormat('@');
  /* cột C: danh sách font gợi ý (vẫn gõ được tên font khác) */
  c.getRange(2, 3, Math.max(c.getMaxRows() - 1, 1), 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(FONT_LIST, true).setAllowInvalid(true).build());

  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_KEY')) {
    props.setProperty('ADMIN_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 16));
  }
  Logger.log('ADMIN_KEY = ' + props.getProperty('ADMIN_KEY'));
}

/* ============ GET ============ */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = p.action || 'config';

  if (action === 'config') return out_({ ok: true, config: readConfig_() }, p.callback);

  if (action === 'list' || action === 'admin') {
    if (!isAdmin_(p.key)) {
      return action === 'admin'
        ? HtmlService.createHtmlOutput('Sai khóa truy cập.')
        : out_({ ok: false, error: 'unauthorized' }, p.callback);
    }
    var data = readRsvp_();
    if (action === 'list') return out_({ ok: true, summary: data.summary, rows: data.rows }, p.callback);
    return HtmlService.createHtmlOutput(adminHtml_(data)).setTitle('Danh sách khách - Yến Nhi');
  }
  return out_({ ok: false, error: 'unknown_action' }, p.callback);
}

/* ============ POST (RSVP) ============ */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var name = clean_(d.name, 100);
    if (!name) return out_({ ok: false, error: 'missing_name' });
    var attend = d.attend === 'Có' ? 'Có' : 'Không';
    var guests = attend === 'Có' ? Math.max(1, Math.min(20, parseInt(d.guests, 10) || 1)) : 0;

    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_RSVP);
    if (!sh) { setup(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_RSVP); }
    sh.appendRow([
      new Date(), name, attend, guests,
      clean_(d.message, 500), clean_(d.userAgent, 200)
    ]);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* ============ Đọc dữ liệu ============ */
function readConfig_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_CFG);
  var cfg = {}, bank = {}, photos = [], notes = [], txt = {}, fnt = {};
  if (!sh || sh.getLastRow() < 2) return cfg;
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues();
  rows.forEach(function (r) {
    var k = String(r[0]).trim(), v = String(r[1]).trim(), f = String(r[2]).trim(), m;
    if (!k) return;
    if (/^t_/.test(k)) {                                    /* chữ + font trên thiệp */
      if (v) txt[k] = v;
      if (f) fnt[k] = f.slice(0, 60);
      return;
    }
    if (!v) return;                                         /* bỏ trống = dùng mặc định trong thiệp */
    if ((m = k.match(/^bank_(name|no|holder|qr)$/))) bank[m[1]] = v;
    else if ((m = k.match(/^photo_(\d+)$/))) photos[+m[1] - 1] = v;
    else if ((m = k.match(/^note_(\d+)$/))) notes[+m[1] - 1] = v;
    else cfg[k] = v;
  });
  if (Object.keys(bank).length) cfg.bank = bank;
  if (photos.some(Boolean)) { cfg.photos = fill12_(photos); }
  if (notes.some(Boolean)) { cfg.notes = fill12_(notes); }
  if (Object.keys(txt).length) cfg.txt = txt;
  if (Object.keys(fnt).length) cfg.fnt = fnt;
  return cfg;
}

function readRsvp_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_RSVP);
  var rows = [], yes = 0, no = 0, guests = 0;
  if (sh && sh.getLastRow() > 1) {
    var tz = Session.getScriptTimeZone();
    sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues().forEach(function (r) {
      var item = {
        time: r[0] instanceof Date ? Utilities.formatDate(r[0], tz, 'dd/MM/yyyy HH:mm') : String(r[0]),
        name: r[1], attend: r[2], guests: Number(r[3]) || 0, message: r[4]
      };
      if (item.attend === 'Có') { yes++; guests += item.guests; } else { no++; }
      rows.push(item);
    });
  }
  return { rows: rows.reverse(), summary: { responses: yes + no, attending: yes, declined: no, totalGuests: guests } };
}

/* ============ Tiện ích ============ */
function fill12_(a) { var o = []; for (var i = 0; i < 12; i++) o.push(a[i] || ''); return o; }

function clean_(s, max) {
  s = String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;                  /* chặn chèn công thức vào Sheet */
}

function isAdmin_(key) {
  var k = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  return !!k && key === k;
}

function out_(obj, cb) {
  var json = JSON.stringify(obj);
  if (cb && /^[A-Za-z_$][\w$.]*$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function esc_(t) {
  return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function adminHtml_(d) {
  var s = d.summary;
  var h = '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<style>body{font:15px/1.5 system-ui,sans-serif;background:#fff1f4;color:#6b3a4b;margin:0;padding:16px}' +
    'h2{margin:0 0 12px}.sum{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}' +
    '.sum div{background:#fff;border:2px solid #f6bccd;border-radius:14px;padding:10px 16px;text-align:center}' +
    '.sum b{display:block;font-size:24px;color:#d9577f}table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden}' +
    'th,td{padding:8px 10px;border-bottom:1px solid #f6bccd;text-align:left;vertical-align:top}th{background:#ffe3ea}' +
    '.y{color:#1a8f4c;font-weight:700}.n{color:#c0392b;font-weight:700}</style>' +
    '<h2>Danh sách khách mời - Yến Nhi (Bé Gạo)</h2><div class="sum">' +
    '<div><b>' + s.responses + '</b>phản hồi</div><div><b>' + s.attending + '</b>sẽ đến</div>' +
    '<div><b>' + s.totalGuests + '</b>tổng khách</div><div><b>' + s.declined + '</b>vắng mặt</div></div>' +
    '<table><tr><th>Thời gian</th><th>Tên</th><th>Tham dự</th><th>SL</th><th>Lời nhắn</th></tr>';
  d.rows.forEach(function (r) {
    h += '<tr><td>' + esc_(r.time) + '</td><td>' + esc_(r.name) + '</td><td class="' + (r.attend === 'Có' ? 'y' : 'n') +
      '">' + esc_(r.attend) + '</td><td>' + r.guests + '</td><td>' + esc_(r.message) + '</td></tr>';
  });
  return h + '</table>';
}
