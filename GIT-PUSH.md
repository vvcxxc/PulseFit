# Git 推送说明

## 远程仓库

- GitHub: https://github.com/vvcxxc/PulseFit.git

## 推送方式

本机全局 Git 配置为 GitLab，推送到 GitHub 时使用仓库级别配置，不影响全局设置。

### 1. 代理配置（仓库级别，已设置）

```bash
git config http.proxy http://192.168.1.94:7890
git config https.proxy http://192.168.1.94:7890
```

### 2. 认证方式

GitHub 不支持密码认证，使用 Personal Access Token：

- 生成地址：https://github.com/settings/tokens
- 权限：勾选 `repo`
- Token 已嵌入 remote URL，无需每次输入

### 3. 推送命令

```bash
git add -A
git commit -m "提交说明"
git push origin main
```

### 4. 当前 Token

Token 存在 `.git/config` 的 remote URL 中，查看方式：

```bash
git remote -v
```

有效期至 2026-05-24，过期后到 https://github.com/settings/tokens 重新生成。

### 5. 新电脑克隆 & 配置

```bash
git clone https://vvcxxc:<TOKEN>@github.com/vvcxxc/PulseFit.git
cd PulseFit
# 设置仓库级别用户信息（不影响全局 GitLab 配置）
git config user.email "847731727@qq.com"
git config user.name "vvcxxc"
# 如需代理
git config http.proxy http://192.168.1.94:7890
git config https.proxy http://192.168.1.94:7890
```

### 6. 如果 Token 过期

重新生成 Token 后更新 remote URL：

```bash
git remote set-url origin https://vvcxxc:<新TOKEN>@github.com/vvcxxc/PulseFit.git
```
