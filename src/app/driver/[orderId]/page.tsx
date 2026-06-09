import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDriverId } from "@/lib/session";
import { getOrder } from "@/lib/data";
import { StatusBadge } from "@/components/StatusBadge";
import { won, dateTime } from "@/lib/format";
import { updateOrderStatusAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function DriverOrderDetail({
  params,
}: {
  params: { orderId: string };
}) {
  const driverId = getDriverId();
  if (!driverId) redirect("/");

  const order = await getOrder(params.orderId);
  if (!order) notFound();
  // 본인 배차 주문만 접근
  if (order.driver_id !== driverId) redirect("/driver");

  const done = order.status === "delivered";
  const cancelled = order.status === "cancelled";

  return (
    <div className="space-y-4">
      <Link href="/driver" className="text-sm text-slate-400">
        ← 목록으로
      </Link>

      <div className="card p-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-bold">{order.shop?.name ?? "거래처"}</h1>
            <p className="text-xs text-slate-400">#{order.order_no}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="mt-3 space-y-2">
          {order.shop?.address && (
            <p className="text-sm text-slate-600">📍 {order.shop.address}</p>
          )}
          {order.shop?.phone && (
            <a
              href={`tel:${order.shop.phone}`}
              className="btn-ghost w-full justify-center"
            >
              📞 {order.shop.contact_name ?? "거래처"} 전화 ({order.shop.phone})
            </a>
          )}
        </div>
      </div>

      <div className="card p-4">
        <h2 className="mb-2 text-sm font-semibold text-slate-500">배달 품목</h2>
        <ul className="space-y-1.5">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between text-sm">
              <span>
                {i.part_name} <span className="text-slate-400">×{i.quantity}</span>
              </span>
              <span className="text-slate-500">{won(i.quantity * i.unit_price)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 font-bold">
          <span>합계</span>
          <span>{won(order.total_amount)}</span>
        </div>
        {order.memo && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
            📝 {order.memo}
          </p>
        )}
      </div>

      {/* 상태 액션 */}
      {!done && !cancelled && (
        <div className="space-y-2">
          {order.status === "assigned" && (
            <form action={updateOrderStatusAction}>
              <input type="hidden" name="order_id" value={order.id} />
              <input type="hidden" name="status" value="delivering" />
              <button type="submit" className="btn-primary w-full py-3 text-base">
                🚚 배달 시작
              </button>
            </form>
          )}
          {order.status === "delivering" && (
            <form action={updateOrderStatusAction}>
              <input type="hidden" name="order_id" value={order.id} />
              <input type="hidden" name="status" value="delivered" />
              <button
                type="submit"
                className="btn w-full bg-emerald-600 py-3 text-base text-white hover:bg-emerald-700"
              >
                ✓ 배달 완료
              </button>
            </form>
          )}
        </div>
      )}

      {done && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-700">
          ✓ {dateTime(order.delivered_at)} 배달 완료
        </div>
      )}
      {cancelled && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-center text-sm text-rose-600">
          이 주문은 취소되었습니다.
        </div>
      )}
    </div>
  );
}
