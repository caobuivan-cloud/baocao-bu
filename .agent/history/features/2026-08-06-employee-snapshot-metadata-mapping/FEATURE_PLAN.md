# Feature Plan: Ánh xạ Thông tin Nhân sự từ Bản Snapshot (Employee Snapshot Metadata Mapping)

> **Trạng thái**: ✅ ĐỒNG Ý
> **Review gate**: Đã thông qua review hội đồng (EXPERT_REVIEW.md: ✅ HỘI TỤ)
> **Feature slug**: employee-snapshot-metadata-mapping
> **Tạo bởi**: feature-plan
> **Ngày tạo**: 2026-08-06

---

## 1. Bối cảnh và mục tiêu

- **Bối cảnh:** Dự án cần gắn thêm thông tin cơ cấu tổ chức chi tiết bao gồm Khối, BU, Phòng ban, Bộ phận, Nhóm/Team, Line NS cho từng dòng dữ liệu tổng hợp dựa trên Mã nhân sự và Kỳ nghiệm thu (tháng). 
- **Vấn đề cần giải quyết:** Hiện tại hệ thống trong `Baocao-BU-webapp` (`Code.js`) khi quét dữ liệu qua `processSheetBatch` chỉ lấy được các thông tin thô từ sheet `CauTrucLuong` (Mã nhân sự, Tên nhân sự, Khối, Lương target, v.v.) mà chưa có các thông tin cơ cấu chi tiết (BU, Phòng ban, Bộ phận, Nhóm/Team, Line NS) từ các bản snapshot nhân sự theo tháng/kỳ nghiệm thu tương ứng.
- **Mục tiêu:** Tích hợp cơ chế đồng bộ dữ liệu snapshot nhân sự từ hệ thống `Module_TongHopTn_TheoChuanHoa` (bao gồm API Backend và Old Sheets fallback) vào dự án `Baocao-BU-webapp`.
- **Kết quả mong đợi:** Mỗi nhân sự khi tổng hợp dữ liệu lương/nghiệm thu theo tháng/kỳ sẽ được điền đầy đủ và chính xác thông tin BU, Phòng ban, Bộ phận, Nhóm/Team, Line NS lấy từ snapshot của tháng đó.

## 2. Phạm vi

### In scope
- Cổng hàm lấy dữ liệu snapshot `getSnapshotEmployeesDetail(strThang, bypassCache)` từ dự án `Module_TongHopTn_TheoChuanHoa` sang `Baocao-BU-webapp`.
- Hỗ trợ gọi API Backend (`/api/snapshots/employees-detail`) và cơ chế fallback đọc từ các Google Sheets lịch sử (`getSnapshotEmployeesDetailOldSheets`) khi API lỗi hoặc kỳ lương < T6.2026.
- Xây dựng map tra cứu thông tin nhân sự `nhanSuMap` theo tổ hợp `Tháng||Mã nhân sự` và `nhanSuLatestMap` theo `Mã nhân sự` (fallback khi thiếu snapshot tháng cụ thể).
- Ánh xạ thông tin tổ chức tương ứng vào dữ liệu đầu ra của hàm `processSheetBatch` hoặc hàm xử lý tổng hợp tương tự.

### Out of scope
- Sửa đổi cấu trúc API Backend trả về dữ liệu snapshot.
- Thay đổi phân quyền truy cập Khối hiện tại.

## 3. Đối chiếu Knowledge Base

- **Quyết định kế thừa:** 
  - Kế thừa thư viện `LibLink` để lấy các ID file Master chứa ID snapshot cũ (`idsDataNhanSuTheoThangFileA`).
  - Kế thừa cơ chế ScriptCache (TTL 600s) cho dữ liệu snapshot từ API để giảm tải cho hệ thống Backend API.
- **"Cấm kỵ" cần tránh:** Không hardcode API Key (`INTERNAL_API_KEY`) và các URL Backend mà phải lấy từ `PropertiesService` hoặc cấu hình tập trung.
- **Ràng buộc kiến trúc liên quan:** Định dạng tháng/kỳ lương phải được chuẩn hóa qua hàm `canonicalizeMonth` trước khi gọi API hoặc đối chiếu Key.

## 4. Giả định và câu hỏi mở

### Giả định
- Dự án `Baocao-BU-webapp` có chung liên kết thư viện `LibLink` hoặc có khả năng khai báo `LibLink` tương tự như `Module_TongHopTn_TheoChuanHoa`.
- `INTERNAL_API_KEY` đã được cấu hình trong `ScriptProperties` của dự án target.

### Câu hỏi mở và Giải pháp
- **[Đã xác nhận]** Cấu trúc cột của sheet `TongHop_CauTrucLuong` trong hàm `exportToSpreadsheet` **sẽ được cập nhật** để hiển thị thêm 5 cột mới bao gồm: `BU`, `Phòng ban`, `Bộ phận`, `Nhóm/Team`, `Line nhân sự`.
- **[Vấn đề Định dạng Kỳ nghiệm thu (Tháng/Quý)]**: Snapshot nhân sự luôn lưu theo Tháng (`T6.2026`). Tuy nhiên, bản ghi lương trong sheet có thể có kỳ nghiệm thu dạng Quý (ví dụ `Q1.2026`).
  - **Giải pháp:** 
    1. Sử dụng hàm `canonicalizeMonth` để chuẩn hóa triệt để định dạng tháng (loại bỏ số 0 vô nghĩa, ví dụ: `T06.2026` -> `T6.2026`) trước khi tìm kiếm trong `nhanSuMap`.
    2. Nếu kỳ nghiệm thu là Quý (bắt đầu bằng ký tự `Q`), hệ thống sẽ tự động tra cứu từ `nhanSuLatestMap[maNS]` (thông tin mới nhất có trong kỳ được chọn) hoặc dùng ảnh xạ mặc định để tránh mất dữ liệu.

## 5. Acceptance Criteria

- [ ] Hàm `getSnapshotEmployeesDetail` hoạt động ổn định và trả về đúng dữ liệu snapshot theo tháng.
- [ ] Dữ liệu từ API được cache trong ScriptCache 10 phút.
- [ ] Dữ liệu tổng hợp từ `processSheetBatch` được map đúng thông tin tổ chức dựa trên `nhanSuMap` theo từng mã nhân sự và kỳ nghiệm thu tương ứng.
- [ ] Nếu kỳ nghiệm thu dạng Quý, hệ thống tự động fallback sang `nhanSuLatestMap` để gắn thông tin đơn vị mới nhất.
- [ ] File xuất bản `exportToSpreadsheet` ghi nhận đầy đủ 5 cột cơ cấu tổ chức mới.
- [ ] Fallback hoạt động đúng khi API trả về rỗng hoặc gặp lỗi kết nối.

## 6. Files và modules bị ảnh hưởng

| File/Module | Hành động | Lý do chạm vào | Rủi ro | Contract |
|-------------|-----------|----------------|--------|----------|
| [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js) | Sửa | Thêm logic fetch snapshot (`getSnapshotEmployeesDetail`, `getSnapshotEmployeesDetailOldSheets`) và thực hiện ánh xạ trong `processSheetBatch` | 🟡 Trung bình (Race condition/Rate limit API) | Có |

## 7. Risk Triage và Review Focus

- **Review required:** Yes
- **Risk hotspots:** 
  - **Giới hạn 100KB của CacheService:** Kích thước chuỗi JSON chứa toàn bộ snapshot nhân viên (hàng nghìn bản ghi) có thể vượt quá giới hạn 100KB của Google Apps Script CacheService, gây crash luồng.
  - **Sự phụ thuộc cấu hình LibLink:** Mất fallback nếu `LibLink.idsDataNhanSuTheoThangFileA` bị thiếu hoặc thay đổi.
  - Rate limit hoặc Timeout khi gọi API Backend qua `UrlFetchApp` đối với các tập dữ liệu lớn.
  - Sai lệch cấu trúc tháng (ví dụ: "T6.2026" vs "T06.2026") dẫn đến việc map sai thông tin nhân sự.
- **Review focus areas:** 
  - Cơ chế bọc lỗi `try-catch` khi thao tác ghi/đọc cache để đảm bảo không làm gián đoạn luồng chạy chính của script.
  - Kiểm tra an toàn trước khi sử dụng biến liên kết thư viện `LibLink`.
  - Cơ chế fallback từ API sang Sheets cũ có đảm bảo hoạt động bình thường không?
- **Known pitfalls / historical issues:** Dữ liệu snapshot rỗng từ API có thể làm crash luồng xử lý nếu không có cơ chế fallback đáng tin cậy.

## 8. Chiến lược triển khai

- **Phase strategy:** 
  - **Phase 1:** Chuyển đổi và tích hợp các hàm Helper chuẩn hóa tháng & logic fetch snapshot từ `Module_TongHopTn_TheoChuanHoa` sang `Code.js` kèm theo xử lý bọc lỗi cache & kiểm tra an toàn `LibLink`.
  - **Phase 2:** Triển khai cơ chế build Map và ánh xạ metadata vào kết quả tổng hợp trong `processSheetBatch` (có fallback tự động đối với kỳ nghiệm thu dạng Quý).
  - **Phase 3:** Tích hợp kiểm thử, cập nhật giao diện xuất bản sheet đích `exportToSpreadsheet`.
- **Thứ tự triển khai:** Triển khai các hàm fetch/cache trước, sau đó sửa hàm xử lý chính và cuối cùng là verify.

## 9. Test Strategy

- **Automated tests:** Chạy test script debug tương tự `test_fetch_snapshot` để in ra kết quả snapshot thực tế và kiểm tra việc ghi cache an toàn.
- **Manual verification:** Kiểm tra trực quan dữ liệu xuất ra Sheet tổng hợp để đảm bảo các cột BU, Phòng ban, Bộ phận, Nhóm/Team, Line NS không bị trống.

## 10. Rollback Plan

- Khôi phục phiên bản `Code.js` gốc trước khi sửa đổi nếu gặp lỗi treo hệ thống do API Fetch.

## 11. Tham chiếu thực thi

- Checklist chi tiết theo phase: `FEATURE_TASKS.md`
