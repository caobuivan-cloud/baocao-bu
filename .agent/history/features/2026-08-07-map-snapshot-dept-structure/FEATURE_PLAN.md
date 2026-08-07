# Feature Plan: Ánh xạ cơ cấu tổ chức từ Snapshot cho cả Tháng và Quý trong Báo cáo BU

> **Trạng thái**: ⏳ CHỜ REVIEW
> **Review gate**: Khuyến nghị gọi `feature-review` trước khi thực thi
> **Feature slug**: map-snapshot-dept-structure
> **Tạo bởi**: feature-plan
> **Ngày tạo**: 2026-08-06

---

## 1. Bối cảnh và mục tiêu

- **Bối cảnh:** Dự án `Baocao-BU-webapp` cần ánh xạ thông tin cơ cấu tổ chức (BU, phòng ban, bộ phận, team nhóm, line nhân sự) từ snapshot nhân sự hàng tháng vào các dòng thu nhập tổng hợp của từng nhân viên.
- **Vấn đề hiệu năng:** Do giới hạn 100KB của CacheService, dữ liệu snapshot nhân sự quy mô lớn không thể lưu cache ổn định. Việc load snapshot lặp đi lặp lại trong mỗi batch (34 batch) gây suy giảm hiệu năng nghiêm trọng và có nguy cơ quá thời gian.
- **Giải pháp tối ưu:** Tách quy trình thành 2 bước độc lập:
  1. **Bước 1 (Lấy thông tin lương):** Quét song song theo lô các file thu nhập để lấy thông tin lương và kỳ lương (không nạp snapshot).
  2. **Bước 2 (Lấy snapshot và mapping):** Gọi 1 request duy nhất lên backend sau khi quét xong để nạp snapshot các tháng cần thiết và thực hiện mapping thông tin cơ cấu tổ chức cho toàn bộ kết quả tổng hợp.

## 2. Phạm vi

### In scope
- Thiết lập hàm quy đổi kỳ báo cáo sang tháng snapshot tương ứng (`pgReport_getSnapshotMonthForPeriod`) trong `Code.js`.
- Loại bỏ toàn bộ logic nạp snapshot và tìm kiếm snapshot trong hàm quét hàng loạt `processSheetBatch` của `Code.js`.
- Định nghĩa hàm backend mới `mapSnapshotsToResults(results)` trong `Code.js` để thực hiện gom các tháng cần dùng, nạp snapshot 1 lần duy nhất cho mỗi tháng, và mapping cơ cấu tổ chức.
- Cập nhật logic điều phối tại `Index.html` để gọi hàm `mapSnapshotsToResults` trước khi kết thúc quét và hiển thị dữ liệu.

### Out of scope
- Sửa đổi API `/api/snapshots/employees-detail` hoặc thay đổi cấu trúc lưu trữ database snapshot gốc.

## 3. Đối chiếu Knowledge Base

- **Quyết định kế thừa:** Tôn trọng thiết kế Single Project của GAS và sử dụng `getSnapshotEmployeesDetail`.
- **"Cấm kỵ" cần tránh:** Tránh nạp dữ liệu snapshot trùng lặp nhiều lần cho cùng một tháng trong một phiên làm việc.

## 4. Giả định và câu hỏi mở

### Giả định
- Số lượng dòng kết quả tổng hợp (khoảng vài nghìn dòng) hoàn toàn nằm trong giới hạn truyền tham số của Google Apps Script (`google.script.run`).

## 5. Acceptance Criteria

- [ ] Hàm `processSheetBatch` chỉ trả về thông tin lương thô của nhân viên theo file nguồn. Chạy cực nhanh.
- [ ] Hàm `mapSnapshotsToResults` nạp chính xác các snapshot tháng và gán đúng cơ cấu tổ chức.
- [ ] Kết quả hiển thị và tải file Excel có đầy đủ BU, phòng ban, bộ phận... và chạy mượt mà không bị timeout.

## 6. Files và modules bị ảnh hưởng

| File/Module | Hành động | Lý do chạm vào | Rủi ro | Contract |
|-------------|-----------|----------------|--------|----------|
| `Code.js` | Sửa | Thêm hàm quy đổi kỳ, hàm `mapSnapshotsToResults`, rút gọn `processSheetBatch` | 🟢 Thấp | Có |
| `Index.html` | Sửa | Cập nhật hàm `finishScan` để gọi bước mapping trước khi xuất kết quả | 🟢 Thấp | Có |

## 7. Risk Triage và Review Focus

- **Review required:** Yes
- **Risk hotspots:** Đảm bảo dữ liệu mapping khớp đúng khóa `T[X].[YYYY]||maNV`.
- **Review focus areas:** Kiểm soát lỗi khi truyền nhận tham số qua `google.script.run`.

## 8. Chiến lược triển khai

- **Phase strategy:** Triển khai trực tiếp trên file `Code.js` và `Index.html`.
- **Thứ tự triển khai:**
  1. Viết hàm `mapSnapshotsToResults(results)` trong `Code.js`.
  2. Sửa `processSheetBatch` trong `Code.js`.
  3. Cập nhật `finishScan` trong `Index.html`.
  4. Pushed code lên GAS và chạy thử nghiệm.

## 9. Test Strategy

- **Manual verification:**
  - Thực hiện chạy quét dữ liệu với kỳ Quý `Q1.2026` và kiểm tra kết quả trả về trong `results` có map đúng đầy đủ thông tin cơ cấu tổ chức (BU, phòng ban, bộ phận...) và chạy mượt mà.

## 10. Rollback Plan

- Khôi phục phiên bản trước của `Code.js` và `Index.html` qua Git.

## 11. Tham chiếu thực thi

- Checklist chi tiết theo phase: `FEATURE_TASKS.md`
