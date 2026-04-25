# 动作库规范

## 1. 目标
定义动作库的分类方式、标签体系、替代规则和录入要求，为计划生成提供稳定输入。

## 2. 动作库设计原则
- 每个动作必须可结构化分类。
- 每个动作必须能判断器材可用性。
- 每个动作必须支持替代规则。
- 每个动作必须能关联训练目标和限制条件。

## 3. 核心字段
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
- `instruction_summary`

## 4. 分类体系

### 4.1 按动作模式
- `horizontal_push`
- `vertical_push`
- `horizontal_pull`
- `vertical_pull`
- `knee_dominant`
- `hip_hinge`
- `single_leg`
- `core`
- `cardio`
- `arm_isolation`
- `shoulder_isolation`
- `glute_isolation`

### 4.2 按训练部位
- 胸
- 背
- 肩
- 股四头
- 臀
- 腘绳肌
- 小腿
- 二头
- 三头
- 核心

### 4.3 按器材
- `bodyweight`
- `dumbbell`
- `barbell`
- `bench`
- `pullup_bar`
- `cable`
- `smith_machine`
- `selectorized_machine`
- `plate_loaded_machine`
- `resistance_band`
- `treadmill`
- `elliptical`
- `stair_climber`
- `bike`

### 4.4 按难度
- `beginner`
- `novice`
- `intermediate`
- `advanced`

## 5. 动作替代规则

替代优先级：
1. 同动作模式
2. 相同或相近主训练部位
3. 难度不明显高于原动作
4. 满足现有器材
5. 不触发用户限制

示例：
- 杠铃卧推 -> 哑铃卧推 -> 俯卧撑
- 高位下拉 -> 引体向上辅助 -> 弹力带下拉
- 杠铃深蹲 -> 高脚杯深蹲 -> 徒手深蹲

## 6. 禁忌与限制标签

建议支持：
- `shoulder_issue`
- `low_back_issue`
- `knee_issue`
- `wrist_issue`
- `high_impact_not_allowed`
- `beginner_balance_limit`

说明：
- 不是绝对医疗禁用，而是计划生成时的风险规避标签

## 7. 动作教学要求
每个动作至少包含：
- 一句动作简介
- 2-3 条执行要点
- 1-2 条常见错误
- 是否适合新手

## 8. 组间策略默认值
每个动作应配置默认组间策略：
- 主复合动作：`rest_only`
- 辅助动作：`rest_only` 或 `active_recovery`
- 恢复动作：`mobility_breathing`

## 9. 动作录入示例

### 9.1 哑铃卧推
- `movement_pattern`: `horizontal_push`
- `primary_muscles`: `["chest"]`
- `secondary_muscles`: `["front_delts", "triceps"]`
- `required_equipment`: `["dumbbell"]`
- `optional_equipment`: `["bench"]`
- `difficulty_level`: `novice`
- `training_goals`: `["muscle_gain", "maintenance"]`
- `contraindications`: `["shoulder_issue"]`
- `default_rep_range`: `8-10`
- `default_set_range`: `3-4`
- `default_rest_seconds`: `75`
- `default_interval_strategy`: `rest_only`

### 9.2 单臂哑铃划船
- `movement_pattern`: `horizontal_pull`
- `primary_muscles`: `["back"]`
- `secondary_muscles`: `["rear_delts", "biceps"]`
- `required_equipment`: `["dumbbell"]`
- `optional_equipment`: `["bench"]`
- `difficulty_level`: `beginner`
- `training_goals`: `["muscle_gain", "maintenance"]`
- `contraindications`: `["low_back_issue"]`
- `default_rep_range`: `8-12`
- `default_set_range`: `3-4`
- `default_rest_seconds`: `60`
- `default_interval_strategy`: `rest_only`

### 9.3 跑步机坡走
- `movement_pattern`: `cardio`
- `primary_muscles`: `["cardio_system"]`
- `secondary_muscles`: `["legs"]`
- `required_equipment`: `["treadmill"]`
- `difficulty_level`: `beginner`
- `training_goals`: `["fat_loss", "endurance", "maintenance"]`
- `contraindications`: `["knee_issue"]`
- `default_rep_range`: `time_based`
- `default_set_range`: `1`
- `default_rest_seconds`: `0`
- `default_interval_strategy`: `manual_continue`

## 10. 库维护建议
- 主动作优先保持稳定，不频繁替换
- 辅助动作允许适度轮换
- 每个动作至少配置 1-3 个替代动作
- 新增动作前先确认其模式、器材、禁忌和替代链完整
