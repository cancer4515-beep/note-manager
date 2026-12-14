# Clear Login Fields After Logout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ngăn trình duyệt tự điền lại email và mật khẩu sau khi người dùng đăng xuất.

**Architecture:** Chỉ thay đổi thuộc tính autocomplete của form đăng nhập. Không thay đổi API, session hoặc luồng điều hướng.

**Tech Stack:** Next.js 16, React 19, TypeScript

**Spec:** `docs/superpowers/specs/2026-12-07-clear-login-after-logout-design.md`

## Global Constraints

- Không thêm dependency hoặc cơ chế lưu trạng thái mới.
- Không thay đổi dữ liệu người dùng hay session phía server.

## Review Focus

- Form phải vẫn gửi đúng email và mật khẩu do người dùng tự nhập.
- Password manager không được nhận trường mật khẩu là mật khẩu đăng nhập hiện tại.

---

### Task 1: Disable login autofill

**Files:**
- Modify: `app/login/page.tsx`

**Interfaces:**
- Consumes: HTML `autocomplete` behavior.
- Produces: Login form không tự động khôi phục thông tin đăng nhập.

- [x] Thêm `autoComplete="off"` cho form và trường email.
- [x] Thêm `autoComplete="new-password"` cho trường mật khẩu.
- [x] Chạy `npm run lint`, `npx tsc --noEmit`, và `npm run build`; tất cả phải exit 0.
