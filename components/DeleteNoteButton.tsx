
"use client";

import { apiUrl } from "@/lib/api";
import { useState } from "react";
import { useRouter } from "next/navigation";

type DeleteNoteButtonProps = {
  noteId: number;
};

export default function DeleteNoteButton({
  noteId,
}: DeleteNoteButtonProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    // Bước 1: Hỏi người dùng có chắc muốn xóa không
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa ghi chú này không?"
    );

    // Nhấn Hủy => không xóa
    if (!confirmed) {
      return;
    }

    try {
      // Bước 2: Bật trạng thái đang xóa
      setDeleting(true);
      setError("");

      // Bước 3: Gửi yêu cầu DELETE đến Backend
      const response = await fetch(
        apiUrl(`/api/notes/${noteId}`),
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      // Bước 4: Kiểm tra kết quả
      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "Không tìm thấy ghi chú hoặc bạn không có quyền xóa."
            : "Không thể xóa ghi chú."
        );
      }

      // Bước 5: Lưu thông báo thành công
      sessionStorage.setItem(
        "noteSuccess",
        "Xóa ghi chú thành công!"
      );

      // Bước 6: Quay về trang danh sách
      router.push("/notes");
    } catch (err) {
      console.error("DELETE error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi khi xóa ghi chú."
      );

      setDeleting(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        className="w-full sm:w-auto bg-red-600 text-white px-5 py-3 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {deleting ? "Đang xóa..." : "Xóa ghi chú"}
      </button>

      {error && (
        <p
          role="alert"
          className="text-red-600 mt-3"
        >
          {error}
        </p>
      )}
    </div>
  );
}
