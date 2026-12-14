# Reset Auth Navigation State — Design

## Intent

Sau đăng nhập, Navbar phải luôn bắt đầu với nút “Đăng xuất”; sau đăng xuất, form đăng nhập phải trống.

## Root cause

Điều hướng client bằng `router.replace()` có thể phục hồi cây route đã cache cùng state React cũ. Navbar giữ `loggingOut=true` từ lần đăng xuất trước, còn trang login giữ email và mật khẩu đã nhập.

## Approach

- Chọn tải tài liệu mới bằng `window.location.replace()` sau khi đăng nhập và đăng xuất thành công.
- Giữ các thuộc tính chống autofill hiện có trên form đăng nhập.
- Không thêm dependency, storage hoặc thay đổi API/session.

Reset riêng từng state không được chọn vì không xử lý chắc chắn cây route được phục hồi từ cache.

## Verification

Chạy test hiện có, ESLint, TypeScript và production build. Dự án chưa có hạ tầng DOM/E2E; không thêm abstraction chỉ để mock `window.location`.
