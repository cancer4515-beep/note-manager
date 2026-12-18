
import { NextResponse } from "next/server";

import { clearSessionCookie } from "@/lib/session";
import { isAllowedOrigin } from "@/lib/auth";

export async function POST(request: Request) {
  // Kiểm tra nguồn gửi request
  if (!isAllowedOrigin(request)) {
    return NextResponse.json(
      { message: "Yêu cầu không hợp lệ" },
      { status: 403 },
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
      { status: 500 },
    );
  }
}
