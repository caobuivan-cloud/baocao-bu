# Feature Plan: Cache Employee Codes & Sheet IDs to Master Sheet

> **Trạng thái**: ✅ ĐỒNG Ý
> **Review gate**: User bỏ qua review với rủi ro đã nêu
> **Feature slug**: cache-employee-codes-and-sheet-ids
> **Tạo bởi**: feature-plan
> **Ngày tạo**: 2026-08-07

---

## 1. Bối cảnh và mục tiêu

- **Bối cảnh:** Hiện tại hệ thống Master Spreadsheet ([1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek](https://docs.google.com/spreadsheets/d/1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek/)) chứa danh sách các Google Sheet URL ở tab `List` (Cột F). Mỗi lần quét dữ liệu, hệ thống phải duyệt qua tất cả các URL để kiểm tra sheet `CauTrucLuong`. Việc này tốn nhiều quota và thời gian API khi quy mô URL tăng lên.
- **Vấn đề cần giải quyết:** Thiếu một hàm quét tập trung để lấy danh sách **Mã nhân sự (đã dedup/không trùng trên mỗi URL)** kèm **ID của Google Sheet tương ứng** của toàn bộ các URL trong tab `List`, sau đó ghi/cache kết quả này vào sheet `Cached` nằm trong cùng Master Spreadsheet.
- **Mục tiêu:** Viết hàm server-side Google Apps Script `buildAndSaveEmployeeSheetCache()` (hoặc tên tương đương) đọc danh sách URL ở tab `List`, mở từng Google Sheet trích xuất Spreadsheet ID và danh sách `Mã nhân sự` duy nhất trong sheet `CauTrucLuong`, sau đó xóa/ghi lại dữ liệu vào sheet `Cached` của Master Spreadsheet.
- **Kết quả mong đợi:** Sheet `Cached` của Master Spreadsheet chứa dữ liệu gồm các cột tiêu chuẩn (ví dụ: `Spreadsheet ID`, `URL`, `Mã nhân sự`, `Số lượng mã NV unique`, `Thời gian cập nhật`), hỗ trợ việc tra cứu và lọc dữ liệu nhanh hơn.

## 2. Phạm vi

### In scope
- Xây dựng hàm `extractUniqueEmployeeCodesAndSheetIds(urls)` để đọc sheet `CauTrucLuong` (hỗ trợ auto-retry & fallback sheet name như `Code.js` đang làm) từ mảng URL, trích xuất ID và danh sách Mã NV không trùng.
- Xây dựng hàm `updateCachedSheetInMaster(cachedRows)` để ghi/update dữ liệu vào tab `Cached` của file Master Spreadsheet `1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`.
- Xây dựng hàm entry-point `buildAndSaveEmployeeSheetCache()` phối hợp 2 bước trên.
- Đảm bảo sheet `Cached` tự động được tạo nếu chưa tồn tại, định dạng header rõ ràng và dọn dẹp dữ liệu cũ trước khi ghi mới.

### Out of scope
- Chưa tích hợp tự động trigger theo giờ (Time-driven trigger) trong đợt này (trừ khi User yêu cầu thêm).
- Không thay đổi logic chính của `processSheetBatch` hiện tại.

## 3. Đối chiếu Knowledge Base

- **Quyết định kế thừa:**
  - `Google Apps Script Standalone Architecture`: Chạy trực tiếp trên Google Apps Script V8 Engine.
  - Sử dụng `Sheets.Spreadsheets.Values.get` kèm cơ chế Auto-Retry 3 lần và fallback sheet name (`cautrucluong`, `CAUTRUCLUONG`, `Cau truc luong`, `Cau Truc Luong`) tương tự như logic hiện tại trong `Code.js` để tránh API rate limit / quota quota failure.
- **"Cấm kỵ" cần tránh:**
  - Không đọc/ghi dữ liệu lặp lại từng dòng vào Spreadsheet (vượt quota/làm chậm script); phải chuẩn bị mảng 2D và dùng `.setValues()` một lần.
- **Ràng buộc kiến trúc liên quan:**
  - Mở file Master qua `SpreadsheetApp.openById('1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek')`.

## 4. Giả định và câu hỏi mở

### Giả định
- [Giả định 1]: Cấu trúc lưu trữ dữ liệu tại tab `Cached` gồm các cột: `STT`, `Spreadsheet ID`, `URL Google Sheet`, `Mã nhân sự (Unique)`, `Số lượng Mã NV`, `Thời gian cache`.
- [Giả định 2]: Mỗi URL có thể có nhiều Mã nhân sự duy nhất. Nếu 1 URL có N mã NV duy nhất, ta ghi N dòng (mỗi dòng là 1 Mã NV + Sheet ID tương ứng) hoặc ghi 1 dòng gộp các Mã NV (ngăn cách bởi dấu phẩy). Mặc định plan sẽ chọn phương án **Mỗi dòng là 1 cặp (Mã NV - Sheet ID)** để dễ query/lookup, đồng thời có thể thêm sheet tổng hợp nếu cần.

### Câu hỏi mở
- [Non-blocking]: Bạn có muốn ghi mỗi Mã nhân sự duy nhất trên 1 dòng riêng lẻ (`Spreadsheet ID` | `URL` | `Mã nhân sự`) hay gộp tất cả Mã NV của 1 sheet thành 1 dòng phân cách dấu phẩy? (Plan mặc định: Tách riêng từng dòng để tối ưu tra cứu).

## 5. Acceptance Criteria

- [ ] Hàm `buildAndSaveEmployeeSheetCache()` đọc đúng danh sách URL từ tab `List` của Master Spreadsheet `1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`.
- [ ] Trích xuất chính xác Spreadsheet ID và loại bỏ toàn bộ Mã nhân sự trùng lặp trên cùng 1 URL (deduplicated per URL).
- [ ] Tự động kiểm tra/tạo tab `Cached` trong file Master Spreadsheet nêu trên.
- [ ] Ghi dữ liệu đã dedup và thông tin ID vào tab `Cached` với header đẹp, format chuẩn.
- [ ] Báo cáo số lượng URL xử lý thành công, số mã NV cached và các URL bị lỗi (nếu có) trong log.

## 6. Files và modules bị ảnh hưởng

| File/Module | Hành động | Lý do chạm vào | Rủi ro | Contract |
|-------------|-----------|----------------|--------|----------|
| `Code.js` | Sửa | Thêm hàm `buildAndSaveEmployeeSheetCache`, `extractUniqueEmployeeCodesAndSheetIds`, `updateCachedSheetInMaster` | 🟢 Thấp (chỉ thêm hàm mới, không ảnh hưởng logic cũ) | Có |

## 7. Risk Triage và Review Focus

- **Review required:** Yes (khuyến nghị review nhẹ trước khi push code)
- **Risk hotspots:** Quota API khi có nhiều URL (Sheets.Spreadsheets.Values.get), cần đảm bảo retry & sleep hợp lý.
- **Review focus areas:** Kiểm tra logic deduplicate Mã NV trên từng URL và cách ghi mảng vào sheet `Cached`.
- **Known pitfalls / historical issues:** Một số Google Sheet có thể thiếu sheet `CauTrucLuong` hoặc bị đổi tên, cần fallback graceful mà không làm ngắt đợt quét.
- **Dependencies / rollout concerns:** Cần quyền truy cập edit đối với Master Sheet `1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`.

## 8. Chiến lược triển khai

- **Phase strategy:** 2 Phase
  - **Phase 1**: Xây dựng logic quét URL, trích xuất ID & unique Mã NV per URL trong `Code.js`.
  - **Phase 2**: Xây dựng logic ghi/update sheet `Cached` tại Master Spreadsheet và hàm entrypoint `buildAndSaveEmployeeSheetCache`.
- **Thứ tự triển khai:** Phase 1 -> Phase 2 -> Test execution qua Clasp / Apps Script Editor.

## 9. Test Strategy

- **Automated tests:** Chạy trực tiếp hàm `buildAndSaveEmployeeSheetCache()` trong Apps Script environment.
- **Manual verification:** Kiểm tra tab `Cached` trên Master Spreadsheet `1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek` xem dữ liệu đã được lấp đầy chính xác chưa.

## 10. Rollback Plan

- Nếu có lỗi, xóa tab `Cached` hoặc revert file `Code.js` về commit trước.

## 11. Tham chiếu thực thi

- Checklist chi tiết theo phase: `FEATURE_TASKS.md`
