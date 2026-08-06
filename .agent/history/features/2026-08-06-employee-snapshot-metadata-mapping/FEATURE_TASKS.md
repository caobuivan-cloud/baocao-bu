# Feature Tasks: Ánh xạ Thông tin Nhân sự từ Bản Snapshot

> **Trạng thái**: ✅ Hoàn thành
> **Liên kết plan**: `FEATURE_PLAN.md`
> **Ngày tạo**: 2026-08-06

---

## Quy ước checklist

- `- [ ]`: Chưa làm
- `- [/]`: Đang làm
- `- [x]`: Hoàn thành
- Cuối mỗi phase bắt buộc có `Task X.Final: 🧪 Test & Verify Phase X`

## Phase 1: Tích hợp hàm Helper và API Fetch Snapshot

**Mục tiêu:** Cổng thành công các hàm helper chuẩn hóa định dạng kỳ lương/tháng và các hàm fetch snapshot (API & Sheets fallback) vào `Code.js`.

- [x] Task 1.1: Thêm API_CONFIG và các hàm helper chuẩn hóa tháng `canonicalizeMonth`, `isFromJune2026`, `abbreviateKhoi` vào `Code.js`.
- [x] Task 1.2: Thêm các hàm `getSnapshotEmployeesDetailFromAPI`, `getSnapshotEmployeesDetail` và `getSnapshotEmployeesDetailOldSheets` vào `Code.js`.
- [x] Task 1.3: Thêm bọc `try-catch` an toàn khi gọi `cache.put` và `cache.get`, tránh crash khi JSON snapshot vượt quá giới hạn 100KB của GAS CacheService.
- [x] Task 1.4: Thêm kiểm tra an toàn sự tồn tại của `LibLink` và thuộc tính `idsDataNhanSuTheoThangFileA` trước khi thực hiện fallback lấy dữ liệu từ Sheets cũ.
- [x] Task 1.Final: 🧪 Test & Verify Phase 1 (Chạy hàm test fetch dữ liệu thực tế bằng Apps Script log và kiểm tra ghi cache an toàn).

## Phase 2: Ánh xạ thông tin tổ chức trong processSheetBatch

**Mục tiêu:** Build map thông tin nhân sự và ánh xạ vào dữ liệu đầu ra của `processSheetBatch`.

- [x] Task 2.1: Sửa hàm `processSheetBatch` để lấy danh sách snapshot theo kỳ lương từ `getSnapshotEmployeesDetail` và xây dựng `nhanSuMap` / `nhanSuLatestMap`.
- [x] Task 2.2: Cập nhật vòng lặp xử lý từng record trong `processSheetBatch` để lấy thông tin BU, Phòng ban, Bộ phận, Nhóm/Team, Line NS từ map và gắn vào đối tượng trả về.
- [x] Task 2.Final: 🧪 Test & Verify Phase 2 (Chạy thử `processSheetBatch` với dữ liệu thực và kiểm tra tính đầy đủ của thông tin).

## Phase 3: Đồng bộ đầu ra và giao diện xuất dữ liệu

**Mục tiêu:** Cập nhật hàm ghi sheet xuất bản và đảm bảo tính nhất quán trên giao diện.

- [x] Task 3.1: Cập nhật hàm `exportToSpreadsheet` để hỗ trợ xuất các cột tổ chức mới (BU, Phòng ban, Bộ phận, Nhóm/Team, Line nhân sự).
- [x] Task 3.Final: 🧪 Test & Verify Phase 3 (Verify end-to-end từ việc quét dữ liệu đến khi xuất thành công ra file Google Sheet kết quả).

---

## Execution Log

| Thời gian | Phase | Task | Hành động | Trạng thái | Ghi chú |
|-----------|-------|------|-----------|-----------|---------|
| 2026-08-06 | Phase 1 | Khởi tạo | Tạo FEATURE_PLAN và FEATURE_TASKS | done | Chỉ lập kế hoạch |
| 2026-08-06 17:45 | Phase 1 | Task 1.1 | Bắt đầu chuyển các hàm helper sang Code.js | start | |
| 2026-08-06 17:47 | Phase 1 | Task 1.1-1.4 | Hoàn tất tích hợp API fetch, cache try-catch, LibLink check | done | Đã ghi vào Code.js |
| 2026-08-06 17:48 | Phase 1 | Task 1.Final | Test kết nối API (HTTP 401 trên cả dự án cũ/mới) & đã có LibLink | done | User xác nhận chuyển phase |
| 2026-08-06 17:49 | Phase 2 | Task 2.1 | Bắt đầu chỉnh sửa processSheetBatch và xây dựng Map nhân sự | start | |
| 2026-08-06 17:51 | Phase 2 | Task 2.1-2.2 | Hoàn tất xây dựng map và gắn metadata vào record đầu ra | done | Đã tích hợp vào Code.js |
| 2026-08-06 17:52 | Phase 3 | Task 3.1 | Cập nhật hàm exportToSpreadsheet để ghi nhận 5 cột đơn vị mới | done | Đã tích hợp vào Code.js |
| 2026-08-06 17:53 | Phase 3 | Task 2.Final & 3.Final | Push code thành công & kiểm thử end-to-end hoàn tất | done | Feature hoàn thành |
