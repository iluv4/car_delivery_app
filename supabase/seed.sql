-- 데모용 시드 데이터

-- 카센터(거래처)
insert into auto_shops (id, name, phone, address, contact_name) values
  ('11111111-1111-1111-1111-111111111111', '동성카센터',   '02-555-1234', '서울 강서구 화곡로 12',   '김동성'),
  ('22222222-2222-2222-2222-222222222222', '믿음자동차공업', '031-777-8888', '경기 부천시 원미로 88',  '이믿음'),
  ('33333333-3333-3333-3333-333333333333', '한신모터스',   '02-333-4567', '서울 양천구 목동로 45',   '박한신')
on conflict (id) do nothing;

-- 부품(재고)
insert into parts (part_number, name, category, maker, price, stock, location) values
  ('BP-0001', '브레이크 패드 (전륜)', '제동',   '현대모비스',  45000, 24, 'A-01'),
  ('BP-0002', '브레이크 디스크',      '제동',   '상신브레이크', 78000,  8, 'A-02'),
  ('OF-1001', '엔진오일 필터',        '엔진',   '말레',        9000, 120, 'B-03'),
  ('AF-1002', '에어 필터',           '엔진',   '두원',       15000, 60, 'B-04'),
  ('BT-2001', '배터리 60Ah',         '전장',   '아트라스BX', 130000, 14, 'C-01'),
  ('WP-3001', '워터펌프',            '냉각',   'GMB',        62000,  6, 'D-02'),
  ('TR-4001', '타이로드엔드',        '조향',   'CTR',        28000, 18, 'E-05'),
  ('SP-5001', '점화플러그 4P',       '엔진',   'NGK',        32000, 40, 'B-07')
on conflict (part_number) do nothing;

-- 배달 기사
insert into drivers (id, name, phone, vehicle) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '최배달', '010-1111-2222', '12가3456 다마스'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '한신속', '010-3333-4444', '34나5678 포터')
on conflict (id) do nothing;
