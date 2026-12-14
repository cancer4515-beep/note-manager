# Clear Login Fields After Logout — Design

## Intent

Sau khi người dùng đăng xuất và quay về `/login`, trình duyệt không tự điền lại email hoặc mật khẩu đã lưu.

## Approach

- Chọn giải pháp nhỏ nhất: tắt autofill trên form đăng nhập, đặt email là `autocomplete="off"` và mật khẩu là `autocomplete="new-password"`.
- Không thêm state, cookie, localStorage hoặc dependency mới vì dữ liệu trong React đã khởi tạo rỗng; nguồn gây ra hiện tượng là password manager của trình duyệt.
- Đánh đổi: trình duyệt cũng sẽ không tự điền thông tin ở các lần mở trang đăng nhập khác.

## Verification

Kiểm tra ESLint, TypeScript và production build. Không thêm test dò nội dung JSX vì test đó chỉ kiểm tra văn bản nguồn, không kiểm tra được hành vi password manager thực tế.
