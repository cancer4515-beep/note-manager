
"use client";

import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import Navbar from "@/components/Navbar";
import NoteForm from "@/components/NoteForm";
import type { Note } from "@/types/note";
import { apiUrl } from "@/lib/api";

function EditNoteContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const noteId = params.id;

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchNote = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          apiUrl(`/api/notes/${noteId}`),
          {
            signal: controller.signal,
            cache: "no-store",
            credentials: "include",
          }
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (response.status === 404) {
          throw new Error(
            "Không tìm thấy ghi chú hoặc bạn không có quyền sửa."
          );
        }

        if (!response.ok) {
          throw new Error("Không thể tải ghi chú.");
        }

        const data: Note = await response.json();

        if (!controller.signal.aborted) {
          setNote(data);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Có lỗi xảy ra."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchNote();

    return () => controller.abort();
  }, [noteId, router]);

  const handleUpdate = async (
    title: string,
    content: string
  ) => {
    const response = await fetch(
      apiUrl(`/api/notes/${noteId}`),
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, content }),
      }
    );

    if (response.status === 401) {
      router.replace("/login");
      throw new Error("Phiên đăng nhập đã hết hạn.");
    }

    if (!response.ok) {
      throw new Error(
        response.status === 404
          ? "Không tìm thấy ghi chú hoặc bạn không có quyền sửa."
          : "Không thể cập nhật ghi chú."
      );
    }

    sessionStorage.setItem(
      "noteSuccess",
      "Cập nhật ghi chú thành công!"
    );

    router.push("/notes");
  };

    return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Link
          href="/notes"
          className="text-blue-600 hover:underline"
        >
          ← Quay lại danh sách
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 my-6">
          Chỉnh sửa ghi chú
        </h1>

        {loading ? (
          <p className="text-gray-500">
            Đang tải ghi chú...
          </p>
        ) : error ? (
          <p role="alert" className="text-red-600">
            {error}
          </p>
        ) : note ? (
          <NoteForm
            key={note.id}
            initialTitle={note.title}
            initialContent={note.content}
            submitText="Lưu thay đổi"
            onSubmit={handleUpdate}
          />
        ) : (
          <p className="text-gray-500">
            Không tìm thấy ghi chú.
          </p>
        )}
      </main>
    </div>
  );
}

export default function EditNotePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-500">
            Đang tải trang chỉnh sửa...
          </p>
        </div>
      }
    >
      <EditNoteContent />
    </Suspense>
  );
}


