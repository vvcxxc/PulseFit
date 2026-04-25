# 技术架构

## 0. 项目标识
- 产品名：`PulseFit`
- 项目目录名：`PulseFit`

## 1. 目标
定义 MVP 阶段的技术方案，基于原生微信小程序、C# 后端、MySQL 数据库，实现前后端分离、轻量用户模块、训练计划生成与训练记录闭环。

## 2. 技术选型

### 2.1 前端
- 平台：原生微信小程序
- 负责：
  - 微信登录入口
  - Onboarding 流程
  - 今日训练、热身、动作执行、组间引导、有氧、训练总结
  - 本地缓存当前训练状态
  - 请求后端 API

### 2.2 后端
- 技术：C# / ASP.NET Core Web API
- 负责：
  - 微信身份换取和登录态签发
  - 用户基础实体与训练画像管理
  - 器材管理
  - 动作库与模板读取
  - 计划生成
  - 训练记录写入
  - 重量递进计算

### 2.3 数据库
- 数据库：MySQL
- 用途：
  - 用户与登录映射
  - 用户画像
  - 器材信息
  - 训练计划与训练记录
  - 递进状态
  - 动作库和训练模板

### 2.4 缓存与扩展
- MVP 阶段可不强依赖 Redis
- 如后续需要可加入：
  - Redis：缓存动作库、模板、会话状态
  - 对象存储：动作图片、说明图、视频

## 3. 架构原则
- 前后端分离
- 微信身份只作为登录入口，不承载核心业务数据
- 用户模块做轻，不做复杂用户中心
- 训练状态本地优先，核心记录后端持久化
- 计划生成和递进逻辑放服务端，避免前端规则漂移

## 4. 系统分层

### 4.1 小程序层
- 页面与交互
- 本地缓存
- 网络请求
- 登录态保存

### 4.2 API 层
- 对外 REST API
- 请求校验
- 鉴权
- 返回统一响应结构

### 4.3 业务层
- AuthService
- UserService
- EquipmentService
- WorkoutService
- ProgressionService
- ExerciseLibraryService

### 4.4 数据层
- MySQL 持久化
- Repository / ORM

## 5. 轻量用户模块设计

### 5.1 是否需要用户模块
需要，但只做最小闭环。

目的：
- 区分不同用户
- 把画像、器材、计划、训练记录绑定到用户
- 支持换设备同步和后续扩展

### 5.2 不做的内容
- 不做社交系统
- 不做复杂个人主页
- 不做多角色权限
- 不做消息中心
- 不做重型账号体系

### 5.3 建议拆分
- `User`
  - 系统内用户主实体
- `UserAuth`
  - 微信身份与系统用户映射
- `UserProfile`
  - 训练画像

### 5.4 最小字段建议

`User`
- `id`
- `status`
- `created_at`
- `updated_at`

`UserAuth`
- `user_id`
- `provider`
- `openid`
- `unionid`
- `last_login_at`

说明：
- `provider` MVP 固定为 `wechat_miniapp`
- `unionid` 可为空，先预留

## 6. 登录流程

### 6.1 基本流程
1. 小程序调用 `wx.login`
2. 前端获取 `code`
3. 前端调用后端登录接口
4. 后端调用微信接口换取 `openid`
5. 后端查找或创建用户
6. 后端生成系统 token
7. 前端缓存 token 和基础用户信息

### 6.2 登录结果
后端返回：
- `token`
- `user_id`
- `is_new_user`
- `profile_completed`

### 6.3 首次登录后的流转
- `is_new_user = true` 或 `profile_completed = false`
  - 进入 Onboarding
- 已完成画像
  - 进入首页/今日训练

## 7. 前后端职责边界

### 7.1 前端负责
- 展示页面
- 采集输入
- 控制倒计时显示
- 缓存当前训练状态
- 提交训练结果

### 7.2 后端负责
- 用户身份管理
- 数据持久化
- 计划生成
- 递进规则
- 动作替换和过滤
- 周期性统计与总结

## 8. 本地缓存与云端持久化

### 8.1 前端本地缓存内容
- token
- 用户基础信息
- onboarding 进度
- 当前训练状态
- 当前倒计时剩余时间
- 最近一次今日计划快照

### 8.2 后端持久化内容
- 用户身份
- 用户画像
- 器材
- 动作库
- 模板
- 训练课
- 每组记录
- 递进状态

### 8.3 原则
- 本地用于流畅交互和中断恢复
- 服务端用于长期记录和多设备同步

## 9. API 模块划分

### 9.1 Auth
- `POST /api/auth/wechat-login`

### 9.2 User
- `GET /api/users/me`
- `GET /api/users/profile`
- `PUT /api/users/profile`

### 9.3 Equipment
- `GET /api/equipment`
- `PUT /api/equipment`

### 9.4 Onboarding
- `GET /api/onboarding`
- `PUT /api/onboarding/step`
- `POST /api/onboarding/complete`

### 9.5 Workout
- `GET /api/workouts/today`
- `POST /api/workouts/generate`
- `GET /api/workouts/{sessionId}`
- `POST /api/workouts/{sessionId}/start`
- `POST /api/workouts/{sessionId}/complete`

### 9.6 Workout Record
- `POST /api/workouts/{sessionId}/sets`
- `POST /api/workouts/{sessionId}/skip-exercise`
- `POST /api/workouts/{sessionId}/replace-exercise`
- `POST /api/workouts/{sessionId}/cardio`

### 9.7 Progression
- `GET /api/progression/{exerciseId}`

### 9.8 Exercise Library
- `GET /api/exercises/{exerciseId}`
- `GET /api/exercises/{exerciseId}/substitutions`

## 10. 数据库表建议
- `users`
- `user_auth`
- `user_profiles`
- `user_equipment`
- `exercises`
- `exercise_variants`
- `exercise_substitution_rules`
- `workout_templates`
- `workout_sessions`
- `warmup_blocks`
- `workout_exercises`
- `workout_sets`
- `cardio_blocks`
- `progression_states`

## 11. 训练执行状态建议
- 页面状态在小程序本地维护
- 关键节点同步服务端：
  - 开始训练
  - 完成本组
  - 跳过动作
  - 完成有氧
  - 完成整课

原则：
- 非关键 UI 状态不必每秒同步
- 避免倒计时期间高频请求

## 12. 部署建议

### 12.1 MVP
- 单体后端服务
- 单个 MySQL 实例
- HTTPS 接口
- 小程序前端直连 API

### 12.2 后续扩展
- 增加 Redis
- 读写分离
- 对象存储
- 后台管理系统

## 13. 安全建议
- token 由服务端签发
- 所有业务接口要求鉴权
- 微信登录只信任服务端换取的身份
- 不在前端存储敏感密钥
- 用户训练数据按 `user_id` 强隔离

## 14. MVP 实施建议
第一阶段优先完成：
- 微信登录
- 轻量用户模块
- Onboarding
- 器材录入
- 今日计划生成
- 训练执行与记录
- 基础递进

暂缓实现：
- 社交
- 复杂推荐系统
- 多端统一账号中心
- 高级运营后台

## 15. 多语言架构约束
### 15.1 语言范围
- MVP 支持 `zh-CN` 和 `en-US`
- 默认语言为中文

### 15.2 前后端职责
- 后端接口继续返回稳定英文枚举值和稳定动作标识。
- 前端小程序负责根据当前语言做展示映射。
- API 契约层不因为语言切换而改变字段结构和枚举值。

### 15.3 落地原则
- 页面组件不直接展示原始业务 code。
- 动作名、目标类型、训练顺序、替代原因等应统一走 i18n / display adapter。
- 若未来需要后端直出多语言字段，需保持旧字段兼容，避免破坏现有前端。
