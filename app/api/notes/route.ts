import { NextResponse } from "next/server";

import { getCurrentUser, isAllowedOrigin } from "@/lib/auth";
import { validateNoteInput } from "@/lib/note-validation";
import { getNotes, updateNotes } from "@/lib/notes-store";
import type { Note } from "@/types/note";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Bạn chưa đăng nhập" }, { status: 401 });
    }

    const notes = await getNotes();
    return NextResponse.json(notes.filter((note) => note.userId === user.id));
  } catch (error) {
    console.error("GET notes error:", error);
    return NextResponse.json(
      { message: "Không thể tải danh sách ghi chú" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Bạn chưa đăng nhập" }, { status: 401 });
    }

    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ message: "Yêu cầu không hợp lệ" }, { status: 403 });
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

    const newNote = await updateNotes((notes) => {
      const note: Note = {
        id: Math.max(0, ...notes.map((item) => item.id)) + 1,
        title: input.title,
        content: input.content,
        createdAt: new Date().toISOString(),
        userId: user.id,
      };

      return { next: [note, ...notes], result: note };
    });

    return NextResponse.json(newNote, { status: 201 });
  } catch (error) {
    console.error("POST notes error:", error);
    return NextResponse.json({ message: "Không thể tạo ghi chú" }, { status: 500 });
  }
}
