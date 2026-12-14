# Reset Auth Navigation State Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Loại bỏ state đăng nhập/đăng xuất cũ khi chuyển giữa `/login` và `/notes`.

**Architecture:** Dùng full-document navigation tại hai điểm xác thực thành công để hủy cây React cũ. API và session giữ nguyên.

**Tech Stack:** Next.js 16, React 19, TypeScript

**Spec:** `docs/superpowers/specs/2026-12-07-reset-auth-navigation-state-design.md`

## Global Constraints

- Không thêm dependency hoặc abstraction phục vụ riêng cho test.
- Không sửa API, cookie hoặc dữ liệu người dùng.

## Review Focus

- Điều hướng chỉ xảy ra sau khi API trả thành công.
- Khi API lỗi, thông báo và khả năng thử lại phải giữ nguyên.
- URL đích phải lần lượt là `/notes` và `/login`.

---

### Task 1: Reset client state at authentication boundaries

**Files:**
- Modify: `app/login/page.tsx`
- Modify: `components/Navbar.tsx`

**Interfaces:**
- Consumes: `window.location.replace(url)`.
- Produces: cây React mới sau đăng nhập và đăng xuất.

- [x] Thay `router.replace("/notes")` và `router.refresh()` bằng `window.location.replace("/notes")`.
- [x] Thay `router.replace("/login")` và `router.refresh()` bằng `window.location.replace("/login")`.
- [x] Xóa các import và biến `useRouter` không còn dùng.
- [x] Chạy `npm test`, `npm run lint`, `npx tsc --noEmit`, và `npm run build`; tất cả phải exit 0.
