# 训练执行流程原型

## 1. 一次训练课的完整流程
1. 进入今日训练。
2. 查看训练概览。
3. 热身。
4. 进入第一个动作。
5. 开始第 1 组。
6. 用户点击“完成本组”。
7. 进入组间阶段。
8. 倒计时结束后提示下一步。
9. 完成当前动作全部组数。
10. 切换到下一个动作。
11. 力量训练结束后进入有氧段。
12. 有氧完成后生成总结并回写记录。

## 2. 状态机
- `workout_ready`
- `warmup`
- `exercise_intro`
- `set_active`
- `set_completed`
- `interval_task`
- `rest_countdown`
- `next_set_ready`
- `exercise_completed`
- `cardio_block`
- `workout_completed`

### 2.1 状态转换条件
- `workout_ready -> warmup`：用户点击开始训练。
- `warmup -> exercise_intro`：热身完成，或用户跳过热身。
- `exercise_intro -> set_active`：用户点击开始当前组。
- `set_active -> set_completed`：用户点击完成本组。
- `set_completed -> interval_task`：当前动作配置了组间任务。
- `set_completed -> rest_countdown`：当前动作仅休息，无组间任务。
- `interval_task -> rest_countdown`：组间任务完成，进入休息倒计时。
- `rest_countdown -> next_set_ready`：倒计时结束，提示下一组。
- `next_set_ready -> set_active`：用户点击开始下一组。
- `set_completed -> exercise_completed`：当前动作最后一组完成。
- `exercise_completed -> exercise_intro`：进入下一个动作。
- `exercise_completed -> cardio_block`：力量训练动作全部完成，且本节课配置了有氧段。
- `exercise_completed -> workout_completed`：力量训练全部完成，且没有有氧段。
- `cardio_block -> workout_completed`：有氧阶段结束。

## 3. 组间策略
- `rest_only`：纯休息。
- `active_recovery`：开合跳、原地走、徒手深蹲等。
- `mobility_breathing`：拉伸、呼吸、关节活动。
- `manual_continue`：用户自己控制继续。

## 4. 计划中每个动作建议字段
- 动作名称
- 目标组数
- 目标次数
- 建议重量
- 重量体系类型
- 组间策略
- 倒计时时长
- 替代动作
- 动作要点

## 5. 重量递进规则
- 达到目标次数上限且完成稳定，下次推荐升一档。
- 达到最低次数但未到上限，保持重量。
- 连续两次未达最低次数，建议降一档。
- 档位跨度过大时，优先加次数或加组数，不强行加重。

## 6. 有氧编排规则
- 增肌/力量优先：先力量，后有氧。
- 耐力优先：先有氧，后器械。
- 减脂：通常先力量，再做后置有氧。
- 下肢高疲劳日：有氧优先低冲击方案。

## 7. 页面骨架
- 今日训练页
- 热身页
- 动作执行页
- 组间引导页
- 有氧页
- 训练总结页
