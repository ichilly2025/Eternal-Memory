# AWS Amplify 部署指南

## 前提条件
- AWS 账号
- 代码已推送到 Git 仓库（GitHub/GitLab/Bitbucket）

## 部署步骤

### 方式一：通过 AWS Amplify 控制台部署（推荐）

1. 登录 AWS 控制台，进入 AWS Amplify 服务
2. 点击 "New app" -> "Host web app"
3. 选择你的 Git 提供商（GitHub/GitLab/Bitbucket）
4. 授权 Amplify 访问你的仓库
5. 选择仓库和分支（例如：main 或 master）
6. 配置构建设置：
   - App name: `diary-dapp`
   - Monorepo: 选择 `frontend` 目录
   - Build settings: 会自动检测到 `amplify.yml`
7. 点击 "Save and deploy"

### 方式二：通过 Amplify CLI 部署

```bash
# 安装 Amplify CLI
npm install -g @aws-amplify/cli

# 配置 Amplify
amplify configure

# 在 frontend 目录初始化
cd frontend
amplify init

# 添加托管
amplify add hosting

# 选择 "Hosting with Amplify Console"
# 选择 "Manual deployment"

# 发布
amplify publish
```

## 构建配置说明

`amplify.yml` 文件配置了构建流程：

- **preBuild**: 安装依赖 (`npm ci`)
- **build**: 构建项目 (`npm run build`)
- **artifacts**: 输出目录为 `dist`
- **cache**: 缓存 `node_modules` 加速构建

## 环境变量（可选）

如果需要在构建时使用环境变量，可以在 Amplify 控制台中设置：

1. 进入你的 Amplify 应用
2. 点击左侧菜单 "Environment variables"
3. 添加变量（例如）：
   - `VITE_API_URL`: API Gateway URL
   - `VITE_CONTRACT_ADDRESS`: 合约地址

然后在代码中使用：
```javascript
const API_URL = import.meta.env.VITE_API_URL || 'https://...'
```

## 自定义域名

1. 在 Amplify 控制台中，点击 "Domain management"
2. 点击 "Add domain"
3. 输入你的域名
4. 按照提示配置 DNS 记录

## 自动部署

连接 Git 仓库后，每次推送代码到指定分支，Amplify 会自动触发构建和部署。

## 重定向规则

`public/_redirects` 文件配置了 SPA 路由重定向：
```
/*    /index.html   200
```

这确保所有路由都返回 `index.html`，由前端路由处理。

## 故障排查

### 构建失败
- 检查 Node.js 版本（`.node-version` 文件指定为 18）
- 查看构建日志中的错误信息
- 确保 `package.json` 中的依赖正确

### 页面空白
- 检查浏览器控制台错误
- 确认 API 端点配置正确
- 检查 CORS 设置

### 钱包连接失败
- 确保使用 HTTPS（Amplify 自动提供）
- 检查 MetaMask 是否已安装

## 成本估算

AWS Amplify 免费套餐：
- 构建时间：1000 分钟/月
- 存储：5GB
- 流量：15GB/月

超出免费额度后：
- 构建：$0.01/分钟
- 存储：$0.023/GB/月
- 流量：$0.15/GB

## 监控和日志

在 Amplify 控制台可以查看：
- 构建历史和日志
- 访问统计
- 性能指标
