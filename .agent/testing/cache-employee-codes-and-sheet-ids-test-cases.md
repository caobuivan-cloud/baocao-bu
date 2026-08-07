# Test Cases: Cache Employee Codes & Sheet IDs & Actual Achieved Performance Column

> Slug: `cache-employee-codes-and-sheet-ids` & `add-actual-achieved-performance-column`  
> Ngôn ngữ: Tiếng Việt  
> Ngày tạo: 2026-08-07  

---

## 1. Scope & Objective

Kiểm thử tự động & thủ công đối với:
1. Logic server-side Google Apps Script `buildAndSaveEmployeeSheetCache()`: quét danh sách URL từ tab `List`, trích xuất mã NV unique per URL kèm Sheet ID, xóa dữ liệu cũ và ghi mới vào tab `Cached` của Master Spreadsheet `1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`.
2. Logic tính toán `Hiệu suất thực đạt` từ 5 cột thực tế (`chấm job`, `nhuận`, `okr`, `chỉ tiêu ds`, `dự án`) và đồng bộ hiển thị trên Web UI, file CSV, file Google Sheet xuất ra.

---

## 2. Happy Path Test Cases

### TC-HAPPY-01: Quét và Cache Mã Nhân Sự Unique per URL vào Master Spreadsheet
- **Mục tiêu**: Kiểm tra hàm `buildAndSaveEmployeeSheetCache()` quét đúng danh sách URL ở tab `List` và lưu thành công mảng kết quả vào tab `Cached`.
- **Đầu vào**: Mảng URL trong tab `List` của Master Spreadsheet (`1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`).
- **Các bước thực hiện**:
  1. Chạy hàm `buildAndSaveEmployeeSheetCache()` trực tiếp trong Apps Script Editor hoặc qua console execution.
  2. Mở Master Spreadsheet và kiểm tra tab `Cached`.
- **Kỳ vọng**:
  - Tab `Cached` tự động được tạo nếu chưa tồn tại.
  - Header tiêu chuẩn gồm: `STT`, `Spreadsheet ID`, `URL Google Sheet`, `Mã nhân sự (Unique)`, `Thời gian cache`.
  - Không có mã NV bị trùng lặp trên cùng 1 URL.
  - Trả về object kết quả chứa `totalUrls`, `successUrls`, `totalRows`.

### TC-HAPPY-02: Tính Toán Cột Hiệu Suất Thực Đạt
- **Mục tiêu**: Đảm bảo 5 cột thành phần thực tế được tính tổng chính xác thành `Hiệu suất thực đạt`.
- **Đầu vào**: Row dữ liệu từ sheet `CauTrucLuong` chứa giá trị: Chấm job (`10.000.000`), Nhuận (`2.000.000`), OKR (`1.000.000`), Chỉ tiêu DS (`3.000.000`), Dự án (`4.000.000`).
- **Kỳ vọng**: `hieuSuatThucDat` = `20.000.000`.

### TC-HAPPY-03: Hiển Thị & Tải Excel/CSV Cột Hiệu Suất Thực Đạt
- **Mục tiêu**: Đảm bảo cột `Hiệu suất thực đạt` xuất hiện trên UI modal, CSV export và Google Sheet export.
- **Kỳ vọng**:
  - Giao diện modal hiển thị cột tiêu đề "Hiệu suất thực đạt" màu xanh cyan (`#38bdf8`).
  - Tỷ lệ % được tính theo công thức `(Hiệu suất thực đạt / Hiệu suất dự kiến) * 100`.
  - Export CSV và Export Google Sheet chứa đúng cột `Hiệu suất thực đạt`.

---

## 3. Edge Cases & Error Handling

### TC-EDGE-01: Sheet URL Thiếu Tab `CauTrucLuong` hoặc Tên Khác
- **Mục tiêu**: Kiểm tra cơ chế Fallback Sheet Name.
- **Đầu vào**: Google Sheet URL có tên tab là `cautrucluong`, `CAUTRUCLUONG` hoặc `Cau truc luong`.
- **Kỳ vọng**: Hàm `extractUniqueEmployeeCodesAndSheetIds` tìm thấy sheet fallback thành công mà không gây lỗi crash batch processing.

### TC-EDGE-02: Giới Hạn Quota API & Auto-Retry
- **Mục tiêu**: Kiểm tra Auto-Retry 3 lần khi bị dính lỗi rate limit từ `Sheets.Spreadsheets.Values.get`.
- **Kỳ vọng**: Script tự động `Utilities.sleep(1000)` và retry thành công.

---

## 4. Manual Verification Steps

1. Mở Apps Script Project, chọn hàm `buildAndSaveEmployeeSheetCache` và bấm **Run**.
2. Kiểm tra log output xác nhận log `[BUILD CACHE SUCCESS]`.
3. Mở Master Sheet [1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek](https://docs.google.com/spreadsheets/d/1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek/) tab `Cached` để xác minh dữ liệu đã được lấp đầy.
