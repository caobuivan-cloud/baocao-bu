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

*(Chưa có quyết định bổ sung)*
