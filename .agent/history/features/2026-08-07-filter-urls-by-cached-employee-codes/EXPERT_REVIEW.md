---
source: feature-review
feature: filter-urls-by-cached-employee-codes
round: 1
timestamp: 2026-08-07T14:49:15+07:00
verdict: ✅ ĐỒNG Ý
---

# Expert Review: filter-urls-by-cached-employee-codes

## Findings

### FR-01: Tối ưu hóa API Call & Cần phân biệt Rõ Logic Fallback khi Mã NV không tìm thấy trong Cached Sheet
- **Severity**: Low
- **Confidence**: High
- **Issue**: Plan đề xuất fallback mở toàn bộ 100+ Sheet URLs nếu không tìm thấy mã NV trong tab `Cached`. Việc này có ưu điểm tránh bỏ sót dữ liệu nếu cache chưa kịp sync, nhưng nếu người dùng nhập sai/gõ nhầm mã NV, hệ thống sẽ vô tình bị đẩy về luồng chậm (mở 100+ URLs).
- **Evidence**: `FEATURE_PLAN.md` dòng 52 & dòng 55.
- **Impact**: Người dùng gõ sai mã NV sẽ nhận kết quả rỗng nhưng phải chờ vài chục giây thay vì trả về kết quả rỗng ngay lập tức.
- **Required Fix**: Trong implementation, ưu tiên sử dụng `Sheets.Spreadsheets.Values.get` 1 lần duy nhất trên Master Sheet để đọc tab `Cached!A:E`. Nếu tab `Cached` có dữ liệu (có rows) mà Mã NV không tìm thấy -> coi như không có sheet liên quan (trả về mảng rỗng `[]` để kết thúc nhanh trong 0.5s). Chỉ fallback đọc full tab `List` khi tab `Cached` bị lỗi API hoặc hoàn toàn rỗng/chưa được tạo.

## Khuyến nghị không chặn rollout
- Đảm bảo khi đọc tab `Cached` dùng `Sheets.Spreadsheets.Values.get(masterId, 'Cached!A:E')` thay vì dùng `SpreadsheetApp.openById().getSheetByName()` để giữ thời gian đọc cache dưới 300ms.
- Chuẩn hóa so sánh Mã nhân sự: `.toString().trim().toLowerCase()`.

## Cần xác thực thêm
- Không có
