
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

  const configuredOrigins = (
    process.env.FRONTEND_URLS ??
    process.env.FRONTEND_URL ??
    ""
  )
    .split(",")
    .map((value) => {
      try {
        return new URL(value.trim()).origin;
      } catch {
        return null;
      }
    })
    .filter((value): value is string => value !== null);

  if (!origin) {
    return false;
  }

  try {
    return configuredOrigins.includes(new URL(origin).origin);
  } catch {
    return false;
  }
}

