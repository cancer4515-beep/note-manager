
"use client";

import { apiUrl } from "@/lib/api";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Navbar from "@/components/Navbar";
import NoteList from "@/components/NoteList";
import type { Note } from "@/types/note";

export default function NotesPage() {
  const router = useRouter();

  // Danh sách ghi chú
  const [notes, setNotes] = useState<Note[]>([]);

  // Tìm kiếm
  const [search, setSearch] = useState("");

  // Các trạng thái giao diện
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Dùng để tải lại khi gặp lỗi
  const [retry, setRetry] = useState(0);

  // Gọi API lấy ghi chú
  useEffect(() => {
    const controller = new AbortController();

    const fetchNotes = async () => {
      try {
        setLoading(true);
        setError("");
        setNotes([]);

        const response = await fetch(apiUrl("/api/notes"), {
          signal: controller.signal,
          cache: "no-store",
          credentials: "include",
        });

        // Hết phiên đăng nhập
        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Không thể tải ghi chú");
        }

        const data: Note[] = await response.json();

        if (controller.signal.aborted) return;

        setNotes(data);

        // Thông báo từ trang thêm / sửa
        const message =
          sessionStorage.getItem("noteSuccess");

        if (message) {
          setSuccess(message);
          sessionStorage.removeItem("noteSuccess");
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error(err);
        setError(
          "Không thể tải danh sách ghi chú. Vui lòng thử lại."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchNotes();

    return () => controller.abort();
  }, [retry, router]);

  // Chuẩn hóa để tìm kiếm không dấu
  const normalizeText = (text: string) => {
    return text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  };

  const keyword = normalizeText(search.trim());

  const filteredNotes = notes.filter((note) => {
    return (
      normalizeText(note.title).includes(keyword) ||
      normalizeText(note.content).includes(keyword)
    );
  });

  // Thử tải dữ liệu lại
  const handleRetry = () => {
    setRetry((previous) => previous + 1);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* Tiêu đề */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Ghi chú của tôi
            </h1>

            <p className="text-gray-500 mt-2">
              Quản lý ghi chú cá nhân của bạn
            </p>
          </div>

          
        <Link
          href="/notes/new"
          className="w-full sm:w-auto text-center bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
        >
          + Thêm ghi chú
        </Link>

        </div>

        {/* Thông báo thành công */}
        {success && (
          <div
            role="status"
            className="bg-green-100 text-green-800 p-4 rounded-lg mb-6 flex justify-between gap-3"
          >
            <span>{success}</span>

            <button
              onClick={() => setSuccess("")}
              aria-label="Đóng thông báo"
              className="font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* Thanh tìm kiếm */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Tìm kiếm ghi chú..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-4 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Đang tải */}
        {loading ? (
          <div
            role="status"
            className="bg-white rounded-lg p-10 text-center"
          >
            <p className="text-gray-500">
              Đang tải ghi chú...
            </p>
          </div>

        ) : error ? (

          /* Lỗi API */
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-lg p-8 text-center"
          >
            <p className="text-red-700 mb-4">
              {error}
            </p>

            <button
              onClick={handleRetry}
              className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
            >
              Thử lại
            </button>
          </div>

        ) : notes.length === 0 ? (

          /* Tài khoản chưa có ghi chú */
          <div className="bg-white rounded-lg p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Bạn chưa có ghi chú nào
            </h2>

            <p className="text-gray-500 mb-6">
              Hãy tạo ghi chú đầu tiên của bạn!
            </p>

            <Link
              href="/notes/new"
              className="inline-block bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
            >
              + Tạo ghi chú đầu tiên
            </Link>
          </div>

        ) : filteredNotes.length === 0 ? (

          /* Không tìm thấy kết quả */
          <div className="bg-white rounded-lg p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Không tìm thấy ghi chú
            </h2>

            <p className="text-gray-500 mb-4">
              Không có ghi chú nào phù hợp với từ khóa.
            </p>

            <button
              onClick={() => setSearch("")}
              className="text-blue-600 font-medium hover:underline"
            >
              Xóa từ khóa tìm kiếm
            </button>
          </div>

        ) : (

          /* Danh sách ghi chú */
          <>
            <p className="text-gray-600 mb-6">
              Hiển thị {filteredNotes.length} / {notes.length} ghi chú
            </p>

            <NoteList notes={filteredNotes} />
          </>
        )}

      </main>
    </div>
  );
}
