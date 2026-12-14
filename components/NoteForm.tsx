
"use client";

import { useState, type FormEvent } from "react";

import {
  NOTE_CONTENT_MAX_LENGTH,
  NOTE_TITLE_MAX_LENGTH,
} from "@/types/note";

type NoteFormProps = {
  initialTitle?: string;
  initialContent?: string;
  submitText?: string;
  onSubmit: (
    title: string,
    content: string
  ) => Promise<void>;
};

export default function NoteForm({
  initialTitle = "",
  initialContent = "",
  submitText = "Lưu ghi chú",
  onSubmit,
}: NoteFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) return;

    if (!title.trim() || !content.trim()) {
      setError("Vui lòng nhập tiêu đề và nội dung.");
      return;
    }

    if (title.trim().length > NOTE_TITLE_MAX_LENGTH) {
      setError(`Tiêu đề không được vượt quá ${NOTE_TITLE_MAX_LENGTH} ký tự.`);
      return;
    }

    if (content.trim().length > NOTE_CONTENT_MAX_LENGTH) {
      setError(`Nội dung không được vượt quá ${NOTE_CONTENT_MAX_LENGTH} ký tự.`);
      return;
    }

    try {
      setSaving(true);
      setError("");

      await onSubmit(title.trim(), content.trim());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể lưu ghi chú."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sm:p-8 space-y-6"
    >
      <div>
        <label
          htmlFor="title"
          className="block font-medium text-gray-700 mb-2"
        >
          Tiêu đề
        </label>

        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nhập tiêu đề ghi chú..."
          required
          maxLength={NOTE_TITLE_MAX_LENGTH}
          disabled={saving}
          className="w-full p-3 rounded-lg border border-gray-300 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
        />
      </div>

      <div>
        <label
          htmlFor="content"
          className="block font-medium text-gray-700 mb-2"
        >
          Nội dung
        </label>

        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Nhập nội dung ghi chú..."
          rows={8}
          required
          maxLength={NOTE_CONTENT_MAX_LENGTH}
          disabled={saving}
          className="w-full p-3 rounded-lg border border-gray-300 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
        />
      </div>

      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Đang lưu..." : submitText}
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => window.history.back()}
          className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 disabled:opacity-50"
        >
          Hủy
        </button>
      </div>
    </form>
  );
}
