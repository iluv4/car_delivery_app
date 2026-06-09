import Link from "next/link";
import { redirect } from "next/navigation";
import { getDriverId } from "@/lib/session";
import { getOrders } from "@/lib/data";
import { StatusBadge } from "@/components/StatusBadge";
import { won } from "@/lib/format";
import { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

// 진행중 우선 정렬
const ORDER_RANK: Record<OrderStatus, number> = {
  assigned: 0,
  delivering: 1,
  preparing: 2,
  received: 3,
  delivered: 4,
  cancelled: 5,
};

export default async function DriverHome() {
  const driverId = getDriverId();
  if (!driverId) redirect("/");

  const orders = (await getOrders({ driverId })).sort(
    (a, b) => ORDER_RANK[a.status] - ORDER_RANK[b.status]
  );
  const active = orders.filter((o) => ["assigned", "delivering"].includes(o.status));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold">내 배달</h1>
        <p className="text-sm text-slate-500">진행할 배달 {active.length}건</p>
      </div>

      {orders.length === 0 && (
        <div className="card p-8 text-center text-sm text-slate-400">
          아직 배차된 주문이 없습니다.
        </div>
      )}

      <div className="space-y-3">
        {orders.map((o) => (
          <Link key={o.id} href={`/driver/${o.id}`} className="card block p-4 active:bg-slate-50">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold">{o.shop?.name ?? "거래처"}</p>
                <p className="mt-0.5 truncate text-sm text-slate-500">
                  📍 {o.shop?.address ?? "주소 없음"}
                </p>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-sm">
              <span className="truncate text-slate-500">
                {o.items.map((i) => `${i.part_name}×${i.quantity}`).join(", ")}
              </span>
              <span className="shrink-0 pl-2 font-semibold">{won(o.total_amount)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
