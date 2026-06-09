import { redirect } from "next/navigation";
import Link from "next/link";
import { getDriverId, getRole } from "@/lib/session";
import { getDrivers } from "@/lib/data";
import { logout } from "@/app/actions";

export default async function DriverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (getRole() !== "driver") redirect("/");
  const driverId = getDriverId();
  const drivers = await getDrivers();
  const me = drivers.find((d) => d.id === driverId);

  return (
    <div className="mx-auto min-h-screen max-w-md bg-slate-50">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <Link href="/driver" className="flex items-center gap-2 font-bold">
          <span className="text-xl">🛵</span>
          <span>{me?.name ?? "기사"}님</span>
        </Link>
        <form action={logout}>
          <button type="submit" className="text-sm text-slate-400">
            로그아웃
          </button>
        </form>
      </header>
      <main className="px-4 py-4">{children}</main>
    </div>
  );
}
