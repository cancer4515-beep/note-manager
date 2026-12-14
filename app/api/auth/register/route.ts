
import { randomUUID } from "node:crypto";

import { hash, truncates } from "bcryptjs";
import { NextResponse } from "next/server";

import { createRateLimiter, getClientIdentifier } from "@/lib/rate-limit";
import { createUser } from "@/lib/users-store";
import type { User } from "@/types/user";

const registerLimiter = createRateLimiter({
  limit: 5,
  windowMs: 15 * 60 * 1000,
});

export async function POST(request: Request) {
  try {
    const rateLimit = registerLimiter.consume(getClientIdentifier(request));

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { message: "Bạn tạo tài khoản quá nhiều lần. Vui lòng thử lại sau." },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "JSON không hợp lệ" },
        { status: 400 },
      );
    }

    const { name, email, password } = (body ?? {}) as Record<string, unknown>;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return NextResponse.json(
        { message: "Thông tin đăng ký không hợp lệ" },
        { status: 400 },
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return NextResponse.json(
        { message: "Vui lòng nhập đầy đủ thông tin" },
        { status: 400 },
      );
    }

    if (cleanName.length > 100 || cleanEmail.length > 254) {
      return NextResponse.json(
        { message: "Tên hoặc email quá dài" },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { message: "Email không hợp lệ" },
        { status: 400 },
      );
    }

    if (password.length < 8 || truncates(password)) {
      return NextResponse.json(
        {
          message:
            "Mật khẩu cần ít nhất 8 ký tự và không vượt giới hạn bcrypt",
        },
        { status: 400 },
      );
    }

    const passwordHash = await hash(password, 12);

    const candidate: User = {
      id: randomUUID(),
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    try {
      await createUser(candidate);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "ER_DUP_ENTRY"
      ) {
        return NextResponse.json(
          { message: "Email đã được đăng ký" },
          { status: 409 },
        );
      }

      throw error;
    }

    return NextResponse.json(
      {
        message: "Đăng ký thành công",
        user: {
          id: candidate.id,
          name: candidate.name,
          email: candidate.email,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Lỗi đăng ký:", error);

    return NextResponse.json(
      { message: "Không thể đăng ký tài khoản" },
      { status: 500 },
    );
  }
}
