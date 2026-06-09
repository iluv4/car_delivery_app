import { getDrivers, getOrders } from "@/lib/data";
import { createDriverAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function DriversPage() {
  const [drivers, orders] = await Promise.all([getDrivers(), getOrders()]);

  const activeCount = (driverId: string) =>
    orders.filter(
      (o) => o.driver_id === driverId && ["assigned", "delivering"].includes(o.status)
    ).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">배달 기사</h1>
        <p className="text-sm text-slate-500">총 {drivers.length}명</p>
      </div>

      <details className="card p-4">
        <summary className="cursor-pointer text-sm font-medium text-brand-600">
          ➕ 기사 등록
        </summary>
        <form action={createDriverAction} className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="label">이름 *</label>
            <input name="name" required className="input" placeholder="최배달" />
          </div>
          <div>
            <label className="label">전화번호</label>
            <input name="phone" className="input" placeholder="010-1111-2222" />
          </div>
          <div className="col-span-2">
            <label className="label">차량</label>
            <input name="vehicle" className="input" placeholder="12가3456 다마스" />
          </div>
          <div className="col-span-2">
            <button type="submit" className="btn-primary">등록</button>
          </div>
        </form>
      </details>

      <div className="grid gap-3 sm:grid-cols-2">
        {drivers.map((d) => {
          const cnt = activeCount(d.id);
          return (
            <div key={d.id} className="card flex items-center justify-between p-4">
              <div>
                <p className="font-semibold">{d.name}</p>
                {d.phone && (
                  <p className="text-sm text-slate-500">
                    <a href={`tel:${d.phone}`} className="text-brand-600 hover:underline">
                      📞 {d.phone}
                    </a>
                  </p>
                )}
                {d.vehicle && <p className="text-sm text-slate-500">🛵 {d.vehicle}</p>}
              </div>
              <div className="text-center">
                <p className={`text-2xl font-bold ${cnt > 0 ? "text-blue-600" : "text-slate-300"}`}>
                  {cnt}
                </p>
                <p className="text-xs text-slate-400">진행중</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
