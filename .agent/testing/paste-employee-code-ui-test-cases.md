# Test Cases: Giao Diện Paste Mã Nhân Sự & Bộ Chọn Kỳ Nghiệm Thu

> **Feature slug**: `paste-employee-code-ui`  
> **Ngày tạo**: 2026-08-07  
> **Phạm vi**: Client UI `Index.html`, Regex Parser, Live Preview Badges, Period Selector Validation & Batch Aggregation Wiring.

---

## 1. Happy Path Test Cases

| ID | Tên Kịch Bản | Các Bước Thực Hiện | Kết Quả Kỳ Vọng | Trạng Thái |
|----|--------------|---------------------|------------------|------------|
| HP-01 | Paste danh sách mã NV từ phẩy / chấm phẩy | Paste string `VCC001, VCC002; VCC003` vào Textarea | Badge hiện Mã phát hiện: 3, Mã trùng: 0, Hợp lệ: 3 | ✅ Pass |
| HP-02 | Paste danh sách mã NV từ dòng mới (Excel copy) | Paste chuỗi xuống dòng chứa `NV001\nNV002\nNV003` | Tách thành 3 mã NV hợp lệ | ✅ Pass |
| HP-03 | Chọn Từ kỳ T1 - 2026 và Đến kỳ T6 - 2026 | Chọn Tháng `T1`, Năm `2026` ở Từ kỳ; Tháng `T6`, Năm `2026` ở Đến kỳ | `uploadedCriteria` tạo object với `tuKy: "T1.2026"`, `denKy: "T6.2026"` | ✅ Pass |
| HP-04 | Nút Format chuẩn | Dán chuỗi `vcc001, vcc002; vcc001` -> Click "Format chuẩn" | Chuỗi trong Textarea được đưa về dạng `VCC001, VCC002, VCC001` | ✅ Pass |
| HP-05 | Nút Xóa trùng | Dán chuỗi `VCC001, VCC002, VCC001` -> Click "Xóa trùng" | Chuỗi được làm sạch còn `VCC001, VCC002` | ✅ Pass |

---

## 2. Negative & Validation Test Cases

| ID | Tên Kịch Bản | Các Bước Thực Hiện | Kết Quả Kỳ Vọng | Trạng Thái |
|----|--------------|---------------------|------------------|------------|
| NV-01 | Bấm Run khi Textarea trống | Để trống Textarea -> Click "Run" | Alert: "Vui lòng nhập hoặc paste ít nhất 1 mã nhân sự để tra cứu!" | ✅ Pass |
| NV-02 | Chưa chọn Tháng cho Từ kỳ | Điền Năm `2026` ở Từ kỳ, để trống Tháng -> Click "Run" | Alert: "Vui lòng chọn Tháng cho Từ kỳ (từ T1 đến T12)!" + Focus vào ô Tháng Từ kỳ | ✅ Pass |
| NV-03 | Chưa chọn Năm cho Từ kỳ | Điền Tháng `T1` ở Từ kỳ, để trống Năm -> Click "Run" | Alert: "Vui lòng chọn Năm cho Từ kỳ (từ 2023 đến 2050)!" + Focus vào ô Năm Từ kỳ | ✅ Pass |
| NV-04 | Điền Đến năm mà không chọn Đến tháng | Điền Đến năm `2026`, để trống Đến tháng -> Click "Run" | Alert: "Vui lòng chọn Tháng cho Đến kỳ (từ T1 đến T12)!" | ✅ Pass |

---

## 3. Edge Cases & Responsive Testing

| ID | Tên Kịch Bản | Các Bước Thực Hiện | Kết Quả Kỳ Vọng | Trạng Thái |
|----|--------------|---------------------|------------------|------------|
| EC-01 | Chuỗi phân cách hỗn hợp | Paste `VCC001,  VCC002;\tVCC003.VCC004\n\rVCC005` | Tách chính xác 5 mã NV không sót ký tự phân cách | ✅ Pass |
| EC-02 | Auto-complete chọn năm | Nhập `2028` vào ô Chọn năm | Datalist hiển thị gợi ý `2028` | ✅ Pass |
| EC-03 | Đóng mở modal Xem lại kết quả | Click nút "👁️ Xem lại kết quả" | Hiển thị modal kết quả cached từ đợt quét trước | ✅ Pass |
