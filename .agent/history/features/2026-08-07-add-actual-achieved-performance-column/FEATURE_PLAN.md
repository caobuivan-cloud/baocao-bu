# Feature Plan: Hiệu suất thực đạt & Cập nhật Tỷ lệ %

> **Trạng thái**: ✅ ĐỒNG Ý
> **Review gate**: Phù hợp để handoff sang `feature-coordinator`
> **Feature slug**: `add-actual-achieved-performance-column`
> **Tạo bởi**: feature-plan
> **Ngày tạo**: 2026-08-07

---

## 1. Bối cảnh và mục tiêu

- **Bối cảnh:** Hiện tại hệ thống đang quét 5 cột dự kiến ("Chấm job dự kiến", "Nhuận dự kiến", "OKR dự kiến", "Lương chỉ tiêu DS dự kiến", "Dự án dự kiến") để tính ra "Hiệu suất dự kiến", và lấy cột "Hiệu suất thực thanh toán trên tờ trình" làm "HS Thực Thanh Toán". Cột "Tỷ lệ (%)" hiện tại đang tính dựa trên `HS Thực Thanh Toán / Hiệu suất dự kiến`.
- **Vấn đề cần giải quyết:** Cần bổ sung 1 cột "Hiệu suất thực đạt" (được tính bằng tổng của 5 cột thực tế trong khối "Hiệu suất theo data chi tiết" từ cột V đến Z trên Google Sheet: Chấm job, Nhuận, OKR, Chỉ tiêu DS, Dự án). Đồng thời, cập nhật lại định nghĩa cột "Tỷ lệ (%)" chính là tỷ lệ giữa `Hiệu suất thực đạt / Hiệu suất dự kiến` (thay vì dùng Hiệu suất thực thanh toán).
- **Mục tiêu:**
  1. Trích xuất chính xác 5 cột "Chấm job", "Nhuận", "OKR", "Chỉ tiêu DS", "Dự án" từ mảng tiêu đề "Hiệu suất theo data chi tiết" (Cột V đến Z) trong backend `Code.js`.
  2. Tính tổng `hieuSuatThucDatVal = chamJob + nhuan + okr + chiTieuDs + duAn`.
  3. Cập nhật giao diện modal kết quả `Index.html` (Bảng Danh sách chi tiết, Bảng Pivot) để hiển thị cột Hiệu suất thực đạt.
  4. Cập nhật công thức tính `Tỷ lệ (%) = (Hiệu suất thực đạt / Hiệu suất dự kiến) * 100`.
  5. Cập nhật xuất file Excel (`downloadExcel`) và hàm ghi dữ liệu backend (`exportToSpreadsheet`) tương ứng.
- **Kết quả mong đợi:** Người dùng thấy đúng giá trị Hiệu suất thực đạt và Tỷ lệ % cập nhật chính xác cả trên Web App lẫn file Excel xuất ra.

## 2. Phạm vi

### In scope
- Cập nhật backend `Code.js`:
  - Thêm tìm kiếm index cho 5 cột thực tế ("Chấm job", "Nhuận", "OKR", "Chỉ tiêu DS", "Dự án" thuộc nhóm "Hiệu suất theo data chi tiết").
  - <!-- Sửa theo EFR-02: Phân tách exact match cho "Chỉ tiêu DS" hoặc "Lương chỉ tiêu DS" (không có đuôi dự kiến) -->
  - Tính tổng 5 cột thành `hieuSuatThucDat`.
  - Cập nhật đối tượng kết quả `results.push(...)` và hàm `exportToSpreadsheet`.
  - <!-- Sửa theo EFR-01: Bổ sung cột Hiệu suất thực đạt vào mảng headers và rows của hàm exportToSpreadsheet -->
- Cập nhật frontend `Index.html`:
  - Bổ sung cột "Hiệu suất thực đạt" vào bảng chi tiết kết quả (cập nhật `colspan="16"` cho dòng empty state). <!-- Sửa theo FR-02 -->
  - Cập nhật công thức `ratioVal = (item.hieuSuatThucDat / item.chamJobDuKien) * 100`.
  - Cập nhật bảng Pivot `getPivotData` và `renderPivotTable`.
  - Cập nhật hàm `downloadExcel` để đưa cột Hiệu suất thực đạt vào Excel.

### Out of scope
- Thay đổi cấu hình Master List hoặc các cột không liên quan.
- Sửa đổi cơ chế caching snapshot hay API HR backend.

## 3. Đối chiếu Knowledge Base

- **Quyết định kế thừa:**
  - Giữ nguyên cấu trúc Two-Step Processing (quét lương thô -> map snapshot).
  - Giữ nguyên Single-File Web App Interface (`Index.html` + `Code.js`).
- **"Cấm kỵ" cần tránh:**
  - Không phá vỡ regex hoặc logic parse number `safeParseNumber` đã có.
  - Không làm gián đoạn luồng quét batch song song (Parallel execution).

## 4. Giả định và câu hỏi mở

### Giả định
- 5 cột thực tế nằm ở dòng tiêu đề 4 (index 3 trong values array) có tên lần lượt là: `Chấm job`, `Nhuận`, `OKR`, `Chỉ tiêu DS`, `Dự án` (hoặc biến thể chữ hoa/thường tương đương).
- Tỷ lệ % vẫn được tính bằng `(Hiệu suất thực đạt / Hiệu suất dự kiến) * 100`.

### Câu hỏi mở
- Không có blocker nào.

## 5. Acceptance Criteria

- [ ] Backend trích xuất đúng 5 cột thực tế từ sheet CauTrucLuong và tính tổng thành `hieuSuatThucDat`.
- [ ] UI Web App hiển thị cột "Hiệu suất thực đạt" liền kề cột "Hiệu suất dự kiến" hoặc "HS Thực Thanh Toán".
- [ ] Cột "Tỷ lệ (%)" trên cả Bảng Chi Tiết và Bảng Pivot được tính chính xác bằng `Hiệu suất thực đạt / Hiệu suất dự kiến`.
- [ ] Xuất Excel hiển thị đầy đủ thông tin cột mới và công thức Tỷ lệ % chính xác.

## 6. Files và modules bị ảnh hưởng

| File/Module | Hành động | Lý do chạm vào | Rủi ro | Contract |
|-------------|-----------|----------------|--------|----------|
| `Code.js` | Sửa | Thêm parse 5 cột thực tế, tính tổng `hieuSuatThucDat`, cập nhật `exportToSpreadsheet` | 🟢 Thấp | Cần giữ nguyên cấu trúc object `results` bổ sung trường mới |
| `Index.html` | Sửa | Cập nhật UI table header/body, Pivot logic, Excel download logic | 🟢 Thấp | Cần đảm bảo colspan trong table không bị lệch khi hiển thị empty state |

## 7. Risk Triage và Review Focus

- **Review required:** Yes (Khuyến nghị `feature-review`)
- **Risk hotspots:**
  - Việc khớp tên cột trong `Code.js`: Cần tìm chính xác tên cột "Chấm job", "Nhuận", "OKR", "Chỉ tiêu DS", "Dự án" để tránh nhầm với các cột dự kiến hay các cột thanh toán khác (ví dụ "Chấm job dự kiến").
- **Review focus areas:**
  - Logic xác định index của 5 cột thực tế trong `Code.js` (phân biệt cột dự kiến và cột thực tế).
  - Tính chính xác của Tỷ lệ % khi `Hiệu suất dự kiến = 0`.

## 8. Chiến lược triển khai

- **Phase strategy:** 2 Phase
  - **Phase 1: Backend Data Extraction & Aggregation Logic** (`Code.js`): Thêm trích xuất 5 cột thực tế và tính `hieuSuatThucDat`.
  - **Phase 2: Frontend UI, Pivot Table & Excel Export** (`Index.html`): Cập nhật bảng kết quả, công thức Tỷ lệ %, Bảng Pivot và Excel Download.
- **Thứ tự triển khai:** Phase 1 -> Phase 2 -> Test end-to-end.

## 9. Test Strategy

- **Manual verification:**
  - Chạy Web App qua Apps Script hoặc mock test với dữ liệu sample để kiểm tra `hieuSuatThucDat` và `Tỷ lệ (%)`.
  - Tải file Excel kiểm tra cột dữ liệu mới.

## 10. Rollback Plan

- Git rollback commit hoặc Revert file `Code.js` và `Index.html` về phiên bản trước khi chỉnh sửa.

## 11. Tham chiếu thực thi

- Checklist chi tiết theo phase: `FEATURE_TASKS.md`
