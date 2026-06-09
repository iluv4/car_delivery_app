import { getDrivers } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loginAsAdmin, loginAsDriver } from "./actions";

export default async function HomePage() {
  const drivers = await getDrivers();
  const supa = isSupabaseConfigured();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-5 py-10">
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-2xl">
          🚚
        </div>
        <h1 className="text-2xl font-bold">부품배달</h1>
        <p className="mt-1 text-sm text-slate-500">자동차 부품 배달 관리 시스템</p>
      </div>

      <div className="card p-5">
        <h2 className="mb-1 text-base font-semibold">관리자</h2>
        <p className="mb-3 text-sm text-slate-500">
          재고 확인, 전화 주문 입력, 배달 기사 배차
        </p>
        <form action={loginAsAdmin}>
          <button type="submit" className="btn-primary w-full">
            관리자로 시작 →
          </button>
        </form>
      </div>

      <div className="card p-5">
        <h2 className="mb-1 text-base font-semibold">배달 기사</h2>
        <p className="mb-3 text-sm text-slate-500">
          본인을 선택하면 배차된 주문 목록이 열립니다
        </p>
        <form action={loginAsDriver} className="flex flex-col gap-3">
          <select name="driver_id" required className="input" defaultValue="">
            <option value="" disabled>
              기사 선택…
            </option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} {d.vehicle ? `(${d.vehicle})` : ""}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-ghost w-full">
            배달 기사로 시작 →
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-slate-400">
        {supa ? "● Supabase 연결됨" : "● 데모 모드 (인메모리 데이터)"}
      </p>
    </main>
  );
}
