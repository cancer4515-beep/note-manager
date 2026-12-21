
"use client";

import { apiUrl } from "@/lib/api";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Hiển thị thông báo sau khi đăng ký
  
useEffect(() => {
  const message = sessionStorage.getItem("authSuccess");

  if (!message) return;

  // Đọc thông báo sau khi component đã mount
  const timer = window.setTimeout(() => {
    setSuccess(message);
    sessionStorage.removeItem("authSuccess");
  }, 0);

  return () => window.clearTimeout(timer);
}, []);


  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Đăng nhập thất bại"
        );
      }

      // Chuyển sang danh sách ghi chú
      window.location.replace("/notes");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-8">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">

        <h1 className="text-3xl font-bold text-blue-600 text-center">
          Đăng nhập
        </h1>

        <p className="text-gray-500 text-center mt-2 mb-6">
          Đăng nhập để quản lý ghi chú
        </p>

        {success && (
          <p className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block mb-2 text-gray-700"
            >
              Email
            </label>

            <input
              id="login-email"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập email"
              required
              className="w-full border rounded-lg p-3 text-gray-900"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block mb-2 text-gray-700"
            >
              Mật khẩu
            </label>

            <input
              id="login-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              required
              className="w-full border rounded-lg p-3 text-gray-900"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="bg-red-100 text-red-700 p-3 rounded-lg"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <p className="text-center mt-5 text-gray-600">
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="text-blue-600 font-semibold"
          >
            Đăng ký
          </Link>
        </p>
      </div>
    </main>
  );
}
