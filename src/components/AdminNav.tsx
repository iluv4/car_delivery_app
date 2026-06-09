"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "대시보드", icon: "📊", exact: true },
  { href: "/admin/orders", label: "주문 관리", icon: "📋" },
  { href: "/admin/orders/new", label: "주문 접수", icon: "➕" },
  { href: "/admin/inventory", label: "재고 관리", icon: "📦" },
  { href: "/admin/shops", label: "카센터", icon: "🔧" },
  { href: "/admin/drivers", label: "배달 기사", icon: "🛵" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:pb-0">
      {ITEMS.map((it) => {
        const active = it.exact ? pathname === it.href : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span>{it.icon}</span>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
