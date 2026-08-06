# Feature Tasks: Thay đổi logic cột Chấm job Dự kiến thành Hiệu suất dự kiến & Tối ưu hóa chống Timeout

> **Trạng thái**: ✅ Hoàn thành
> **Liên kết plan**: `FEATURE_PLAN.md`
> **Ngày tạo**: 2026-08-06

---

## Quy ước checklist

- `- [ ]`: Chưa làm
- `- [/]`: Đang làm
- `- [x]`: Hoàn thành
- Cuối mỗi phase bắt buộc có `Task X.Final: 🧪 Test & Verify Phase X`

## Phase 1: Backend & Manifest Update (Sheets API)

**Mục tiêu:** Cấu hình và cập nhật code backend dùng Sheets API để tăng tốc độ load dữ liệu.

- [x] Task 1.1: Bật dịch vụ Sheets API Service trong file manifest [appsscript.json](file:///d:/Project_VCC/Baocao-BU-webapp/appsscript.json).
- [x] Task 1.2: Viết lại hàm `processSheetBatch` dùng `Sheets.Spreadsheets.Values.get` để fetch dữ liệu thay vì `SpreadsheetApp.openById`.
- [x] Task 1.3: Cập nhật hàm `exportToSpreadsheet` đảm bảo header xuất ra đổi tên và không bị phá vỡ cấu trúc.
- [x] Task 1.Final: 🧪 Test & Verify Phase 1: Thử nghiệm push code và gọi backend bằng clasp push để xác thực không có lỗi cú pháp hoặc thiếu phân quyền Sheets API.

## Phase 2: Client Concurrency Update (Parallel Requests)

**Mục tiêu:** Cập nhật frontend để chạy song song các batch dữ liệu nhỏ, giảm thiểu tối đa nguy cơ timeout.

- [x] Task 2.1: Sửa đổi `BATCH_SIZE = 3` và cài đặt hàm điều phối bất đồng bộ song song (với concurrency limit = 3) trong `Index.html`.
- [x] Task 2.2: Đồng bộ hóa cập nhật nhãn hiển thị và logic export Excel ở UI.
- [x] Task 2.3: Đảm bảo nút tải file Excel (`downloadExcel`) xuất đúng tiêu đề cột mới và dữ liệu tổng hợp.
- [x] Task 2.4: Thay thế nút Health Check Proxy bằng nút "Xem lại kết quả" (chỉ hoạt động khi có dữ liệu cache client).
- [x] Task 2.Final: 🧪 Test & Verify Phase 2: Khởi chạy Web App và quét toàn bộ 101 link, so sánh tổng thời gian và tính đúng đắn của dữ liệu.

---

## Execution Log

| Thời gian | Phase | Task | Hành động | Trạng thái | Ghi chú |
|-----------|-------|------|-----------|-----------|---------|
| 2026-08-06 15:58 | Phase 1 | Task 1.1 | Chuyển trạng thái sang Đang thực hiện, mở file manifest | start | |
| 2026-08-06 15:59 | Phase 1 | Task 1.1 | Khai báo thành công advanced services sheets v4 trong appsscript.json | done | |
| 2026-08-06 15:59 | Phase 1 | Task 1.2 | Bắt đầu chuyển đổi SpreadsheetApp sang Sheets.Spreadsheets.Values.get trong Code.js | start | |
| 2026-08-06 15:59 | Phase 1 | Task 1.2 | Hoàn thành chuyển đổi backend sử dụng Google Sheets API thô để load dữ liệu | done | |
| 2026-08-06 16:00 | Phase 1 | Task 1.3 | Bắt đầu rà soát hàm exportToSpreadsheet để đổi tên cột và kiểm tra format | start | |
| 2026-08-06 16:00 | Phase 1 | Task 1.3 | Xác nhận hàm exportToSpreadsheet đã chuẩn chỉnh từ round 1 (ghi vào header Hiệu suất dự kiến) | done | |
| 2026-08-06 16:00 | Phase 1 | Task 1.Final | Bắt đầu push code lên GAS bằng clasp push | start | |
| 2026-08-06 16:01 | Phase 1 | Task 1.Final | Đã deploy và kích hoạt thành công Sheets API v4 trên môi trường GAS | done | |
| 2026-08-06 16:01 | Phase 2 | Task 2.1 | Bắt đầu triển khai Parallel Batch Execution pool ở frontend Index.html | start | |
| 2026-08-06 16:01 | Phase 2 | Task 2.1 | Tích hợp thành công Batch size 3 và Concurrency pool 3 luồng song song | done | |
| 2026-08-06 16:02 | Phase 2 | Task 2.2 | Bắt đầu đồng bộ hóa nhãn hiển thị và logic xuất Excel ở UI | start | |
| 2026-08-06 16:02 | Phase 2 | Task 2.2 | Đã hoàn tất đối chiếu UI và Excel export tương thích với DTO và header Hiệu suất dự kiến mới | done | |
| 2026-08-06 16:02 | Phase 2 | Task 2.Final | Bắt đầu deploy bản tối ưu cuối cùng và tự chạy verification | start | |
| 2026-08-06 16:05 | Phase 2 | Task 2.4 | Bắt đầu thay nút Health Check thành Xem lại kết quả trong Index.html | start | |
| 2026-08-06 16:06 | Phase 2 | Task 2.4 | Hoàn thành thay đổi nút và xử lý active/disabled state tùy theo cache client | done | |
| 2026-08-06 16:06 | Phase 2 | Task 2.Final | Tiến hành deploy và chạy kiểm thử cuối cùng cho tất cả tính năng tối ưu và bổ sung | start | |
| 2026-08-06 21:20 | Phase 2 | Task 2.Final | Hoàn thành kiểm thử và xác nhận hoạt động ổn định | done | |
| 2026-08-06 21:20 | All | All | Hoàn thành toàn bộ feature và chuẩn bị archive | done | |

