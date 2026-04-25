# 实施计划

## 0. 项目标识
- 产品名：`PulseFit`
- 项目目录名：`PulseFit`

## 1. 目标
把当前文档方案拆成可以执行的开发阶段，便于原生小程序前端和 C# 后端并行推进。

## 2. 开发原则
- 先打通闭环，再补体验优化
- 先做 P0 接口和页面，再补扩展能力
- 训练记录和计划生成优先于花哨功能

## 3. 阶段划分

### 阶段 1：基础后端与登录
目标：
- 建立项目骨架
- 打通微信登录
- 建立最小用户模块

任务：
- 创建 ASP.NET Core Web API 项目
- 配置 MySQL 连接
- 建立 `users`、`user_auth`、`user_profiles`
- 实现 `POST /api/auth/wechat-login`
- 实现 token 鉴权中间件
- 实现 `GET /api/users/me`

产出：
- 用户可以登录并拿到业务 token

### 阶段 2：Onboarding 与画像/器材
目标：
- 完成首次引导和画像保存

任务：
- 实现 `GET /api/onboarding`
- 实现 `PUT /api/onboarding/step`
- 实现 `POST /api/onboarding/complete`
- 实现 `GET /api/equipment`
- 实现 `PUT /api/equipment`
- 小程序完成 9 步 Onboarding 页面

产出：
- 用户可以完成首次引导并落库画像与器材

### 阶段 3：动作库与模板
目标：
- 让系统具备计划生成的基础数据

任务：
- 建立 `exercises`
- 建立 `exercise_variants`
- 建立 `exercise_substitution_rules`
- 建立 `workout_templates`
- 导入首批动作和模板数据

产出：
- 服务端具备基础动作库和模板

### 阶段 4：计划生成
目标：
- 根据画像和器材生成今日训练

任务：
- 实现 `POST /api/workouts/generate`
- 实现 `GET /api/workouts/today`
- 建立 `workout_sessions`
- 建立 `warmup_blocks`
- 建立 `workout_exercises`
- 写入基础热身、动作筛选、组数次数规则

产出：
- 用户完成 Onboarding 后可以看到今日训练

### 阶段 5：训练执行与记录
目标：
- 打通训练中记录闭环

任务：
- 实现 `POST /api/workouts/{sessionId}/start`
- 实现 `POST /api/workouts/{sessionId}/sets`
- 实现 `POST /api/workouts/{sessionId}/complete`
- 建立 `workout_sets`
- 小程序完成：
  - 今日训练页
  - 热身页
  - 动作执行页
  - 组间引导页
  - 训练总结页
- 统一训练链路页底部按钮区，复用全局 `primary-btn` / `secondary-btn` / `ghost-btn`
- 补齐训练链路页按钮中英文文案，并验证语言切换后按钮布局稳定

产出：
- 用户可以完成一整节训练并保存记录

### 阶段 6：递进与有氧
目标：
- 增加真正的“教练感”

任务：
- 建立 `progression_states`
- 实现递进计算逻辑
- 实现 `GET /api/progression/{exerciseId}`
- 建立 `cardio_blocks`
- 实现 `POST /api/workouts/{sessionId}/cardio`
- 小程序完成有氧页

产出：
- 用户可以获得下次重量建议和有氧记录

## 4. 前后端并行建议

### 前端先做
- 登录页/启动流程
- Onboarding 页面
- 今日训练页
- 动作执行页基础框架
- 全局按钮样式基线和底部操作区容器

### 后端先做
- 登录接口
- 用户与画像接口
- 器材接口
- 动作库与模板表

### 中期并行
- 前端对接训练页
- 后端补计划生成和训练记录接口

## 5. MVP 最小上线范围
- 微信登录
- 最小用户模块
- Onboarding
- 器材录入
- 今日训练生成
- 动作执行与组记录
- 基础递进
- 基础后置有氧

不含：
- 社交
- 排行榜
- 复杂订阅系统
- 智能姿势识别
- 视频社区

## 6. 测试建议

### 后端
- 登录流程测试
- 画像保存测试
- 计划生成规则测试
- 递进规则测试
- 用户隔离测试

### 前端
- Onboarding 流程测试
- 训练执行状态切换测试
- 倒计时与切后台恢复测试
- 网络异常恢复测试
- 中文/英文两套文案下的底部按钮区布局测试
- 所有主流程按钮是否落在统一底部操作区的回归检查

## 7. 风险点
- 微信登录联调
- 动作库和模板初始数据质量
- 计划生成规则是否过于理想化
- 中断恢复状态是否稳定
- 训练记录接口是否过于频繁

## 8. 建议顺序
建议严格按下面顺序推进：

1. 登录与用户
2. Onboarding 与器材
3. 动作库与模板
4. 计划生成
5. 训练记录
6. 递进与有氧

## 9. 交付物建议
- 后端：可运行 API 项目
- 数据库：初始化表结构 SQL
- 前端：可运行小程序项目
- 文档：接口文档、数据字典、动作种子数据
