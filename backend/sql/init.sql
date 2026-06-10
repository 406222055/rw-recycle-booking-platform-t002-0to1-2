CREATE TABLE recycle_category (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  description VARCHAR(255) NOT NULL
);

CREATE TABLE recycle_appointment (
  id VARCHAR(32) PRIMARY KEY,
  customer_name VARCHAR(60) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL,
  category_id VARCHAR(32) NOT NULL,
  item_description TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time VARCHAR(40) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  recycler_name VARCHAR(60) DEFAULT '',
  estimated_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  note TEXT,
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL,
  CONSTRAINT fk_recycle_appointment_category
    FOREIGN KEY (category_id) REFERENCES recycle_category(id),
  CONSTRAINT chk_recycle_appointment_status
    CHECK (status IN ('pending', 'scheduled', 'assigned', 'completed', 'cancelled'))
);

CREATE INDEX idx_recycle_appointment_status ON recycle_appointment(status);
CREATE INDEX idx_recycle_appointment_phone ON recycle_appointment(phone);
CREATE INDEX idx_recycle_appointment_preferred_date ON recycle_appointment(preferred_date);

CREATE TABLE appointment_review (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  appointment_id VARCHAR(32) NOT NULL,
  rating TINYINT NOT NULL,
  comment TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointment_review_appointment
    FOREIGN KEY (appointment_id) REFERENCES recycle_appointment(id),
  CONSTRAINT uq_appointment_review_appointment
    UNIQUE (appointment_id),
  CONSTRAINT chk_appointment_review_rating
    CHECK (rating BETWEEN 1 AND 5)
);

CREATE INDEX idx_appointment_review_created_at ON appointment_review(created_at);

INSERT INTO recycle_category (id, name, description) VALUES
  ('appliance', '家电', '冰箱、洗衣机、空调、电视等大件家电'),
  ('furniture', '家具', '沙发、床垫、柜子、桌椅等旧家具'),
  ('digital', '数码设备', '手机、电脑、显示器、打印机等电子设备'),
  ('metal', '金属纸品', '废铁、铝材、纸箱、书本等可回收物');

INSERT INTO recycle_appointment (
  id,
  customer_name,
  phone,
  address,
  category_id,
  item_description,
  preferred_date,
  preferred_time,
  status,
  recycler_name,
  estimated_amount,
  note,
  created_at,
  updated_at
) VALUES
  (
    'AP20260610001',
    '林女士',
    '13800001111',
    '浦东新区民生路 1288 号',
    'appliance',
    '双门冰箱一台，可正常通电，电梯房',
    '2026-06-12',
    '09:00-12:00',
    'assigned',
    '周师傅',
    120.00,
    '师傅已电话确认上门时间',
    '2026-06-10 09:10:00',
    '2026-06-10 10:20:00'
  ),
  (
    'AP20260610002',
    '陈先生',
    '13900002222',
    '徐汇区漕溪北路 45 号',
    'furniture',
    '三人沙发一套，需要两人搬运',
    '2026-06-13',
    '14:00-18:00',
    'pending',
    '',
    0.00,
    NULL,
    '2026-06-10 11:02:00',
    '2026-06-10 11:02:00'
  ),
  (
    'AP20260608003',
    '王阿姨',
    '13700003333',
    '静安区南京西路 1688 号',
    'digital',
    '旧笔记本电脑一台、手机两部',
    '2026-06-09',
    '14:00-18:00',
    'completed',
    '刘师傅',
    80.00,
    '准时上门，已完成回收',
    '2026-06-08 15:30:00',
    '2026-06-10 14:45:00'
  ),
  (
    'AP20260605004',
    '张先生',
    '13600004444',
    '杨浦区五角场街道邯郸路 220 号',
    'metal',
    '旧书籍约 30 公斤、废纸箱若干',
    '2026-06-06',
    '09:00-12:00',
    'completed',
    '周师傅',
    45.00,
    '已完成，客户满意',
    '2026-06-05 09:45:00',
    '2026-06-06 14:20:00'
  );

INSERT INTO appointment_review (
  appointment_id,
  rating,
  comment,
  created_at
) VALUES
  (
    'AP20260605004',
    5,
    '师傅非常准时，搬运也很细心，价格公道，下次还会预约！',
    '2026-06-06 22:20:00'
  ),
  (
    'AP20260608003',
    4,
    '师傅服务很热情，价格也合理，总体满意！',
    '2026-06-10 14:45:00'
  );
