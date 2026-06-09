# 아키텍처

## 스택
- **Next.js 14 (App Router)** + React 18 + TypeScript
- **Tailwind CSS** (커스텀 유틸: `.card`, `.btn-*`, `.input`, `.badge`)
- **Supabase** (`@supabase/supabase-js`) — Postgres DB
- **데이터 폴백**: Supabase 환경변수가 없으면 인메모리 스토어로 자동 동작(즉시 데모 가능)

## 데이터 흐름
```
Server Component ──▶ src/lib/data.ts ──┬─▶ Supabase (env 있을 때)
   (페이지)         (리포지토리)         └─▶ src/lib/store/memory.ts (없을 때)
        ▲
        └── Server Actions (src/app/actions.ts) ── 변경 + revalidatePath
```
- `src/lib/data.ts`: 모든 조회/변경 함수. `isSupabaseConfigured()`로 분기.
- `src/lib/store/memory.ts`: 데모용 시드 + 인메모리 mutation (globalThis 보관, HMR 유지).
- `src/lib/session.ts`: 쿠키 기반 역할 세션(admin/driver). 운영에선 Supabase Auth로 대체.

## 라우트
```
/                     역할 선택(로그인)
/admin                대시보드 (집계 + 최근 주문)
/admin/orders         주문 목록 + 배차/상태변경
/admin/orders/new     주문 접수(품목 동적 추가)
/admin/inventory      재고 목록 + 증감 + 신규 등록
/admin/shops          카센터(거래처) 목록 + 등록
/admin/drivers        배달 기사 목록 + 등록
/driver               (기사) 본인 배차 목록
/driver/[orderId]     (기사) 배달 상세 + 상태 업데이트
```
관리자 라우트는 `admin/layout.tsx`에서 `getRole()!=="admin"`이면 `/`로 리다이렉트.
기사 라우트는 `driver/layout.tsx`에서 `getRole()!=="driver"`이면 `/`로 리다이렉트.

## 데이터 모델 (supabase/migrations/0001_init.sql)
- `auto_shops` 카센터(거래처): name, phone, address, contact_name, memo
- `parts` 부품/재고: part_number(unique), name, category, maker, price, stock, location
- `drivers` 기사: name, phone, vehicle, active
- `orders` 주문: order_no(unique), shop_id, driver_id, status(enum), total_amount, memo, 타임스탬프
- `order_items` 주문품목: order_id, part_id, part_name(스냅샷), quantity, unit_price
- 트리거 `recalc_order_total`: 품목 변동 시 `orders.total_amount` 자동 갱신

## 주요 결정
- **주문 시점 스냅샷**: `order_items`에 part_name/part_number를 복사 저장 → 이후 부품 정보가 바뀌어도 과거 주문 보존.
- **재고 차감**: 주문 생성 시 앱 레벨에서 차감(`adjustStock`). 동시성 엄격 보장은 향후 DB 트랜잭션/RPC로.
- **인메모리 폴백**: 외부 의존 없이 즉시 실행/데모. 운영 전 Supabase env만 채우면 동일 코드로 전환.

## 운영 전 보강 필요(기술 부채)
- Supabase Auth 도입 + RLS를 역할 기반으로 강화(현재 데모 permissive 정책).
- 재고 차감/주문 생성을 단일 트랜잭션(RPC)으로.
- 주문번호 채번 동시성(현재 count 기반) → 시퀀스/RPC.
