"use client";

import { useMemo, useState } from "react";
import { createOrderAction } from "@/app/actions";
import { AutoShop, NewOrderItemInput, Part } from "@/lib/types";
import { won } from "@/lib/format";

interface Row extends NewOrderItemInput {
  key: string;
}

export function OrderForm({ shops, parts }: { shops: AutoShop[]; parts: Part[] }) {
  const [shopId, setShopId] = useState("");
  const [memo, setMemo] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [partPick, setPartPick] = useState("");

  const partsById = useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts]);
  const total = rows.reduce((s, r) => s + r.quantity * r.unit_price, 0);

  function addPart(id: string) {
    if (!id) return;
    const p = partsById.get(id);
    if (!p) return;
    setRows((prev) => {
      const existing = prev.find((r) => r.part_id === id);
      if (existing) {
        return prev.map((r) =>
          r.part_id === id ? { ...r, quantity: r.quantity + 1 } : r
        );
      }
      return [
        ...prev,
        {
          key: `${id}-${Date.now()}`,
          part_id: p.id,
          part_name: p.name,
          part_number: p.part_number,
          quantity: 1,
          unit_price: p.price,
        },
      ];
    });
    setPartPick("");
  }

  function setQty(key: string, qty: number) {
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, quantity: Math.max(1, qty) } : r))
    );
  }

  function removeRow(key: string) {
    setRows((prev) => prev.filter((r) => r.key !== key));
  }

  const payload: NewOrderItemInput[] = rows.map(({ key: _key, ...rest }) => rest);
  const canSubmit = shopId !== "" && rows.length > 0;

  return (
    <form action={createOrderAction} className="space-y-5">
      <input type="hidden" name="shop_id" value={shopId} />
      <input type="hidden" name="memo" value={memo} />
      <input type="hidden" name="items" value={JSON.stringify(payload)} />

      <div className="card space-y-4 p-5">
        <div>
          <label className="label">카센터(거래처)</label>
          <select
            className="input"
            value={shopId}
            onChange={(e) => setShopId(e.target.value)}
          >
            <option value="">거래처 선택…</option>
            {shops.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.phone})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">전화 주문 메모</label>
          <input
            className="input"
            placeholder="예: 오전 중 도착 요청"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />
        </div>
      </div>

      <div className="card p-5">
        <label className="label">부품 추가</label>
        <select
          className="input"
          value={partPick}
          onChange={(e) => addPart(e.target.value)}
        >
          <option value="">부품 선택해서 추가…</option>
          {parts.map((p) => (
            <option key={p.id} value={p.id}>
              [{p.part_number}] {p.name} — {won(p.price)} (재고 {p.stock})
            </option>
          ))}
        </select>

        <div className="mt-4 space-y-2">
          {rows.length === 0 && (
            <p className="rounded-lg bg-slate-50 px-3 py-6 text-center text-sm text-slate-400">
              위에서 부품을 선택해 추가하세요.
            </p>
          )}
          {rows.map((r) => (
            <div
              key={r.key}
              className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.part_name}</p>
                <p className="text-xs text-slate-400">
                  {r.part_number} · {won(r.unit_price)}
                </p>
              </div>
              <input
                type="number"
                min={1}
                value={r.quantity}
                onChange={(e) => setQty(r.key, Number(e.target.value))}
                className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-center text-sm"
              />
              <span className="w-24 text-right text-sm font-semibold">
                {won(r.quantity * r.unit_price)}
              </span>
              <button
                type="button"
                onClick={() => removeRow(r.key)}
                className="text-slate-400 hover:text-rose-500"
                aria-label="삭제"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-500">합계</span>
          <span className="text-xl font-bold">{won(total)}</span>
        </div>
      </div>

      <button type="submit" disabled={!canSubmit} className="btn-primary w-full disabled:opacity-40">
        주문 접수 완료
      </button>
    </form>
  );
}
