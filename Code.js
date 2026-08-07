/**
 * Phục vụ giao diện Web App khi truy cập URL
 */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Hệ Thống Thu Nhập Dữ Liệu Lương BU')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Bao hàm nội dung các file HTML/CSS/JS phụ (nếu có)
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Tải tự động danh sách các link Google Sheet từ file Master List:
 * URL: https://docs.google.com/spreadsheets/d/1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek/
 * Sheet: "List", Cột: F (index 6)
 */
function getSheetUrlsFromMasterList() {
  var masterId = '1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek';
  try {
    var ss = SpreadsheetApp.openById(masterId);
    var sheet = ss.getSheetByName('List');
    if (!sheet) {
      // Thử tìm không phân biệt hoa thường
      var sheets = ss.getSheets();
      for (var i = 0; i < sheets.length; i++) {
        if (sheets[i].getName().toLowerCase().trim() === 'list') {
          sheet = sheets[i];
          break;
        }
      }
    }

    if (!sheet) {
      throw new Error('Không tìm thấy sheet "List" trong file Master');
    }

    var lastRow = sheet.getLastRow();
    if (lastRow < 1) return [];

    // Cột F là cột thứ 6
    var values = sheet.getRange(1, 6, lastRow, 1).getValues();
    var urls = [];

    values.forEach(function(row) {
      var val = row[0] ? String(row[0]).trim() : '';
      if (val && (val.indexOf('http://') === 0 || val.indexOf('https://') === 0 || val.length > 20)) {
        urls.push(val);
      }
    });

    return urls;
  } catch (err) {
    Logger.log('Error fetching master list: ' + err.toString());
    throw new Error('Không thể tải danh sách link từ file Master: ' + err.message);
  }
}

/**
 * Lọc danh sách Google Sheet URLs từ tab "Cached" của Master Sheet dựa trên danh sách điều kiện/mã nhân sự.
 * Nếu không có targetCriteria hoặc tab Cached rỗng/chưa khởi tạo -> Fallback gọi getSheetUrlsFromMasterList().
 * Nếu tab Cached có dữ liệu nhưng không khớp Mã NV -> Trả về mảng rỗng [] (Fast-Return).
 * @param {Array<Object>} targetCriteria - Danh sách điều kiện [{ maNV: '106332', ... }]
 * @return {Array<string>} Mảng danh sách các Google Sheet URLs hợp lệ đã được lọc
 */
function getFilteredSheetUrlsFromCached(targetCriteria) {
  // 1. Kiểm tra xem người dùng có lọc theo Mã nhân sự hay không
  var targetMaNVSet = {};
  var hasFilter = false;

  if (Array.isArray(targetCriteria) && targetCriteria.length > 0) {
    targetCriteria.forEach(function(item) {
      if (item && item.maNV) {
        var cleanMa = String(item.maNV).trim().toLowerCase();
        if (cleanMa) {
          targetMaNVSet[cleanMa] = true;
          hasFilter = true;
        }
      }
    });
  }

  // Nếu không có filter mã NV nào -> Quét toàn bộ URLs từ tab List
  if (!hasFilter) {
    Logger.log('[FILTER CACHE] Không có điều kiện lọc Mã NV -> Fallback đọc toàn bộ tab List.');
    return getSheetUrlsFromMasterList();
  }

  var masterId = '1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek';
  var responseRange = null;

  try {
    // Đọc 1 call duy nhất từ Advanced Sheets API để tối ưu tốc độ (<300ms)
    responseRange = Sheets.Spreadsheets.Values.get(masterId, 'Cached!A1:E');
  } catch (err) {
    Logger.log('[FILTER CACHE WARNING] Không thể đọc tab Cached bằng Sheets API: ' + err.toString() + ' -> Fallback đọc tab List.');
    return getSheetUrlsFromMasterList();
  }

  if (!responseRange || !responseRange.values || responseRange.values.length < 2) {
    Logger.log('[FILTER CACHE WARNING] Tab Cached rỗng hoặc chưa tạo -> Fallback đọc tab List.');
    return getSheetUrlsFromMasterList();
  }

  var values = responseRange.values;
  // Cột B (index 1) = Spreadsheet ID, Cột C (index 2) = URL Google Sheet, Cột D (index 3) = Mã nhân sự
  var matchedUrlSet = {};
  var matchedUrls = [];

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (!row || row.length < 4) continue;

    var url = row[2] ? String(row[2]).trim() : '';
    var maNV = row[3] ? String(row[3]).trim().toLowerCase() : '';

    if (maNV && targetMaNVSet[maNV] && url) {
      if (!matchedUrlSet[url]) {
        matchedUrlSet[url] = true;
        matchedUrls.push(url);
      }
    }
  }

  Logger.log('[FILTER CACHE SUCCESS] Đã lọc từ Cached: Tìm thấy ' + matchedUrls.length + ' Sheet URLs khớp với danh sách Mã NV tra cứu.');
  return matchedUrls;
}

/**
 * Duyệt danh sách URL Google Sheet, trích xuất Spreadsheet ID và danh sách Mã nhân sự không trùng (unique) trong sheet CauTrucLuong.
 * @param {Array<string>} urls - Danh sách các Google Sheet URL
 * @return {Array<Object>} Mảng danh sách kết quả dạng [{ url, spreadsheetId, uniqueMaNVs, totalUnique }]
 */
function extractUniqueEmployeeCodesAndSheetIds(urls) {
  if (!urls || !Array.isArray(urls)) return [];
  
  var results = [];
  
  urls.forEach(function(url) {
    var ssId = extractSpreadsheetId(url);
    if (!ssId) {
      Logger.log('[CACHE WARNING] Skipping invalid URL: ' + url);
      return;
    }

    var sheetName = 'CauTrucLuong';
    var responseRange = null;
    var lastErr = null;

    // Auto-Retry 3 lần
    for (var attempt = 1; attempt <= 3; attempt++) {
      try {
        responseRange = Sheets.Spreadsheets.Values.get(ssId, sheetName + '!A1:ZZ');
        break;
      } catch (e) {
        lastErr = e;
        if (attempt < 3) {
          Utilities.sleep(attempt * 800);
        }
      }
    }

    // Fallback tên sheet
    if (!responseRange) {
      var fallbackSheetNames = ['cautrucluong', 'CAUTRUCLUONG', 'Cau truc luong', 'Cau Truc Luong'];
      for (var f = 0; f < fallbackSheetNames.length; f++) {
        var fName = fallbackSheetNames[f];
        for (var attempt = 1; attempt <= 2; attempt++) {
          try {
            responseRange = Sheets.Spreadsheets.Values.get(ssId, fName + '!A1:ZZ');
            sheetName = fName;
            break;
          } catch (e) {
            lastErr = e;
            if (attempt < 2) {
              Utilities.sleep(500);
            }
          }
        }
        if (responseRange) break;
      }
    }

    if (!responseRange || !responseRange.values || responseRange.values.length < 4) {
      Logger.log('[CACHE ERROR] Unable to read sheet CauTrucLuong for ID ' + ssId + ': ' + (lastErr ? lastErr.toString() : 'Empty data'));
      return;
    }

    var values = responseRange.values;
    var headers = values[3].map(function(h) { return h ? h.toString().trim() : ''; });
    var maNVColIdx = headers.indexOf('Mã nhân sự');

    if (maNVColIdx === -1) {
      Logger.log('[CACHE WARNING] Column "Mã nhân sự" not found in sheet for ID ' + ssId);
      return;
    }

    var uniqueSet = {};
    var uniqueList = [];

    // Duyệt qua các dòng từ dòng 5 (index 4) trở đi
    for (var r = 4; r < values.length; r++) {
      var row = values[r];
      if (!row || row.length === 0) continue;

      var maNVVal = maNVColIdx < row.length ? String(row[maNVColIdx] || '').trim() : '';
      if (maNVVal && !uniqueSet[maNVVal]) {
        uniqueSet[maNVVal] = true;
        uniqueList.push(maNVVal);
      }
    }

    results.push({
      url: url,
      spreadsheetId: ssId,
      uniqueMaNVs: uniqueList,
      totalUnique: uniqueList.length
    });
  });

  return results;
}

/**
 * Ghi danh sách dữ liệu cache vào tab "Cached" trong file Master Spreadsheet.
 * Master URL: https://docs.google.com/spreadsheets/d/1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek/
 * @param {Array<Object>} extractedResults - Kết quả từ hàm extractUniqueEmployeeCodesAndSheetIds
 * @return {Object} Kết quả ghi cache { success, totalRows, sheetUrl }
 */
function updateCachedSheetInMaster(extractedResults) {
  var masterId = '1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek';
  var ss = SpreadsheetApp.openById(masterId);
  var sheetName = 'Cached';
  var sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  } else {
    sheet.clearContents();
  }

  var headers = [
    'STT',
    'Spreadsheet ID',
    'URL Google Sheet',
    'Mã nhân sự',
    'Thời gian cập nhật'
  ];

  var rows = [headers];
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
  var stt = 1;

  if (Array.isArray(extractedResults)) {
    extractedResults.forEach(function(item) {
      if (item.uniqueMaNVs && item.uniqueMaNVs.length > 0) {
        item.uniqueMaNVs.forEach(function(maNV) {
          rows.push([
            stt++,
            item.spreadsheetId || '',
            item.url || '',
            maNV,
            nowStr
          ]);
        });
      }
    });
  }

  if (rows.length > 0) {
    sheet.getRange(1, 1, rows.length, headers.length).setValues(rows);

    // Format Header
    sheet.getRange(1, 1, 1, headers.length)
      .setBackground('#1a73e8')
      .setFontColor('#ffffff')
      .setFontWeight('bold');

    // Format cột STT & Mã nhân sự dạng chuỗi văn bản (Plain text)
    if (rows.length > 1) {
      sheet.getRange(2, 4, rows.length - 1, 1).setNumberFormat('@');
    }
  }

  return {
    success: true,
    totalRows: rows.length - 1,
    sheetUrl: ss.getUrl() + '#gid=' + sheet.getSheetId()
  };
}

/**
 * Entrypoint: Đọc toàn bộ URL từ tab List của Master Sheet, trích xuất Mã NV & Sheet ID, rồi lưu vào tab Cached.
 */
function code_getCached() {
  Logger.log('[BUILD CACHE] Bắt đầu quá trình quét danh sách URL từ tab List...');
  var urls = getSheetUrlsFromMasterList();
  Logger.log('[BUILD CACHE] Tìm thấy ' + urls.length + ' URL hợp lệ.');

  if (urls.length === 0) {
    Logger.log('[BUILD CACHE WARNING] Không tìm thấy URL nào để quét.');
    return { success: false, message: 'Không có URL nào trong tab List.' };
  }

  var extracted = extractUniqueEmployeeCodesAndSheetIds(urls);
  Logger.log('[BUILD CACHE] Đã trích xuất thành công ' + extracted.length + ' sheet.');

  var result = updateCachedSheetInMaster(extracted);
  Logger.log('[BUILD CACHE SUCCESS] Đã lưu ' + result.totalRows + ' dòng mã NV unique vào tab "Cached".');

  return result;
}

/**
 * Trích xuất Spreadsheet ID từ Google Sheet URL hoặc ID
 */
function extractSpreadsheetId(urlOrId) {
  if (!urlOrId) return null;
  var str = urlOrId.trim();
  var match = str.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  if (str.length > 20 && !str.includes('/')) {
    return str;
  }
  return null;
}

/**
 * Chuyển đổi và mở rộng khoảng thời gian [Từ tháng/quý -> Đến tháng/quý]
 * Hỗ trợ cả 2 dạng: Tm.yyyy (ví dụ T1.2026) và Qq.yyyy (ví dụ Q1.2026).
 * Trả về danh sách Set chứa tất cả các chuỗi kỳ (dạng T m.yyyy và Q q.yyyy) nằm trong khoảng.
 */
function expandPeriodRange(tuKyStr, denKyStr) {
  var periods = {};
  if (!tuKyStr && !denKyStr) return null; // Nếu không có khoảng thì không lọc kỳ

  // Helper chuyển đổi chuỗi Tm.yyyy hoặc Qq.yyyy thành { year, monthStart, monthEnd }
  function parsePeriod(str) {
    if (!str) return null;
    str = String(str).trim().toUpperCase();
    
    // Khớp dạng Tm.yyyy (ví dụ T1.2026 hoặc T01.2026)
    var matchMonth = str.match(/^T(\d{1,2})\.(\d{4})$/);
    if (matchMonth) {
      var m = parseInt(matchMonth[1], 10);
      var y = parseInt(matchMonth[2], 10);
      return { startYear: y, endYear: y, startMonth: m, endMonth: m };
    }

    // Khớp dạng Qq.yyyy (ví dụ Q1.2026)
    var matchQuarter = str.match(/^Q(\d{1})\.(\d{4})$/);
    if (matchQuarter) {
      var q = parseInt(matchQuarter[1], 10);
      var yq = parseInt(matchQuarter[2], 10);
      var sm = (q - 1) * 3 + 1;
      var em = q * 3;
      return { startYear: yq, endYear: yq, startMonth: sm, endMonth: em };
    }

    return null;
  }

  var pStart = parsePeriod(tuKyStr);
  var pEnd = parsePeriod(denKyStr);

  if (!pStart && !pEnd) return null;
  if (!pStart) pStart = pEnd;
  if (!pEnd) pEnd = pStart;

  // Lấy mStart (năm, tháng nhỏ nhất) và mEnd (năm, tháng lớn nhất)
  var startMonthTotal = pStart.startYear * 12 + (pStart.startMonth - 1);
  var endMonthTotal = pEnd.endYear * 12 + (pEnd.endMonth - 1);

  if (startMonthTotal > endMonthTotal) {
    var temp = startMonthTotal;
    startMonthTotal = endMonthTotal;
    endMonthTotal = temp;
  }

  // Duyệt qua từng tháng trong khoảng và sinh ra cả chuỗi T m.yyyy và Q q.yyyy
  for (var cur = startMonthTotal; cur <= endMonthTotal; cur++) {
    var year = Math.floor(cur / 12);
    var month = (cur % 12) + 1;
    var quarter = Math.ceil(month / 3);

    // Lưu dạng T m.yyyy (ví dụ T1.2026)
    periods['T' + month + '.' + year] = true;
    periods['T' + (month < 10 ? '0' + month : month) + '.' + year] = true; // Hỗ trợ cả T01.2026

    // Lưu dạng Q q.yyyy (ví dụ Q1.2026)
    periods['Q' + quarter + '.' + year] = true;
  }

  return periods;
}

/**
 * Xử lý quét dữ liệu theo batch các link Sheet
 * @param {Array<string>} urls - Danh sách các link Google Sheet cần quét trong đợt này
 * @param {Array<Object>} targetCriteria - Danh sách điều kiện [{ maNV: '102774', tuKy: 'T1.2026', denKy: 'T6.2026' }]
 * @return {Object} Kết quả quét dữ liệu và thông báo lỗi (nếu có)
 */
function processSheetBatch(urls, targetCriteria) {
  var results = [];
  var errors = [];



  // Chuẩn bị danh sách filter theo Mã nhân sự & khoảng Kỳ nghiệm thu đã mở rộng
  var criteriaMap = {};
  var filterActive = Array.isArray(targetCriteria) && targetCriteria.length > 0;
  
  if (filterActive) {
    targetCriteria.forEach(function(item) {
      if (item.maNV) {
        var key = String(item.maNV).toLowerCase().trim();
        var validPeriods = expandPeriodRange(item.tuKy, item.denKy);
        
        if (!criteriaMap[key]) {
          criteriaMap[key] = [];
        }
        criteriaMap[key].push(validPeriods);
      }
    });
  }

  urls.forEach(function(url) {
    var ssId = extractSpreadsheetId(url);
    if (!ssId) {
      errors.push({ url: url, error: 'Link không hợp lệ hoặc không trích xuất được ID' });
      return;
    }

    try {
      // Dùng Sheets API để lấy toàn bộ dữ liệu của sheet CauTrucLuong (hoặc tên tương đương không phân biệt hoa thường)
      var sheetName = 'CauTrucLuong';
      var responseRange = null;
      var lastErr = null;
      
      // Cơ chế Auto-Retry 3 lần
      for (var attempt = 1; attempt <= 3; attempt++) {
        try {
          responseRange = Sheets.Spreadsheets.Values.get(ssId, sheetName + '!A1:ZZ');
          break;
        } catch (e) {
          lastErr = e;
          if (attempt < 3) {
            Utilities.sleep(attempt * 800); // Tránh rate limit
          }
        }
      }
      
      if (!responseRange) {
        // Dự phòng các cách viết tên sheet phổ biến để thử trực tiếp mà không cần gọi getMetadata
        var fallbackSheetNames = ['cautrucluong', 'CAUTRUCLUONG', 'Cau truc luong', 'Cau Truc Luong'];
        for (var f = 0; f < fallbackSheetNames.length; f++) {
          var fName = fallbackSheetNames[f];
          for (var attempt = 1; attempt <= 2; attempt++) {
            try {
              responseRange = Sheets.Spreadsheets.Values.get(ssId, fName + '!A1:ZZ');
              sheetName = fName;
              break;
            } catch (e) {
              lastErr = e;
              if (attempt < 2) {
                Utilities.sleep(500);
              }
            }
          }
          if (responseRange) break;
        }
        
        if (!responseRange) {
          errors.push({ url: url, error: 'Không tìm thấy sheet "CauTrucLuong" hoặc lỗi đọc API: ' + lastErr.toString() });
          return;
        }
      }

      var values = responseRange.values;
      if (!values || values.length < 4) {
        errors.push({ url: url, error: 'Sheet không có dữ liệu từ dòng 4' });
        return;
      }

      // Lấy tên file: Bỏ cuộc gọi Sheets.Spreadsheets.get không cần thiết để tiết kiệm Quota API
      var fileName = 'Báo cáo đơn vị';

      // Dòng tiêu đề ở dòng 4 (index 3 trong mảng values)
      var headers = values[3].map(function(h) { return h ? h.toString().trim() : ''; });

      var colIdx = {
        id: headers.indexOf('ID'),
        kyNT: headers.indexOf('Kỳ nghiệm thu'),
        thangChiTra: headers.indexOf('Tháng chi trả'),
        khoi: headers.indexOf('Khối'),
        maNV: headers.indexOf('Mã nhân sự'),
        tenNV: headers.indexOf('Tên nhân sự'),
        luongTarget: headers.indexOf('Lương target\n(theo kỳ ngthu)'),
        chamJobDuKien: headers.indexOf('Chấm job dự kiến'),
        nhuanDuKien: headers.indexOf('Nhuận dự kiến'),
        okrDuKien: headers.indexOf('OKR dự kiến'),
        luongChiTieuDsDuKien: headers.indexOf('Lương chỉ tiêu DS dự kiến'),
        duAnDuKien: headers.indexOf('Dự án dự kiến'),
        chamJobThucDat: -1,
        nhuanThucDat: -1,
        okrThucDat: -1,
        chiTieuDsThucDat: -1,
        duAnThucDat: -1,
        hieuSuatThanhToan: -1
      };

      // Exact match 5 cột thực tế trong khối "Hiệu suất theo data chi tiết" (tránh nhầm với cột đuôi "dự kiến")
      for (var c = 0; c < headers.length; c++) {
        var hClean = headers[c].toLowerCase().trim();
        if (hClean.includes('dự kiến')) continue;

        if (hClean === 'chấm job') {
          colIdx.chamJobThucDat = c;
        } else if (hClean === 'nhuận') {
          colIdx.nhuanThucDat = c;
        } else if (hClean === 'okr') {
          colIdx.okrThucDat = c;
        } else if (hClean === 'chỉ tiêu ds' || hClean === 'lương chỉ tiêu ds') {
          colIdx.chiTieuDsThucDat = c;
        } else if (hClean === 'dự án') {
          colIdx.duAnThucDat = c;
        }
      }

      if (colIdx.luongTarget === -1) {
        for (var c = 0; c < headers.length; c++) {
          if (headers[c].toLowerCase().includes('lương target')) {
            colIdx.luongTarget = c;
            break;
          }
        }
      }

      for (var c = headers.length - 1; c >= 0; c--) {
        if (headers[c].toLowerCase().includes('hiệu suất thực thanh toán trên tờ trình')) {
          colIdx.hieuSuatThanhToan = c;
          break;
        }
      }

      // Duyệt qua các dòng dữ liệu từ dòng 5 (index 4) trở đi
      for (var r = 4; r < values.length; r++) {
        var row = values[r];
        if (!row || row.length === 0) continue;

        var maNVVal = colIdx.maNV !== -1 && colIdx.maNV < row.length ? String(row[colIdx.maNV] || '').trim() : '';
        var kyNTVal = colIdx.kyNT !== -1 && colIdx.kyNT < row.length ? String(row[colIdx.kyNT] || '').trim() : '';

        if (!maNVVal) continue;

        if (filterActive) {
          var key = maNVVal.toLowerCase();
          var periodList = criteriaMap[key];
          if (!periodList) continue; // Không khớp Mã nhân sự

          // Kiểm tra xem kyNTVal có nằm trong khoảng kỳ được phép hay không
          var matchedPeriod = false;
          for (var p = 0; p < periodList.length; p++) {
            var validPeriodsObj = periodList[p];
            if (!validPeriodsObj) {
              matchedPeriod = true;
              break;
            }
            
            var normalizedKyNT = kyNTVal.toUpperCase().trim();
            if (validPeriodsObj[normalizedKyNT]) {
              matchedPeriod = true;
              break;
            }
          }

          if (!matchedPeriod) continue; // Không khớp Kỳ nghiệm thu
        }

        // Tính tổng 5 cột thành phần dự kiến làm Hiệu suất dự kiến
        var hieuSuatDuKienVal = 0;
        hieuSuatDuKienVal += (colIdx.chamJobDuKien !== -1 && colIdx.chamJobDuKien < row.length) ? safeParseNumber(row[colIdx.chamJobDuKien]) : 0;
        hieuSuatDuKienVal += (colIdx.nhuanDuKien !== -1 && colIdx.nhuanDuKien < row.length) ? safeParseNumber(row[colIdx.nhuanDuKien]) : 0;
        hieuSuatDuKienVal += (colIdx.okrDuKien !== -1 && colIdx.okrDuKien < row.length) ? safeParseNumber(row[colIdx.okrDuKien]) : 0;
        hieuSuatDuKienVal += (colIdx.luongChiTieuDsDuKien !== -1 && colIdx.luongChiTieuDsDuKien < row.length) ? safeParseNumber(row[colIdx.luongChiTieuDsDuKien]) : 0;
        hieuSuatDuKienVal += (colIdx.duAnDuKien !== -1 && colIdx.duAnDuKien < row.length) ? safeParseNumber(row[colIdx.duAnDuKien]) : 0;

        // Tính tổng 5 cột thành phần thực tế làm Hiệu suất thực đạt
        var hieuSuatThucDatVal = 0;
        hieuSuatThucDatVal += (colIdx.chamJobThucDat !== -1 && colIdx.chamJobThucDat < row.length) ? safeParseNumber(row[colIdx.chamJobThucDat]) : 0;
        hieuSuatThucDatVal += (colIdx.nhuanThucDat !== -1 && colIdx.nhuanThucDat < row.length) ? safeParseNumber(row[colIdx.nhuanThucDat]) : 0;
        hieuSuatThucDatVal += (colIdx.okrThucDat !== -1 && colIdx.okrThucDat < row.length) ? safeParseNumber(row[colIdx.okrThucDat]) : 0;
        hieuSuatThucDatVal += (colIdx.chiTieuDsThucDat !== -1 && colIdx.chiTieuDsThucDat < row.length) ? safeParseNumber(row[colIdx.chiTieuDsThucDat]) : 0;
        hieuSuatThucDatVal += (colIdx.duAnThucDat !== -1 && colIdx.duAnThucDat < row.length) ? safeParseNumber(row[colIdx.duAnThucDat]) : 0;

        results.push({
          sourceUrl: url,
          fileName: fileName,
          id: (colIdx.id !== -1 && colIdx.id < row.length) ? row[colIdx.id] : '',
          kyNT: kyNTVal,
          thangChiTra: (colIdx.thangChiTra !== -1 && colIdx.thangChiTra < row.length) ? row[colIdx.thangChiTra] : '',
          khoi: (colIdx.khoi !== -1 && colIdx.khoi < row.length) ? String(row[colIdx.khoi] || '').trim() : '',
          bu: '',
          phongBan: '',
          boPhan: '',
          nhomTeam: '',
          lineNS: '',
          maNV: maNVVal,
          tenNV: (colIdx.tenNV !== -1 && colIdx.tenNV < row.length) ? row[colIdx.tenNV] : '',
          luongTarget: (colIdx.luongTarget !== -1 && colIdx.luongTarget < row.length) ? safeParseNumber(row[colIdx.luongTarget]) : 0,
          chamJobDuKien: hieuSuatDuKienVal,
          hieuSuatThucDat: hieuSuatThucDatVal,
          hieuSuatThanhToan: (colIdx.hieuSuatThanhToan !== -1 && colIdx.hieuSuatThanhToan < row.length) ? safeParseNumber(row[colIdx.hieuSuatThanhToan]) : 0
        });
      }

    } catch (err) {
      errors.push({ url: url, error: 'Lỗi đọc Sheets API: ' + err.toString() });
    }
  });

  return {
    success: true,
    results: results,
    errors: errors
  };
}

/**
 * Điền thông tin cơ cấu tổ chức từ snapshot vào danh sách kết quả tổng hợp
 * @param {Array<Object>} results - Danh sách kết quả thô từ quét lương
 * @return {Array<Object>} Danh sách kết quả đã được điền đầy đủ cơ cấu tổ chức
 */
function mapSnapshotsToResults(results) {
  if (!results || results.length === 0) return [];

  var nhanSuMap = {};
  var nhanSuLatestMap = {};
  var loadedMonths = {};

  // Hàm cục bộ để tải snapshot
  function loadSnapshotForMonth(thang) {
    var canonical = pgReport_canonicalizeMonth(thang);
    if (!canonical || canonical.startsWith('Q') || loadedMonths[canonical]) {
      return;
    }
    try {
      var data = getSnapshotEmployeesDetail(canonical, false) || [];
      loadedMonths[canonical] = true;
      
      data.forEach(function(row) {
        var maNS = String(row[6] || '').trim();
        if (!maNS) return;
        
        var nhanSuInfo = {
          Khoi: row[2] || '',
          PhongBan: row[3] || '',
          NhomTeam: row[4] || '',
          LineNS: row[5] || '',
          BU: row[9] || '',
          BoPhan: row[10] || ''
        };
        
        nhanSuMap[canonical + '||' + maNS] = nhanSuInfo;
        nhanSuLatestMap[maNS] = nhanSuInfo;
      });
    } catch (e) {
      console.log("[WARNING] Không thể nạp snapshot cho tháng " + canonical + ": " + e.message);
      loadedMonths[canonical] = true;
    }
  }

  // Thu thập tất cả các kỳ nghiệm thu duy nhất trong kết quả trước để tránh lặp lại phép phân tích
  var uniqueKys = {};
  results.forEach(function(res) {
    if (res.kyNT) {
      uniqueKys[res.kyNT.toUpperCase().trim()] = true;
    }
  });

  // Tải trước snapshot nhân viên cho toàn bộ các kỳ duy nhất này
  for (var ky in uniqueKys) {
    if (ky.startsWith('Q')) {
      var subMonths = expandPeriodRange(ky, ky);
      if (subMonths) {
        for (var subMonth in subMonths) {
          if (subMonth.toUpperCase().startsWith('T')) {
            loadSnapshotForMonth(subMonth);
          }
        }
      }
    } else {
      loadSnapshotForMonth(ky);
    }
  }

  // Thực hiện mapping cho từng bản ghi kết quả
  var periodToSnapshotMonthCache = {};
  results.forEach(function(res) {
    var kyNTVal = res.kyNT;
    var maNVVal = res.maNV;

    if (!kyNTVal || !maNVVal) return;

    var cachedMonth = periodToSnapshotMonthCache[kyNTVal];
    if (!cachedMonth) {
      cachedMonth = pgReport_getSnapshotMonthForPeriod(kyNTVal);
      periodToSnapshotMonthCache[kyNTVal] = cachedMonth;
    }
    var searchKey = cachedMonth + '||' + maNVVal;

    var nhanSuInfo = nhanSuMap[searchKey] || nhanSuLatestMap[maNVVal];
    if (nhanSuInfo) {
      res.khoi = nhanSuInfo.Khoi || res.khoi;
      res.bu = nhanSuInfo.BU || '';
      res.phongBan = nhanSuInfo.PhongBan || '';
      res.boPhan = nhanSuInfo.BoPhan || '';
      res.nhomTeam = nhanSuInfo.NhomTeam || '';
      res.lineNS = nhanSuInfo.LineNS || '';
    }
  });

  return results;
}


function safeParseNumber(val) {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return val;
  var str = String(val).trim();
  if (str === '' || str.includes('#') || str.includes('NaN')) return 0;
  
  // Xử lý định dạng tiền tệ / số Việt Nam phổ biến (dấu chấm phân tách hàng ngàn, dấu phẩy thập phân)
  // Ví dụ: "18.935.144" hoặc "18.935.144,00" hoặc "16,931,600"
  
  // Nếu chuỗi chứa cả dấu chấm và dấu phẩy (ví dụ: 18.935.144,50)
  if (str.indexOf('.') !== -1 && str.indexOf(',') !== -1) {
    if (str.indexOf('.') < str.indexOf(',')) {
      // Dạng 18.935.144,50 -> bỏ dấu chấm, đổi phẩy thành chấm thập phân
      str = str.replace(/\./g, '').replace(',', '.');
    } else {
      // Dạng 18,935,144.50 -> bỏ dấu phẩy
      str = str.replace(/,/g, '');
    }
  } else if (str.indexOf(',') !== -1) {
    // Chỉ có dấu phẩy:
    // Nếu có nhiều dấu phẩy (ví dụ: 16,931,600) -> đó là phân tách hàng ngàn -> xóa đi
    if ((str.match(/,/g) || []).length > 1) {
      str = str.replace(/,/g, '');
    } else {
      // Chỉ có 1 dấu phẩy duy nhất:
      // Kiểm tra xem đó là số thập phân (ví dụ: 15,5) hay phân tách hàng ngàn (ví dụ: 15,000 hoặc 15,500)
      var parts = str.split(',');
      if (parts[1].length === 3) {
        // Khả năng cao là phân tách hàng ngàn (15,000)
        str = str.replace(/,/g, '');
      } else {
        // Thập phân (15,5) -> đổi thành 15.5
        str = str.replace(',', '.');
      }
    }
  } else if (str.indexOf('.') !== -1) {
    // Chỉ có dấu chấm:
    // Nếu có nhiều dấu chấm (ví dụ: 18.935.144) -> xóa đi
    if ((str.match(/\./g) || []).length > 1) {
      str = str.replace(/\./g, '');
    } else {
      // Chỉ có 1 dấu chấm duy nhất (ví dụ: 18.935 hoặc 18.5)
      var parts = str.split('.');
      if (parts[1].length === 3) {
        // Phân tách hàng ngàn -> xóa đi (ví dụ: 18.935 -> 18935)
        str = str.replace(/\./g, '');
      }
      // Ngược lại (ví dụ 18.5) -> giữ nguyên dấu chấm thập phân
    }
  }
  
  // Giữ lại các ký tự số, dấu trừ, dấu chấm thập phân
  str = str.replace(/[^0-9.-]/g, '');
  var parsed = parseFloat(str);
  return isNaN(parsed) ? 0 : parsed;
}


/**
 * Ghi kết quả tổng hợp vào 1 Google Sheet chỉ định
 */
function exportToSpreadsheet(destinationUrl, data) {
  var ssId = extractSpreadsheetId(destinationUrl);
  if (!ssId) {
    throw new Error('Link Sheet đích không hợp lệ');
  }

  var ss = SpreadsheetApp.openById(ssId);
  var sheetName = 'TongHop_CauTrucLuong';
  var sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  } else {
    sheet.clearContents();
  }

  var headers = [
    'STT', 'ID', 'Kỳ nghiệm thu', 'Tháng chi trả', 'Khối',
    'BU', 'Phòng ban', 'Bộ phận', 'Nhóm/Team', 'Line nhân sự',
    'Mã nhân sự', 'Tên nhân sự', 'Lương target (theo kỳ ngthu)',
    'Hiệu suất dự kiến', 'Hiệu suất thực đạt', 'Hiệu suất thực thanh toán trên tờ trình'
  ];

  var rows = [headers];

  data.forEach(function(item, idx) {
    rows.push([
      idx + 1,
      item.id || '',
      item.kyNT || '',
      item.thangChiTra || '',
      item.khoi || '',
      item.bu || '',
      item.phongBan || '',
      item.boPhan || '',
      item.nhomTeam || '',
      item.lineNS || '',
      item.maNV || '',
      item.tenNV || '',
      item.luongTarget || 0,
      item.chamJobDuKien || 0,
      item.hieuSuatThucDat || 0,
      item.hieuSuatThanhToan || 0
    ]);
  });

  sheet.getRange(1, 1, rows.length, headers.length).setValues(rows);
  
  sheet.getRange(1, 1, 1, headers.length)
    .setBackground('#1a73e8')
    .setFontColor('#ffffff')
    .setFontWeight('bold');

  if (rows.length > 1) {
    sheet.getRange(2, 13, rows.length - 1, 3).setNumberFormat('#,##0');
  }

  return {
    success: true,
    sheetUrl: ss.getUrl(),
    sheetName: sheetName,
    totalRows: data.length
  };
}

// ==========================================
// SNAPSHOT EMPLOYEES DETAIL FETCHING & MAPPING
// ==========================================

const API_CONFIG = {
  BASE_URL: 'https://vcc-hr-backend-dev-69050732080.asia-southeast1.run.app',
  ENDPOINTS: {
    EMPLOYEES_DETAIL: '/api/snapshots/employees-detail'
  },
  getApiKey: function() {
    return PropertiesService.getScriptProperties().getProperty('INTERNAL_API_KEY') || '';
  }
};

/**
 * Chuẩn hóa chuỗi tháng từ định dạng "T0x.yyyy" hoặc "Tx.yyyy" sang canonical "Tx.yyyy"
 */
function pgReport_canonicalizeMonth(strThang) {
  if (!strThang) return '';
  var clean = strThang.toString().trim().toUpperCase();
  var match = clean.match(/^T(0?[1-9]|1[0-2])\.(\d{4})$/i);
  if (match) {
    var month = parseInt(match[1], 10);
    var year = match[2];
    return 'T' + month + '.' + year;
  }
  return clean;
}

/**
 * Quy đổi kỳ báo cáo thành tháng snapshot đại diện (e.g. Q1.2026 -> T3.2026)
 */
function pgReport_getSnapshotMonthForPeriod(period) {
  if (!period) return '';
  var clean = period.toString().trim().toUpperCase();
  var matchQ = clean.match(/^[qQ](0?[1-4])\.(\d{4})$/);
  if (matchQ) {
    var quarter = parseInt(matchQ[1], 10);
    var year = matchQ[2];
    var month = quarter * 3;
    return 'T' + month + '.' + year;
  }
  return pgReport_canonicalizeMonth(clean);
}


/**
 * Kiểm tra xem kỳ lương (đã chuẩn hóa) có lớn hơn hoặc bằng T6.2026 hay không
 */
function pgReport_isFromJune2026(canonicalThang) {
  var parts = canonicalThang.split('.');
  if (parts.length !== 2) return false;
  var month = parseInt(parts[0].substring(1), 10);
  var year = parseInt(parts[1], 10);
  
  if (year > 2026) {
    return true;
  } else if (year === 2026) {
    return month >= 6;
  }
  return false;
}

/**
 * Chuẩn hóa tên khối đầy đủ sang mã viết tắt 3 chữ cái tương thích với hệ thống cũ
 */
function pgReport_abbreviateKhoi(khoi) {
  if (!khoi) return "";
  var k = String(khoi).trim().toUpperCase();
  if (k.indexOf('ADMICRO') !== -1 || k.indexOf('ADM') !== -1) return 'ADM';
  if (k.indexOf('KENH14') !== -1 || k.indexOf('K14') !== -1) return 'K14';
  if (k.indexOf('CAFEF') !== -1 || k.indexOf('CFF') !== -1) return 'CFF';
  if (k.indexOf('SOKHOI') !== -1 || k.indexOf('KNS') !== -1) return 'KNS';
  if (k === 'SUPPORT') return 'SUP';
  return k;
}

/**
 * Lấy danh sách nhân viên snapshot chi tiết từ Backend API
 */
function getSnapshotEmployeesDetailFromAPI(strThang, bypassCache) {
  var canonicalThang = pgReport_canonicalizeMonth(strThang);
  var apiKey = API_CONFIG.getApiKey();
  if (!apiKey) {
    throw new Error("Lỗi cấu hình hệ thống: Thiếu API Key (INTERNAL_API_KEY).");
  }

  var url = API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.EMPLOYEES_DETAIL + '?thang=' + encodeURIComponent(canonicalThang);
  if (bypassCache) {
    url += '&bypassCache=true';
  }

  var options = {
    method: 'get',
    headers: {
      'x-api-key': apiKey
    },
    validateHttpsCertificates: false,
    muteHttpExceptions: true
  };

  var response;
  try {
    console.log("[DEBUG] Fetching employees detail API from:", url);
    response = UrlFetchApp.fetch(url, options);
  } catch (err) {
    throw new Error("Lỗi kết nối API Backend: " + err.message);
  }

  var responseCode = response.getResponseCode();
  var responseText = response.getContentText();

  if (responseCode !== 200) {
    throw new Error("Lỗi phản hồi từ API Backend (HTTP " + responseCode + "): " + responseText);
  }

  var result;
  try {
    result = JSON.parse(responseText);
  } catch (err) {
    throw new Error("Lỗi hệ thống: Không thể phân tích phản hồi JSON từ API Backend.");
  }

  if (!result || !result.data || !Array.isArray(result.data)) {
    throw new Error("Lỗi dữ liệu API Backend: Định dạng phản hồi không hợp lệ.");
  }

  return result.data;
}

/**
 * Lấy danh sách nhân viên snapshot chi tiết và map sang mảng 15 cột cũ.
 * Hỗ trợ ScriptCache (TTL 600s) với xử lý try-catch an toàn dung lượng cache.
 */
function getSnapshotEmployeesDetail(strThang, bypassCache) {
  var canonicalThang = pgReport_canonicalizeMonth(strThang);
  
  var cacheKey = "snapshot_emp_detail_v2_" + canonicalThang;
  var cache = CacheService.getScriptCache();
  var cachedData = null;

  if (!bypassCache) {
    try {
      cachedData = cache.get(cacheKey);
    } catch (e) {
      console.log("[WARNING] Lỗi đọc cache: " + e.message);
    }
  }

  if (cachedData) {
    try {
      console.log("[DEBUG] Cache hit for key:", cacheKey);
      return JSON.parse(cachedData);
    } catch (e) {
      console.log("[WARNING] Lỗi parse cache JSON: " + e.message);
    }
  }

  var rawData = [];
  var overrideProp = PropertiesService.getScriptProperties().getProperty('EMERGENCY_OVERRIDE_SNAPSHOT');
  if (overrideProp === 'true' || !pgReport_isFromJune2026(canonicalThang)) {
    console.log("[INFO] Month < T6.2026 or EMERGENCY_OVERRIDE_SNAPSHOT active. Fallback to old Sheets for month:", canonicalThang);
    rawData = getSnapshotEmployeesDetailOldSheets(canonicalThang);
  } else {
    try {
      var apiData = getSnapshotEmployeesDetailFromAPI(canonicalThang, bypassCache);
      if (apiData && apiData.length > 0) {
        // Mapping 12 fields to 15 columns
        rawData = apiData.map(function(e) {
          var targetCC = parseFloat(e.luong_target_cc) || 0;
          var targetGT = parseFloat(e.luong_target_gt) || 0;
          var luongTarget = targetCC > 0 ? targetCC : targetGT;

          var row = [];
          row[0] = ""; // ID
          row[1] = e.thang || canonicalThang; // Tháng
          row[2] = pgReport_abbreviateKhoi(e.khoi); // Khối
          row[3] = e.phong_ban || ""; // Phòng ban
          row[4] = e.nhom_team || ""; // Nhóm/Team
          row[5] = e.line_nhan_su || ""; // Line nhân sự
          row[6] = e.ma_nhan_su || ""; // Mã nhân sự
          row[7] = e.ho_va_ten || ""; // Họ và tên
          row[8] = luongTarget; // Lương target
          row[9] = e.bu || ""; // BU
          row[10] = e.bo_phan || ""; // Bộ phận
          row[11] = ""; // Khu vực
          row[12] = ""; // Lương BHXH
          row[13] = ""; // update
          row[14] = ""; // Loại hợp đồng
          return row;
        });
      } else {
        console.log("[WARNING] API returned empty data. Fallback to old Sheets.");
        rawData = getSnapshotEmployeesDetailOldSheets(canonicalThang);
      }
    } catch (err) {
      console.log("[ERROR] API Error: " + err.message + ". Fallback to old Sheets.");
      rawData = getSnapshotEmployeesDetailOldSheets(canonicalThang);
    }
  }

  // Lưu vào cache 10 phút (600 giây) với xử lý try-catch an toàn chống quá giới hạn 100KB
  if (rawData && rawData.length > 0) {
    try {
      var serializedData = JSON.stringify(rawData);
      if (serializedData.length < 100 * 1024) {
        cache.put(cacheKey, serializedData, 600);
        console.log("[DEBUG] Đã lưu cache thành công cho key: " + cacheKey);
      } else {
        console.log("[WARNING] Dữ liệu snapshot vượt quá giới hạn 100KB của CacheService. Bỏ qua ghi cache.");
      }
    } catch (e) {
      console.log("[WARNING] Lỗi ghi cache: " + e.message);
    }
  }

  return rawData;
}

/**
 * Đọc dữ liệu nhân sự từ Google Sheets cũ (Dành cho kỳ lương < T6.2026 hoặc fallback)
 * Thêm kiểm tra an toàn đối tượng LibLink.
 */
function getSnapshotEmployeesDetailOldSheets(canonicalThang) {
  var parts = canonicalThang.split('.');
  if (parts.length !== 2) return [];
  var year = parts[1];
  var dataTeamTheoThang = [];

  // Kiểm tra an toàn sự tồn tại của LibLink và idsDataNhanSuTheoThangFileA
  if (typeof LibLink === 'undefined') {
    console.log("[WARNING] Thư viện LibLink không tồn tại trong hệ thống. Không thể chạy fallback.");
    return [];
  }
  
  var targetFileA = LibLink.idsDataNhanSuTheoThangFileA || LibLink.idsDataThangFileA;
  if (!targetFileA) {
    console.log("[WARNING] idsDataNhanSuTheoThangFileA không được định nghĩa trong LibLink. Không thể chạy fallback.");
    return [];
  }

  if (targetFileA[year]) {
    try {
      var spreadsheet = SpreadsheetApp.openById(targetFileA[year]);
      ['SheetA', 'SheetB'].forEach(function (sheetName) {
        var sheet = spreadsheet.getSheetByName(sheetName);
        if (sheet) {
          var lastRow = sheet.getLastRow();
          if (lastRow > 1) {
            var data = sheet.getRange(2, 1, lastRow - 1, 15).getValues(); // Đọc 15 cột
            // Lọc theo tháng
            var filtered = data.filter(function(r) {
              return pgReport_canonicalizeMonth(r[1]) === canonicalThang;
            });
            dataTeamTheoThang = dataTeamTheoThang.concat(filtered);
          }
        }
      });
    } catch (e) {
      console.log("[ERROR] getSnapshotEmployeesDetailOldSheets error: " + e.toString());
    }
  }
  return dataTeamTheoThang;
}

/**
 * Hàm kiểm thử nhanh việc fetch snapshot
 */
function test_fetch_snapshot_BaocaoBU() {
  try {
    var result = getSnapshotEmployeesDetail("T6.2026", true);
    Logger.log("Result length: " + result.length);
    if (result.length > 0) {
      Logger.log("Sample row 0: " + JSON.stringify(result[0]));
    }
  } catch (e) {
    Logger.log("Error fetching snapshot: " + e.toString() + "\n" + e.stack);
  }
}

/**
 * Hàm kiểm thử xuất bảng dữ liệu tổng hợp với các cột mới
 */
function test_exportToSpreadsheet_mock() {
  var mockData = [
    {
      id: "MOCK-001",
      kyNT: "T6.2026",
      thangChiTra: "07/2026",
      khoi: "Bizfly Cloud",
      bu: "Bizfly Cloud BU",
      phongBan: "Tech",
      boPhan: "Dev",
      nhomTeam: "Antigravity Team",
      lineNS: "Line A",
      maNV: "102774",
      tenNV: "Nguyễn Văn A",
      luongTarget: 20000000,
      chamJobDuKien: 95,
      hieuSuatThucDat: 98,
      hieuSuatThanhToan: 100
    }
  ];
  
  // URL file Master List của bạn
  var destinationUrl = "https://docs.google.com/spreadsheets/d/1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek/"; 
  try {
    var res = exportToSpreadsheet(destinationUrl, mockData);
    Logger.log("Export test success: " + JSON.stringify(res));
  } catch (e) {
    Logger.log("Export test error: " + e.toString());
  }
}

/**
 * Hàm kiểm thử nhanh helper function getFilteredSheetUrlsFromCached
 */
function test_getFilteredSheetUrlsFromCached() {
  Logger.log('=== TEST 1: Tra cứu mã nhân sự tồn tại trong Cached (106332, 106677) ===');
  var testCriteria1 = [
    { maNV: '106332' },
    { maNV: '106677' }
  ];
  var urls1 = getFilteredSheetUrlsFromCached(testCriteria1);
  Logger.log('Kết quả Test 1: Lọc ra ' + urls1.length + ' URL(s): ' + JSON.stringify(urls1));

  Logger.log('=== TEST 2: Tra cứu mã nhân sự KHÔNG tồn tại trong Cached (000000_NOT_EXIST) ===');
  var testCriteria2 = [{ maNV: '000000_NOT_EXIST' }];
  var urls2 = getFilteredSheetUrlsFromCached(testCriteria2);
  Logger.log('Kết quả Test 2 (Fast Return): Lọc ra ' + urls2.length + ' URL(s): ' + JSON.stringify(urls2));

  Logger.log('=== TEST 3: Không truyền điều kiện lọc Mã NV (Fallback tab List) ===');
  var urls3 = getFilteredSheetUrlsFromCached([]);
  Logger.log('Kết quả Test 3 (Fallback List): Lọc ra ' + urls3.length + ' URL(s).');
}


