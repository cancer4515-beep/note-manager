
import { NextResponse } from "next/server";

import { getCurrentUser, isAllowedOrigin } from "@/lib/auth";
import { validateNoteInput } from "@/lib/note-validation";
import {
  createNote,
  getNotesByUserId,
} from "@/lib/notes-store";

export async function GET() {
  try {
    // Kiểm tra người dùng đã đăng nhập chưa
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Bạn chưa đăng nhập" },
        { status: 401 },
      );
    }

    // Lấy ghi chú trực tiếp từ MySQL
    const notes = await getNotesByUserId(user.id);

    return NextResponse.json(notes);
  } catch (error) {
    console.error("Lỗi tải danh sách ghi chú:", error);

    return NextResponse.json(
      { message: "Không thể tải danh sách ghi chú" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    // Kiểm tra đăng nhập
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Bạn chưa đăng nhập" },
        { status: 401 },
      );
    }

    // Kiểm tra nguồn gửi request
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { message: "Yêu cầu không hợp lệ" },
        { status: 403 },
      );
    }

    // Đọc dữ liệu gửi lên
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "JSON không hợp lệ" },
        { status: 400 },
      );
    }

    // Kiểm tra dữ liệu ghi chú
    const input = validateNoteInput(body);

    if (!input.ok) {
      return NextResponse.json(
        { message: input.message },
        { status: 400 },
      );
    }

    // Tạo ghi chú trong MySQL
    const newNote = await createNote(
      input.title,
      input.content,
      user.id,
    );

    return NextResponse.json(newNote, { status: 201 });
  } catch (error) {
    console.error("Lỗi tạo ghi chú:", error);

    return NextResponse.json(
      { message: "Không thể tạo ghi chú" },
      { status: 500 },
    );
  }
}
