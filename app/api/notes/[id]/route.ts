import { NextResponse } from "next/server";

import { getCurrentUser, isAllowedOrigin } from "@/lib/auth";
import { validateNoteInput } from "@/lib/note-validation";
import { getNotes, updateNotes } from "@/lib/notes-store";
import type { Note } from "@/types/note";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function parseNoteId(id: string): number | null {
  const noteId = Number(id);
  return Number.isSafeInteger(noteId) && noteId > 0 ? noteId : null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Bạn chưa đăng nhập" }, { status: 401 });
    }

    const noteId = parseNoteId((await params).id);
    if (!noteId) {
      return NextResponse.json({ message: "ID không hợp lệ" }, { status: 400 });
    }

    const notes = await getNotes();
    const note = notes.find((item) => item.id === noteId && item.userId === user.id);

    if (!note) {
      return NextResponse.json({ message: "Không tìm thấy ghi chú" }, { status: 404 });
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error("GET note error:", error);
    return NextResponse.json({ message: "Lỗi lấy chi tiết ghi chú" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Bạn chưa đăng nhập" }, { status: 401 });
    }

    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ message: "Yêu cầu không hợp lệ" }, { status: 403 });
    }

    const noteId = parseNoteId((await params).id);
    if (!noteId) {
      return NextResponse.json({ message: "ID không hợp lệ" }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ message: "JSON không hợp lệ" }, { status: 400 });
    }

    const input = validateNoteInput(body);
    if (!input.ok) {
      return NextResponse.json({ message: input.message }, { status: 400 });
    }

    const updatedNote = await updateNotes<Note | null>((notes) => {
      const existingNote = notes.find(
        (item) => item.id === noteId && item.userId === user.id,
      );

      if (!existingNote) {
        return { next: null, result: null };
      }

      const note = { ...existingNote, title: input.title, content: input.content };
      return {
        next: notes.map((item) =>
          item.id === noteId && item.userId === user.id ? note : item,
        ),
        result: note,
      };
    });

    if (!updatedNote) {
      return NextResponse.json({ message: "Không tìm thấy ghi chú" }, { status: 404 });
    }

    return NextResponse.json(updatedNote);
  } catch (error) {
    console.error("PUT note error:", error);
    return NextResponse.json({ message: "Không thể cập nhật ghi chú" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Bạn chưa đăng nhập" }, { status: 401 });
    }

    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ message: "Yêu cầu không hợp lệ" }, { status: 403 });
    }

    const noteId = parseNoteId((await params).id);
    if (!noteId) {
      return NextResponse.json({ message: "ID không hợp lệ" }, { status: 400 });
    }

    const deleted = await updateNotes((notes) => {
      const exists = notes.some(
        (item) => item.id === noteId && item.userId === user.id,
      );

      return exists
        ? {
            next: notes.filter(
              (item) => !(item.id === noteId && item.userId === user.id),
            ),
            result: true,
          }
        : { next: null, result: false };
    });

    if (!deleted) {
      return NextResponse.json({ message: "Không tìm thấy ghi chú" }, { status: 404 });
    }

    return NextResponse.json({ message: "Xóa ghi chú thành công" });
  } catch (error) {
    console.error("DELETE note error:", error);
    return NextResponse.json({ message: "Không thể xóa ghi chú" }, { status: 500 });
  }
}
