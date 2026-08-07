# Feature Tasks: Lọc Sheet URL theo Tab Cached Trước Khi Quét Dữ Liệu Chi Tiết

> **Trạng thái**: ✅ Hoàn thành
> **Liên kết plan**: `FEATURE_PLAN.md`
> **Ngày tạo**: 2026-08-07

---

## Quy ước checklist

- `- [ ]`: Chưa làm
- `- [/]`: Đang làm
- `- [x]`: Hoàn thành
- Cuối mỗi phase bắt buộc có `Task X.Final: 🧪 Test & Verify Phase X`

## Phase 1: Xây dựng helper tra cứu danh sách URLs từ tab Cached

**Mục tiêu:** Viết hàm tra cứu danh sách Mã nhân sự đầu vào đối chiếu với tab `Cached` của Master Sheet để trả về đúng danh sách URLs/Spreadsheet IDs liên quan.

- [x] Task 1.1: Viết helper function `getFilteredSheetUrlsFromCached(targetCriteria)` trong `Code.js` đọc dữ liệu tab `Cached` của Master Sheet (`1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`).
- [x] Task 1.2: Thêm logic map mã NV (Cột D) sang URL (Cột C) / Spreadsheet ID (Cột B), hỗ trợ case-insensitive trim và loại bỏ trùng lặp URL.
- [x] Task 1.3: Thêm cơ chế fallback an toàn: Nếu `targetCriteria` rỗng hoặc tab `Cached` không tồn tại/không có dữ liệu, trả về danh sách đầy đủ từ `getSheetUrlsFromMasterList()`.
- [x] Task 1.Final: 🧪 Test & Verify Phase 1 (Viết hàm test chạy thử `Logger.log` kiểm tra danh sách URL lọc ra từ mã NV mẫu).

## Phase 2: Tích hợp vào luồng xử lý truy vấn và kiểm thử Web App

**Mục tiêu:** Thay thế luồng gọi lấy tất cả URLs bằng luồngURLs đã được lọc trước khi truyền vào `processSheetBatch`.

- [x] Task 2.1: Cập nhật endpoint API backend xử lý request tổng hợp dữ liệu lương/hiệu suất trong `Code.js` để gọi `getFilteredSheetUrlsFromCached(targetCriteria)` trước khi chia batch.
- [x] Task 2.2: Kiểm tra log execution xem số lượng sheet được mở có giảm đúng theo danh sách mã NV hay không.
- [x] Task 2.Final: 🧪 Test & Verify Phase 2 (Thử nghiệm tra cứu trực tiếp từ giao diện `Index.html` và đo đạc thời gian phản hồi).

---

## Execution Log

| Thời gian | Phase | Task | Hành động | Trạng thái | Ghi chú |
|-----------|-------|------|-----------|-----------|---------|
| 2026-08-07 14:48 | Phase 1 | Task 1.1 | Khởi tạo checklist | pending | - |
| 2026-08-07 14:52 | Phase 1 | Task 1.1 | Bắt đầu viết helper function getFilteredSheetUrlsFromCached | start | - |
| 2026-08-07 14:53 | Phase 1 | Task 1.Final | Hoàn thành Phase 1 helper & test_getFilteredSheetUrlsFromCached, đã clasp push thành công | done | - |
| 2026-08-07 14:53 | Phase 2 | Task 2.1 | Cập nhật hàm lọc URLs trước khi chia batch trên client Index.html / backend Code.js | start | - |
| 2026-08-07 14:54 | Phase 2 | Task 2.Final | Đã tích hợp thành công lọc URLs từ tab Cached trên Web App client, push code clasp thành công | done | - |

