# Feature Tasks: Giao diện Paste Trực Tiếp Mã Nhân Sự (Multi-delimiter Support) & Bộ Chọn Kỳ Nghiệm Thu (Tháng/Năm)

> **Trạng thái**: ✅ Hoàn thành
> **Liên kết plan**: `FEATURE_PLAN.md`
> **Ngày tạo**: 2026-08-07

---

## Quy ước checklist

- `- [ ]`: Chưa làm
- `- [/]`: Đang làm
- `- [x]`: Hoàn thành
- Cuối mỗi phase bắt buộc có `Task X.Final: 🧪 Test & Verify Phase X`

---

## Phase 1: Logic Xử Lý Chuỗi Regex & Helper Kỳ Nghiệm Thu (Client-side)

**Mục tiêu:** Xây dựng các hàm JavaScript xử lý chuỗi mã NV đầu vào, phân tách đa ký tự phân cách, chuẩn hóa, deduplicate và helper ghép chuỗi kỳ nghiệm thu `Tm.YYYY`.

- [x] Task 1.1: Viết hàm `parseEmployeeCodes(rawInput)` trong Client Script `Index.html` sử dụng Regex `[\s,;.\r\n\t]+` để phân tách mã NV.
- [x] Task 1.2: Bổ sung logic chuẩn hóa mã NV (chuyển chữ hoa `toUpperCase()`, trim khoảng trắng, loại bỏ chuỗi rỗng) và deduplicate (`Set`).
- [x] Task 1.3: Xây dựng helper `buildPeriodString(thang, nam)` nhận Tháng (`T1`..'T12') và Năm (`2023`..'2050') để ghép thành dạng `Tm.YYYY` (ví dụ `T1.2026`).
- [x] Task 1.4: Xây dựng các hàm utility phụ trợ: đếm mã trùng (`getDuplicateCodes`), định dạng lại chuỗi chuẩn (`formatCleanString`).
- [x] Task 1.Final: 🧪 Test & Verify Phase 1 (Chạy test thử nghiệm logic parser và ghép chuỗi kỳ nghiệm thu khớp 100% với định dạng backend `expandPeriodRange`).

---

## Phase 2: Dựng Giao Diện UI Component & Đấu Nối Luồng Xử Lý

**Mục tiêu:** Thiết kế giao diện Textarea Paste và cụm bộ chọn Kỳ nghiệm thu (Tháng T1..T12 + Năm 2023..2050 Auto-complete) trên `Index.html`, tích hợp thống kê Live Preview, các nút thao tác nhanh và gắn kết dữ liệu vào `runAggregation()`.

- [x] Task 2.1: Thêm bộ chuyển đổi Tab UI trên `Index.html` (Tab 1: "📁 Upload File Excel", Tab 2: "📋 Paste Mã Nhân Sự").
- [x] Task 2.2: Dựng cụm bộ chọn Kỳ nghiệm thu **Từ kỳ** và **Đến kỳ**:
  - Mỗi phần gồm 1 ô chọn Tháng (T1 -> T12) và 1 ô chọn Năm (2023 -> 2050).
  - Sử dụng `<datalist>` hoặc HTML5 Select searchable để hỗ trợ tìm kiếm / Auto-complete nhanh.
- [x] Task 2.3: Dựng ô `textarea` Paste đa dòng, styled theo Dark Theme đồng bộ với ứng dụng (`var(--card-bg)`, `var(--card-border)`).
- [x] Task 2.4: Xây dựng Badge thống kê Live Preview (Tổng số mã, Số mã trùng lặp, Số mã hợp lệ sau deduplicate) cập nhật tự động theo sự kiện `input` / `paste` / `change`.
- [x] Task 2.5: Thêm các nút thao tác nhanh: "Format chuẩn", "Xóa trùng", "Xóa toàn bộ".
- [x] Task 2.6: Đấu nối dữ liệu từ Paste Input và chuỗi Kỳ nghiệm thu (`tuKy` = `T...20..`, `denKy` = `T...20..`) vào biến `uploadedCriteria` (`{ maNV, tuKy, denKy }`) để hàm `runAggregation()` khởi chạy quét dữ liệu mượt mà.
- [x] Task 2.Final: 🧪 Test & Verify Phase 2 (Kiểm tra toàn bộ trải nghiệm người dùng trên UI, tương thích responsive trên PC/Mobile, thao tác chọn/search Tháng/Năm và test luồng quét thực tế với Apps Script Backend).

---

## Execution Log

| Thời gian | Phase | Task | Hành động | Trạng thái | Ghi chú |
|-----------|-------|------|-----------|-----------|---------|
| 2026-08-07 09:25 | - | Initiated | Khởi tạo FEATURE_PLAN.md và FEATURE_TASKS.md | ⏳ Chưa bắt đầu | Chờ review plan trước khi triển khai |
| 2026-08-07 09:26 | - | Updated Plan | Bổ sung yêu cầu chọn Kỳ nghiệm thu (Từ kỳ - Đến kỳ) vào Plan và Tasks | ⏳ Chưa bắt đầu | Đã cập nhật FEATURE_PLAN.md và FEATURE_TASKS.md |
| 2026-08-07 09:29 | - | Detailed Period UI | Chi tiết cụm chọn Tháng (T1..T12) & Năm (2023..2050) Auto-complete chuẩn format `Tm.YYYY` | ⏳ Chưa bắt đầu | Đã cập nhật FEATURE_PLAN.md và FEATURE_TASKS.md |
| 2026-08-07 09:34 | Phase 1 | Task 1.1 - 1.4 | Triển khai hàm parseEmployeeCodes, getDuplicateCodes, formatCleanString, buildPeriodString trong Index.html | done | Tự kiểm thử logic thành công |
| 2026-08-07 09:36 | Phase 2 | Task 2.1 - 2.6 | Hoàn thiện UI Tab Paste, Cụm chọn Kỳ nghiệm thu (Tháng/Năm), Textarea, Live Preview Badge và đấu nối runAggregation() | done | Đã hoàn thành triển khai code UI & client JS |
| 2026-08-07 09:54 | Phase 2 | Task 2.Final | Đồng bộ cụm nút bấm Tab Paste theo đúng layout 2 nút (Run & Xem lại kết quả) giống Tab Upload | done | Đã clasp push và hoàn tất feature |
| 2026-08-07 10:08 | Phase 2 | Task 2.2 | Thêm logic validate cảnh báo bắt buộc chọn Tháng (T1..T12) & Năm khi tra cứu Paste | done | Đã clasp push thành công |
| 2026-08-07 10:32 | Phase 2 | Task 2.1 | Ẩn tab Upload File Excel, chuyển giao diện Paste Mã Nhân Sự làm giao diện mặc định | done | Đã clasp push thành công |
