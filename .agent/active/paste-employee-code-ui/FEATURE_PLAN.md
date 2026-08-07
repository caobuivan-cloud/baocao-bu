# Feature Plan: Giao diện Paste Trực Tiếp Mã Nhân Sự (Multi-delimiter Support) & Bộ Chọn Kỳ Nghiệm Thu (Tháng/Năm)

> **Trạng thái**: ✅ ĐỒNG Ý
> **Review gate**: Đã thông qua feature-review, sẵn sàng triển khai bằng feature-coordinator
> **Feature slug**: paste-employee-code-ui
> **Tạo bởi**: feature-plan
> **Ngày tạo**: 2026-08-07

---

## 1. Bối cảnh và mục tiêu

- **Bối cảnh:** Hiện tại giao diện Web App `Index.html` chỉ cho phép nhập tiêu chí tìm kiếm nhân sự thông qua việc upload file Excel (`.xlsx`, `.xls`, `.csv`). Người dùng thường có nhu cầu tra cứu nhanh danh sách Mã NV được sao chép từ Excel, Google Sheets, Skype, Teams, Notepad hoặc Email mà không muốn phải tạo một file Excel mới để upload.
- **Vấn đề cần giải quyết:** Thiếu thành phần giao diện nhập liệu trực tiếp bằng văn bản (Textarea/Modal Paste) hỗ trợ phân tách chuỗi mã nhân sự theo đa dạng các ký tự phân cách thực tế, cũng như thiếu cụm ô chọn khoảng kỳ nghiệm thu ("Từ kỳ" -> "Đến kỳ") chuẩn hóa theo cấu trúc `Tm.YYYY` hiện tại của backend.
- **Mục tiêu:**
  1. Cung cấp ô nhập liệu đa dòng (Textarea) linh hoạt trên `Index.html`, tự động phân tách, làm sạch, định dạng chuẩn (trim/uppercase), loại bỏ mã trùng lặp (deduplicate) và hiển thị xem trước (Live Preview) số lượng mã hợp lệ.
  2. Bổ sung bộ chọn Kỳ nghiệm thu trực quan gồm cụm **Tháng (T1 -> T12)** và **Năm (2023 -> 2050)** có hỗ trợ Search / Auto-complete cho cả **Từ kỳ** và **Đến kỳ**, tự động ghép thành chuỗi kỳ chuẩn `Tm.YYYY` (ví dụ `T1.2026`) tương thích với backend `expandPeriodRange()`.
- **Kết quả mong đợi:** Người dùng có thể paste trực tiếp danh sách mã NV với bất kỳ dấu phân cách nào (`,`, `;`, `.`, space, tab, line-break), dễ dàng chọn/tìm kiếm Từ kỳ - Đến kỳ dạng `T1..T12` và `2023..2050`, sau đó bấm nút khởi chạy tổng hợp dữ liệu mượt mà, đồng thời giữ nguyên khả năng upload file Excel song song.

## 2. Phạm vi

### In scope
- Thiết kế và tích hợp giao diện Paste trực tiếp (bổ sung ô Textarea / Tab Paste hoặc Modal Paste cạnh khu vực Dropzone Excel hiện tại trong `Index.html`).
- **Bộ chọn Kỳ nghiệm thu UI (Từ kỳ -> Đến kỳ)**:
  - Cụm **Từ kỳ**: 1 ô chọn Tháng (`T1` đến `T12`) + 1 ô chọn Năm (`2023` đến `2050`).
  - Cụm **Đến kỳ**: 1 ô chọn Tháng (`T1` đến `T12`) + 1 ô chọn Năm (`2023` đến `2050`).
  - Hỗ trợ tính năng Tìm kiếm / Auto-complete (sử dụng `<datalist>` hoặc HTML5 Select có searchable dropdown / custom combobox nhẹ).
  - Tự động định dạng chuỗi thành `Tm.YYYY` (ví dụ: `T1.2026`, `T12.2026`).
- **Mô-đun Regex & Cleaning JavaScript Client-side**:
  - Tách mã theo regex: `,`, `;`, `.`, khoảng trắng, tab (`\t`), xuống dòng (`\n`, `\r\n`, `char(10)`).
  - Trim khoảng trắng thừa, chuyển thành chữ hoa (UpperCase), loại bỏ các phần tử rỗng.
- **Hiển thị Live Preview**: Tổng số mã nhận diện, Số mã trùng lặp phát hiện được, Số mã hợp lệ sau deduplicate.
- **Các nút tương tác nhanh**: "Format chuẩn", "Xóa trùng", "Xóa toàn bộ".
- **Tích hợp dữ liệu**: Tự động ghép mã NV và chuỗi kỳ nghiệm thu (`tuKy`, `denKy`) đã chọn thành mảng `uploadedCriteria` gửi sang `runAggregation()`.
- Đảm bảo tương thích responsive layout trên cả PC và thiết bị di động.

### Out of scope
- Thay đổi cấu trúc backend `processSheetBatch` hay `expandPeriodRange` trên `Code.js` (Backend đã hỗ trợ sẵn chuỗi format `Tm.YYYY`).
- Triển khai Caching System toàn hệ thống (Yêu cầu 2 trong tài liệu đề xuất - sẽ được tách thành feature plan riêng `system-wide-caching`).

## 3. Đối chiếu Knowledge Base

- **Quyết định kế thừa:**
  - **Single-File Web App Interface (`Index.html`)**: Tất cả UI HTML, CSS và Client JavaScript phải được đóng gói gọn gàng bên trong `Index.html`, tuân thủ cơ chế render `HtmlService` của Google Apps Script (không dùng file asset tĩnh external).
  - **Hàm `expandPeriodRange` Backend**: Đã hỗ trợ sẵn định dạng `Tm.yyyy` (ví dụ `T1.2026`) và `Qq.yyyy` (ví dụ `Q1.2026`). Chuỗi `T1.2026` sinh ra từ UI hoàn toàn khớp với regex backend.
- **"Cấm kỵ" cần tránh:**
  - Không phá vỡ luồng upload file Excel hiện có (`parseExcelFile`).
  - Không dùng các thư viện UI cồng kềnh ngoài (dùng Vanilla JS + Custom Dropdown/Datalist gọn nhẹ).
- **Ràng buộc kiến trúc liên quan:**
  - `uploadedCriteria` trên client JS là mảng object `{ maNV, tuKy, denKy }`. Mọi item tạo ra từ Paste Input sẽ nhận `tuKy = 'T' + thangTu + '.' + namTu` và `denKy = 'T' + thangDen + '.' + namDen`.

## 4. Giả định và câu hỏi mở

### Giả định
- Danh sách Năm hiển thị từ **2023 đến 2050**.
- Danh sách Tháng hiển thị từ **T1 đến T12**.
- Nếu người dùng không chọn Tháng/Năm (để trống cả 2), hệ thống đặt `tuKy = ""` và `denKy = ""` (nghĩa là quét tất cả các kỳ).
- Nếu người dùng chỉ chọn Từ kỳ mà không chọn Đến kỳ, Đến kỳ sẽ tự động lấy bằng Từ kỳ.

### Câu hỏi mở
- [Non-blocking] Có cần bổ sung tùy chọn chọn Quý (Q1 -> Q4) trên UI ngoài Tháng (T1 -> T12) không? (Backend đã hỗ trợ `Q1.2026`, tuy nhiên hiện tại nhu cầu chọn theo Tháng T1..T12 đáp ứng đủ 99% trường hợp).

## 5. Acceptance Criteria

- [ ] Hiển thị khu vực/tab Paste danh sách Mã NV rõ ràng, thẩm mỹ, khớp với theme Dark Mode của Web App (`#0b0f19`, `#131b2e`).
- [ ] Cụm bộ chọn Kỳ nghiệm thu hiển thị rõ 2 phần **Từ kỳ** và **Đến kỳ**, mỗi phần có ô chọn Tháng (T1 -> T12) và ô chọn Năm (2023 -> 2050) có tìm kiếm/gợi ý (Auto-complete).
- [ ] Khi chọn Tháng `T3` và Năm `2026`, client sinh ra chuỗi kỳ chuẩn `T3.2026`.
- [ ] Paste chuỗi có chứa nhiều loại phân cách hỗn hợp nhận diện chính xác danh sách mã NV.
- [ ] Tự động lọc ô rỗng, deduplicate và cập nhật Live Preview thời gian thực.
- [ ] Nút "Format chuẩn", "Xóa trùng", "Xóa toàn bộ" hoạt động chính xác.
- [ ] Khi bấm nút "Run", hệ thống gán `tuKy` và `denKy` đã chọn vào từng item trong `uploadedCriteria` gửi sang `runAggregation()`.
- [ ] Không ảnh hưởng đến tính năng kéo thả file Excel hiện tại.

## 6. Files và modules bị ảnh hưởng

| File/Module | Hành động | Lý do chạm vào | Rủi ro | Contract |
|-------------|-----------|----------------|--------|----------|
| [Index.html](file:///d:/Project_VCC/Baocao-BU-webapp/Index.html) | Sửa | Thêm HTML component (Textarea, Dropdown Tháng/Năm Auto-complete), CSS styling, JS parsing & handling logic | 🟢 Thấp | `uploadedCriteria` format `{ maNV, tuKy, denKy }` với `tuKy`/`denKy` dạng `Tm.YYYY` |

## 7. Risk Triage và Review Focus

- **Review required:** No (Rủi ro thấp, hoàn toàn nằm ở client-side UI)
- **Risk hotspots:**
  - Định dạng chuỗi kỳ: Đảm bảo chuỗi sinh ra (`T1.2026`) khớp 100% với regex trong `expandPeriodRange()` của `Code.js`.
  - UX Auto-complete: Đảm bảo ô chọn Tháng/Năm hoạt động mượt mượt trên mobile/desktop không bị lấp giao diện.
- **Review focus areas:**
  - Bố trí layout: Đặt cụm chọn Tháng/Năm ở phía trên hoặc bên cạnh ô Textarea Paste sao cho trực quan và tiết kiệm không gian.
- **Known pitfalls / historical issues:** N/A
- **Dependencies / rollout concerns:** Không ảnh hưởng backend `Code.js`.

## 8. Chiến lược triển khai

- **Phase strategy:** 2 Phase
  - Phase 1: Xây dựng bộ helper JS sinh danh sách Tháng (T1..T12), Năm (2023..2050) và logic ghép chuỗi `Tm.YYYY`.
  - Phase 2: Dựng UI Component (Textarea, Searchable Select Tháng/Năm Từ kỳ - Đến kỳ, Live Badge, Buttons) và đấu nối với `runAggregation()`.
- **Thứ tự triển khai:**
  1. Tạo hàm `buildPeriodString(thang, nam)` và helper kiểm tra hợp lệ.
  2. Bổ sung HTML/CSS trong `Index.html` (Tab Switch + cụm chọn Từ kỳ/Đến kỳ với `<datalist>` hoặc Select Auto-complete).
  3. Gắn sự kiện `input` / `change` để cập nhật Live Preview và chuỗi kỳ.
  4. Đấu nối nút "Run" ghép `uploadedCriteria` gửi backend.
- **Điểm cần phối hợp:** Test kiểm tra kết quả trả về từ `processSheetBatch` khi lọc theo `T1.2026` -> `T6.2026`.

## 9. Test Strategy

- **Automated tests:** Chạy script test JS kiểm tra chuỗi `buildPeriodString('T3', '2026')` -> `'T3.2026'` và đối chiếu với logic match của `expandPeriodRange()`.
- **Manual verification:**
  - Chọn Từ kỳ `T1` - `2026`, Đến kỳ `T6` - `2026`, paste 5 mã NV -> Bấm Run -> Kiểm tra kết quả tổng hợp lọc đúng khoảng từ T1.2026 đến T6.2026.
  - Gõ tìm kiếm năm `2028` trong ô chọn năm -> Hệ thống auto-complete năm 2028.
  - Test để trống kỳ -> Hệ thống quét tất cả kỳ.
  - Chạy quét thực tế với backend qua `runAggregation()`.

## 10. Rollback Plan

- Giữ nguyên hàm `parseExcelFile` và layout cũ trong Git commit. Nếu UI Paste phát sinh lỗi, rollback lại phiên bản `Index.html` trước đó mà không ảnh hưởng backend.

## 11. Tham chiếu thực thi

- Checklist chi tiết theo phase: [FEATURE_TASKS.md](file:///d:/Project_VCC/Baocao-BU-webapp/.agent/active/paste-employee-code-ui/FEATURE_TASKS.md)
