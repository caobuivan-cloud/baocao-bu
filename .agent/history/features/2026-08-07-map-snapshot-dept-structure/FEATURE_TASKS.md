# Feature Tasks: Ánh xạ cơ cấu tổ chức từ Snapshot cho cả Tháng và Quý trong Báo cáo BU

> **Trạng thái**: ✅ Hoàn thành
> **Liên kết plan**: `FEATURE_PLAN.md`
> **Ngày tạo**: 2026-08-06

---

## Quy ước checklist

- `- [ ]`: Chưa làm
- `- [/]`: Đang làm
- `- [x]`: Hoàn thành
- Cuối mỗi phase bắt buộc có `Task X.Final: 🧪 Test & Verify Phase X`

## Phase 1: Tạo hàm helper và tái cấu trúc thành 2 bước quét tách biệt

**Mục tiêu:** Tách rời quy trình quét dữ liệu thu nhập và mapping snapshot nhân sự để tối ưu hóa hiệu năng, tránh dính giới hạn Google API và timeout.

- [x] Task 1.1: Tạo hàm `pgReport_getSnapshotMonthForPeriod(period)` trong `Code.js`.
- [x] Task 1.2: Định nghĩa hàm backend `mapSnapshotsToResults(results)` trong `Code.js` để nạp snapshot và mapping tập trung một lần duy nhất cho toàn bộ kết quả.
- [x] Task 1.3: Cấu trúc lại hàm `processSheetBatch` trong `Code.js` để loại bỏ hoàn toàn việc nạp snapshot và mapping trong lúc quét.
- [x] Task 1.4: Cập nhật frontend `Index.html` tại hàm `finishScan` để gọi bước `mapSnapshotsToResults` trước khi hiển thị kết quả.
- [x] Task 1.Final: 🧪 Test & Verify Phase 1 (Bắt buộc)
  - Thực hiện chạy quét dữ liệu với kỳ Quý `Q1.2026` xem thông tin cơ cấu tổ chức (BU, phòng ban, bộ phận, team nhóm, line nhân sự) có được gán thành công vào kết quả tổng hợp hay không, và kiểm tra tốc độ thực thi.

---

## Execution Log

| Thời gian | Phase | Task | Hành động | Trạng thái | Ghi chú |
|-----------|-------|------|-----------|-----------|---------|
| [2026-08-06 21:35] | Phase 1 | Khởi tạo | Tạo kế hoạch và danh sách task cho dự án Baocao-BU-webapp | done | |
| [2026-08-06 21:49] | Phase 1 | Task 1.1 | Đã định nghĩa hàm `pgReport_getSnapshotMonthForPeriod` trong `Code.js` | done | |
| [2026-08-06 22:55] | Phase 1 | Khởi tạo | Cập nhật kế hoạch tách thành 2 bước (Quét lương -> Mapping snapshot tập trung) | done | |
| [2026-08-06 22:56] | Phase 1 | Tasks 1.2-1.4 | Thực hiện viết backend `mapSnapshotsToResults`, cấu trúc lại `processSheetBatch` và tích hợp frontend `Index.html` | done | Triển khai hoàn tất |
| [2026-08-06 22:57] | Phase 1 | Task 1.Final | Bắt đầu kiểm thử liên thông 2 bước | start | |
| [2026-08-06 23:05] | Phase 1 | Task 1.Final | Bổ sung hiển thị 5 cột cơ cấu tổ chức trên UI & file Excel, hoàn tất kiểm thử | done | Chạy nhanh, map đúng BU/PhongBan/BoPhan/NhomTeam/LineNS |


