
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

async function ProtectedNotes({
  children,
}: {
  children: React.ReactNode;
}) {
  // Kiểm tra người dùng đang đăng nhập
  const user = await getCurrentUser();

  // Nếu chưa đăng nhập, chuyển sang trang Login
  if (!user) {
    redirect("/login");
  }

  // Nếu đã đăng nhập, hiển thị trang ghi chú
  return <>{children}</>;
}

export default function NotesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p>Đang kiểm tra đăng nhập...</p>
        </div>
      }
    >
      <ProtectedNotes>{children}</ProtectedNotes>
    </Suspense>
  );
}
