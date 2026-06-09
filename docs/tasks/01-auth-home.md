# 01 · 인증/세션 · 홈

## 1.1 역할 세션 (데모용 쿠키)
- [x] `lib/session.ts` — getRole/getDriverId/setAdmin/setDriver/clear
- **AC**: 관리자/기사 쿠키가 분리 저장되고 로그아웃 시 제거.

## 1.2 홈(역할 선택)
- [x] 관리자 시작 버튼 → `loginAsAdmin` → `/admin`
- [x] 기사 선택 드롭다운 → `loginAsDriver` → `/driver`
- [x] Supabase 연결 상태 표시
- **AC**: 각 버튼이 올바른 영역으로 진입.

## 1.3 라우트 가드
- [x] `admin/layout` — admin 아니면 `/`
- [ ] `driver/layout` — driver 아니면 `/`  (→ 05에서 구현)
- **AC**: 잘못된 역할로 직접 URL 접근 시 홈으로 리다이렉트.
