
import { NextResponse } from "next/server";

import { getCurrentUser, isAllowedOrigin } from "@/lib/auth";
import {
  deleteNote,
  getNoteByIdAndUserId,
  updateNote,
} from "@/lib/notes-store";
import { validateNoteInput } from "@/lib/note-validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Chuyển ID từ URL thành số nguyên hợp lệ
async function getValidNoteId(
  context: RouteContext,
): Promise<number | null> {
  const { id } = await context.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return null;
  }

  const noteId = Number(id);

  if (!Number.isSafeInteger(noteId)) {
    return null;
  }

  return noteId;
}

// Xem chi tiết ghi chú
export async function GET(
  _request: Request,
  context: RouteContext,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Bạn chưa đăng nhập" },
        { status: 401 },
      );
    }

    const noteId = await getValidNoteId(context);

    if (noteId === null) {
      return NextResponse.json(
        { message: "ID ghi chú không hợp lệ" },
        { status: 400 },
      );
    }

    const note = await getNoteByIdAndUserId(noteId, user.id);

    if (!note) {
      return NextResponse.json(
        { message: "Không tìm thấy ghi chú" },
        { status: 404 },
      );
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error("Lỗi lấy chi tiết ghi chú:", error);

    return NextResponse.json(
      { message: "Không thể tải ghi chú" },
      { status: 500 },
    );
  }
}

// Cập nhật ghi chú
export async function PUT(
  request: Request,
  context: RouteContext,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Bạn chưa đăng nhập" },
        { status: 401 },
      );
    }

    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { message: "Yêu cầu không hợp lệ" },
        { status: 403 },
      );
    }

    const noteId = await getValidNoteId(context);

    if (noteId === null) {
      return NextResponse.json(
        { message: "ID ghi chú không hợp lệ" },
        { status: 400 },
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

    const input = validateNoteInput(body);

    if (!input.ok) {
      return NextResponse.json(
        { message: input.message },
        { status: 400 },
      );
    }

    const updatedNote = await updateNote(
      noteId,
      user.id,
      input.title,
      input.content,
    );

    if (!updatedNote) {
      return NextResponse.json(
        { message: "Không tìm thấy ghi chú" },
        { status: 404 },
      );
    }

    return NextResponse.json(updatedNote);
  } catch (error) {
    console.error("Lỗi cập nhật ghi chú:", error);

    return NextResponse.json(
      { message: "Không thể cập nhật ghi chú" },
      { status: 500 },
    );
  }
}

// Xóa ghi chú
export async function DELETE(
  request: Request,
  context: RouteContext,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Bạn chưa đăng nhập" },
        { status: 401 },
      );
    }

    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { message: "Yêu cầu không hợp lệ" },
        { status: 403 },
      );
    }

    const noteId = await getValidNoteId(context);

    if (noteId === null) {
      return NextResponse.json(
        { message: "ID ghi chú không hợp lệ" },
        { status: 400 },
      );
    }

    const deleted = await deleteNote(noteId, user.id);

    if (!deleted) {
      return NextResponse.json(
        { message: "Không tìm thấy ghi chú" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: "Xóa ghi chú thành công",
    });
  } catch (error) {
    console.error("Lỗi xóa ghi chú:", error);

    return NextResponse.json(
      { message: "Không thể xóa ghi chú" },
      { status: 500 },
    );
  }
}
