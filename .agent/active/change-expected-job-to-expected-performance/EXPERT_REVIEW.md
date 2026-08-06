---
source: feature-review
feature: change-expected-job-to-expected-performance
round: 2
timestamp: 2026-08-06T15:57:00Z
verdict: ✅ ĐỒNG Ý
---

# Expert Review: change-expected-job-to-expected-performance (Tối ưu hóa hiệu năng)

## Findings

### FR-03: Cần khai báo "sheets" service trong appsscript.json
- **Severity**: High
- **Confidence**: High
- **Issue**: Google Sheets API không thể gọi trực tiếp qua biến toàn cục `Sheets` nếu không được bật trong manifest.
- **Evidence**: File `appsscript.json` hiện tại chưa có mục `services` để cấu hình API này.
- **Impact**: Backend sẽ crash ngay lập tức với lỗi `ReferenceError: "Sheets" is not defined` khi thực hiện quét.
- **Required Fix**: Thêm khai báo `"services": [{"name": "sheets", "version": "v4", "serviceId": "sheets"}]` trong `appsscript.json`.

### FR-04: Xử lý dữ liệu thô từ Sheets API
- **Severity**: Medium
- **Confidence**: High
- **Issue**: Khác với `SpreadsheetApp` trả về định dạng hiển thị hoặc kiểu số tự động, Sheets API `Values.get` trả về dữ liệu thô dạng string.
- **Evidence**: Các ô trống có thể không có phần tử hoặc trả về `""`.
- **Impact**: Hàm `safeParseNumber` đã thiết kế ở round trước sẽ giúp bao phủ vấn đề này, nhưng cần kiểm tra cẩn thận việc cắt mảng và so khớp header bằng chuỗi thô.
- **Required Fix**: Triển khai logic ép kiểu string & chuẩn hóa chặt chẽ khi so khớp header cột.

## Khuyến nghị không chặn rollout
- Đảm bảo giới hạn luồng song song (Concurrency limit) ở mức `3` ở Client để tránh gặp lỗi Google Quota Limit (429).
