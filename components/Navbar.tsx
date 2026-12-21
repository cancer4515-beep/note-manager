
"use client";

import { apiUrl } from "@/lib/api";
import { useEffect, useState } from "react";
import Link from "next/link";

type CurrentUser = {
  id: string;
  name: string;
  email: string;
};

export default function Navbar() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const checkLogin = async () => {
      try {
        const response = await fetch(apiUrl("/api/auth/me"), {
          signal: controller.signal,
          cache: "no-store",
          credentials: "include",
        });
        if (response.status === 401) {
          setUser(null);
          return;
        }

        if (!response.ok) {
          throw new Error("Không thể kiểm tra đăng nhập");
        }

        const data = await response.json();

        // Hỗ trợ cả { user: {...} } và {...}
        setUser(data.user ?? data);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error(err);
        setError("Không thể kiểm tra tài khoản");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    checkLogin();

    return () => controller.abort();
  }, []);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setError("");

      const response = await fetch(apiUrl("/api/auth/logout"), {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Đăng xuất thất bại");
      }

      // Tải trang đăng nhập với session mới
      window.location.replace("/login");
    } catch (err) {
      console.error(err);
      setError("Không thể đăng xuất. Vui lòng thử lại.");
      setLoggingOut(false);
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Link
            href="/notes"
            className="text-2xl font-bold text-blue-600"
          >
            Note Manager
          </Link>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/notes"
              className="text-gray-700 hover:text-blue-600"
            >
              Ghi chú
            </Link>

            {loading ? (
              <span className="text-sm text-gray-500">
                Đang kiểm tra...
              </span>
            ) : user ? (
              <>
                <span className="text-sm text-gray-600 break-all">
                  Xin chào, {user.name}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {loggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-blue-600 hover:underline"
                >
                  Đăng nhập
                </Link>

                <Link
                  href="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-red-600 text-sm mt-3">
            {error}
          </p>
        )}
      </nav>
    </header>
  );
}
