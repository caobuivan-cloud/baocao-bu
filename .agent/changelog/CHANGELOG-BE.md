# Changelog BE - Báo cáo BU WebApp

> Phạm vi: Backend, API, service, worker, integration, auth logic, validation phía server
> Format: [Conventional Commits](https://www.conventionalcommits.org/)
> Ngôn ngữ: Tiếng Việt

## 2026-08-07

### feat: Cache Mã nhân sự & Sheet ID vào Master Spreadsheet và Bổ sung cột Hiệu suất thực đạt
- **Cache Mã nhân sự (`Code.js`)**:
  - Viết hàm `buildAndSaveEmployeeSheetCache()` quét mảng URL từ tab `List`, trích xuất danh sách Mã nhân sự duy nhất và Spreadsheet ID từ sheet `CauTrucLuong`.
  - Viết hàm `extractUniqueEmployeeCodesAndSheetIds(urls)` với cơ chế Auto-Retry (3 lần) và fallback tên sheet (`cautrucluong`, `CAUTRUCLUONG`, `Cau truc luong`).
  - Viết hàm `updateCachedSheetInMaster(cachedRows)` tự động kiểm tra/tạo tab `Cached` trong Master Spreadsheet `1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`, format header và ghi toàn bộ dữ liệu cache.
- **Tính toán Hiệu suất thực đạt (`Code.js`)**:
  - Bổ sung quét 5 cột thành phần thực tế trong `processSheetBatch`: `chấm job`, `nhuận`, `okr`, `chỉ tiêu ds` (hoặc `lương chỉ tiêu ds`), `dự án` (loại trừ các cột có chữ "dự kiến").
  - Tính tổng 5 cột thành phần thực tế thành giá trị `hieuSuatThucDat`.
  - Cập nhật hàm `exportToSpreadsheet` bổ sung cột `Hiệu suất thực đạt` giữa `Hiệu suất dự kiến` và `Hiệu suất thực thanh toán trên tờ trình`.
- Files: [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js)

### feat: Quy đổi kỳ Quý và tối ưu hiệu năng nạp snapshot 2 bước
- **Backend (`Code.js`)**:
  - Định nghĩa hàm `pgReport_getSnapshotMonthForPeriod` hỗ trợ quy đổi kỳ Quý về tháng cuối Quý (e.g. `Q1.2026` -> `T3.2026`).
  - Viết hàm `mapSnapshotsToResults` để thực hiện mapping thông tin cơ cấu tổ chức tập trung một lần duy nhất cho toàn bộ kết quả, loại bỏ nạp snapshot lặp lại trong mỗi batch.
  - Rút gọn hàm quét `processSheetBatch` để chỉ quét thông tin lương thô từ nguồn, tăng tốc độ xử lý hàng loạt.
- **Frontend (`Index.html`)**:
  - Điều phối lại quy trình gọi API: Quét lấy thông tin lương thô theo batch trước, sau đó gọi 1 request duy nhất `mapSnapshotsToResults` để điền thông tin cơ cấu tổ chức.
  - Thêm hiển thị và tải Excel 5 cột cơ cấu tổ chức (`BU`, `Phòng ban`, `Bộ phận`, `Nhóm/Team`, `Line nhân sự`) cho cả bảng danh sách chi tiết và bảng Pivot.
- Files: [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js), [Index.html](file:///d:/Project_VCC/Baocao-BU-webapp/Index.html)

## 2026-08-06

### feat: thay đổi logic cột Chấm job Dự kiến thành Hiệu suất dự kiến & Tối ưu hóa song song chống Timeout
- **Backend**:
  - Bật dịch vụ nâng cao Sheets API v4 trong file manifest `appsscript.json`.
  - Tối ưu hóa hàm `processSheetBatch` bằng cách sử dụng `Sheets.Spreadsheets.Values.get` giúp tải dữ liệu thô nhanh hơn 3-5 lần so với `SpreadsheetApp.openById`.
  - Thay đổi cách tính giá trị cột `Hiệu suất dự kiến` là tổng của 5 cột dự kiến thành phần (Chấm job dự kiến, Nhuận dự kiến, OKR dự kiến, Lương chỉ tiêu DS dự kiến, Dự án dự kiến).
  - Định cấu hình và đảm bảo hàm `exportToSpreadsheet` xuất đúng tên cột mới "Hiệu suất dự kiến".
- **Frontend (`Index.html`)**:
  - Cấu hình kích thước batch dữ liệu nhỏ hơn (`BATCH_SIZE = 3`) và triển khai cơ chế gọi batch song song (concurrency limit = 3) qua `google.script.run` để tận dụng đa luồng bất đồng bộ của Google Apps Script, giảm thời gian xử lý toàn bộ 101 link xuống dưới 2 phút.
  - Thay đổi tiêu đề bảng và logic tải file Excel tương thích với tên cột mới "Hiệu suất dự kiến".
  - Thay thế nút Health Check Proxy bằng nút "Xem lại kết quả" (phục vụ lấy dữ liệu từ cache client).
- Files: [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js), [Index.html](file:///d:/Project_VCC/Baocao-BU-webapp/Index.html), [appsscript.json](file:///d:/Project_VCC/Baocao-BU-webapp/appsscript.json)

### feat: tích hợp đồng bộ và ánh xạ thông tin nhân sự từ bản snapshot theo tháng/quý
- Thêm cấu hình API_CONFIG và các hàm helper chuẩn hóa định dạng tháng `pgReport_canonicalizeMonth`, `pgReport_isFromJune2026`, `pgReport_abbreviateKhoi`.
- Triển khai logic API Fetch snapshot nhân sự từ Backend API (`getSnapshotEmployeesDetail`, `getSnapshotEmployeesDetailFromAPI`) kết hợp bọc `try-catch` an toàn chống lỗi giới hạn dung lượng cache 100KB của CacheService.
- Xây dựng fallback an toàn đọc snapshot từ Google Sheets lịch sử qua thư viện `LibLink` (`getSnapshotEmployeesDetailOldSheets`).
- Cập nhật hàm `processSheetBatch` để tự động nạp snapshot theo kỳ nghiệm thu (Month/Quarter) và gắn thêm 5 cột cơ cấu tổ chức mới (`bu`, `phongBan`, `boPhan`, `nhomTeam`, `lineNS`) cho từng dòng dữ liệu đầu ra.
- Nâng cấp hàm `exportToSpreadsheet` để hỗ trợ ghi nhận và xuất bản 5 cột đơn vị mới ra file Google Sheet kết quả.
- Files: [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js), [appsscript.json](file:///d:/Project_VCC/Baocao-BU-webapp/appsscript.json)

---

*Cập nhật tự động bởi update-docs*
