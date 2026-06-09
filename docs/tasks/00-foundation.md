# 00 · 기반 (설정 · DB · 데이터 레이어)

## 0.1 프로젝트 설정
- [x] `package.json` (Next 14, React 18, TS, Tailwind, @supabase/*)
- [x] `tsconfig.json` (경로 별칭 `@/* → src/*`)
- [x] `next.config.mjs`
- [x] Tailwind 설정 (`tailwind.config.ts`, `postcss.config.mjs`)
- [x] `.gitignore`, `.env.example`
- **AC**: `npm run build` 가 설정 오류 없이 시작된다.

## 0.2 데이터 모델 (마이그레이션)
- [x] `auto_shops` 테이블
- [x] `parts` 테이블 (part_number unique)
- [x] `drivers` 테이블
- [x] `orders` 테이블 (order_status enum, order_no unique)
- [x] `order_items` 테이블 (주문시점 스냅샷 컬럼)
- [x] `recalc_order_total` 트리거
- [x] 인덱스 (status, driver, order_id)
- **AC**: 마이그레이션이 빈 DB에 오류 없이 적용된다.

## 0.3 RLS / 시드
- [x] `0002_rls.sql` (데모 permissive 정책)
- [x] `seed.sql` (거래처3·부품8·기사2 + 주문2)
- **AC**: 시드 후 조회 시 데모 데이터가 보인다.

## 0.4 환경 분기 / 클라이언트
- [x] `lib/supabase/config.ts` — `isSupabaseConfigured()`
- [x] `lib/supabase/server.ts` — anon 서버 클라이언트
- **AC**: env 없으면 false, 있으면 true 반환.

## 0.5 인메모리 스토어 (데모 폴백)
- [x] 시드 데이터 = SQL seed와 동일 구성
- [x] globalThis 보관(HMR 유지)
- [x] `genId`, `nextOrderNo`, `nowIso`
- **AC**: 서버 재시작 전까지 mutation 이 유지된다.

## 0.6 리포지토리 (lib/data.ts)
- [x] 조회: getParts/getShops/getDrivers/getOrders/getOrder/getDashboardStats
- [x] 변경: createOrder/assignDriver/updateOrderStatus/adjustStock
- [x] 등록: createShop/createDriver/createPart
- [x] 모든 함수 Supabase·메모리 **양쪽 경로** 구현
- **AC**: env 토글만으로 동일 화면이 두 백엔드에서 동작.
