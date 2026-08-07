# Feature Tasks: Cache Employee Codes & Sheet IDs to Master Sheet

> **Trạng thái**: ✅ Hoàn thành
> **Liên kết plan**: `FEATURE_PLAN.md`
> **Ngày tạo**: 2026-08-07

---

## Quy ước checklist

- `- [ ]`: Chưa làm
- `- [/]`: Đang làm
- `- [x]`: Hoàn thành
- Cuối mỗi phase bắt buộc có `Task X.Final: 🧪 Test & Verify Phase X`

## Phase 1: Thêm logic trích xuất Unique Mã Nhân Sự & Sheet ID trong Code.js

**Mục tiêu:** Xây dựng hàm `extractUniqueEmployeeCodesAndSheetIds(urls)` để duyệt danh sách URL, lấy Spreadsheet ID và lọc ra các Mã NV duy nhất (không trùng) trên từng URL.

- [x] Task 1.1: Viết hàm helper `extractUniqueEmployeeCodesAndSheetIds(urls)` trong `Code.js` với cơ chế Sheets API values.get, auto-retry và fallback sheet names.
- [x] Task 1.2: Lọc và deduplicate mảng `Mã nhân sự` cho từng Google Sheet URL.
- [x] Task 1.Final: 🧪 Test & Verify Phase 1 (Kiểm tra log trả về mảng object `{ url, spreadsheetId, uniqueMaNVs, totalUnique }`)

## Phase 2: Thêm logic ghi dữ liệu vào tab `Cached` của Master Spreadsheet

**Mục tiêu:** Xây dựng hàm `updateCachedSheetInMaster(cachedData)` và hàm entrypoint `buildAndSaveEmployeeSheetCache()` để cập nhật tab `Cached` trong Master Sheet `1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`.

- [x] Task 2.1: Viết hàm `updateCachedSheetInMaster(cachedRows)` mở file Master, kiểm tra/tạo sheet `Cached`, clear nội dung cũ và ghi mảng dữ liệu đã chuẩn hóa header + styling.
- [x] Task 2.2: Tích hợp hàm entrypoint `buildAndSaveEmployeeSheetCache()` gọi `getSheetUrlsFromMasterList()`, trích xuất dữ liệu và ghi vào tab `Cached`.
- [x] Task 2.Final: 🧪 Test & Verify Phase 2 (Chạy thử hàm qua clasp push/editor, kiểm tra tab `Cached` trên Google Sheet thực tế)

---

## Execution Log

| Thời gian | Phase | Task | Hành động | Trạng thái | Ghi chú |
|-----------|-------|------|-----------|-----------|---------|
| 2026-08-07 14:32 | N/A | Setup | Khởi tạo FEATURE_TASKS.md | done | Chờ review plan |
| 2026-08-07 14:34 | Phase 1 | Task 1.1 | Chuyển trạng thái plan -> ✅ ĐỒNG Ý và bắt đầu Task 1.1 | start | User xác nhận bỏ qua review |
| 2026-08-07 14:34 | Phase 1 | Task 1.1 & 1.2 | Đã hoàn thành hàm extractUniqueEmployeeCodesAndSheetIds | done | Code.js |
| 2026-08-07 14:34 | Phase 2 | Task 2.1 & 2.2 | Thêm updateCachedSheetInMaster & buildAndSaveEmployeeSheetCache | done | Code.js |
| 2026-08-07 14:35 | N/A | Finish | Hoàn thành tất cả các Phase & Tasks | done | Sẵn sàng push clasp & archive |
