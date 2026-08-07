# Phương Án Thiết Kế: Paste Mã Nhân Sự Trên UI & Caching Toàn Hệ Thống

Tài liệu này ghi nhận và tổng hợp phương án kỹ thuật chi tiết cho 2 yêu cầu (chưa triển khai code).

---

## Yêu Cầu 1: Giao Diện Cho Phép Paste Trực Tiếp Mã Nhân Sự (Multi-delimiter Support)

### 1. Mục tiêu & Luồng Trải Nghiệm (UX)
- Cho phép người dùng copy-paste danh sách Mã nhân sự từ Excel, Google Sheets, Skype, Teams, Notepad hoặc email trực tiếp vào một ô nhập trên UI.
- Hỗ trợ tự động chuẩn hóa và phân tách mã nhân sự theo các dấu ngăn cách phổ biến:
  - Dấu phẩy `,`
  - Dấu chấm phẩy `;`
  - Dấu chấm `.`
  - Dấu khoảng trắng (Space) ` `
  - Dấu xuống dòng (Line break / `char(10)` / `\n` / `\r\n`)
  - Thẻ Tab (`\t`)
  - Cho người dùng chọn kỳ nghiệm thu từ kỳ đến kỳ trên UI

### 2. Thiết Kế Giao Diện (UI)
- **Input Component**: Chuyển đổi từ `input text` đơn dòng sang `textarea` đa dòng (hoặc thành phần Tag-Input linh hoạt).
- **Xem trước & Làm sạch (Live Preview)**:
  - Khi paste, UI lập tức tính toán và hiển thị badge/thống kê: **Tổng số mã phát hiện được**, **Danh sách mã trùng lặp (nếu có)**, **Danh sách mã sau khi deduplicate**.
  - Nút bấm nhanh: "Xóa trùng", "Xóa toàn bộ", "Format lại chuẩn".

### 3. Logic Xử Lý Chuỗi (Regex & Cleaning)
```javascript
/**
 * Hàm phân tách chuỗi mã nhân sự theo regex các dấu phân cách
 * @param {string} rawInput 
 * @returns {string[]} Danh sách mã nhân sự đã dọn dẹp và deduplicate
 */
function parseEmployeeCodes(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return [];
  
  // Regex tách theo , ; . space tab line-break (char(10))
  const tokens = rawInput.split(/[\s,;.\r\n\t]+/);
  
  const cleanCodes = tokens
    .map(code => code.trim().toUpperCase())
    .filter(code => code.length > 0);
    
  // Loại bỏ trùng lặp (Unique)
  return Array.from(new Set(cleanCodes));
}
```

---

## Yêu Cầu 2: Phương Án Caching Toàn Hệ Thống (System-wide Caching Architecture)

### 1. Đặt Vấn Đề
Google Apps Script (GAS) có giới hạn về quota thời gian thực thi (Execution Time Limit: 6 phút/lần gọi) và tốc độ đọc/ghi Google Spreadsheet (`SpreadsheetApp`). Do đó, caching đóng vai trò sống còn để đảm bảo Web App phản hồi dưới 1-2 giây.

### 2. Mô Hình Cache Multi-Layer (Kiến trúc Caching Đa Tầng)

```
[ Frontend Browser ] ─── (1) In-Memory / sessionStorage ───► Tránh re-fetch trong cùng session UI
         │
         ▼
[ Google Apps Script (Backend) ]
         ├─── (2) CacheService (RAM Cache) ────────► Siêu nhanh (Hạn chế: Max 100KB/key, TTL 6h)
         └─── (3) PropertiesService / JSON Sheet ─► Cache dữ liệu cấu trúc lớn (TTL dài hạn)
         │
         ▼
[ Google Spreadsheet / Master Data ] ──────────────► Source of Truth (Gốc)
```

### 3. Chi Tiết Các Tầng Cache Proposed

#### Tầng 1: Client-side Caching (Browser UI)
- **Cơ chế**: Lưu kết quả tra cứu (danh mục phòng ban, danh sách nhân sự snapshot, bảng tra lương/chức danh) vào `sessionStorage` hoặc JS Global Variable.
- **Thời hạn (TTL)**: Cho tới khi reload trang hoặc sau 15-30 phút.
- **Tác dụng**: Giảm tối đa các lượt gọi `google.script.run` thừa khi user thao tác chuyển tab trên UI.

#### Tầng 2: GAS `CacheService` (Short-term High-speed Cache)
- **Cơ chế**: Sử dụng `CacheService.getScriptCache()` để cache các dữ liệu tra cứu tần suất cao (vd: Mapping Mã NV -> Tên/Đơn vị, Bảng tham chiếu hệ số).
- **Xử lý giới hạn 100KB**: Chuỗi JSON lớn hơn 100KB sẽ được nén/chia nhỏ thành các chunk (`key_chunk_0`, `key_chunk_1`) trước khi lưu vào CacheService.
- **TTL**: 1 - 6 giờ.

#### Tầng 3: Long-term Sheet/Property Cache (Snapshot Data)
- **Cơ chế**: Với các dữ liệu chốt theo kỳ/tháng (như Lương hạch toán, Cơ cấu nhân sự tháng N), dữ liệu được tổng hợp 1 lần và lưu bản snapshot dạng JSON vào một Sheet ẩn tên `_CACHE_STORE` hoặc `PropertiesService`.
- **Invalidation Strategy (Cơ chế xóa/làm mới cache)**:
  - **Manual Flush**: Nút "Xóa Cache & Tải Lại Dữ Liệu" dành cho Admin trên UI.
  - **Auto Flush on Edit**: Tự động vô hiệu hóa cache khi Admin bấm nút "Cập nhật dữ liệu" hoặc "Chốt kỳ".
  - **Time-based Expiration**: Tự làm mới sau 24h.

### 4. Đề Xuất Các API & Helper Function Sẽ Xây Dựng
1. `CacheManager.get(key)`: Đọc cache từ CacheService / Storage.
2. `CacheManager.put(key, data, ttlSeconds)`: Lưu cache (tự chia nhỏ chunk nếu dữ liệu > 100KB).
3. `CacheManager.invalidate(keyPattern)`: Xóa cache theo key hoặc toàn bộ hệ thống.
4. `getOrFetch(key, fetchFunction, ttl)`: Pattern bọc hàm đọc DB: nếu có cache thì trả về ngay, nếu chưa thì gọi `fetchFunction` rồi lưu cache.

---

## Kế Hoạch Triển Khai Tiếp Theo (Next Steps)
1. **Duyệt phương án**: Kiểm tra và điều chỉnh thiết kế theo góp ý của bạn.
2. **Lập Task & Implementation Plan**: Khi được yêu cầu bắt đầu code, sẽ tạo `FEATURE_PLAN.md` chi tiết cho từng phần.
