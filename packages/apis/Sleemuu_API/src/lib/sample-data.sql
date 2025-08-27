-- Sample data for testing Sleemuu API

-- Insert sample users
INSERT INTO users (id, apple_user_id, name, role, team_id, bedtime, wakeup_time, created_at, updated_at) VALUES
('user_001', 'apple_user_001', 'テストユーザー1', 'member', NULL, '23:00', '07:00', datetime('now'), datetime('now')),
('user_002', 'apple_user_002', 'テストユーザー2', 'admin', NULL, '22:30', '06:30', datetime('now'), datetime('now')),
('user_003', 'apple_user_003', 'テストユーザー3', 'member', NULL, '23:30', '07:30', datetime('now'), datetime('now'));

-- Insert sample teams
INSERT INTO teams (id, name, description, invitation_code, member_visibility_settings, created_at, updated_at) VALUES
('team_001', '早寝早起きチーム', '健康的な生活習慣を目指すチーム', 'ABC-123', '{"show_sleep_duration": true, "show_cycle_deviation": true, "show_sleep_status": true, "show_affinity_contribution": false}', datetime('now'), datetime('now')),
('team_002', '夜型生活チーム', '夜型の生活リズムを共有するチーム', 'DEF-456', '{"show_sleep_duration": true, "show_cycle_deviation": false, "show_sleep_status": true, "show_affinity_contribution": true}', datetime('now'), datetime('now'));

-- Update users to join teams
UPDATE users SET team_id = 'team_001', updated_at = datetime('now') WHERE id = 'user_001';
UPDATE users SET team_id = 'team_001', updated_at = datetime('now') WHERE id = 'user_002';
UPDATE users SET team_id = 'team_002', updated_at = datetime('now') WHERE id = 'user_003';

-- Insert sample todos
INSERT INTO todos (id, title, description, estimated_time_minutes, sort_order, created_at) VALUES
('todo_001', '歯を磨く', '寝る前の歯磨き', 3, 1000, datetime('now')),
('todo_002', 'ストレッチする', '軽いストレッチで体をほぐす', 5, 2000, datetime('now')),
('todo_003', '読書する', 'リラックスできる本を読む', 15, 3000, datetime('now')),
('todo_004', '明日の準備', '明日の予定を確認する', 10, 4000, datetime('now'));

-- Insert sample sleep records
INSERT INTO sleep_records (id, user_id, start_intent_at, phone_locked_at, phone_unlocked_at, end_intent_at, in_bed_start, in_bed_end, deep_sleep_minutes, rem_sleep_minutes, created_at, updated_at) VALUES
('sr_001', 'user_001', '2025-08-26T23:00:00Z', '2025-08-26T23:05:00Z', '2025-08-27T07:00:00Z', '2025-08-27T07:05:00Z', '2025-08-26T23:08:00Z', '2025-08-27T06:55:00Z', 120, 90, datetime('now'), datetime('now')),
('sr_002', 'user_002', '2025-08-26T22:30:00Z', '2025-08-26T22:35:00Z', '2025-08-27T06:30:00Z', '2025-08-27T06:35:00Z', '2025-08-26T22:38:00Z', '2025-08-27T06:25:00Z', 150, 100, datetime('now'), datetime('now')),
('sr_003', 'user_003', '2025-08-26T23:30:00Z', '2025-08-26T23:35:00Z', '2025-08-27T07:30:00Z', '2025-08-27T07:35:00Z', '2025-08-26T23:38:00Z', '2025-08-27T07:25:00Z', 110, 80, datetime('now'), datetime('now'));

-- Insert sample todo completions
INSERT INTO todo_completions (id, user_id, todo_id, completed_at, created_at) VALUES
('tc_001', 'user_001', 'todo_001', '2025-08-26T22:50:00Z', datetime('now')),
('tc_002', 'user_001', 'todo_002', '2025-08-26T22:55:00Z', datetime('now')),
('tc_003', 'user_002', 'todo_001', '2025-08-26T22:20:00Z', datetime('now')),
('tc_004', 'user_003', 'todo_003', '2025-08-26T23:15:00Z', datetime('now'));

-- Insert sample user selected todos
INSERT INTO user_selected_todos (user_id, todo_id, created_at) VALUES
('user_001', 'todo_001', datetime('now')),
('user_001', 'todo_002', datetime('now')),
('user_002', 'todo_001', datetime('now')),
('user_002', 'todo_004', datetime('now')),
('user_003', 'todo_003', datetime('now'));

-- Insert sample affection data
INSERT INTO affection (user_id, value, updated_at) VALUES
('user_001', 85, datetime('now')),
('user_002', 92, datetime('now')),
('user_003', 78, datetime('now'));
