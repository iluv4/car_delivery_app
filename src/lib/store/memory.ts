import {
  AutoShop,
  Driver,
  Order,
  OrderItem,
  Part,
} from "@/lib/types";

// 데모용 인메모리 스토어 (Supabase 미연결 시 사용).
// Next.js 서버 프로세스 메모리에 유지되며, 서버 재시작 시 시드값으로 초기화된다.

interface MemoryDB {
  shops: AutoShop[];
  parts: Part[];
  drivers: Driver[];
  orders: Order[];
  orderItems: OrderItem[];
  orderSeq: number;
}

function nowIso(): string {
  return new Date().toISOString();
}

function seed(): MemoryDB {
  const created = "2026-06-01T00:00:00.000Z";
  const shops: AutoShop[] = [
    { id: "shop-1", name: "동성카센터", phone: "02-555-1234", address: "서울 강서구 화곡로 12", contact_name: "김동성", memo: null, created_at: created },
    { id: "shop-2", name: "믿음자동차공업", phone: "031-777-8888", address: "경기 부천시 원미로 88", contact_name: "이믿음", memo: null, created_at: created },
    { id: "shop-3", name: "한신모터스", phone: "02-333-4567", address: "서울 양천구 목동로 45", contact_name: "박한신", memo: null, created_at: created },
  ];
  const parts: Part[] = [
    { id: "part-1", part_number: "BP-0001", name: "브레이크 패드 (전륜)", category: "제동", maker: "현대모비스", price: 45000, stock: 24, location: "A-01", created_at: created },
    { id: "part-2", part_number: "BP-0002", name: "브레이크 디스크", category: "제동", maker: "상신브레이크", price: 78000, stock: 8, location: "A-02", created_at: created },
    { id: "part-3", part_number: "OF-1001", name: "엔진오일 필터", category: "엔진", maker: "말레", price: 9000, stock: 120, location: "B-03", created_at: created },
    { id: "part-4", part_number: "AF-1002", name: "에어 필터", category: "엔진", maker: "두원", price: 15000, stock: 60, location: "B-04", created_at: created },
    { id: "part-5", part_number: "BT-2001", name: "배터리 60Ah", category: "전장", maker: "아트라스BX", price: 130000, stock: 14, location: "C-01", created_at: created },
    { id: "part-6", part_number: "WP-3001", name: "워터펌프", category: "냉각", maker: "GMB", price: 62000, stock: 6, location: "D-02", created_at: created },
    { id: "part-7", part_number: "TR-4001", name: "타이로드엔드", category: "조향", maker: "CTR", price: 28000, stock: 18, location: "E-05", created_at: created },
    { id: "part-8", part_number: "SP-5001", name: "점화플러그 4P", category: "엔진", maker: "NGK", price: 32000, stock: 40, location: "B-07", created_at: created },
  ];
  const drivers: Driver[] = [
    { id: "driver-1", name: "최배달", phone: "010-1111-2222", vehicle: "12가3456 다마스", active: true, created_at: created },
    { id: "driver-2", name: "한신속", phone: "010-3333-4444", vehicle: "34나5678 포터", active: true, created_at: created },
  ];

  // 데모 주문 2건
  const orders: Order[] = [
    {
      id: "order-1", order_no: "20260609-001", shop_id: "shop-1", driver_id: "driver-1",
      status: "delivering", total_amount: 90000, memo: "오전 중 도착 요청",
      created_at: "2026-06-09T01:10:00.000Z", assigned_at: "2026-06-09T01:30:00.000Z", delivered_at: null,
    },
    {
      id: "order-2", order_no: "20260609-002", shop_id: "shop-2", driver_id: null,
      status: "received", total_amount: 130000, memo: "배터리 급함",
      created_at: "2026-06-09T02:05:00.000Z", assigned_at: null, delivered_at: null,
    },
  ];
  const orderItems: OrderItem[] = [
    { id: "oi-1", order_id: "order-1", part_id: "part-1", part_name: "브레이크 패드 (전륜)", part_number: "BP-0001", quantity: 2, unit_price: 45000 },
    { id: "oi-2", order_id: "order-2", part_id: "part-5", part_name: "배터리 60Ah", part_number: "BT-2001", quantity: 1, unit_price: 130000 },
  ];

  return { shops, parts, drivers, orders, orderItems, orderSeq: 3 };
}

// 개발 중 HMR 로 모듈이 다시 평가돼도 상태를 유지하기 위해 globalThis 에 보관
const globalForDb = globalThis as unknown as { __carPartsDb?: MemoryDB };

export const db: MemoryDB = globalForDb.__carPartsDb ?? seed();
if (!globalForDb.__carPartsDb) {
  globalForDb.__carPartsDb = db;
}

export function genId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function nextOrderNo(): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const seq = String(db.orderSeq++).padStart(3, "0");
  return `${ymd}-${seq}`;
}

export { nowIso };
