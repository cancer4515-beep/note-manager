
import { compare } from "bcryptjs";
import { NextResponse } from "next/server";

import { createRateLimiter, getClientIdentifier } from "@/lib/rate-limit";
import { createSession, setSessionCookie } from "@/lib/session";
import { getUserByEmail } from "@/lib/users-store";

const loginLimiter = createRateLimiter({
  limit: 5,
  windowMs: 15 * 60 * 1000,
});

export async function POST(request: Request) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "JSON không hợp lệ" },
        { status: 400 },
      );
    }

    const { email, password } = (body ?? {}) as Record<string, unknown>;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { message: "Vui lòng nhập email và mật khẩu" },
        { status: 400 },
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const rateLimitKey = `${getClientIdentifier(request)}:${cleanEmail}`;
    const rateLimit = loginLimiter.consume(rateLimitKey);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { message: "Bạn thử đăng nhập quá nhiều lần. Vui lòng thử lại sau." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfterSeconds),
          },
        },
      );
    }

    // Tìm tài khoản trực tiếp trong MySQL
    const user = await getUserByEmail(cleanEmail);

    const validPassword = user
      ? await compare(password, user.passwordHash)
      : false;

    if (!user || !validPassword) {
      return NextResponse.json(
        { message: "Email hoặc mật khẩu không đúng" },
        { status: 401 },
      );
    }

    loginLimiter.reset(rateLimitKey);

    const token = await createSession(user.id);
    await setSessionCookie(token);

    return NextResponse.json({
      message: "Đăng nhập thành công",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);

    return NextResponse.json(
      { message: "Không thể đăng nhập" },
      { status: 500 },
    );
  }
}
