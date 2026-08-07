# Project Structure - Baocao-BU-webapp

> Tạo ngày: 2026-08-06
> Cập nhật gần nhất: 2026-08-07
> Mục đích: Lưu snapshot cấu trúc codebase để AI có thể onboard và resume nhanh.

---

## 1. Snapshot cây thư mục

```text
Baocao-BU-webapp/
|-- .agent/
|   |-- CONTEXT.md
|   |-- KNOWLEDGE_BASE.md
|   |-- PROJECT_STRUCTURE.md
|   |-- skills/
|   |-- history/
|       |-- features/
|           |-- 2026-08-07-filter-urls-by-cached-employee-codes/
|-- .clasp.json
|-- appsscript.json
|-- Code.js
|-- Index.html
```

## 2. Entry Points

| Loại | File/Path | Vai trò | Ghi chú |
|------|-----------|---------|---------|
| Frontend | `Index.html` | UI web application | Gồm HTML, Inline CSS, Client JS |
| Backend | `Code.js` | Apps Script Server-side | Chứa `doGet()`, endpoints API, tra cứu index tab Cached & tổng hợp dữ liệu Google Sheets |
| Apps Script Manifest | `appsscript.json` | Cấu hình Runtime & App | Runtime V8, Timezone Asia/Bangkok |
| Clasp Config | `.clasp.json` | Kết nối Apps Script Cloud | Chứa Script ID để push/pull code |

## 3. Services / Modules chính

| Module/Service | Path | Trách nhiệm | Phụ thuộc chính |
|----------------|------|-------------|------------------|
| [Server Backend] | `Code.js` | Phục vụ Web App request, lọc URLs qua chỉ mục tab Cached, tổng hợp dữ liệu lương/đơn vị từ Google Spreadsheets | `SpreadsheetApp`, `HtmlService`, `Sheets API` |
| [Client Frontend] | `Index.html` | Hiển thị giao diện báo cáo, dán mã NV đa phân cách, tra cứu URLs đã lọc từ server và thực thi quét dữ liệu song song | Google Apps Script Client API |

## 4. Config / Infra quan trọng

| File | Nhóm | Ý nghĩa | Lưu ý khi chỉnh sửa |
|------|------|---------|---------------------|
| `.clasp.json` | Tooling | Cấu hình scriptId của dự án Google Apps Script | Không sửa `scriptId` nếu không muốn đổi dự án đích |
| `appsscript.json` | Config | Khai báo timezone, OAuth scope, runtime engine | Cần lưu ý khi bổ sung thư viện ngoài hoặc đổi scope |

## 5. Commands

| Mục đích | Lệnh | Điều kiện | Ghi chú |
|----------|------|-----------|---------|
| Push code | `npx clasp push` | Đã đăng nhập clasp (`npx clasp login`) | Đẩy code từ local lên Google Apps Script |
| Pull code | `npx clasp pull` | Đã đăng nhập clasp (`npx clasp login`) | Tải code từ Google Apps Script về local |
| Mở Editor | `npx clasp open` | Đã đăng nhập clasp | Mở Google Apps Script Web Editor |

## 6. Luồng đọc nhanh cho AI

- Khi sửa UI / Giao diện: đọc [Index.html](file:///d:/Project_VCC/Baocao-BU-webapp/Index.html) trước.
- Khi sửa Logic xử lý dữ liệu / API Server: đọc [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js) trước.
- Khi sửa Cấu hình deploy / Clasp: đọc [.clasp.json](file:///d:/Project_VCC/Baocao-BU-webapp/.clasp.json) và [appsscript.json](file:///d:/Project_VCC/Baocao-BU-webapp/appsscript.json).

## 7. Ghi chú từ lần quét đầu

- Package manager: N/A (Google Apps Script Standalone Project managed via `@google/clasp`)
- Kiểu repo: Single Apps Script Web App
- Test framework: N/A
- Điểm dễ nhầm: Mã nguồn chạy trực tiếp trên V8 engine của Apps Script (`Code.js` và `Index.html`), không dùng Node.js runtime ở production.
