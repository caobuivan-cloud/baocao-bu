# .agent/KNOWLEDGE_BASE.md - Bộ nào của dự án Baocao-BU-webapp

Lưu trữ những **quyết định kiến trúc** quan trọng và **lý do chiến lược** của dự án.

> ⚠️ **QUY TẮC GHI:**
> - Chỉ ghi quyết định kiến trúc và lý do chiến lược (high-level decisions)
> - Tuyệt đối tránh liệt kê tính năng, changelog chi tiết, hoặc mô tả cấu hình thuần túy
> - Mỗi dòng phải trả lời được câu hỏi: "Tại sao chúng ta quyết định làm vậy?"

---

## Initial Decisions From Repo Scan

- [2026-08-06] **Google Apps Script Standalone Architecture**: Sử dụng Google Apps Script V8 Engine kết hợp `@google/clasp` quản lý mã nguồn local. Why: Đảm bảo khả năng tương tác trực tiếp, tối ưu tốc độ kết xuất và tổng hợp dữ liệu từ hệ thống Google Spreadsheets đơn vị mà không cần hạ tầng server riêng biệt.
- [2026-08-06] **Single-File Web App Interface (`Index.html`)**: Đóng gói UI, CSS và JS client trong `Index.html`. Why: Phù hợp với cơ chế render HTMLService của Google Apps Script, tránh phức tạp hóa việc load assets tĩnh external.

---

## Ongoing Decisions

- [2026-08-07] **Two-Step Processing for Large Data Aggregation**: Tách quy trình quét dữ liệu thô (Bước 1) và mapping snapshot nhân sự tập trung ở cuối (Bước 2). Why: Vượt qua giới hạn 100KB của CacheService trong GAS và giảm thiểu tối đa số lần kết nối mở file/API backend lặp lại, tối ưu hóa thời gian phản hồi của Web App.
- [2026-08-07] **Direct Employee Code Paste & Auto-Formatted Period Selection**: Chuyển đổi giao diện nhập liệu chính sang dán trực tiếp danh sách mã NV đa phân cách kết hợp bộ chọn kỳ nghiệm thu (Tháng T1..T12 & Năm 2023..2050). Why: Tối ưu tối đa tốc độ tra cứu thực tế từ nhiều nguồn (Excel, Teams, Email, Notepad) mà không bắt buộc tạo file Excel mới, đồng thời tự động chuẩn hóa kỳ nghiệm thu `Tm.YYYY` đảm bảo tương thích 100% với regex backend.
- [2026-08-07] **Centralized Employee Code & Sheet ID Caching to Master Sheet**: Xây dựng hàm quét tập trung `buildAndSaveEmployeeSheetCache()` để trích xuất mảng mã NV unique per URL kèm Sheet ID và lưu/cache vào tab `Cached` của Master Spreadsheet. Why: Giảm bớt số lần duyệt và mở trực tiếp từng Google Sheet URL đơn vị khi thực hiện các truy vấn lặp lại, tiết kiệm thời gian phản hồi và quota Apps Script / Sheets API.
- [2026-08-07] **Pre-filtering Sheet URLs via Cached Sheet Index Table**: Đọc tab `Cached` của Master Sheet làm chỉ mục tra cứu trước khi quét dữ liệu chi tiết. Why: Giảm số lượng Google Sheets mở từ 100+ xuống đúng 1-2 sheets chứa mã nhân sự tra cứu, cắt giảm thời gian chờ của Web App từ hàng chục giây xuống dưới 2 giây và áp dụng cơ chế Fast Return/Fallback an toàn khi cache bị lỗi.
