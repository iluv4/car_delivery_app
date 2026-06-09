import Link from "next/link";
import { redirect } from "next/navigation";
import { getRole } from "@/lib/session";
import { logout } from "@/app/actions";
import { AdminNav } from "@/components/AdminNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (getRole() !== "admin") redirect("/");

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2 font-bold">
            <span className="text-xl">🚚</span> 부품배달
          </Link>
          <span className="badge bg-brand-50 text-brand-700">관리자</span>
        </div>
        <AdminNav />
        <form action={logout} className="px-3 pb-4 pt-2">
          <button type="submit" className="btn-ghost w-full text-slate-500">
            로그아웃
          </button>
        </form>
      </aside>
      <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
    </div>
  );
}
