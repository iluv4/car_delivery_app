import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseServer } from "@/lib/supabase/server";
import {
  db,
  genId,
  nextOrderNo,
  nowIso,
} from "@/lib/store/memory";
import {
  AutoShop,
  Driver,
  NewOrderInput,
  Order,
  OrderItem,
  OrderStatus,
  OrderWithRelations,
  Part,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// 조회
// ---------------------------------------------------------------------------

export async function getParts(): Promise<Part[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { data, error } = await sb.from("parts").select("*").order("part_number");
    if (error) throw error;
    return data as Part[];
  }
  return [...db.parts].sort((a, b) => a.part_number.localeCompare(b.part_number));
}

export async function getShops(): Promise<AutoShop[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { data, error } = await sb.from("auto_shops").select("*").order("name");
    if (error) throw error;
    return data as AutoShop[];
  }
  return [...db.shops].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getDrivers(): Promise<Driver[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { data, error } = await sb.from("drivers").select("*").order("name");
    if (error) throw error;
    return data as Driver[];
  }
  return [...db.drivers].sort((a, b) => a.name.localeCompare(b.name));
}

function hydrate(order: Order): OrderWithRelations {
  return {
    ...order,
    shop: db.shops.find((s) => s.id === order.shop_id) ?? null,
    driver: order.driver_id ? db.drivers.find((d) => d.id === order.driver_id) ?? null : null,
    items: db.orderItems.filter((i) => i.order_id === order.id),
  };
}

export async function getOrders(filter?: {
  status?: OrderStatus[];
  driverId?: string;
}): Promise<OrderWithRelations[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    let q = sb
      .from("orders")
      .select("*, shop:auto_shops(*), driver:drivers(*), items:order_items(*)")
      .order("created_at", { ascending: false });
    if (filter?.status?.length) q = q.in("status", filter.status);
    if (filter?.driverId) q = q.eq("driver_id", filter.driverId);
    const { data, error } = await q;
    if (error) throw error;
    return data as unknown as OrderWithRelations[];
  }
  let list = [...db.orders].sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (filter?.status?.length) list = list.filter((o) => filter.status!.includes(o.status));
  if (filter?.driverId) list = list.filter((o) => o.driver_id === filter.driverId);
  return list.map(hydrate);
}

export async function getOrder(id: string): Promise<OrderWithRelations | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { data, error } = await sb
      .from("orders")
      .select("*, shop:auto_shops(*), driver:drivers(*), items:order_items(*)")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return (data as unknown as OrderWithRelations) ?? null;
  }
  const order = db.orders.find((o) => o.id === id);
  return order ? hydrate(order) : null;
}

// ---------------------------------------------------------------------------
// 변경
// ---------------------------------------------------------------------------

export async function createOrder(input: NewOrderInput): Promise<string> {
  const total = input.items.reduce((s, i) => s + i.quantity * i.unit_price, 0);

  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const orderNo = await supabaseNextOrderNo();
    const { data: order, error } = await sb
      .from("orders")
      .insert({
        order_no: orderNo,
        shop_id: input.shop_id,
        memo: input.memo,
        status: "received",
        total_amount: total,
      })
      .select("id")
      .single();
    if (error) throw error;
    const orderId = (order as { id: string }).id;
    const rows = input.items.map((i) => ({
      order_id: orderId,
      part_id: i.part_id,
      part_name: i.part_name,
      part_number: i.part_number,
      quantity: i.quantity,
      unit_price: i.unit_price,
    }));
    const { error: itemErr } = await sb.from("order_items").insert(rows);
    if (itemErr) throw itemErr;
    return orderId;
  }

  const orderId = genId("order");
  db.orders.push({
    id: orderId,
    order_no: nextOrderNo(),
    shop_id: input.shop_id,
    driver_id: null,
    status: "received",
    total_amount: total,
    memo: input.memo,
    created_at: nowIso(),
    assigned_at: null,
    delivered_at: null,
  });
  for (const i of input.items) {
    db.orderItems.push({
      id: genId("oi"),
      order_id: orderId,
      part_id: i.part_id,
      part_name: i.part_name,
      part_number: i.part_number,
      quantity: i.quantity,
      unit_price: i.unit_price,
    });
  }
  return orderId;
}

async function supabaseNextOrderNo(): Promise<string> {
  const sb = getSupabaseServer();
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const { count } = await sb
    .from("orders")
    .select("id", { count: "exact", head: true })
    .like("order_no", `${ymd}-%`);
  const seq = String((count ?? 0) + 1).padStart(3, "0");
  return `${ymd}-${seq}`;
}

const STATUS_TIMESTAMP: Partial<Record<OrderStatus, "assigned_at" | "delivered_at">> = {
  assigned: "assigned_at",
  delivered: "delivered_at",
};

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const patch: Record<string, unknown> = { status };
    const tsField = STATUS_TIMESTAMP[status];
    if (tsField) patch[tsField] = new Date().toISOString();
    const { error } = await sb.from("orders").update(patch).eq("id", id);
    if (error) throw error;
    return;
  }
  const order = db.orders.find((o) => o.id === id);
  if (!order) return;
  order.status = status;
  const tsField = STATUS_TIMESTAMP[status];
  if (tsField) order[tsField] = nowIso();
}

export async function assignDriver(orderId: string, driverId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { error } = await sb
      .from("orders")
      .update({ driver_id: driverId, status: "assigned", assigned_at: new Date().toISOString() })
      .eq("id", orderId);
    if (error) throw error;
    return;
  }
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.driver_id = driverId;
  order.status = "assigned";
  order.assigned_at = nowIso();
}

export async function adjustStock(partId: string, delta: number): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { data, error } = await sb.from("parts").select("stock").eq("id", partId).single();
    if (error) throw error;
    const next = Math.max(0, (data as { stock: number }).stock + delta);
    const { error: upErr } = await sb.from("parts").update({ stock: next }).eq("id", partId);
    if (upErr) throw upErr;
    return;
  }
  const part = db.parts.find((p) => p.id === partId);
  if (part) part.stock = Math.max(0, part.stock + delta);
}

export async function createShop(input: Omit<AutoShop, "id" | "created_at">): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { error } = await sb.from("auto_shops").insert(input);
    if (error) throw error;
    return;
  }
  db.shops.push({ ...input, id: genId("shop"), created_at: nowIso() });
}

export async function createDriver(input: Omit<Driver, "id" | "created_at">): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { error } = await sb.from("drivers").insert(input);
    if (error) throw error;
    return;
  }
  db.drivers.push({ ...input, id: genId("driver"), created_at: nowIso() });
}

export async function createPart(input: Omit<Part, "id" | "created_at">): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseServer();
    const { error } = await sb.from("parts").insert(input);
    if (error) throw error;
    return;
  }
  db.parts.push({ ...input, id: genId("part"), created_at: nowIso() });
}

// ---------------------------------------------------------------------------
// 대시보드 통계
// ---------------------------------------------------------------------------

export interface DashboardStats {
  openOrders: number;
  delivering: number;
  deliveredToday: number;
  lowStock: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const orders = await getOrders();
  const parts = await getParts();
  const today = new Date().toISOString().slice(0, 10);
  return {
    openOrders: orders.filter((o) => ["received", "preparing", "assigned"].includes(o.status)).length,
    delivering: orders.filter((o) => o.status === "delivering").length,
    deliveredToday: orders.filter((o) => o.status === "delivered" && (o.delivered_at ?? "").slice(0, 10) === today).length,
    lowStock: parts.filter((p) => p.stock <= 10).length,
  };
}
