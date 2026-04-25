CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE user_auth (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  provider VARCHAR(50) NOT NULL,
  openid VARCHAR(100) NOT NULL,
  unionid VARCHAR(100) NULL,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_provider_openid (provider, openid),
  KEY idx_user_auth_user_id (user_id)
);

CREATE TABLE user_profiles (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  goal VARCHAR(30) NULL,
  experience_level VARCHAR(30) NULL,
  days_per_week INT NULL,
  session_minutes INT NULL,
  training_scene VARCHAR(30) NULL,
  preferred_session_order VARCHAR(30) NULL,
  gender VARCHAR(20) NULL,
  age INT NULL,
  height_cm DECIMAL(5,2) NULL,
  weight_kg DECIMAL(5,2) NULL,
  limitations_json JSON NULL,
  primary_focus_json JSON NULL,
  secondary_focus_json JSON NULL,
  disliked_exercises_json JSON NULL,
  cardio_preference VARCHAR(30) NULL,
  profile_completed TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_profiles_user_id (user_id)
);

CREATE TABLE user_equipment (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  equipment_type VARCHAR(50) NOT NULL,
  equipment_subtype VARCHAR(50) NULL,
  name VARCHAR(100) NULL,
  available TINYINT(1) NOT NULL DEFAULT 1,
  quantity INT NOT NULL DEFAULT 1,
  weight_system VARCHAR(30) NOT NULL,
  min_weight_kg DECIMAL(6,2) NULL,
  max_weight_kg DECIMAL(6,2) NULL,
  weight_step_kg DECIMAL(6,2) NULL,
  micro_step_supported TINYINT(1) NOT NULL DEFAULT 0,
  bar_weight_kg DECIMAL(6,2) NULL,
  plate_inventory_json JSON NULL,
  metadata_json JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_user_equipment_user_id (user_id)
);

CREATE TABLE exercises (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  movement_pattern VARCHAR(50) NOT NULL,
  primary_muscles_json JSON NOT NULL,
  secondary_muscles_json JSON NULL,
  required_equipment_json JSON NOT NULL,
  optional_equipment_json JSON NULL,
  supported_weight_systems_json JSON NULL,
  difficulty_level VARCHAR(30) NOT NULL,
  training_goals_json JSON NOT NULL,
  contraindications_json JSON NULL,
  default_rep_range VARCHAR(30) NOT NULL,
  default_set_range VARCHAR(30) NOT NULL,
  default_rest_seconds INT NOT NULL DEFAULT 60,
  default_interval_strategy VARCHAR(30) NOT NULL,
  supports_progression TINYINT(1) NOT NULL DEFAULT 1,
  instruction_summary TEXT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_exercises_slug (slug),
  KEY idx_exercises_movement_pattern (movement_pattern)
);

CREATE TABLE exercise_variants (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  exercise_id BIGINT NOT NULL,
  name VARCHAR(100) NOT NULL,
  variant_type VARCHAR(50) NOT NULL,
  required_equipment_json JSON NULL,
  difficulty_delta INT NULL,
  restriction_notes VARCHAR(255) NULL
);

CREATE TABLE exercise_substitution_rules (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  source_exercise_id BIGINT NOT NULL,
  target_exercise_id BIGINT NOT NULL,
  reason VARCHAR(50) NOT NULL,
  priority INT NOT NULL DEFAULT 1,
  conditions_json JSON NULL
);

CREATE TABLE workout_templates (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  goal VARCHAR(30) NOT NULL,
  experience_level VARCHAR(30) NOT NULL,
  days_per_week INT NOT NULL,
  split_type VARCHAR(30) NOT NULL,
  day_code VARCHAR(30) NOT NULL,
  target_patterns_json JSON NOT NULL,
  default_duration_minutes INT NOT NULL,
  supports_post_cardio TINYINT(1) NOT NULL DEFAULT 0,
  notes VARCHAR(255) NULL
);

CREATE TABLE workout_sessions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  template_id BIGINT NULL,
  session_date DATE NOT NULL,
  session_order VARCHAR(30) NOT NULL,
  primary_goal VARCHAR(30) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'planned',
  planned_duration_minutes INT NOT NULL,
  actual_duration_minutes INT NULL,
  fatigue_mode VARCHAR(30) NOT NULL DEFAULT 'normal',
  notes VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_workout_sessions_user_date (user_id, session_date),
  KEY idx_workout_sessions_status (status)
);

CREATE TABLE warmup_blocks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  session_id BIGINT NOT NULL,
  warmup_type VARCHAR(30) NOT NULL,
  duration_minutes INT NOT NULL,
  items_json JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE workout_exercises (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  session_id BIGINT NOT NULL,
  exercise_id BIGINT NOT NULL,
  order_index INT NOT NULL,
  exercise_role VARCHAR(30) NOT NULL,
  target_sets INT NOT NULL,
  target_rep_min INT NOT NULL,
  target_rep_max INT NOT NULL,
  suggested_weight_kg DECIMAL(6,2) NULL,
  suggested_weight_label VARCHAR(100) NULL,
  weight_system VARCHAR(30) NOT NULL,
  rest_strategy VARCHAR(30) NOT NULL,
  rest_seconds INT NOT NULL,
  interval_task_json JSON NULL,
  tempo_hint VARCHAR(50) NULL,
  is_optional TINYINT(1) NOT NULL DEFAULT 0,
  substitution_candidates_json JSON NULL,
  KEY idx_workout_exercises_session_order (session_id, order_index)
);

CREATE TABLE workout_sets (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  workout_exercise_id BIGINT NOT NULL,
  set_index INT NOT NULL,
  target_reps INT NULL,
  actual_reps INT NULL,
  actual_weight_kg DECIMAL(6,2) NULL,
  bar_weight_kg DECIMAL(6,2) NULL,
  plate_detail_json JSON NULL,
  rpe DECIMAL(4,1) NULL,
  effort_label VARCHAR(30) NULL,
  started_at DATETIME NULL,
  ended_at DATETIME NULL,
  completed TINYINT(1) NOT NULL DEFAULT 1,
  pain_flag TINYINT(1) NOT NULL DEFAULT 0,
  notes VARCHAR(255) NULL,
  KEY idx_workout_sets_exercise_set (workout_exercise_id, set_index)
);

CREATE TABLE cardio_blocks (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  session_id BIGINT NOT NULL,
  timing VARCHAR(30) NOT NULL,
  machine_type VARCHAR(30) NOT NULL,
  duration_minutes INT NOT NULL,
  intensity_mode VARCHAR(30) NOT NULL,
  intensity_target VARCHAR(50) NULL,
  resistance_level VARCHAR(30) NULL,
  speed_hint VARCHAR(30) NULL,
  incline_hint VARCHAR(30) NULL,
  completed TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE progression_states (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  exercise_id BIGINT NOT NULL,
  current_weight_kg DECIMAL(6,2) NULL,
  current_rep_min INT NULL,
  current_rep_max INT NULL,
  last_success_count INT NOT NULL DEFAULT 0,
  last_failure_count INT NOT NULL DEFAULT 0,
  next_action VARCHAR(30) NOT NULL DEFAULT 'keep_weight',
  next_weight_kg DECIMAL(6,2) NULL,
  next_rep_target VARCHAR(30) NULL,
  last_completed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_progression_user_exercise (user_id, exercise_id)
);

ALTER TABLE user_auth ADD CONSTRAINT fk_user_auth_user FOREIGN KEY (user_id) REFERENCES users(id);
ALTER TABLE user_profiles ADD CONSTRAINT fk_user_profiles_user FOREIGN KEY (user_id) REFERENCES users(id);
ALTER TABLE user_equipment ADD CONSTRAINT fk_user_equipment_user FOREIGN KEY (user_id) REFERENCES users(id);
ALTER TABLE exercise_variants ADD CONSTRAINT fk_exercise_variants_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(id);
ALTER TABLE exercise_substitution_rules ADD CONSTRAINT fk_sub_rules_source FOREIGN KEY (source_exercise_id) REFERENCES exercises(id);
ALTER TABLE exercise_substitution_rules ADD CONSTRAINT fk_sub_rules_target FOREIGN KEY (target_exercise_id) REFERENCES exercises(id);
ALTER TABLE workout_sessions ADD CONSTRAINT fk_workout_sessions_user FOREIGN KEY (user_id) REFERENCES users(id);
ALTER TABLE workout_sessions ADD CONSTRAINT fk_workout_sessions_template FOREIGN KEY (template_id) REFERENCES workout_templates(id);
ALTER TABLE warmup_blocks ADD CONSTRAINT fk_warmup_blocks_session FOREIGN KEY (session_id) REFERENCES workout_sessions(id);
ALTER TABLE workout_exercises ADD CONSTRAINT fk_workout_exercises_session FOREIGN KEY (session_id) REFERENCES workout_sessions(id);
ALTER TABLE workout_exercises ADD CONSTRAINT fk_workout_exercises_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(id);
ALTER TABLE workout_sets ADD CONSTRAINT fk_workout_sets_exercise FOREIGN KEY (workout_exercise_id) REFERENCES workout_exercises(id);
ALTER TABLE cardio_blocks ADD CONSTRAINT fk_cardio_blocks_session FOREIGN KEY (session_id) REFERENCES workout_sessions(id);
ALTER TABLE progression_states ADD CONSTRAINT fk_progression_states_user FOREIGN KEY (user_id) REFERENCES users(id);
ALTER TABLE progression_states ADD CONSTRAINT fk_progression_states_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(id);
