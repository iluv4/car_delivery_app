# 부품배달 🚚 — 자동차 부품 배달 관리

자동차 부품 도매상을 위한 **B2B 배달 관리** 웹앱.
카센터가 **전화로 주문** → **관리자**(PC)가 재고 확인 후 입력·배차 → **배달 기사**(모바일)가 배달.

> 하나의 반응형 웹앱으로 관리자(데스크톱)·기사(모바일 PWA)를 모두 커버합니다.

## 역할
| 역할 | 화면 | 업무 |
|------|------|------|
| 관리자 | PC 웹 (`/admin`) | 재고 관리, 전화 주문 입력, 기사 배차, 거래처/기사 관리 |
| 배달 기사 | 모바일 PWA (`/driver`) | 배차된 주문 확인, 배달 시작/완료 처리 |
| 카센터 | (전화) | 시스템에는 거래처 데이터로 등록·관리 |

## 빠른 시작
```bash
npm install
npm run dev
# http://localhost:3000 접속 → 관리자 또는 기사 선택
```
> Supabase 환경변수가 없으면 **데모(인메모리) 데이터**로 즉시 동작합니다.

## Supabase 연결 (선택)
1. Supabase 프로젝트에서 마이그레이션·시드 적용:
   - `supabase/migrations/0001_init.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/seed.sql`
2. `.env.local` 작성 (`.env.example` 참고):
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
3. 재시작하면 홈 하단에 "● Supabase 연결됨" 표시.

## 기술 스택
- Next.js 14 (App Router) · TypeScript · Tailwind CSS
- Supabase (Postgres) — 미연결 시 인메모리 폴백
- PWA(매니페스트) — '홈 화면에 추가' 지원

## 문서
- 제품 요구사항: [`docs/PRD.md`](docs/PRD.md)
- 아키텍처: [`docs/architecture.md`](docs/architecture.md)
- 작업 분해: [`docs/tasks.md`](docs/tasks.md)
- 에이전트 가이드: [`CLAUDE.md`](CLAUDE.md)

## 주요 플로우
1. `관리자 → 주문 접수`: 거래처·부품 선택 → 접수 시 재고 자동 차감
2. `관리자 → 주문 관리`: 기사 배차 → 상태 전이
3. `기사 → 내 배달`: 배달 시작 → 배달 완료 (관리자 화면에 즉시 반영)
