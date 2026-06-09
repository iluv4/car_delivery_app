export type OrderStatus =
  | "received"
  | "preparing"
  | "assigned"
  | "delivering"
  | "delivered"
  | "cancelled";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  received: "접수",
  preparing: "준비중",
  assigned: "배차",
  delivering: "배달중",
  delivered: "배달완료",
  cancelled: "취소",
};

export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  received: "bg-slate-100 text-slate-700",
  preparing: "bg-amber-100 text-amber-800",
  assigned: "bg-indigo-100 text-indigo-800",
  delivering: "bg-blue-100 text-blue-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-700",
};

export interface AutoShop {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  contact_name: string | null;
  memo: string | null;
  created_at: string;
}

export interface Part {
  id: string;
  part_number: string;
  name: string;
  category: string | null;
  maker: string | null;
  price: number;
  stock: number;
  location: string | null;
  created_at: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string | null;
  vehicle: string | null;
  active: boolean;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  part_id: string | null;
  part_name: string;
  part_number: string | null;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: string;
  order_no: string;
  shop_id: string;
  driver_id: string | null;
  status: OrderStatus;
  total_amount: number;
  memo: string | null;
  created_at: string;
  assigned_at: string | null;
  delivered_at: string | null;
}

// 화면 표시에 쓰는 조인된 형태
export interface OrderWithRelations extends Order {
  shop: AutoShop | null;
  driver: Driver | null;
  items: OrderItem[];
}

export interface NewOrderItemInput {
  part_id: string | null;
  part_name: string;
  part_number: string | null;
  quantity: number;
  unit_price: number;
}

export interface NewOrderInput {
  shop_id: string;
  memo: string | null;
  items: NewOrderItemInput[];
}
