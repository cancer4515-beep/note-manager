import {
  NOTE_CONTENT_MAX_LENGTH,
  NOTE_TITLE_MAX_LENGTH,
} from "../types/note";

type ValidNoteInput = {
  ok: true;
  title: string;
  content: string;
};

type InvalidNoteInput = {
  ok: false;
  message: string;
};

export function validateNoteInput(body: unknown): ValidNoteInput | InvalidNoteInput {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Dữ liệu ghi chú không hợp lệ" };
  }

  const { title, content } = body as Record<string, unknown>;

  if (typeof title !== "string" || typeof content !== "string") {
    return { ok: false, message: "Tiêu đề và nội dung phải là văn bản" };
  }

  const cleanTitle = title.trim();
  const cleanContent = content.trim();

  if (!cleanTitle || !cleanContent) {
    return { ok: false, message: "Vui lòng nhập tiêu đề và nội dung" };
  }

  if (cleanTitle.length > NOTE_TITLE_MAX_LENGTH) {
    return { ok: false, message: `Tiêu đề không được vượt quá ${NOTE_TITLE_MAX_LENGTH} ký tự` };
  }

  if (cleanContent.length > NOTE_CONTENT_MAX_LENGTH) {
    return { ok: false, message: `Nội dung không được vượt quá ${NOTE_CONTENT_MAX_LENGTH} ký tự` };
  }

  return { ok: true, title: cleanTitle, content: cleanContent };
}
