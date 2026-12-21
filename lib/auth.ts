
import "server-only";

import { getSessionUserId } from "@/lib/session";
import { getUserById } from "@/lib/users-store";

export async function getCurrentUser() {
  const userId = await getSessionUserId();

  if (!userId) {
    return null;
  }

  const user = await getUserById(userId);

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

// Kiểm tra Origin dựa trên tên miền ứng dụng đáng tin cậy

export function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const frontendUrl = process.env.FRONTEND_URL;

  if (!origin || !frontendUrl) {
    return false;
  }

  try {
    return new URL(origin).origin === new URL(frontendUrl).origin;
  } catch {
    return false;
  }
}

