# Feature Plan: Lọc Sheet URL theo Tab Cached Trước Khi Quét Dữ Liệu Chi Tiết

> **Trạng thái**: ✅ ĐỒNG Ý
> **Review gate**: Đã vượt qua review, sẵn sàng triển khai qua feature-coordinator
> **Feature slug**: `filter-urls-by-cached-employee-codes`
> **Tạo bởi**: feature-plan
> **Ngày tạo**: 2026-08-07

## Review Notes

- **Reviewer**: Chief Architect & Delivery/QA Reviewer (Vòng 1 - 2026-08-07)
- **Verdict**: ✅ ĐỒNG Ý
- **Lưu ý triển khai**:
  - Dùng `Sheets.Spreadsheets.Values.get(masterId, 'Cached!A:E')` đọc 1 lần duy nhất để giữ thời gian tra cứu cache < 300ms.
  - Nếu tab `Cached` có dữ liệu nhưng mã NV không tồn tại -> Trả về mảng URLs rỗng để kết thúc nhanh (Fast Return). Chỉ fallback quét `List` khi tab `Cached` rỗng hoặc bị lỗi đọc sheet.

---

## 1. Bối cảnh và mục tiêu

- **Bối cảnh:** Hiện tại hệ thống đang quét dữ liệu bằng cách mở toàn bộ hơn 100 URL Google Sheet nằm trong tab `List` của Master Sheet. Dù User dán danh sách mã nhân sự ít (vd: 5-10 mã NV), backend vẫn mở lần lượt 100+ Sheet URLs để kiểm tra `CauTrucLuong`, gây lãng phí Quota Apps Script / Sheets API và kéo dài thời gian phản hồi (chờ 100+ sheets response).
- **Vấn đề cần giải quyết:** Cần thay đổi Bước 1 của quy trình lọc backend: Khi người dùng thực hiện truy vấn tổng hợp dữ liệu (dán mã NV), backend sẽ truy vấn tab `Cached` của Master Sheet trước. Dựa trên danh sách Mã nhân sự đầu vào, backend lọc ra chính xác các `URL` / `Spreadsheet ID` chứa các Mã NV đó. Sau đó, backend chỉ mở và truy vấn số lượng ít các Sheet URLs đã được lọc ra thay vì mở toàn bộ 100+ URLs.
- **Mục tiêu:** Giảm thời gian quét dữ liệu tổng hợp từ hàng chục giây / vài phút xuống chỉ vài giây khi tra cứu số lượng ít nhân sự, tránh chạm rate limit và quota Apps Script.
- **Kết quả mong đợi:** Quá trình tra cứu dữ liệu lương/hiệu suất theo danh sách Mã NV chỉ mở đúng những Google Sheets có mã NV đó trong tab `Cached`. Nếu tab `Cached` chưa có dữ liệu hoặc mã NV không khớp, hệ thống hỗ trợ cơ chế fallback an toàn.

## 2. Phạm vi

### In scope
- Xây dựng hàm helper tra cứu tab `Cached` trong Master Sheet (`1ndUZDMGsd2oiL5O-FQtNn9Nq23HVKLDsx9CUWvBMeek`): đọc cặp `[Mã nhân sự -> Spreadsheet ID / URL]`.
- Cập nhật logic backend trong `Code.js` (hàm `processSheetBatch` hoặc hàm wrapper gọi `processSheetBatch`):
  1. Kiểm tra danh sách Mã NV trong `targetCriteria`.
  2. Nếu có `targetCriteria` (có lọc Mã NV), tra cứu tab `Cached` để lấy mảng URLs / Sheet IDs duy nhất liên quan.
  3. Chỉ truyền mảng URLs / Sheet IDs đã lọc này vào vòng lặp xử lý `processSheetBatch`.
- Xử lý các trường hợp đặc biệt:
  - Nếu không truyền `targetCriteria` (quét toàn bộ): Giữ nguyên fallback quét toàn bộ URLs từ tab `List`.
  - Nếu tab `Cached` rỗng hoặc chưa được tạo: Fallback quét toàn bộ URLs từ tab `List` kèm cảnh báo log.
  - Nếu Mã NV tìm kiếm không có trong tab `Cached`: Phản hồi nhanh (0 bản ghi hoặc fallback quét `List` tùy cấu hình).

### Out of scope
- Không thay đổi giao diện UI `Index.html` (UI vẫn giữ nguyên bộ dán mã NV đa phân cách và chọn kỳ nghiệm thu).
- Không sửa hàm `buildAndSaveEmployeeSheetCache()` / `code_getCached()` tạo cache (đã hoàn thành ở tính năng trước).

## 3. Đối chiếu Knowledge Base

- **Quyết định kế thừa:**
  - `Google Apps Script Standalone Architecture`: Tiếp tục xử lý tối ưu trên Apps Script V8 Engine.
  - `Two-Step Processing for Large Data Aggregation`: Tối ưu số lần mở kết nối API backend.
  - `Centralized Employee Code & Sheet ID Caching to Master Sheet`: Sử dụng dữ liệu đã được index tại tab `Cached` làm chỉ mục (Index Lookup Table) trước khi thực thi quét chi tiết.
- **"Cấm kỵ" cần tránh:**
  - Không đọc mở trực tiếp 100+ Sheet URLs từ tab `List` khi đã có danh sách Mã NV cụ thể.
  - Không hardcode danh sách URL cố định trong code JS.
- **Ràng buộc kiến trúc liên quan:**
  - Tab `Cached` tại Master Sheet có cấu trúc cột: Cột 2 (B) = `Spreadsheet ID`, Cột 3 (C) = `URL Google Sheet`, Cột 4 (D) = `Mã nhân sự`.

## 4. Giả định và câu hỏi mở

### Giả định
- Tab `Cached` đã được làm sạch và lưu các giá trị string Mã nhân sự chuẩn hóa (Trim/Plain Text).
- So sánh Mã NV giữa `targetCriteria` và tab `Cached` sẽ không phân biệt hoa thường (Case-insensitive trim).
- Nếu Mã NV nhập vào không tìm thấy bất kỳ dòng nào trong tab `Cached`, mặc định sẽ fallback quét full danh sách tab `List` (để tránh bỏ sót nếu `Cached` chưa kịp sync).

### Câu hỏi mở
- [Non-blocking] Khi Mã NV nhập vào không có trong `Cached`, nên trả về kết quả rỗng ngay lập tức để tối ưu tốc độ 100%, hay fallback quét toàn bộ 100+ sheet `List`? *(Mặc định đề xuất: Fallback quét `List` kèm thông báo log, hoặc cho phép flag fallback).*

## 5. Acceptance Criteria

- [ ] Khi gửi yêu cầu tra cứu với 2 mã nhân sự (ví dụ: `106332`, `106677`), backend kiểm tra tab `Cached` trước và chỉ lọc ra các Sheet URLs chứa 2 mã này.
- [ ] Số lượng Sheet URLs được backend thực tế mở (`processSheetBatch`) giảm từ 100+ xuống đúng số lượng sheet có chứa mã NV (ví dụ 1-2 URLs).
- [ ] Thời gian xử lý request giảm tương ứng với số sheet được giảm bớt.
- [ ] Kết quả tổng hợp dữ liệu trả về cho client UI vẫn chính xác 100% như cũ.
- [ ] Nếu tab `Cached` chưa được tạo hoặc rỗng, hệ thống tự động fallback đọc từ tab `List` mà không bị crash.

## 6. Files và modules bị ảnh hưởng

| File/Module | Hành động | Lý do chạm vào | Rủi ro | Contract |
|-------------|-----------|----------------|--------|----------|
| `Code.js` | Sửa | Thêm hàm tra cứu `Cached` `getFilteredUrlsFromCachedSheet(targetCriteria)` và tích hợp vào luồng xử lý `processSheetBatch` / API entrypoint | 🟡 Trung bình (Cần đảm bảo logic fallback nếu `Cached` rỗng) | Có (`Cached` Sheet Schema) |

## 7. Risk Triage và Review Focus

- **Review required:** Yes
- **Risk hotspots:** Logic khớp Mã NV giữa đầu vào và cột D trong tab `Cached` (chuỗi/số, dấu cách thừa, hoa/thường).
- **Review focus areas:**
  1. Hiệu năng đọc tab `Cached` (gọi 1 lần `Sheets.Spreadsheets.Values.get` từ Master Sheet).
  2. Logic fallback an toàn khi tab `Cached` không khả dụng.
- **Known pitfalls / historical issues:** Định dạng Mã NV trong Google Sheets có thể bị tự động đổi thành number (mất số 0 ở đầu) nếu không set plain text; tuy nhiên hàm `updateCachedSheetInMaster` đã set format `@`.
- **Dependencies / rollout concerns:** Yêu cầu tab `Cached` trong Master Sheet phải được khởi tạo (có thể chạy `code_getCached()` 1 lần trước).

## 8. Chiến lược triển khai

- **Phase strategy:** 2 Phase
  - Phase 1: Xây dựng hàm backend đọc & tra cứu nhanh tab `Cached` theo danh sách Mã NV.
  - Phase 2: Tích hợp vào API backend tổng hợp lương/dữ liệu và kiểm thử thực tế.
- **Thứ tự triển khai:**
  1. Viết helper function `getUrlsByEmployeeCodesFromCached(maNVList)` trong `Code.js`.
  2. Cập nhật hàm gọi `processSheetBatch` để sử dụng danh sách URLs đã lọc thay vì `getSheetUrlsFromMasterList()`.
- **Điểm cần phối hợp:** Backend Google Apps Script (`Code.js`).

## 9. Test Strategy

- **Automated tests:** Chạy script test Google Apps Script qua `Logger.log` kiểm tra danh sách URLs trả về trước và sau khi lọc.
- **Manual verification:**
  - Nhập 1 mã NV có trong tab `Cached` trên Web App -> Kiểm tra log backend xem có đúng chỉ mở 1 Sheet URL hay không.
  - Đo thời gian phản hồi trước và sau khi áp dụng lọc.

## 10. Rollback Plan

- Nếu có sự cố tra cứu thiếu dữ liệu, toggle lại hàm lấy URL về `getSheetUrlsFromMasterList()` trực tiếp.

## 11. Tham chiếu thực thi

- Checklist chi tiết theo phase: `FEATURE_TASKS.md`
