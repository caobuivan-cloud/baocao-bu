# Feature Tasks: Hiệu suất thực đạt & Cập nhật Tỷ lệ %

> **Trạng thái**: ✅ Hoàn thành
> **Liên kết plan**: `FEATURE_PLAN.md`
> **Ngày tạo**: 2026-08-07

---

## Quy ước checklist

- `- [ ]`: Chưa làm
- `- [/]`: Đang làm
- `- [x]`: Hoàn thành
- Cuối mỗi phase bắt buộc có `Task X.Final: 🧪 Test & Verify Phase X`

## Phase 1: Backend Data Extraction & Aggregation Logic

**Mục tiêu:** Parse 5 cột thực tế trong mảng tiêu đề và tính tổng thành `hieuSuatThucDat` trong `Code.js`.

- [x] Task 1.1: Khai báo và xác định index của 5 cột thực tế (`chamJobThucDat`, `nhuanThucDat`, `okrThucDat`, `luongChiTieuDsThucDat`, `duAnThucDat`) trong `Code.js` (Match exact tên cột, chấp nhận "Chỉ tiêu DS" hoặc "Lương chỉ tiêu DS" không có đuôi "dự kiến" - EFR-02).
- [x] Task 1.2: Tính tổng 5 cột thực tế thành `hieuSuatThucDatVal` và bổ sung trường `hieuSuatThucDat` vào object `results`.
- [x] Task 1.3: Cập nhật hàm `exportToSpreadsheet` bổ sung cột "Hiệu suất thực đạt" vào `headers` và `rows` (EFR-01).
- [x] Task 1.Final: 🧪 Test & Verify Phase 1 (Bắt buộc)

## Phase 2: Frontend UI, Pivot Table & Excel Export

**Mục tiêu:** Hiển thị cột Hiệu suất thực đạt, cập nhật công thức Tỷ lệ % trên Web App, Bảng Pivot và Excel Download trong `Index.html`.

- [x] Task 2.1: Cập nhật header, row rendering và `colspan="16"` khi empty state trong `renderResultsModal` để thêm cột "Hiệu suất thực đạt" (FR-02).
- [x] Task 2.2: Cập nhật công thức tính `ratioVal = (item.hieuSuatThucDat / item.chamJobDuKien) * 100` trong Danh sách chi tiết, Bảng Pivot (`getPivotData`), và `downloadExcel`.
- [x] Task 2.3: Thêm cột "Hiệu suất thực đạt" vào file Excel tải về trong hàm `downloadExcel`.
- [x] Task 2.Final: 🧪 Test & Verify Phase 2 (Bắt buộc)

---

## Execution Log

| Thời gian | Phase | Task | Hành động | Trạng thái | Ghi chú |
|-----------|-------|------|-----------|-----------|---------|
| 2026-08-07 14:09 | Phase 1 | Initial | Khởi tạo checklist công việc | ⏳ Chưa bắt đầu | Chờ review plan |
| 2026-08-07 14:14 | Phase 1 | Task 1.1-1.3 | Bắt đầu triển khai Phase 1 backend logic | 🔄 Đang thực hiện | Sửa Code.js |
| 2026-08-07 14:14 | Phase 1 | Task 1.Final | Hoàn tất Phase 1 backend logic | ✅ Hoàn thành | Passed Code.js edits |
| 2026-08-07 14:14 | Phase 2 | Task 2.1-2.3 | Triển khai Phase 2 frontend UI & Excel | 🔄 Đang thực hiện | Sửa Index.html |
| 2026-08-07 14:14 | Phase 2 | Task 2.Final | Hoàn tất toàn bộ feature | ✅ Hoàn thành | Passed UI & Excel edits |
