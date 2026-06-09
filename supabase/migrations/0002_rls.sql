-- RLS 정책
-- 주의: 이 데모는 단순화된 쿠키 기반 역할 인증을 사용하므로,
-- anon 키로 접근 가능한 permissive 정책을 둡니다.
-- 실제 운영에서는 Supabase Auth + 역할(claims) 기반으로 좁혀야 합니다.

alter table auto_shops  enable row level security;
alter table parts       enable row level security;
alter table drivers     enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;

do $$
declare t text;
begin
  foreach t in array array['auto_shops','parts','drivers','orders','order_items']
  loop
    execute format('drop policy if exists "demo_all_%1$s" on %1$s;', t);
    execute format(
      'create policy "demo_all_%1$s" on %1$s for all using (true) with check (true);', t
    );
  end loop;
end$$;
