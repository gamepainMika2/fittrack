USE fittrack;

INSERT IGNORE INTO exercises (name, category, muscle_group, calories_per_minute, description, difficulty) VALUES
-- 유산소
('달리기', 'cardio', '전신', 10.00, '일정한 페이스로 달리는 유산소 운동', 'beginner'),
('자전거 타기', 'cardio', '하체', 8.00, '실내외 자전거를 이용한 유산소 운동', 'beginner'),
('줄넘기', 'cardio', '전신', 12.00, '리듬감 있게 줄을 넘는 유산소 운동', 'beginner'),
('수영', 'cardio', '전신', 9.00, '물속에서 하는 전신 유산소 운동', 'intermediate'),
('걷기', 'cardio', '하체', 4.00, '빠른 걸음으로 걷는 저강도 유산소 운동', 'beginner'),
('계단 오르기', 'cardio', '하체', 9.00, '계단을 오르내리는 유산소 운동', 'beginner'),
('버피 테스트', 'cardio', '전신', 11.00, '점프+푸쉬업 복합 고강도 운동', 'advanced'),
('인터벌 달리기', 'cardio', '전신', 13.00, '빠른 달리기와 회복을 반복하는 고강도 운동', 'advanced'),

-- 근력
('스쿼트', 'strength', '하체(대퇴사두근, 둔근)', 6.00, '무릎을 구부려 앉았다 일어나는 하체 운동', 'beginner'),
('벤치프레스', 'strength', '가슴(대흉근)', 5.00, '바벨 또는 덤벨로 가슴을 단련하는 운동', 'intermediate'),
('데드리프트', 'strength', '등(척추기립근), 하체', 6.00, '바닥의 바벨을 들어올리는 복합 운동', 'advanced'),
('풀업', 'strength', '등(광배근)', 7.00, '철봉에 매달려 몸을 끌어올리는 운동', 'intermediate'),
('푸쉬업', 'strength', '가슴, 삼두', 7.00, '바닥을 밀어내며 팔굽혀펴기 하는 운동', 'beginner'),
('런지', 'strength', '하체(대퇴사두근, 둔근)', 6.00, '앞으로 한 발 내딛어 무릎을 구부리는 운동', 'beginner'),
('플랭크', 'strength', '코어(복근)', 4.00, '팔꿈치와 발끝으로 몸을 지지하는 코어 운동', 'beginner'),
('덤벨 컬', 'strength', '이두근', 4.00, '덤벨을 들어올려 이두근을 단련하는 운동', 'beginner'),
('오버헤드 프레스', 'strength', '어깨(삼각근)', 5.00, '덤벨 또는 바벨을 머리 위로 밀어올리는 운동', 'intermediate'),
('케이블 로우', 'strength', '등(광배근, 능형근)', 5.00, '케이블 머신으로 등을 단련하는 운동', 'intermediate'),

-- 유연성
('스트레칭', 'flexibility', '전신', 2.00, '근육과 관절의 유연성을 향상시키는 운동', 'beginner'),
('요가', 'flexibility', '전신', 3.00, '호흡과 함께 다양한 자세로 몸을 이완하는 운동', 'beginner'),
('폼롤러', 'flexibility', '전신', 2.00, '폼롤러로 근막을 이완시키는 자가 마사지', 'beginner'),
('필라테스', 'flexibility', '코어, 전신', 4.00, '코어 근육을 중심으로 몸의 균형을 잡는 운동', 'intermediate'),

-- 균형
('밸런스 보드', 'balance', '발목, 코어', 3.00, '밸런스 보드 위에서 균형 감각을 기르는 운동', 'intermediate'),
('한 발 서기', 'balance', '발목, 코어', 2.00, '한 발로 서서 균형을 유지하는 운동', 'beginner'),
('보수볼 운동', 'balance', '코어, 전신', 4.00, '반구형 보수볼 위에서 하는 균형 운동', 'intermediate');

-- 루틴 데이터
INSERT IGNORE INTO routines (name, goal_type, description, difficulty, estimated_duration) VALUES
('입문 다이어트 루틴', 'weight_loss', '칼로리 소모에 집중한 입문자용 유산소 중심 루틴', 'beginner', 45),
('중급 다이어트 루틴', 'weight_loss', '유산소+근력을 결합한 효과적인 체중 감량 루틴', 'intermediate', 60),
('입문 근력 루틴', 'muscle_gain', '기본 근력 운동으로 구성된 초보자용 루틴', 'beginner', 50),
('중급 근력 루틴', 'muscle_gain', '복합 운동 위주의 근육량 증가 루틴', 'intermediate', 70),
('유연성 향상 루틴', 'flexibility', '스트레칭과 요가를 결합한 유연성 향상 루틴', 'beginner', 40),
('지구력 향상 루틴', 'endurance', '장시간 유산소로 심폐 기능을 강화하는 루틴', 'intermediate', 60);

-- 루틴-운동 연결
-- 입문 다이어트 루틴 (id=1)
INSERT IGNORE INTO routine_exercises (routine_id, exercise_id, sets, reps, duration, order_index) VALUES
(1, 5, NULL, NULL, 10, 1),  -- 걷기 10분
(1, 1, NULL, NULL, 20, 2),  -- 달리기 20분
(1, 3, NULL, NULL, 10, 3),  -- 줄넘기 10분
(1, 15, 3, NULL, 1, 4);     -- 플랭크 3세트 1분

-- 중급 다이어트 루틴 (id=2)
INSERT IGNORE INTO routine_exercises (routine_id, exercise_id, sets, reps, duration, order_index) VALUES
(2, 7, NULL, NULL, 15, 1),  -- 버피 테스트
(2, 9, 3, 15, NULL, 2),     -- 스쿼트
(2, 14, 3, 12, NULL, 3),    -- 런지
(2, 1, NULL, NULL, 20, 4),  -- 달리기
(2, 19, NULL, NULL, 10, 5); -- 스트레칭

-- 입문 근력 루틴 (id=3)
INSERT IGNORE INTO routine_exercises (routine_id, exercise_id, sets, reps, duration, order_index) VALUES
(3, 13, 3, 10, NULL, 1),  -- 푸쉬업
(3, 9, 3, 12, NULL, 2),   -- 스쿼트
(3, 14, 3, 10, NULL, 3),  -- 런지
(3, 16, 3, 12, NULL, 4),  -- 덤벨 컬
(3, 15, 3, NULL, 1, 5);   -- 플랭크

-- 중급 근력 루틴 (id=4)
INSERT IGNORE INTO routine_exercises (routine_id, exercise_id, sets, reps, duration, order_index) VALUES
(4, 10, 4, 8, NULL, 1),   -- 벤치프레스
(4, 11, 4, 5, NULL, 2),   -- 데드리프트
(4, 12, 4, 6, NULL, 3),   -- 풀업
(4, 17, 4, 10, NULL, 4),  -- 오버헤드 프레스
(4, 19, NULL, NULL, 10, 5); -- 스트레칭

-- 유연성 향상 루틴 (id=5)
INSERT IGNORE INTO routine_exercises (routine_id, exercise_id, sets, reps, duration, order_index) VALUES
(5, 20, NULL, NULL, 20, 1), -- 요가
(5, 19, NULL, NULL, 10, 2), -- 스트레칭
(5, 21, NULL, NULL, 10, 3); -- 폼롤러

-- 지구력 향상 루틴 (id=6)
INSERT IGNORE INTO routine_exercises (routine_id, exercise_id, sets, reps, duration, order_index) VALUES
(6, 1, NULL, NULL, 30, 1),  -- 달리기
(6, 2, NULL, NULL, 20, 2),  -- 자전거
(6, 6, NULL, NULL, 10, 3);  -- 계단 오르기
