
import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/session";

export async function POST(request: Request) {
  // Kiểm tra Origin để giảm nguy cơ CSRF
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(request.url).origin;

  if (origin !== expectedOrigin) {
    return NextResponse.json(
      { message: "Yêu cầu không hợp lệ" },
      { status: 403 }
    );
  }

  try {
    await clearSessionCookie();

    return NextResponse.json({
      message: "Đăng xuất thành công",
    });
  } catch (error) {
    console.error("Lỗi đăng xuất:", error);

    return NextResponse.json(
      { message: "Không thể đăng xuất" },
      { status: 500 }
    );
  }
}
