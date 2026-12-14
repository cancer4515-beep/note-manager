
import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/session";
import { getUserById } from "@/lib/users-store";

export async function GET() {
  // Lấy ID từ session đã xác minh
  const userId = await getSessionUserId();

  try {
    if (!userId) {
      return NextResponse.json(
        { message: "Bạn chưa đăng nhập" },
        { status: 401 },
      );
    }

    // Tìm tài khoản trực tiếp trong MySQL
    const user = await getUserById(userId);

    if (!user) {
      return NextResponse.json(
        { message: "Tài khoản không tồn tại" },
        { status: 401 },
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Lỗi kiểm tra phiên đăng nhập:", error);

    return NextResponse.json(
      { message: "Không thể kiểm tra tài khoản" },
      { status: 500 },
    );
  }
}
