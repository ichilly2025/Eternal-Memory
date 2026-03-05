# 永存日记 DApp

基于 Arbitrum Sepolia 的去中心化日记应用，支持公开和私有日记，数据永久存储在区块链上。

## 项目结构

```
diary-dapp/
├── hardhat/          # 智能合约
├── backend/          # Go Lambda API
└── frontend/         # React + Vite 前端
```

## 功能特性

- ✍️ 写日记（标题100字符，正文1000字符）
- 🔒 支持私有日记（AES加密）
- 🏷️ 标签系统（最多5个标签）
- 🔍 按标签搜索
- 📝 Markdown 支持
- ⛓️ 数据永久存储在 Arbitrum Sepolia
- 🚀 AWS Lambda 后端加速查询

## 部署指南

### 1. 部署智能合约

```bash
cd hardhat
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入你的私钥

# 编译合约
npm run compile

# 测试合约
npm test

# 部署到 Arbitrum Sepolia
npm run deploy

# 验证合约地址
npx hardhat verify --network arbitrumSepolia 0x92f44D5c1A76f5b4b103443bFce8Cb565A742b47
```

部署成功后，保存合约地址（0x92f44D5c1A76f5b4b103443bFce8Cb565A742b47）。

### 2. 部署后端

```bash
cd backend

# 安装 AWS SAM CLI
# https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html

# 编辑 template.yaml，填入合约地址
# CONTRACT_ADDRESS: "YOUR_CONTRACT_ADDRESS_HERE"

# 构建和部署
make build
make deploy
```

部署成功后，保存 API Gateway URL（https://tyijtivqt1.execute-api.us-west-2.amazonaws.com/prod）。

### 3. 部署前端

```bash
cd frontend
npm install

# 编辑配置文件
# frontend/src/services/contract.js - 填入合约地址
# frontend/src/services/api.js - 填入 API Gateway URL

# 本地开发
npm run dev

# 构建生产版本
npm run build

# 部署到 AWS Amplify
# 1. 在 AWS Amplify 控制台创建新应用
# 2. 连接 Git 仓库或上传 dist 文件夹
# 3. 设置构建命令: npm run build
# 4. 设置输出目录: dist
```

## 使用说明

### 连接钱包
1. 安装 MetaMask
2. 切换到 Arbitrum Sepolia 测试网
3. 获取测试 ETH: https://faucet.quicknode.com/arbitrum/sepolia

### 写日记
1. 连接钱包
2. 填写标题、内容、标签
3. 选择是否设为私有（私有需要设置密码）
4. 点击"发布到链上"
5. 在 MetaMask 中确认交易

### 查看日记
- 自动加载你的所有日记
- 私有日记需要输入密码解密
- 支持按标签搜索

## 技术栈

- **智能合约**: Solidity 0.8.20, Hardhat
- **后端**: Go 1.21, AWS Lambda, DynamoDB, SAM
- **前端**: React 18, Vite, ethers.js 6, Markdown
- **区块链**: Arbitrum Sepolia (L2)

## 成本估算

- **链上存储**: 每篇日记约 0.001-0.01 ETH (取决于内容长度)
- **Lambda**: 免费额度 100万次请求/月
- **DynamoDB**: 免费额度 25GB 存储 + 25 读写单位
- **Amplify**: 免费额度 5GB 存储 + 15GB 流量/月

## 注意事项

1. 私有日记的密码不会存储，忘记密码将无法解密
2. 日记一旦上链无法修改或删除
3. 标签在私有日记中也会被加密
4. 建议先在测试网充分测试后再使用主网

## License

MIT
