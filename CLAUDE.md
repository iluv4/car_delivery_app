# CLAUDE.md

자동차 부품 배달 앱 — 에이전트 작업 가이드.

## 제품 한 줄 요약
자동차 부품 도매상용 B2B 배달 관리. **관리자**(PC 웹)가 전화로 받은 주문을 입력·배차하고,
**배달 기사**(모바일 PWA)가 카센터로 배달한다. 카센터는 전화 주문(앱 없음, 거래처 데이터로만 관리).

자세한 배경/플로우는 `docs/PRD.md`, 설계는 `docs/architecture.md`, 진행 상황은 `docs/tasks.md` 참고.

## 스택
Next.js 14 (App Router) · TypeScript · Tailwind · Supabase. 경로 별칭 `@/* → src/*`.

## 명령어
```bash
npm install
npm run dev      # 개발 서버 (기본 http://localhost:3000)
npm run build    # 프로덕션 빌드 + 타입체크
npm run lint
```

## 데이터 레이어 규칙 (중요)
- DB 접근은 **반드시 `src/lib/data.ts`**의 함수를 통해서만. 컴포넌트에서 Supabase 직접 호출 금지.
- 모든 데이터 함수는 `isSupabaseConfigured()`로 분기:
  - env 있음 → Supabase
  - env 없음 → `src/lib/store/memory.ts` 인메모리(데모)
  - **새 데이터 함수를 추가하면 두 경로 모두 구현**할 것.
- 변경(서버 액션) 후에는 관련 경로에 `revalidatePath` 호출.

## 환경변수
`.env.local` (`.env.example` 참고):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- 비워두면 인메모리 데모 모드로 자동 동작.

## Supabase 적용
`supabase/migrations/*.sql` → `supabase/seed.sql` 순서로 적용.

## 컨벤션
- UI 문구는 한국어. 금액은 `won()`, 일시는 `dateTime()` (`src/lib/format.ts`).
- 공통 스타일 유틸: `.card`, `.btn-primary`, `.btn-ghost`, `.input`, `.label`, `.badge` (globals.css).
- 주문 상태 라벨/색은 `src/lib/types.ts`의 `ORDER_STATUS_LABEL/COLOR` 사용.
