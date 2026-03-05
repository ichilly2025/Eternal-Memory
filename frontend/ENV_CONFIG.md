# 前端环境变量配置指南

## 环境变量列表

前端需要配置以下环境变量：

### 1. VITE_CONTRACT_ADDRESS
- **说明**: 智能合约地址
- **当前值**: `0x92f44D5c1A76f5b4b103443bFce8Cb565A742b47`
- **必需**: 是
- **示例**: `0x92f44D5c1A76f5b4b103443bFce8Cb565A742b47`

### 2. VITE_API_BASE_URL
- **说明**: 后端 API Gateway 端点
- **当前值**: `https://tyijtivqt1.execute-api.us-west-2.amazonaws.com/prod`
- **必需**: 是
- **示例**: `https://your-api-id.execute-api.us-west-2.amazonaws.com/prod`

## 本地开发配置

1. 复制 `.env.local.example` 为 `.env.local`:
```bash
cp .env.local.example .env.local
```

2. 编辑 `.env.local` 填入你的配置

3. 启动开发服务器:
```bash
npm run dev
```

## AWS Amplify 配置

### 方式一：通过控制台配置（推荐）

1. 登录 AWS Amplify 控制台
2. 选择你的应用
3. 点击左侧菜单 "Environment variables"
4. 点击 "Manage variables"
5. 添加以下变量：

| 变量名 | 值 |
|--------|-----|
| `VITE_CONTRACT_ADDRESS` | `0x92f44D5c1A76f5b4b103443bFce8Cb565A742b47` |
| `VITE_API_BASE_URL` | `https://tyijtivqt1.execute-api.us-west-2.amazonaws.com/prod` |

6. 点击 "Save"
7. 重新部署应用

### 方式二：通过 amplify.yml 配置

在 `amplify.yml` 中添加环境变量（不推荐，因为会暴露在代码中）：

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

环境变量在 Amplify 控制台配置更安全。

## 验证配置

构建后，可以在浏览器控制台运行以下命令验证：

```javascript
// 检查合约地址
console.log('Contract Address:', import.meta.env.VITE_CONTRACT_ADDRESS)

// 检查 API URL
console.log('API URL:', import.meta.env.VITE_API_BASE_URL)
```

## 注意事项

1. **环境变量前缀**: Vite 要求环境变量必须以 `VITE_` 开头才能在客户端代码中访问
2. **构建时注入**: 环境变量在构建时被注入，修改后需要重新构建
3. **不要提交敏感信息**: `.env.local` 已在 `.gitignore` 中，不会被提交到 Git
4. **默认值**: 代码中已设置默认值，如果不配置环境变量也能正常运行

## 多环境配置

如果需要不同环境（开发、测试、生产）使用不同配置：

### 开发环境
文件: `.env.development`
```
VITE_CONTRACT_ADDRESS=0xDevelopmentAddress
VITE_API_BASE_URL=https://dev-api.example.com
```

### 生产环境
文件: `.env.production`
```
VITE_CONTRACT_ADDRESS=0x92f44D5c1A76f5b4b103443bFce8Cb565A742b47
VITE_API_BASE_URL=https://tyijtivqt1.execute-api.us-west-2.amazonaws.com/prod
```

Vite 会根据运行模式自动加载对应的环境文件。

## 故障排查

### 环境变量未生效
1. 确认变量名以 `VITE_` 开头
2. 重启开发服务器
3. 清除构建缓存: `rm -rf dist node_modules/.vite`
4. 重新构建: `npm run build`

### Amplify 构建失败
1. 检查 Amplify 控制台的环境变量配置
2. 查看构建日志中的环境变量部分
3. 确认变量名拼写正确

### 运行时错误
1. 打开浏览器控制台
2. 检查网络请求是否使用了正确的 URL
3. 验证合约地址是否正确
