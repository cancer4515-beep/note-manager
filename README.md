# Note Manager
[![Note Manager CI](https://github.com/cancer4515-beep/note-manager/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/cancer4515-beep/note-manager/actions/workflows/ci.yml)
Note Manager là ứng dụng web quản lý ghi chú cá nhân được xây dựng bằng Next.js. Người dùng có thể tạo tài khoản, đăng nhập và quản lý các ghi chú của riêng mình.

## Tính năng

- Đăng ký, đăng nhập và đăng xuất.
- Mật khẩu được băm bằng `bcryptjs` trước khi lưu.
- Phiên đăng nhập sử dụng JWT trong cookie `HttpOnly`.
- Tạo, xem, chỉnh sửa và xóa ghi chú.
- Tìm kiếm ghi chú theo tiêu đề hoặc nội dung, không phân biệt dấu tiếng Việt.
- Mỗi người dùng chỉ có thể truy cập ghi chú của mình.
- Giao diện responsive cho máy tính và thiết bị di động.

## Công nghệ sử dụng

- [Next.js 16](https://nextjs.org/) với App Router
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js) để băm mật khẩu
- [jose](https://github.com/panva/jose) để tạo và xác minh JWT

## Yêu cầu

- Node.js 20.9 trở lên
- npm

## Cài đặt

1. Cài đặt các package:

   ```bash
   npm install
   ```

2. Tạo file `.env.local` tại thư mục gốc:

   ```env
   SESSION_SECRET=thay-bang-mot-chuoi-bi-mat-dai-it-nhat-32-ky-tu
   ```

   `SESSION_SECRET` phải có ít nhất 32 ký tự và cần được giữ bí mật.

3. Khởi động môi trường phát triển:

   ```bash
   npm run dev
   ```

4. Mở [http://localhost:3000](http://localhost:3000) trên trình duyệt.

## Các lệnh có sẵn

| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Chạy ứng dụng ở chế độ phát triển |
| `npm run build` | Tạo bản build production |
| `npm run start` | Chạy bản build production |
| `npm run lint` | Kiểm tra mã nguồn bằng ESLint |

Để chạy bản production cục bộ:

```bash
npm run build
npm run start
```

## Cấu trúc chính

```text
app/
├── api/              # API xác thực và ghi chú
├── login/            # Trang đăng nhập
├── register/         # Trang đăng ký
└── notes/            # Danh sách, chi tiết, thêm và sửa ghi chú
components/            # Các React component dùng lại
data/                  # Dữ liệu người dùng và ghi chú dạng JSON
lib/                   # Xác thực, session và thao tác dữ liệu
types/                 # Kiểu dữ liệu TypeScript
```

## API chính

| Phương thức | Endpoint | Chức năng |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Đăng ký tài khoản |
| `POST` | `/api/auth/login` | Đăng nhập |
| `POST` | `/api/auth/logout` | Đăng xuất |
| `GET` | `/api/auth/me` | Lấy thông tin người dùng hiện tại |
| `GET` | `/api/notes` | Lấy danh sách ghi chú của người dùng |
| `POST` | `/api/notes` | Tạo ghi chú mới |
| `GET` | `/api/notes/:id` | Xem chi tiết ghi chú |
| `PUT` | `/api/notes/:id` | Cập nhật ghi chú |
| `DELETE` | `/api/notes/:id` | Xóa ghi chú |

Các API ghi chú yêu cầu người dùng đã đăng nhập. Request tạo, sửa, xóa ghi chú và đăng xuất được kiểm tra nguồn gửi để giảm nguy cơ CSRF.

## Lưu trữ dữ liệu

Dữ liệu hiện được lưu trực tiếp trong:

- `data/users-db.json`
- `data/notes-db.json`

Cách lưu trữ này phù hợp cho mục đích học tập và chạy thử cục bộ. Khi triển khai production hoặc có nhiều request đồng thời, nên thay bằng cơ sở dữ liệu thực tế và cơ chế migration phù hợp.
