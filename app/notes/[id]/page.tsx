
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import Navbar from "@/components/Navbar";
import DeleteNoteButton from "@/components/DeleteNoteButton";
import { formatNoteDate } from "@/lib/note-date";
import type { Note } from "@/types/note";
import { apiUrl } from "@/lib/api";

function NoteDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  // Lấy ID ghi chú từ URL
  const noteId = params.id;

  // State lưu thông tin ghi chú
  const [note, setNote] = useState<Note | null>(null);

  // State xử lý trạng thái giao diện
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // GET: Lấy chi tiết ghi chú từ Backend
  useEffect(() => {
    const controller = new AbortController();

    const fetchNote = async () => {
      try {
        setLoading(true);
        setError("");
        setNote(null);

        const response = await fetch(
          apiUrl(`/api/notes/${noteId}`),
          {
            signal: controller.signal,
            cache: "no-store",
            credentials: "include",
          }
        );

        // Chưa đăng nhập hoặc phiên đã hết hạn
        if (response.status === 401) {
          if (!controller.signal.aborted) {
            router.replace("/login");
          }
          return;
        }

        // Không tìm thấy ghi chú hoặc không có quyền xem
        if (response.status === 404) {
          throw new Error(
            "Không tìm thấy ghi chú hoặc bạn không có quyền xem."
          );
        }

        // Các lỗi khác
        if (!response.ok) {
          throw new Error(
            "Không thể tải ghi chú. Vui lòng thử lại."
          );
        }

        const data: Note = await response.json();

        // Tránh cập nhật state khi request đã bị hủy
        if (controller.signal.aborted) return;

        setNote(data);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("GET note error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Có lỗi xảy ra khi tải ghi chú."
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

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Quay về danh sách */}
        <Link
          href="/notes"
          className="text-blue-600 hover:underline"
        >
          ← Quay lại danh sách
        </Link>

        {/* Trạng thái đang tải */}
        {loading ? (
          <div className="bg-white p-5 sm:p-8 rounded-xl shadow-sm mt-6">
            <p className="text-gray-500">
              Đang tải ghi chú...
            </p>
          </div>

        ) : error ? (
          /* Trạng thái lỗi */
          <div
            role="alert"
            className="bg-red-50 border border-red-200 p-6 rounded-xl mt-6"
          >
            <p className="text-red-700">
              {error}
            </p>

            <Link
              href="/notes"
              className="inline-block mt-4 text-blue-600 hover:underline"
            >
              Quay lại danh sách
            </Link>
          </div>

        ) : note ? (
          /* Nội dung chi tiết ghi chú */
          <div className="bg-white p-8 rounded-xl shadow-sm mt-6">

            {/* Tiêu đề */}
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 break-words">
              {note.title}
            </h1>

            {/* Ngày tạo */}
            <p className="text-sm text-gray-500 mb-6">
              Ngày tạo: {formatNoteDate(note.createdAt)}
            </p>

            {/* Nội dung ghi chú */}
            <div className="border-t pt-6 mb-8">
              <p className="text-gray-700 whitespace-pre-wrap">
                {note.content}
              </p>
            </div>

            {/* Các nút chức năng */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-4">

              {/* Nút chỉnh sửa */}
              
              <Link
                href={`/notes/${note.id}/edit`}
                className="inline-block text-center bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
              >
                Chỉnh sửa
              </Link>


              {/* Nút xóa mới - chỉ có một nút */}
              <DeleteNoteButton noteId={note.id} />

            </div>
          </div>

        ) : (
          /* Không tìm thấy dữ liệu */
          <div className="bg-white p-8 rounded-xl shadow-sm mt-6">
            <p className="text-gray-500">
              Không tìm thấy ghi chú.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
export default function NoteDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-500">
            Đang tải chi tiết ghi chú...
          </p>
        </div>
      }
    >
      <NoteDetailContent />
    </Suspense>
  );
}
