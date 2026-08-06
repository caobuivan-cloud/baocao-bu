# Feature Plan: Thay đổi logic cột Chấm job Dự kiến thành Hiệu suất dự kiến & Tối ưu hóa chống Timeout

> **Trạng thái**: ✅ ĐỒNG Ý
> **Review gate**: Đã review thành công round 2 (Sheets API + Parallel). Sẵn sàng chuyển sang feature-coordinator.
> **Feature slug**: change-expected-job-to-expected-performance
> **Tạo bởi**: feature-plan
> **Ngày tạo**: 2026-08-06

---

## 1. Bối cảnh và mục tiêu

- **Bối cảnh:** Hiện tại hệ thống đang lấy cột `Chấm job dự kiến` từ các sheet của file đơn vị để hiển thị và tổng hợp. Khi số lượng link lên tới 101 link, việc mở file tuần tự bằng `SpreadsheetApp` gây tốn thời gian và dễ bị timeout 6 phút của Google Apps Script.
- **Vấn đề cần giải quyết:** 
  1. Yêu cầu chuyển đổi cột `Chấm job dự kiến` thành cột `Hiệu suất dự kiến` (tổng của 5 cột thành phần dự kiến con: `Chấm job dự kiến`, `Nhuận dự kiến`, `OKR dự kiến`, `Lương chỉ tiêu DS dự kiến`, `Dự án dự kiến`).
  2. Tăng tốc độ quét dữ liệu, giảm thiểu tối đa nguy cơ timeout khi chạy với 100+ link Sheet.
- **Mục tiêu:** 
  - Backend đọc 5 cột và tính tổng chúng làm giá trị `Hiệu suất dự kiến`.
  - Áp dụng Google Sheets API nâng cao (Sheets Service) để lấy dữ liệu thô thay thế cho `SpreadsheetApp.openById` (nhẹ hơn và nhanh gấp 3-5 lần).
  - Tích hợp cơ chế gọi batch song song (Parallel request) từ Frontend (`Index.html`) để tận dụng khả năng xử lý đa luồng bất đồng bộ của Google Apps Script.
- **Kết quả mong đợi:** 
  - Tải dữ liệu chính xác cột tổng "Hiệu suất dự kiến".
  - Tổng thời gian quét 100+ link Sheet giảm đáng kể (kỳ vọng giảm từ >5 phút xuống dưới 2 phút), không còn bị lỗi timeout.

## 2. Phạm vi

### In scope
- Sửa đổi hàm quét dữ liệu `processSheetBatch` trong [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js) để sử dụng Google Sheets API (`Sheets.Spreadsheets.Values.get`) thay vì `SpreadsheetApp`.
- Bổ sung cấu hình API nâng cao trong `appsscript.json` (bật Sheets API service).
- Sửa đổi hàm ghi dữ liệu `exportToSpreadsheet` trong [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js) để đổi tên cột xuất ra và ghi giá trị tổng.
- Sửa đổi cấu trúc bảng hiển thị kết quả trong [Index.html](file:///d:/Project_VCC/Baocao-BU-webapp/Index.html).
- Tối ưu hóa hàm `runAggregation` và cơ chế gọi batch trong [Index.html](file:///d:/Project_VCC/Baocao-BU-webapp/Index.html) để chạy song song 3-4 luồng (Concurrency limit = 3) với kích thước Batch nhỏ hơn (`BATCH_SIZE = 3`).

### Out of scope
- Sử dụng cơ sở dữ liệu ngoài (như Firebase/SQL) để lưu trữ đệm.

## 3. Đối chiếu Knowledge Base

- **Quyết định kế thừa:** Giữ nguyên mô hình Google Apps Script Web App và giao diện UI Single-file (`Index.html`).
- **"Cấm kỵ" cần tránh:** Tránh hardcode chỉ số cột cố định. Sheets API sẽ trả về ma trận dữ liệu (Array of arrays), ta vẫn phải định vị chỉ số cột thông qua hàng tiêu đề đầu tiên.
- **Ràng buộc kiến trúc liên quan:** Phải khai báo Sheets service trong `appsscript.json` để Apps Script cấp quyền truy cập Sheets API v4.

## 4. Giả định và câu hỏi mở

### Giả định
- Các cột thành phần nếu để trống, không tồn tại hoặc lỗi công thức thì giá trị mặc định là `0`.
- Client có thể thực hiện đồng thời khoảng 3 request `google.script.run` song song mà không bị Google rate limit (quota giới hạn số lượng request đồng thời thường là 30 cho tài khoản thường).

### Câu hỏi mở
- *Không có câu hỏi blocking.*

## 5. Acceptance Criteria

- [ ] Backend quét đúng và đủ 5 cột dự kiến thông qua Sheets API thô.
- [ ] Backend tính tổng 5 cột này cho mỗi dòng dữ liệu và lưu vào thuộc tính `chamJobDuKien` (để tương thích ngược DTO).
- [ ] Giao diện Web App hiển thị cột "Hiệu suất dự kiến" thay thế cho cột "Chấm Job D.Kiến".
- [ ] Apps Script Manifest (`appsscript.json`) khai báo đúng dịch vụ `sheets`.
- [ ] Cơ chế gọi batch ở Client chạy song song tối đa 3 batch cùng lúc, tổng thời gian quét giảm mạnh.
- [ ] Google Sheet xuất ra và file Excel tải xuống hiển thị đúng cột "Hiệu suất dự kiến" với giá trị tổng chính xác.

## 6. Files và modules bị ảnh hưởng

| File/Module | Hành động | Lý do chạm vào | Rủi ro | Contract |
|-------------|-----------|----------------|--------|----------|
| [appsscript.json](file:///d:/Project_VCC/Baocao-BU-webapp/appsscript.json) | Sửa | Bật Sheets API Service. | 🟢 Thấp | Có (cấu hình dịch vụ) |
| [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js) | Sửa | Thay thế `SpreadsheetApp` bằng `Sheets.Spreadsheets.Values.get`. | 🟡 Trung bình (Thay đổi API kết nối) | Không |
| [Index.html](file:///d:/Project_VCC/Baocao-BU-webapp/Index.html) | Sửa | Thay thế hàm duyệt batch tuần tự bằng bộ điều phối batch song song (concurrency pool). | 🟡 Trung bình (Thay đổi luồng điều khiển) | Không |

## 7. Risk Triage và Review Focus

- **Review required:** Yes
- **Risk hotspots:** 
  - Khả năng xử lý khi gọi Sheets API với các file không có quyền truy cập (cần try-catch chính xác tránh ngắt dòng chảy song song).
  - Tần suất gọi song song quá cao có thể kích hoạt lỗi Quota Limit (429 Too Many Requests). Do đó, giới hạn concurrency ở mức 3 là tối ưu.
- **Review focus areas:** Kiểm tra việc parse dữ liệu thô từ Sheets API (API trả về chuỗi thay vì định dạng tự động như SpreadsheetApp).

## 8. Chiến lược triển khai

- **Phase strategy:** 
  - **Phase 1: Manifest & Backend Update (Sheets API)**: Cấu hình Sheets API và viết lại hàm trích xuất dữ liệu dùng API thô.
  - **Phase 2: Client Concurrency Update**: Thay đổi cơ chế gọi batch song song ở frontend.
- **Thứ tự triển khai:** Manifest -> Backend -> Frontend.

## 9. Test Strategy

- **Manual verification:**
  - So sánh tốc độ chạy thực tế với 101 link.
  - Kiểm tra tính đúng đắn của dữ liệu tổng hợp.

## 10. Rollback Plan

- Khôi phục mã nguồn từ các file gốc trước khi tối ưu hóa.

## 11. Tham chiếu thực thi

- Checklist chi tiết theo phase: `FEATURE_TASKS.md`
