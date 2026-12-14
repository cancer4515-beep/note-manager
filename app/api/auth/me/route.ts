import { NextResponse } from "next/server";

import { getSessionUserId } from "@/lib/session";
import { getUsers } from "@/lib/users-store";

export async function GET() {
  // Next.js uses an internal signal for dynamic APIs such as cookies().
  // Keep it outside the catch block so production builds can handle that signal.
  const userId = await getSessionUserId();

  try {
    if (!userId) {
      return NextResponse.json({ message: "Bạn chưa đăng nhập" }, { status: 401 });
    }

    const users = await getUsers();
    const user = users.find((item) => item.id === userId);

    if (!user) {
      return NextResponse.json({ message: "Tài khoản không tồn tại" }, { status: 401 });
    }

    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Lỗi kiểm tra phiên đăng nhập:", error);
    return NextResponse.json(
      { message: "Không thể kiểm tra tài khoản" },
      { status: 500 },
    );
  }
}
