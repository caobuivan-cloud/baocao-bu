# Changelog BE - Báo cáo BU WebApp

> Phạm vi: Backend, API, service, worker, integration, auth logic, validation phía server
> Format: [Conventional Commits](https://www.conventionalcommits.org/)
> Ngôn ngữ: Tiếng Việt

---

## 2026-08-06

### feat: tích hợp đồng bộ và ánh xạ thông tin nhân sự từ bản snapshot theo tháng/quý
- Thêm cấu hình API_CONFIG và các hàm helper chuẩn hóa định dạng tháng `pgReport_canonicalizeMonth`, `pgReport_isFromJune2026`, `pgReport_abbreviateKhoi`.
- Triển khai logic API Fetch snapshot nhân sự từ Backend API (`getSnapshotEmployeesDetail`, `getSnapshotEmployeesDetailFromAPI`) kết hợp bọc `try-catch` an toàn chống lỗi giới hạn dung lượng cache 100KB của CacheService.
- Xây dựng fallback an toàn đọc snapshot từ Google Sheets lịch sử qua thư viện `LibLink` (`getSnapshotEmployeesDetailOldSheets`).
- Cập nhật hàm `processSheetBatch` để tự động nạp snapshot theo kỳ nghiệm thu (Month/Quarter) và gắn thêm 5 cột cơ cấu tổ chức mới (`bu`, `phongBan`, `boPhan`, `nhomTeam`, `lineNS`) cho từng dòng dữ liệu đầu ra.
- Nâng cấp hàm `exportToSpreadsheet` để hỗ trợ ghi nhận và xuất bản 5 cột đơn vị mới ra file Google Sheet kết quả.
- Files: [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js), [appsscript.json](file:///d:/Project_VCC/Baocao-BU-webapp/appsscript.json)

---

*Cập nhật tự động bởi update-docs*
