import Link from "next/link";
import { getParts, getShops } from "@/lib/data";
import { OrderForm } from "@/components/OrderForm";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  const [shops, parts] = await Promise.all([getShops(), getParts()]);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold">주문 접수</h1>
        <p className="text-sm text-slate-500">전화로 받은 주문을 입력합니다.</p>
      </div>

      {shops.length === 0 ? (
        <div className="card p-6 text-center text-sm text-slate-500">
          등록된 카센터가 없습니다. 먼저{" "}
          <Link href="/admin/shops" className="text-brand-600 hover:underline">
            카센터를 등록
          </Link>
          하세요.
        </div>
      ) : (
        <OrderForm shops={shops} parts={parts} />
      )}
    </div>
  );
}
