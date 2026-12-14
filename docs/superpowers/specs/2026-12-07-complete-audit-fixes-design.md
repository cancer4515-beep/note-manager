# Thiết kế hoàn thiện Note Manager sau audit

## Mục tiêu

Sửa toàn bộ lỗi đã nêu trong audit để dự án Bài 6.1 và 6.2 có build sạch, lưu dữ liệu an toàn trong phạm vi chạy local một tiến trình, xác thực chắc chắn hơn và có kiểm thử hồi quy tối thiểu.

## Phạm vi

- Không để `try/catch` nuốt tín hiệu render động của Next.js khi đọc cookie.
- Tuần tự hóa toàn bộ giao dịch đọc–sửa–ghi JSON và thay file bằng thao tác ghi nguyên tử.
- Chặn brute-force cơ bản cho API đăng nhập/đăng ký bằng rate limiter trong bộ nhớ.
- Kiểm tra body JSON, độ dài tiêu đề/nội dung và trả đúng mã 400/429.
- Chuyển về login khi thao tác xóa gặp session hết hạn.
- Lưu timestamp ISO đầy đủ và hiển thị ngày theo múi giờ Việt Nam.
- Bắt buộc `Note.userId`, sửa metadata/ngôn ngữ và xóa file mẫu không dùng.
- Thêm test cho khóa giao dịch JSON, rate limiter, validation và định dạng ngày.

## Ràng buộc

- Giữ nguyên dữ liệu thật trong `data/*.json`; không migration hoặc ghi thử vào đó.
- Không đổi framework hoặc đưa ORM/database mới vào bài thực hành.
- Không thêm abstraction ngoài các helper dùng trực tiếp cho an toàn dữ liệu và kiểm thử.
- Khóa ghi và rate limiter chỉ bảo đảm trong một tiến trình Node.js; trước khi chạy nhiều instance phải dùng database và kho rate limit dùng chung.

## Cách tiếp cận

1. **Helper nhỏ, không thêm framework — chọn:** dùng hàng đợi Promise cho transaction JSON, ghi file tạm rồi rename, Node test runner với `jiti`, và rate limiter Map. Phù hợp bài local và diff nhỏ.
2. Chuyển ngay sang SQLite/Prisma: an toàn đa tiến trình hơn nhưng mở rộng quá mức bài hiện tại và cần migration dữ liệu.
3. Chỉ vá từng route: diff ngắn lúc đầu nhưng lặp khóa/validation, khó kiểm thử và vẫn dễ bỏ sót race condition.

## Tiêu chí hoàn thành

- `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build` đều thành công và build không còn stack trace `cookies()`.
- Test đồng thời xác nhận mọi update được giữ lại với ID duy nhất.
- Dữ liệu thật giữ nguyên nội dung.
