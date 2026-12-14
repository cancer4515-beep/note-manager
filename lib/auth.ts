
import "server-only";

import { getSessionUserId } from "@/lib/session";
import { getUsers } from "@/lib/users-store";

export async function getCurrentUser() {
  // Lấy userId từ session đã xác minh
  const userId = await getSessionUserId();

  if (!userId) {
    return null;
  }

  // Kiểm tra tài khoản còn tồn tại
  const users = await getUsers();

  const user = users.find(
    (item) => item.id === userId
  );

  if (!user) {
    return null;
  }

  // Chỉ trả dữ liệu không nhạy cảm
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

// Kiểm tra Origin cho request thay đổi dữ liệu
export function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(request.url).origin;

  return origin === expectedOrigin;
}
