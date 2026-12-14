
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-10 rounded-xl shadow-md text-center">
        <h1 className="text-3xl font-bold text-blue-600">
          Note Manager
        </h1>

        <p className="mt-4 text-gray-600">
          Ứng dụng quản lý ghi chú
        </p>

        <div className="mt-6 flex gap-4 justify-center">
          <Link
            href="/login"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Đăng nhập
          </Link>

          <Link
            href="/register"
            className="bg-green-600 text-white px-4 py-2 rounded-lg"
          >
            Đăng ký
          </Link>
        </div>
      </div>
    </main>
  );
}
