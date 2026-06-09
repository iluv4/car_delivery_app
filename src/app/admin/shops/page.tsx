import { getShops } from "@/lib/data";
import { createShopAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function ShopsPage() {
  const shops = await getShops();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">카센터 (거래처)</h1>
        <p className="text-sm text-slate-500">총 {shops.length}곳</p>
      </div>

      <details className="card p-4">
        <summary className="cursor-pointer text-sm font-medium text-brand-600">
          ➕ 카센터 등록
        </summary>
        <form action={createShopAction} className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="label">상호 *</label>
            <input name="name" required className="input" placeholder="동성카센터" />
          </div>
          <div>
            <label className="label">전화번호 *</label>
            <input name="phone" required className="input" placeholder="02-555-1234" />
          </div>
          <div className="col-span-2">
            <label className="label">주소</label>
            <input name="address" className="input" placeholder="서울 강서구 화곡로 12" />
          </div>
          <div className="col-span-2">
            <label className="label">담당자</label>
            <input name="contact_name" className="input" placeholder="김동성" />
          </div>
          <div className="col-span-2">
            <button type="submit" className="btn-primary">등록</button>
          </div>
        </form>
      </details>

      <div className="grid gap-3 sm:grid-cols-2">
        {shops.map((s) => (
          <div key={s.id} className="card p-4">
            <p className="font-semibold">{s.name}</p>
            <p className="mt-1 text-sm text-slate-500">
              <a href={`tel:${s.phone}`} className="text-brand-600 hover:underline">
                📞 {s.phone}
              </a>
            </p>
            {s.address && <p className="text-sm text-slate-500">📍 {s.address}</p>}
            {s.contact_name && <p className="text-sm text-slate-500">👤 {s.contact_name}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
