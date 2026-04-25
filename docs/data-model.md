# 数据模型设计

## 1. 目标
定义 MVP 阶段的核心实体、字段和关系，覆盖用户画像、器材、动作库、训练计划、训练记录、重量递进和有氧模块。

## 2. 核心实体
- User
- UserAuth
- UserProfile
- UserEquipment
- Exercise
- ExerciseVariant
- ExerciseSubstitutionRule
- WorkoutTemplate
- WorkoutSession
- WorkoutExercise
- WorkoutSet
- CardioBlock
- WarmupBlock
- ProgressionState

## 3. 实体定义

### 3.1 User
基础账号实体。

字段：
- `id`
- `status`
- `created_at`
- `updated_at`

### 3.2 UserAuth
第三方登录身份与系统用户映射。

字段：
- `id`
- `user_id`
- `provider`
- `openid`
- `unionid`
- `last_login_at`

说明：
- `provider`：MVP 固定为 `wechat_miniapp`
- `openid` 为当前小程序用户唯一标识
- `unionid` 可为空，作为后续多端打通预留字段

### 3.3 UserProfile
用户训练画像。

字段：
- `user_id`
- `gender`
- `age`
- `height_cm`
- `weight_kg`
- `goal`
- `experience_level`
- `days_per_week`
- `session_minutes`
- `training_scene`
- `primary_focus`
- `secondary_focus`
- `disliked_exercises`
- `limitations`
- `cardio_preference`
- `preferred_session_order`

说明：
- `goal`：`muscle_gain` / `fat_loss` / `maintenance` / `endurance`
- `experience_level`：`beginner` / `novice` / `intermediate` / `advanced`
- `training_scene`：`home` / `gym` / `mixed`
- `preferred_session_order`：`strength_first` / `cardio_first` / `auto`

### 3.3 UserEquipment
用户当前可用器材和重量条件。

字段：
- `id`
- `user_id`
- `equipment_type`
- `equipment_subtype`
- `name`
- `available`
- `quantity`
- `weight_system`
- `min_weight_kg`
- `max_weight_kg`
- `weight_step_kg`
- `micro_step_supported`
- `bar_weight_kg`
- `plate_inventory`
- `metadata`

说明：
- `weight_system`：`bodyweight` / `selectorized` / `fixed_weight` / `plate_loaded` / `cardio_machine`
- `plate_inventory` 用于杠铃和片重器械，如 `{"1.25":2,"2.5":4,"5":4,"10":2,"20":2}`
- `metadata` 可存坡度范围、椭圆机阻力范围等扩展信息

### 3.4 Exercise
动作库主实体。

字段：
- `id`
- `name`
- `slug`
- `movement_pattern`
- `primary_muscles`
- `secondary_muscles`
- `required_equipment`
- `optional_equipment`
- `supported_weight_systems`
- `difficulty_level`
- `training_goals`
- `contraindications`
- `default_rep_range`
- `default_set_range`
- `default_rest_seconds`
- `default_interval_strategy`
- `supports_progression`
- `instruction_summary`
- `status`

### 3.5 ExerciseVariant
动作变式或同模式替代版本。

字段：
- `id`
- `exercise_id`
- `name`
- `variant_type`
- `required_equipment`
- `difficulty_delta`
- `restriction_notes`

### 3.6 ExerciseSubstitutionRule
动作替换规则。

字段：
- `id`
- `source_exercise_id`
- `target_exercise_id`
- `reason`
- `priority`
- `conditions`

说明：
- `reason`：`equipment_unavailable` / `pain_flag` / `too_difficult` / `crowded_gym`
- `conditions` 可记录适用经验、限制条件、器材条件

### 3.7 WorkoutTemplate
用于计划生成的训练模板。

字段：
- `id`
- `goal`
- `experience_level`
- `days_per_week`
- `split_type`
- `day_code`
- `target_patterns`
- `default_duration_minutes`
- `supports_post_cardio`
- `notes`

说明：
- `split_type`：`full_body` / `upper_lower` / `ppl` / `hybrid`
- `day_code`：如 `upper_a`、`lower_b`、`push_a`

### 3.8 WorkoutSession
某一天生成出来的具体训练课。

字段：
- `id`
- `user_id`
- `template_id`
- `session_date`
- `session_order`
- `primary_goal`
- `status`
- `planned_duration_minutes`
- `actual_duration_minutes`
- `fatigue_mode`
- `notes`

说明：
- `status`：`planned` / `in_progress` / `completed` / `skipped`
- `fatigue_mode`：`normal` / `tired` / `time_limited` / `pain_caution`

### 3.9 WarmupBlock
热身模块。

字段：
- `id`
- `session_id`
- `warmup_type`
- `duration_minutes`
- `items`

说明：
- `warmup_type`：`general` / `mobility` / `ramp_up`
- `items` 为热身动作列表

### 3.10 WorkoutExercise
训练课中的单个动作。

字段：
- `id`
- `session_id`
- `exercise_id`
- `order_index`
- `exercise_role`
- `target_sets`
- `target_rep_min`
- `target_rep_max`
- `suggested_weight_kg`
- `suggested_weight_label`
- `weight_system`
- `rest_strategy`
- `rest_seconds`
- `interval_task`
- `tempo_hint`
- `is_optional`
- `substitution_candidates`

说明：
- `exercise_role`：`main_lift` / `secondary_lift` / `accessory` / `core` / `finisher`

### 3.11 WorkoutSet
每组执行记录。

字段：
- `id`
- `workout_exercise_id`
- `set_index`
- `target_reps`
- `actual_reps`
- `actual_weight_kg`
- `bar_weight_kg`
- `plate_detail`
- `rpe`
- `effort_label`
- `started_at`
- `ended_at`
- `completed`
- `pain_flag`
- `notes`

说明：
- `effort_label`：`easy` / `normal` / `hard` / `very_hard`

### 3.12 CardioBlock
正式有氧模块。

字段：
- `id`
- `session_id`
- `timing`
- `machine_type`
- `duration_minutes`
- `intensity_mode`
- `intensity_target`
- `resistance_level`
- `speed_hint`
- `incline_hint`
- `completed`

说明：
- `timing`：`pre_strength` / `post_strength` / `standalone`
- `intensity_mode`：`easy` / `steady` / `interval`

### 3.13 ProgressionState
记录某个动作对某个用户的递进状态。

字段：
- `id`
- `user_id`
- `exercise_id`
- `current_weight_kg`
- `current_rep_min`
- `current_rep_max`
- `last_success_count`
- `last_failure_count`
- `next_action`
- `next_weight_kg`
- `next_rep_target`
- `last_completed_at`

说明：
- `next_action`：`increase_weight` / `keep_weight` / `decrease_weight` / `increase_reps` / `increase_sets` / `deload`

## 4. 实体关系
- `User` 1 对 1 `UserProfile`
- `User` 1 对多 `UserAuth`
- `User` 1 对多 `UserEquipment`
- `Exercise` 1 对多 `ExerciseVariant`
- `Exercise` 1 对多 `ExerciseSubstitutionRule`
- `WorkoutTemplate` 1 对多 `WorkoutSession`
- `WorkoutSession` 1 对 1 `WarmupBlock`
- `WorkoutSession` 1 对多 `WorkoutExercise`
- `WorkoutExercise` 1 对多 `WorkoutSet`
- `WorkoutSession` 1 对多 `CardioBlock`
- `User + Exercise` 1 对多 `ProgressionState` 历史记录，MVP 可只保留最新状态

## 5. 本地存储建议
如果先做本地优先版本，可按以下层级组织：

- `profile`
- `equipment`
- `exercise_library`
- `templates`
- `sessions`
- `progression_state`

MVP 阶段建议支持：
- 本地缓存用户画像和器材
- 本地记录训练历史
- 本地保存最近一次生成的训练计划

## 6. 后续可扩展字段
- `coach_notes`
- `media_url`
- `heart_rate_data`
- `sleep_score`
- `body_measurements`
- `subscription_status`

## 7. 多语言字段约束
- `Exercise.name`：保留稳定默认名称，用于接口和种子数据识别。
- `Exercise.slug`：作为稳定程序标识，不参与本地化。
- `WorkoutSession.primary_goal`、`session_order`、`WorkoutExercise.rest_strategy`、`WorkoutSet.effort_label` 等枚举字段存储稳定 code，不直接存中文文案。
- 前端展示层应基于稳定 code 做语言映射。
- 后续如需服务端直出多语言，可扩展：
  - `Exercise.display_name_zh`
  - `Exercise.display_name_en`
  - `Exercise.instruction_summary_zh`
  - `Exercise.instruction_summary_en`
