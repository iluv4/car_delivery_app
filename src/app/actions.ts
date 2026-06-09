"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  adjustStock,
  assignDriver,
  createDriver,
  createOrder,
  createPart,
  createShop,
  updateOrderStatus,
} from "@/lib/data";
import {
  clearSession,
  setAdminSession,
  setDriverSession,
} from "@/lib/session";
import { NewOrderItemInput, OrderStatus } from "@/lib/types";

// ----- 로그인/로그아웃 -----

export async function loginAsAdmin() {
  setAdminSession();
  redirect("/admin");
}

export async function loginAsDriver(formData: FormData) {
  const driverId = String(formData.get("driver_id") ?? "");
  if (!driverId) return;
  setDriverSession(driverId);
  redirect("/driver");
}

export async function logout() {
  clearSession();
  redirect("/");
}

// ----- 주문 -----

export async function createOrderAction(formData: FormData) {
  const shopId = String(formData.get("shop_id") ?? "");
  const memo = String(formData.get("memo") ?? "").trim() || null;
  const itemsRaw = String(formData.get("items") ?? "[]");

  if (!shopId) throw new Error("카센터를 선택하세요.");

  let items: NewOrderItemInput[] = [];
  try {
    items = JSON.parse(itemsRaw);
  } catch {
    items = [];
  }
  items = items.filter((i) => i.part_name && i.quantity > 0);
  if (items.length === 0) throw new Error("품목을 한 개 이상 추가하세요.");

  const orderId = await createOrder({ shop_id: shopId, memo, items });

  // 재고 차감
  for (const i of items) {
    if (i.part_id) await adjustStock(i.part_id, -i.quantity);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/inventory");
  redirect(`/admin/orders?created=${orderId}`);
}

export async function assignDriverAction(formData: FormData) {
  const orderId = String(formData.get("order_id") ?? "");
  const driverId = String(formData.get("driver_id") ?? "");
  if (!orderId || !driverId) return;
  await assignDriver(orderId, driverId);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export async function updateOrderStatusAction(formData: FormData) {
  const orderId = String(formData.get("order_id") ?? "");
  const status = String(formData.get("status") ?? "") as OrderStatus;
  if (!orderId || !status) return;
  await updateOrderStatus(orderId, status);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  revalidatePath("/driver");
  revalidatePath(`/driver/${orderId}`);
}

// ----- 거래처/기사/부품 등록 -----

export async function createShopAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (!name || !phone) throw new Error("상호와 전화번호는 필수입니다.");
  await createShop({
    name,
    phone,
    address: String(formData.get("address") ?? "").trim() || null,
    contact_name: String(formData.get("contact_name") ?? "").trim() || null,
    memo: null,
  });
  revalidatePath("/admin/shops");
}

export async function createDriverAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("이름은 필수입니다.");
  await createDriver({
    name,
    phone: String(formData.get("phone") ?? "").trim() || null,
    vehicle: String(formData.get("vehicle") ?? "").trim() || null,
    active: true,
  });
  revalidatePath("/admin/drivers");
}

export async function createPartAction(formData: FormData) {
  const partNumber = String(formData.get("part_number") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  if (!partNumber || !name) throw new Error("품번과 품명은 필수입니다.");
  await createPart({
    part_number: partNumber,
    name,
    category: String(formData.get("category") ?? "").trim() || null,
    maker: String(formData.get("maker") ?? "").trim() || null,
    price: Number(formData.get("price") ?? 0) || 0,
    stock: Number(formData.get("stock") ?? 0) || 0,
    location: String(formData.get("location") ?? "").trim() || null,
  });
  revalidatePath("/admin/inventory");
}

export async function adjustStockAction(formData: FormData) {
  const partId = String(formData.get("part_id") ?? "");
  const delta = Number(formData.get("delta") ?? 0);
  if (!partId || !delta) return;
  await adjustStock(partId, delta);
  revalidatePath("/admin/inventory");
}
