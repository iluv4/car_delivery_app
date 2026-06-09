import { getParts } from "@/lib/data";
import { won } from "@/lib/format";
import { adjustStockAction, createPartAction } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const parts = await getParts();
  const lowCount = parts.filter((p) => p.stock <= 10).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">재고 관리</h1>
        <p className="text-sm text-slate-500">
          총 {parts.length}품목 · 재고부족 {lowCount}건
        </p>
      </div>

      {/* 신규 부품 등록 */}
      <details className="card p-4">
        <summary className="cursor-pointer text-sm font-medium text-brand-600">
          ➕ 신규 부품 등록
        </summary>
        <form action={createPartAction} className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label className="label">품번 *</label>
            <input name="part_number" required className="input" placeholder="BP-0001" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="label">품명 *</label>
            <input name="name" required className="input" placeholder="브레이크 패드" />
          </div>
          <div>
            <label className="label">분류</label>
            <input name="category" className="input" placeholder="제동" />
          </div>
          <div>
            <label className="label">제조사</label>
            <input name="maker" className="input" placeholder="현대모비스" />
          </div>
          <div>
            <label className="label">단가(원)</label>
            <input name="price" type="number" min={0} className="input" placeholder="45000" />
          </div>
          <div>
            <label className="label">초기 재고</label>
            <input name="stock" type="number" min={0} className="input" placeholder="10" />
          </div>
          <div>
            <label className="label">위치</label>
            <input name="location" className="input" placeholder="A-01" />
          </div>
          <div className="col-span-2 flex items-end sm:col-span-3">
            <button type="submit" className="btn-primary">등록</button>
          </div>
        </form>
      </details>

      {/* 재고 표 */}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-slate-100 text-left text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">품번 / 품명</th>
              <th className="px-4 py-3">분류</th>
              <th className="px-4 py-3">위치</th>
              <th className="px-4 py-3 text-right">단가</th>
              <th className="px-4 py-3 text-center">재고</th>
              <th className="px-4 py-3 text-center">조정</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {parts.map((p) => {
              const low = p.stock <= 10;
              return (
                <tr key={p.id} className={low ? "bg-rose-50/40" : ""}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-slate-400">
                      {p.part_number} · {p.maker ?? "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{p.category ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-500">{p.location ?? "-"}</td>
                  <td className="px-4 py-3 text-right">{won(p.price)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-semibold ${low ? "text-rose-600" : "text-slate-700"}`}>
                      {p.stock}
                    </span>
                    {low && <span className="ml-1 text-xs text-rose-500">부족</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <form action={adjustStockAction}>
                        <input type="hidden" name="part_id" value={p.id} />
                        <input type="hidden" name="delta" value="-1" />
                        <button className="btn-ghost h-7 w-7 p-0" aria-label="감소">−</button>
                      </form>
                      <form action={adjustStockAction}>
                        <input type="hidden" name="part_id" value={p.id} />
                        <input type="hidden" name="delta" value="10" />
                        <button className="btn-ghost h-7 px-2 py-0 text-xs" aria-label="입고 10">+10</button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
