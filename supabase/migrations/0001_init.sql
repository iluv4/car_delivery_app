-- 자동차 부품 배달 앱 초기 스키마
-- 역할: 관리자(admin) / 배달기사(driver) / 카센터(거래처 데이터)

-- 확장 (UUID 생성)
create extension if not exists "pgcrypto";

-- 주문 상태 enum
do $$
begin
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type order_status as enum (
      'received',   -- 접수 (전화 주문 입력 완료)
      'preparing',  -- 준비중 (부품 피킹)
      'assigned',   -- 배차 (기사 지정)
      'delivering', -- 배달중
      'delivered',  -- 배달완료
      'cancelled'   -- 취소
    );
  end if;
end$$;

-- 카센터(거래처)
create table if not exists auto_shops (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  phone         text not null,
  address       text,
  contact_name  text,
  memo          text,
  created_at    timestamptz not null default now()
);

-- 부품(재고)
create table if not exists parts (
  id            uuid primary key default gen_random_uuid(),
  part_number   text not null unique,
  name          text not null,
  category      text,
  maker         text,                       -- 제조사/호환차종
  price         integer not null default 0, -- 단가(원)
  stock         integer not null default 0, -- 재고 수량
  location      text,                       -- 창고 위치 (예: A-12)
  created_at    timestamptz not null default now()
);

-- 배달 기사
create table if not exists drivers (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  phone         text,
  vehicle       text,                        -- 차량 정보 (예: 12가3456 다마스)
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

-- 주문
create table if not exists orders (
  id            uuid primary key default gen_random_uuid(),
  order_no      text not null unique,        -- 사람이 읽는 주문번호 (예: 20260609-001)
  shop_id       uuid not null references auto_shops(id) on delete restrict,
  driver_id     uuid references drivers(id) on delete set null,
  status        order_status not null default 'received',
  total_amount  integer not null default 0,
  memo          text,                        -- 전화 주문 메모
  created_at    timestamptz not null default now(),
  assigned_at   timestamptz,
  delivered_at  timestamptz
);

-- 주문 품목
create table if not exists order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id) on delete cascade,
  part_id       uuid references parts(id) on delete set null,
  part_name     text not null,               -- 주문 시점 명칭 스냅샷
  part_number   text,
  quantity      integer not null default 1,
  unit_price    integer not null default 0
);

create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_driver on orders(driver_id);
create index if not exists idx_order_items_order on order_items(order_id);

-- updated total 계산용 트리거: 품목 변동 시 orders.total_amount 갱신
create or replace function recalc_order_total() returns trigger as $$
begin
  update orders o
    set total_amount = coalesce((
      select sum(quantity * unit_price) from order_items where order_id = o.id
    ), 0)
  where o.id = coalesce(new.order_id, old.order_id);
  return null;
end;
$$ language plpgsql;

drop trigger if exists trg_recalc_total on order_items;
create trigger trg_recalc_total
  after insert or update or delete on order_items
  for each row execute function recalc_order_total();
