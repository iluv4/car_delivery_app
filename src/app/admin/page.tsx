import Link from "next/link";
import { getDashboardStats, getOrders } from "@/lib/data";
import { StatusBadge } from "@/components/StatusBadge";
import { won, dateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [stats, orders] = await Promise.all([getDashboardStats(), getOrders()]);
  const recent = orders.slice(0, 6);

  const cards = [
    { label: "처리 대기 주문", value: stats.openOrders, hint: "접수·준비·배차", color: "text-brand-600" },
    { label: "배달중", value: stats.delivering, hint: "기사 이동중", color: "text-blue-600" },
    { label: "오늘 배달완료", value: stats.deliveredToday, hint: "금일 완료", color: "text-emerald-600" },
    { label: "재고 부족", value: stats.lowStock, hint: "10개 이하", color: "text-rose-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">대시보드</h1>
          <p className="text-sm text-slate-500">오늘의 주문·배달 현황</p>
        </div>
        <Link href="/admin/orders/new" className="btn-primary">
          ➕ 주문 접수
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className={`mt-1 text-3xl font-bold ${c.color}`}>{c.value}</p>
            <p className="mt-1 text-xs text-slate-400">{c.hint}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="font-semibold">최근 주문</h2>
          <Link href="/admin/orders" className="text-sm text-brand-600 hover:underline">
            전체 보기 →
          </Link>
        </div>
        <ul className="divide-y divide-slate-100">
          {recent.length === 0 && (
            <li className="px-5 py-8 text-center text-sm text-slate-400">주문이 없습니다.</li>
          )}
          {recent.map((o) => (
            <li key={o.id} className="flex items-center justify-between px-5 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {o.shop?.name ?? "거래처"} <span className="text-slate-400">#{o.order_no}</span>
                </p>
                <p className="truncate text-xs text-slate-500">
                  {o.items.map((i) => `${i.part_name}×${i.quantity}`).join(", ") || "품목 없음"}
                </p>
              </div>
              <div className="flex items-center gap-3 pl-3">
                <span className="hidden text-sm text-slate-500 sm:inline">{won(o.total_amount)}</span>
                <StatusBadge status={o.status} />
                <span className="hidden text-xs text-slate-400 md:inline">{dateTime(o.created_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
