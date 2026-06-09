# 02 · 관리자 · 주문

## 2.1 주문 접수 (/admin/orders/new)
- [x] 거래처 선택 + 메모 입력
- [x] 부품 드롭다운으로 품목 추가(중복 시 수량+1)
- [x] 수량 변경 / 행 삭제 / 합계 실시간 계산
- [x] 제출 → `createOrderAction` → 재고 차감 → 목록 이동
- [x] 거래처 0곳이면 등록 안내
- **AC**: 품목 1개 이상 + 거래처 선택 시에만 제출 가능. 접수 후 재고가 줄어든다.

## 2.2 주문 목록 (/admin/orders)
- [x] 카드형 목록(거래처/상태/금액/품목/메모)
- [x] 접수 직후 성공 배너(`?created=`)
- [x] 미배차 주문에 기사 배차 폼
- [x] 상태 전이 버튼(준비중→배달시작→배달완료)
- [x] 주문 취소
- [x] 배달완료 시 완료시각·기사 표시
- **AC**: 배차하면 상태가 `배차`로 바뀌고 기사명이 보인다.

## 2.3 상태 머신 (actions)
- [x] `assignDriverAction` (assigned + assigned_at)
- [x] `updateOrderStatusAction` (delivered_at 자동)
- **AC**: delivered 전이 시 delivered_at 이 채워진다.

## 백로그
- [ ] 상태/거래처/기사 필터 UI
- [ ] 주문 검색(주문번호/거래처)
- [ ] 부분 배송/분할
