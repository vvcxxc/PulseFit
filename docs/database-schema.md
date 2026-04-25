# 数据库表结构

## 1. 目标
定义 MVP 阶段 MySQL 表结构建议，用于支撑用户、画像、器材、动作库、训练计划、训练记录和递进状态。

## 2. 命名约定
- 表名使用复数蛇形命名，如 `users`
- 主键统一为 `id`
- 时间字段统一使用：
  - `created_at`
  - `updated_at`
- 布尔值统一使用 `tinyint(1)`

## 3. 核心表

### 3.1 `users`
- `id` bigint pk
- `status` varchar(20)
- `created_at` datetime
- `updated_at` datetime

### 3.2 `user_auth`
- `id` bigint pk
- `user_id` bigint not null
- `provider` varchar(50) not null
- `openid` varchar(100) not null
- `unionid` varchar(100) null
- `last_login_at` datetime null
- `created_at` datetime
- `updated_at` datetime

索引建议：
- unique (`provider`, `openid`)
- index (`user_id`)

### 3.3 `user_profiles`
- `id` bigint pk
- `user_id` bigint not null
- `goal` varchar(30)
- `experience_level` varchar(30)
- `days_per_week` int
- `session_minutes` int
- `training_scene` varchar(30)
- `preferred_session_order` varchar(30)
- `gender` varchar(20) null
- `age` int null
- `height_cm` decimal(5,2) null
- `weight_kg` decimal(5,2) null
- `limitations_json` json null
- `primary_focus_json` json null
- `secondary_focus_json` json null
- `disliked_exercises_json` json null
- `cardio_preference` varchar(30) null
- `profile_completed` tinyint(1)
- `created_at` datetime
- `updated_at` datetime

索引建议：
- unique (`user_id`)

### 3.4 `user_equipment`
- `id` bigint pk
- `user_id` bigint not null
- `equipment_type` varchar(50)
- `equipment_subtype` varchar(50) null
- `name` varchar(100) null
- `available` tinyint(1)
- `quantity` int
- `weight_system` varchar(30)
- `min_weight_kg` decimal(6,2) null
- `max_weight_kg` decimal(6,2) null
- `weight_step_kg` decimal(6,2) null
- `micro_step_supported` tinyint(1)
- `bar_weight_kg` decimal(6,2) null
- `plate_inventory_json` json null
- `metadata_json` json null
- `created_at` datetime
- `updated_at` datetime

索引建议：
- index (`user_id`)

### 3.5 `exercises`
- `id` bigint pk
- `name` varchar(100)
- `slug` varchar(100)
- `movement_pattern` varchar(50)
- `primary_muscles_json` json
- `secondary_muscles_json` json null
- `required_equipment_json` json
- `optional_equipment_json` json null
- `supported_weight_systems_json` json null
- `difficulty_level` varchar(30)
- `training_goals_json` json
- `contraindications_json` json null
- `default_rep_range` varchar(30)
- `default_set_range` varchar(30)
- `default_rest_seconds` int
- `default_interval_strategy` varchar(30)
- `supports_progression` tinyint(1)
- `instruction_summary` text null
- `status` varchar(20)
- `created_at` datetime
- `updated_at` datetime

索引建议：
- unique (`slug`)
- index (`movement_pattern`)

### 3.6 `exercise_variants`
- `id` bigint pk
- `exercise_id` bigint not null
- `name` varchar(100)
- `variant_type` varchar(50)
- `required_equipment_json` json null
- `difficulty_delta` int null
- `restriction_notes` varchar(255) null

### 3.7 `exercise_substitution_rules`
- `id` bigint pk
- `source_exercise_id` bigint not null
- `target_exercise_id` bigint not null
- `reason` varchar(50)
- `priority` int
- `conditions_json` json null

### 3.8 `workout_templates`
- `id` bigint pk
- `goal` varchar(30)
- `experience_level` varchar(30)
- `days_per_week` int
- `split_type` varchar(30)
- `day_code` varchar(30)
- `target_patterns_json` json
- `default_duration_minutes` int
- `supports_post_cardio` tinyint(1)
- `notes` varchar(255) null

### 3.9 `workout_sessions`
- `id` bigint pk
- `user_id` bigint not null
- `template_id` bigint null
- `session_date` date
- `session_order` varchar(30)
- `primary_goal` varchar(30)
- `status` varchar(20)
- `planned_duration_minutes` int
- `actual_duration_minutes` int null
- `fatigue_mode` varchar(30)
- `notes` varchar(255) null
- `created_at` datetime
- `updated_at` datetime

索引建议：
- index (`user_id`, `session_date`)
- index (`status`)

### 3.10 `warmup_blocks`
- `id` bigint pk
- `session_id` bigint not null
- `warmup_type` varchar(30)
- `duration_minutes` int
- `items_json` json
- `created_at` datetime
- `updated_at` datetime

### 3.11 `workout_exercises`
- `id` bigint pk
- `session_id` bigint not null
- `exercise_id` bigint not null
- `order_index` int
- `exercise_role` varchar(30)
- `target_sets` int
- `target_rep_min` int
- `target_rep_max` int
- `suggested_weight_kg` decimal(6,2) null
- `suggested_weight_label` varchar(100) null
- `weight_system` varchar(30)
- `rest_strategy` varchar(30)
- `rest_seconds` int
- `interval_task_json` json null
- `tempo_hint` varchar(50) null
- `is_optional` tinyint(1)
- `substitution_candidates_json` json null

索引建议：
- index (`session_id`, `order_index`)

### 3.12 `workout_sets`
- `id` bigint pk
- `workout_exercise_id` bigint not null
- `set_index` int
- `target_reps` int null
- `actual_reps` int null
- `actual_weight_kg` decimal(6,2) null
- `bar_weight_kg` decimal(6,2) null
- `plate_detail_json` json null
- `rpe` decimal(4,1) null
- `effort_label` varchar(30) null
- `started_at` datetime null
- `ended_at` datetime null
- `completed` tinyint(1)
- `pain_flag` tinyint(1)
- `notes` varchar(255) null

索引建议：
- index (`workout_exercise_id`, `set_index`)

### 3.13 `cardio_blocks`
- `id` bigint pk
- `session_id` bigint not null
- `timing` varchar(30)
- `machine_type` varchar(30)
- `duration_minutes` int
- `intensity_mode` varchar(30)
- `intensity_target` varchar(50) null
- `resistance_level` varchar(30) null
- `speed_hint` varchar(30) null
- `incline_hint` varchar(30) null
- `completed` tinyint(1)
- `created_at` datetime
- `updated_at` datetime

### 3.14 `progression_states`
- `id` bigint pk
- `user_id` bigint not null
- `exercise_id` bigint not null
- `current_weight_kg` decimal(6,2) null
- `current_rep_min` int null
- `current_rep_max` int null
- `last_success_count` int
- `last_failure_count` int
- `next_action` varchar(30)
- `next_weight_kg` decimal(6,2) null
- `next_rep_target` varchar(30) null
- `last_completed_at` datetime null
- `created_at` datetime
- `updated_at` datetime

索引建议：
- unique (`user_id`, `exercise_id`)

## 4. 外键关系建议
- `user_auth.user_id -> users.id`
- `user_profiles.user_id -> users.id`
- `user_equipment.user_id -> users.id`
- `exercise_variants.exercise_id -> exercises.id`
- `exercise_substitution_rules.source_exercise_id -> exercises.id`
- `exercise_substitution_rules.target_exercise_id -> exercises.id`
- `workout_sessions.user_id -> users.id`
- `workout_sessions.template_id -> workout_templates.id`
- `warmup_blocks.session_id -> workout_sessions.id`
- `workout_exercises.session_id -> workout_sessions.id`
- `workout_exercises.exercise_id -> exercises.id`
- `workout_sets.workout_exercise_id -> workout_exercises.id`
- `cardio_blocks.session_id -> workout_sessions.id`
- `progression_states.user_id -> users.id`
- `progression_states.exercise_id -> exercises.id`

## 5. JSON 字段使用说明
MVP 阶段允许使用 JSON 字段存以下结构：
- 肌群列表
- 器材列表
- 限制和偏好列表
- 铁片库存
- 组间任务
- 替代动作候选

原因：
- 开发更快
- 结构弹性大
- 适合早期频繁调整字段

后续如果数据分析需求变强，可逐步拆表。

## 6. MVP 建议
- 第一版优先把核心闭环跑通，不要过早做复杂范式拆分
- 动作库、模板、规则允许部分写死后再逐步数据化
- 先保证用户、训练课、组记录、递进状态可稳定落库
