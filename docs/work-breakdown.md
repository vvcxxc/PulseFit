# 开发拆分清单

## 0. 项目标识
- 产品名：`PulseFit`
- 项目目录名：`PulseFit`

## 1. 目标
把当前方案拆成前端、后端、数据库三个维度的可执行任务，达到可以直接排期开工的程度。

## 2. 后端任务

### 2.1 基础设施
- 创建 ASP.NET Core Web API 项目
- 配置环境变量和配置文件
- 配置 MySQL 连接
- 配置统一响应结构
- 配置异常处理中间件
- 配置 JWT 或等效 token 鉴权

### 2.2 认证与用户
- 对接微信登录换取 `openid`
- 实现 `POST /api/auth/wechat-login`
- 实现 `GET /api/users/me`
- 实现 `GET /api/users/profile`
- 实现 `PUT /api/users/profile`

### 2.3 Onboarding
- 实现 `GET /api/onboarding`
- 实现 `PUT /api/onboarding/step`
- 实现 `POST /api/onboarding/complete`
- 保存引导快照和完成状态

### 2.4 器材
- 实现 `GET /api/equipment`
- 实现 `PUT /api/equipment`
- 处理杠铃和片重 JSON 字段

### 2.5 动作库与模板
- 动作表读接口
- 替代动作接口
- 模板读取逻辑
- 初始化种子数据导入

### 2.6 计划生成
- 按画像选择训练分化
- 按器材筛动作
- 按经验分配组数次数
- 生成热身
- 生成有氧模块
- 保存 `workout_sessions`、`workout_exercises`

### 2.7 训练执行与记录
- 实现 `GET /api/workouts/today`
- 实现 `GET /api/workouts/{sessionId}`
- 实现 `POST /api/workouts/{sessionId}/start`
- 实现 `POST /api/workouts/{sessionId}/sets`
- 实现 `POST /api/workouts/{sessionId}/skip-exercise`
- 实现 `POST /api/workouts/{sessionId}/replace-exercise`
- 实现 `POST /api/workouts/{sessionId}/cardio`
- 实现 `POST /api/workouts/{sessionId}/complete`

### 2.8 递进逻辑
- 实现 `progression_states`
- 根据历史组记录更新下一次建议
- 实现 `GET /api/progression/{exerciseId}`

## 3. 前端任务

### 3.1 基础设施
- 创建原生微信小程序项目
- 配置页面路由
- 封装请求层
- 封装 token 存储
- 封装全局用户状态

### 3.2 登录与启动
- 启动时调用 `wx.login`
- 获取 token
- 根据 `profile_completed` 决定跳转 Onboarding 或首页

### 3.3 Onboarding
- 9 步页面
- 单步保存
- 中断恢复
- 完成后跳转今日训练

### 3.4 训练页
- 今日训练页
- 热身页
- 动作执行页
- 组间引导页
- 有氧页
- 训练总结页

### 3.5 训练状态管理
- 当前训练页状态
- 当前动作索引
- 当前组索引
- 当前倒计时
- 切后台恢复

## 4. 数据库任务
- 建表
- 建索引
- 初始化动作库
- 初始化模板
- 准备测试账号数据

## 5. 联调顺序
1. 微信登录
2. Onboarding
3. 器材录入
4. 今日训练生成
5. 训练执行与组记录
6. 递进与有氧

## 6. 开工前检查
- 微信小程序 AppID 已准备
- 微信登录服务端配置已准备
- MySQL 实例可用
- HTTPS 域名和小程序合法域名已配置
- 动作种子数据第一版已准备
- 模板种子数据第一版已准备
