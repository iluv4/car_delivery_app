import Link from "next/link";
import { getDrivers, getOrders } from "@/lib/data";
import { StatusBadge } from "@/components/StatusBadge";
import { won, dateTime } from "@/lib/format";
import { assignDriverAction, updateOrderStatusAction } from "@/app/actions";
import { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

// 상태별 다음 단계 버튼
const NEXT_ACTIONS: Partial<Record<OrderStatus, { label: string; to: OrderStatus }[]>> = {
  received: [{ label: "준비중", to: "preparing" }],
  preparing: [],
  assigned: [{ label: "배달 시작", to: "delivering" }],
  delivering: [{ label: "배달완료", to: "delivered" }],
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: { created?: string };
}) {
  const [orders, drivers] = await Promise.all([getOrders(), getDrivers()]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">주문 관리</h1>
          <p className="text-sm text-slate-500">총 {orders.length}건</p>
        </div>
        <Link href="/admin/orders/new" className="btn-primary">
          ➕ 주문 접수
        </Link>
      </div>

      {searchParams.created && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          ✓ 주문이 접수되었습니다. 기사를 배차하세요.
        </div>
      )}

      <div className="space-y-3">
        {orders.length === 0 && (
          <div className="card p-8 text-center text-sm text-slate-400">주문이 없습니다.</div>
        )}
        {orders.map((o) => (
          <div key={o.id} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{o.shop?.name ?? "거래처"}</span>
                  <StatusBadge status={o.status} />
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  #{o.order_no} · {dateTime(o.created_at)} · {o.shop?.phone ?? ""}
                </p>
              </div>
              <span className="text-lg font-bold">{won(o.total_amount)}</span>
            </div>

            <ul className="mt-3 space-y-1 rounded-lg bg-slate-50 px-3 py-2 text-sm">
              {o.items.map((i) => (
                <li key={i.id} className="flex justify-between">
                  <span className="text-slate-600">
                    {i.part_name} <span className="text-slate-400">×{i.quantity}</span>
                  </span>
                  <span className="text-slate-500">{won(i.quantity * i.unit_price)}</span>
                </li>
              ))}
              {o.items.length === 0 && <li className="text-slate-400">품목 없음</li>}
            </ul>

            {o.memo && (
              <p className="mt-2 text-sm text-amber-700">📝 {o.memo}</p>
            )}

            {o.status !== "delivered" && o.status !== "cancelled" && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                {/* 배차 */}
                {o.driver ? (
                  <span className="badge bg-indigo-50 text-indigo-700">
                    🛵 {o.driver.name}
                  </span>
                ) : (
                  <form action={assignDriverAction} className="flex items-center gap-2">
                    <input type="hidden" name="order_id" value={o.id} />
                    <select name="driver_id" required defaultValue="" className="input w-auto py-1.5 text-sm">
                      <option value="" disabled>
                        기사 배차…
                      </option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="btn-ghost py-1.5">
                      배차
                    </button>
                  </form>
                )}

                {/* 다음 상태 */}
                {(NEXT_ACTIONS[o.status] ?? []).map((a) => (
                  <form key={a.to} action={updateOrderStatusAction}>
                    <input type="hidden" name="order_id" value={o.id} />
                    <input type="hidden" name="status" value={a.to} />
                    <button type="submit" className="btn-primary py-1.5">
                      {a.label}
                    </button>
                  </form>
                ))}

                {/* 취소 */}
                <form action={updateOrderStatusAction} className="ml-auto">
                  <input type="hidden" name="order_id" value={o.id} />
                  <input type="hidden" name="status" value="cancelled" />
                  <button type="submit" className="btn py-1.5 text-rose-500 hover:bg-rose-50">
                    취소
                  </button>
                </form>
              </div>
            )}

            {o.status === "delivered" && (
              <p className="mt-2 border-t border-slate-100 pt-2 text-xs text-emerald-600">
                ✓ {dateTime(o.delivered_at)} 배달완료 · {o.driver?.name ?? ""}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
