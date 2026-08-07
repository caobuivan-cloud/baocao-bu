# Frontend Changelog - Baocao-BU-webapp

## [Unreleased] - 2026-08-07

### Added
- **Cột Hiệu suất thực đạt trên giao diện Web UI**: Thêm cột `Hiệu suất thực đạt` (màu xanh cyan `#38bdf8`) vào bảng hiển thị chi tiết modal.
- **Tỷ lệ % Hiệu suất**: Cập nhật công thức tính tỷ lệ % thành `(Hiệu suất thực đạt / Hiệu suất dự kiến) * 100`.
- **Xuất dữ liệu CSV & Google Sheets**: Đồng bộ thêm thuộc tính `Hiệu suất thực đạt` vào file CSV tải xuống và xuất file Google Sheet kết quả.
- **Giao diện Paste Mã Nhân Sự Trực Tiếp**: Thêm ô Textarea nhập liệu đa dòng hỗ trợ dán danh sách mã nhân sự từ Excel, Google Sheets, Teams, Email hoặc Notepad.
- **Client-side Multi-delimiter Regex Parser**: Tự động phân tách chuỗi mã nhân sự theo các dấu phân cách linh hoạt (dấu phẩy, chấm phẩy, dấu chấm, khoảng trắng, tab, xuống dòng), chuẩn hóa chữ hoa (`toUpperCase()`), trim khoảng trắng và loại bỏ mã trùng lặp (`Set`).
- **Bộ Chọn Kỳ Nghiệm Thu (Tháng & Năm)**:
  - Cụm **Từ kỳ** và **Đến kỳ** gồm 2 ô nhập chọn: **Tháng (T1..T12)** và **Năm (2023..2050)** hỗ trợ Auto-complete / Search nhanh qua HTML5 `<datalist>`.
  - Tự động ghép chuỗi kỳ nghiệm thu theo định dạng chuẩn `Tm.YYYY` (ví dụ `T1.2026`) tương thích 100% với backend Apps Script.
- **Live Preview Badges**: Thống kê số lượng mã thời gian thực (Mã phát hiện, Mã trùng lặp, Mã hợp lệ sau lọc).
- **Thao tác nhanh**: Nút "Format chuẩn", "Xóa trùng", "Xóa toàn bộ" giúp làm sạch dữ liệu trước khi tra cứu.
- **Cảnh báo Validation**: Kiểm tra và đưa ra thông báo nhắc nhở khi người dùng chưa chọn Tháng hoặc Năm cho kỳ nghiệm thu trước khi khởi chạy.

### Changed
- **Đồng bộ Layout Nút Hành Động**: Chuẩn hóa cụm nút chạy chính gồm 2 nút song song: **Run** và **👁️ Xem lại kết quả**.
- **Chế độ Mặc định UI**: Đặt giao diện Paste Mã Nhân Sự làm giao diện chính mặc định khi mở ứng dụng và ẩn tab Upload File Excel.
