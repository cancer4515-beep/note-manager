# Complete Audit Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hoàn thiện các lỗi build, dữ liệu, bảo mật, validation, UX và chất lượng mã được xác định trong audit Note Manager.

**Architecture:** Dùng các helper thuần TypeScript cho transaction JSON, rate limit, validation và định dạng ngày. Route handlers giữ trách nhiệm HTTP; store giữ toàn bộ khóa và ghi nguyên tử; test dùng Node test runner thông qua `jiti` đã có trong dependency tree.

**Tech Stack:** Next.js 16, React 19, TypeScript, Node test runner, jiti, bcryptjs, jose

**Spec:** `docs/superpowers/specs/2026-12-07-complete-audit-fixes-design.md`

## Global Constraints

- Không đọc ra hoặc thay đổi dữ liệu thật trong `data/users-db.json` và `data/notes-db.json`.
- Không tiết lộ `SESSION_SECRET`, mật khẩu, token hoặc cookie.
- Không thêm database/ORM; giải pháp transaction chỉ nhắm một tiến trình Node.js local.
- Không có Git metadata nên không tạo commit hoặc worktree.

## Review Focus

- Hai update JSON đồng thời phải giữ đủ cả hai kết quả, không trả thành công giả.
- Mutation thất bại/không tìm thấy không được ghi lại file.
- Body JSON lỗi hoặc note vượt giới hạn phải trả 400, không phải 500.
- Rate limiter phải mở lại sau cửa sổ thời gian và được reset sau đăng nhập thành công.
- Build với Cache Components không được bắt nhầm lỗi động từ `cookies()`.

---

### Task 1: Kiểm thử và helper an toàn

**Files:**
- Create: `tests/core.test.ts`
- Create: `lib/json-file-store.ts`
- Create: `lib/rate-limit.ts`
- Create: `lib/note-validation.ts`
- Create: `lib/note-date.ts`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Produces: `createJsonFileStore<T>()`, `createRateLimiter()`, `validateNoteInput()`, `formatNoteDate()`.

- [ ] Viết test thất bại cho transaction đồng thời, rate limit, validation và ngày Việt Nam.
- [ ] Chạy `npm test`; expected: FAIL vì helper chưa tồn tại.
- [ ] Viết implementation tối thiểu cho bốn helper.
- [ ] Chạy `npm test`; expected: toàn bộ test PASS.

### Task 2: Tích hợp transaction, validation và rate limit

**Files:**
- Modify: `lib/notes-store.ts`
- Modify: `lib/users-store.ts`
- Modify: `app/api/notes/route.ts`
- Modify: `app/api/notes/[id]/route.ts`
- Modify: `app/api/auth/login/route.ts`
- Modify: `app/api/auth/register/route.ts`
- Modify: `app/api/auth/me/route.ts`
- Modify: `types/note.ts`

**Interfaces:**
- Consumes: helper Task 1.
- Produces: mutation JSON tuần tự, HTTP 400/429 đúng và build không nuốt tín hiệu `cookies()`.

- [ ] Chuyển store sang `createJsonFileStore` và export `updateNotes`/`updateUsers`.
- [ ] Chuyển POST/PUT/DELETE/đăng ký sang callback transaction.
- [ ] Áp dụng validation note và rate limiter xác thực.
- [ ] Đưa đọc session của `/api/auth/me` ra ngoài `try/catch`.
- [ ] Chạy `npm test` và `npx tsc --noEmit`; expected: PASS.

### Task 3: Hoàn thiện UI, dữ liệu và metadata

**Files:**
- Modify: `components/NoteForm.tsx`
- Modify: `components/NoteCard.tsx`
- Modify: `components/DeleteNoteButton.tsx`
- Modify: `app/notes/[id]/page.tsx`
- Modify: `app/layout.tsx`
- Delete: `data/notes.ts`
- Delete: `data/users-store.ts`
- Delete: `public/file.svg`
- Delete: `public/globe.svg`
- Delete: `public/next.svg`
- Delete: `public/vercel.svg`
- Delete: `public/window.svg`

**Interfaces:**
- Consumes: giới hạn note và `formatNoteDate`.
- Produces: UX session hết hạn đúng, ngày Việt Nam, metadata tiếng Việt và repo gọn.

- [ ] Thêm maxLength client, redirect 401 khi xóa và định dạng ngày dùng chung.
- [ ] Đổi metadata sang Note Manager và `<html lang="vi">`.
- [ ] Xóa file/asset đã xác minh không có caller.
- [ ] Chạy `npm test` và `npm run lint`; expected: PASS.

### Task 4: Xác minh toàn dự án

**Files:**
- Verify only: toàn bộ project

**Interfaces:**
- Consumes: toàn bộ thay đổi Task 1–3.
- Produces: bằng chứng sẵn sàng nộp bài.

- [ ] Chạy `npm test`.
- [ ] Chạy `npm run lint`.
- [ ] Chạy `npx tsc --noEmit`.
- [ ] Chạy `npm run build` và xác nhận không có stack trace `cookies()`.
- [ ] Chạy smoke test API trên bản sao dữ liệu tạm; xác nhận auth, ownership và concurrent writes.
