# Báo cáo BU WebApp - Context for AI Assistants

---

## 1. Project Overview

- **Tên dự án**: Baocao-BU-webapp (Báo cáo BU WebApp)
- **Repo**: Google Apps Script Standalone / Clasp Web App
- **Trạng thái**: Active Development

### Tech Stack
- Frontend: HTML5 / Modern Vanilla CSS / JavaScript (Google Apps Script Web App Template)
- Backend: Google Apps Script (V8 Engine / JavaScript `Code.js`)
- Database: Google Sheets (External Sheets via Apps Script SpreadsheetApp)
- Auth: Google Workspace Account / OAuth2 (Managed via Google Apps Script Execution Context)
- CLI / Tooling: Google Clasp (`@google/clasp`)

---

## 2. `.agent/` Directory Navigation

### Core Maps
| File | Mô tả |
|------|------|
| [CONTEXT.md](./CONTEXT.md) | Bản đồ nhanh để onboard và resume |
| [KNOWLEDGE_BASE.md](./KNOWLEDGE_BASE.md) | Quyết định kiến trúc và lý do chiến lược |
| [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) | Snapshot cấu trúc thư mục, entry points, services và commands |

### Agent Skills
| Skill | Mô tả |
|------|------|
| [skills/README.md](./skills/README.md) | Tổng quan skill pack và flow chuẩn |
| [skills/project-init/SKILL.md](./skills/project-init/SKILL.md) | Chuẩn hóa, bổ sung, hoặc audit bộ `.agent/` |
| [skills/feature-plan/SKILL.md](./skills/feature-plan/SKILL.md) | Lập kế hoạch cho feature mới |
| [skills/feature-review/SKILL.md](./skills/feature-review/SKILL.md) | Review plan về kiến trúc, bảo mật, logic và rollout |
| [skills/feature-coordinator/SKILL.md](./skills/feature-coordinator/SKILL.md) | Triển khai feature theo phase và checklist |
| [skills/update-docs/SKILL.md](./skills/update-docs/SKILL.md) | Cập nhật docs sau khi code thay đổi |
| [skills/check-issue/SKILL.md](./skills/check-issue/SKILL.md) | Điều tra root cause của bug hoặc sự cố |
| [skills/docs-hygiene/SKILL.md](./skills/docs-hygiene/SKILL.md) | Rà soát sức khỏe hệ thống tài liệu và read-path |
| [skills/git-sync/SKILL.md](./skills/git-sync/SKILL.md) | Đồng bộ Git sau khi đã chốt docs và commit message |

---

## 3. Critical Files

| File | Mức độ | Ghi chú |
|------|------|---------|
| [Code.js](file:///d:/Project_VCC/Baocao-BU-webapp/Code.js) | CRITICAL | Backend Apps Script entry point (`doGet`, server-side data fetching/aggregation logic) |
| [Index.html](file:///d:/Project_VCC/Baocao-BU-webapp/Index.html) | CRITICAL | Frontend UI layout, styling, dán mã NV trực tiếp (multi-delimiter regex parser), bộ chọn kỳ nghiệm thu (Tháng/Năm) và client script giao tiếp với Apps Script backend |
| [.clasp.json](file:///d:/Project_VCC/Baocao-BU-webapp/.clasp.json) | CRITICAL | Cấu hình liên kết Google Apps Script project ID và clasp sync |
| [appsscript.json](file:///d:/Project_VCC/Baocao-BU-webapp/appsscript.json) | HIGH | Apps Script manifest (timezone, runtime V8, scopes) |

---

## 4. Quick Commands

```powershell
# Sync / Push code sang Google Apps Script
npx clasp push

# Pull code từ Google Apps Script về local
npx clasp pull

# Mở Apps Script editor trên trình duyệt
npx clasp open
```

---

*Last updated: 2026-08-06 | v1.0.0*
