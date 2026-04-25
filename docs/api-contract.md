# API 接口约定

## 1. 目标
定义 MVP 阶段前后端接口的请求方式、鉴权方式、主要字段和返回结构，供原生微信小程序前端与 C# 后端对接。

## 2. 基础约定

### 2.1 通信方式
- 协议：HTTPS
- 风格：REST API
- 数据格式：JSON
- 字符编码：UTF-8

### 2.2 基础路径
- Base URL：`/api`

### 2.3 鉴权方式
- 登录后由服务端返回业务 token
- 前端在请求头中传递：
  - `Authorization: Bearer {token}`

### 2.4 通用响应结构

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

说明：
- `code = 0` 表示成功
- 非 0 表示业务错误

### 2.5 通用错误码建议
- `0`：成功
- `4001`：参数错误
- `4002`：未登录或 token 无效
- `4003`：无权限访问该资源
- `4004`：资源不存在
- `4005`：业务状态不允许当前操作
- `5000`：服务端异常

## 3. Auth 模块

### 3.1 微信登录
`POST /api/auth/wechat-login`

请求：

```json
{
  "code": "wx_login_code"
}
```

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "token": "jwt_or_session_token",
    "user_id": 1001,
    "is_new_user": true,
    "profile_completed": false
  }
}
```

## 4. User 模块

### 4.1 获取当前用户
`GET /api/users/me`

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "user_id": 1001,
    "status": "active",
    "profile_completed": false
  }
}
```

### 4.2 获取用户画像
`GET /api/users/profile`

### 4.3 更新用户画像
`PUT /api/users/profile`

请求示例：

```json
{
  "goal": "muscle_gain",
  "experience_level": "beginner",
  "days_per_week": 4,
  "session_minutes": 45,
  "training_scene": "home",
  "preferred_session_order": "auto",
  "gender": "male",
  "age": 28,
  "height_cm": 175,
  "weight_kg": 72,
  "limitations": ["knee_issue"],
  "primary_focus": ["chest"],
  "secondary_focus": ["back"],
  "disliked_exercises": ["burpee"],
  "cardio_preference": "elliptical"
}
```

## 5. Onboarding 模块

### 5.1 获取当前引导进度
`GET /api/onboarding`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "current_step": 5,
    "completed": false,
    "snapshot": {
      "goal": "muscle_gain",
      "experience_level": "beginner",
      "days_per_week": 4
    }
  }
}
```

### 5.2 保存单步结果
`PUT /api/onboarding/step`

请求示例：

```json
{
  "step": 5,
  "payload": {
    "equipment": [
      {
        "equipment_type": "dumbbell",
        "equipment_subtype": "adjustable",
        "weight_system": "fixed_weight",
        "min_weight_kg": 2.5,
        "max_weight_kg": 20,
        "weight_step_kg": 2.5,
        "micro_step_supported": false
      }
    ]
  }
}
```

### 5.3 完成引导并生成首个计划
`POST /api/onboarding/complete`

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "completed": true,
    "generated_session_id": 501
  }
}
```

## 6. Equipment 模块

### 6.1 获取器材列表
`GET /api/equipment`

### 6.2 批量更新器材
`PUT /api/equipment`

请求示例：

```json
{
  "items": [
    {
      "equipment_type": "barbell",
      "equipment_subtype": "standard",
      "name": "home barbell",
      "available": true,
      "quantity": 1,
      "weight_system": "plate_loaded",
      "bar_weight_kg": 20,
      "plate_inventory": {
        "1.25": 2,
        "2.5": 4,
        "5": 4,
        "10": 2,
        "20": 2
      }
    }
  ]
}
```

## 7. Workout 模块

### 7.1 获取今日训练
`GET /api/workouts/today`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "session_id": 501,
    "status": "planned",
    "primary_goal": "muscle_gain",
    "session_order": "strength_first",
    "planned_duration_minutes": 45,
    "warmup": {
      "enabled": true
    },
    "cardio_blocks": [],
    "exercise_count": 5
  }
}
```

### 7.2 手动生成训练课
`POST /api/workouts/generate`

请求示例：

```json
{
  "fatigue_mode": "normal",
  "force_regenerate": false
}
```

说明：
- `force_regenerate = true` 时，若今天已存在训练课，服务端应删除旧课及其子记录并重新生成。

### 7.3 开始训练
`POST /api/workouts/{sessionId}/start`

### 7.4 完成训练
`POST /api/workouts/{sessionId}/complete`

请求示例：

```json
{
  "actual_duration_minutes": 52,
  "completed_exercise_count": 5,
  "completed_set_count": 18
}
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "saved": true,
    "status": "completed",
    "progression_updates": [
      {
        "exercise_id": 101,
        "exercise_name": "Dumbbell Bench Press",
        "next_action": "increase_weight",
        "next_weight_kg": 22.5,
        "next_rep_target": "8-10"
      }
    ]
  }
}
```

### 7.5 获取训练详情
`GET /api/workouts/{sessionId}`

## 8. Workout Set 模块

### 8.1 提交单组记录
`POST /api/workouts/{sessionId}/sets`

请求示例：

```json
{
  "workout_exercise_id": 9001,
  "set_index": 1,
  "target_reps": 10,
  "actual_reps": 10,
  "actual_weight_kg": 20,
  "bar_weight_kg": null,
  "plate_detail": null,
  "rpe": 8,
  "effort_label": "normal",
  "completed": true,
  "pain_flag": false
}
```

### 8.2 跳过动作
`POST /api/workouts/{sessionId}/skip-exercise`

请求示例：

```json
{
  "workout_exercise_id": 9002,
  "reason": "pain_flag"
}
```

### 8.3 替换动作
`POST /api/workouts/{sessionId}/replace-exercise`

请求示例：

```json
{
  "workout_exercise_id": 9002,
  "target_exercise_id": 301
}
```

## 9. Cardio 模块

### 9.1 提交有氧完成情况
`POST /api/workouts/{sessionId}/cardio`

请求示例：

```json
{
  "cardio_block_id": 801,
  "duration_minutes": 20,
  "intensity_mode": "steady",
  "completed": true
}
```

## 10. Progression 模块

### 10.1 获取某动作递进状态
`GET /api/progression/{exerciseId}`

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "exercise_id": 101,
    "current_weight_kg": 20,
    "current_rep_min": 8,
    "current_rep_max": 10,
    "last_success_count": 1,
    "last_failure_count": 0,
    "next_action": "keep_weight",
    "next_weight_kg": 20,
    "next_rep_target": "8-10",
    "last_completed_at": "2026-04-24T10:22:00Z"
  }
}
```

## 11. Exercise Library 模块

### 11.1 获取动作详情
`GET /api/exercises/{exerciseId}`

### 11.2 获取替代动作
`GET /api/exercises/{exerciseId}/substitutions`

## 12. MVP 接口优先级

### P0
- `POST /api/auth/wechat-login`
- `GET /api/users/me`
- `PUT /api/users/profile`
- `GET /api/onboarding`
- `PUT /api/onboarding/step`
- `POST /api/onboarding/complete`
- `GET /api/equipment`
- `PUT /api/equipment`
- `GET /api/workouts/today`
- `POST /api/workouts/generate`
- `POST /api/workouts/{sessionId}/start`
- `POST /api/workouts/{sessionId}/sets`
- `POST /api/workouts/{sessionId}/complete`

### P1
- `POST /api/workouts/{sessionId}/skip-exercise`
- `POST /api/workouts/{sessionId}/replace-exercise`
- `POST /api/workouts/{sessionId}/cardio`
- `GET /api/progression/{exerciseId}`
- `GET /api/exercises/{exerciseId}/substitutions`
