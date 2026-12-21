
"use client";

import { apiUrl } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import NoteForm from "@/components/NoteForm";

export default function NewNotePage() {
  const router = useRouter();
  const handleCreate = async (
    title: string,
    content: string
  ) => {
    const response = await fetch(apiUrl("/api/notes"), {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, content }),
    });

    if (response.status === 401) {
      router.replace("/login");
      throw new Error("Phiên đăng nhập đã hết hạn.");
    }

    if (!response.ok) {
      throw new Error("Không thể tạo ghi chú.");
    }

    sessionStorage.setItem(
      "noteSuccess",
      "Thêm ghi chú thành công!"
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
          Thêm ghi chú mới
        </h1>

        <NoteForm
          submitText="Thêm ghi chú"
          onSubmit={handleCreate}
        />
      </main>
    </div>
  );
}
