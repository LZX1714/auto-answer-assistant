# 自动答题助手

基于 Node.js + Playwright + DeepSeek API 的自动答题脚本。

目前支持：
- 学习通（超星）
- 雨课堂（选择器为常见结构，可能需要根据实际页面微调）

## 功能

1. 自动打开目标答题页面
2. 提取页面中的题目和选项
3. 调用 DeepSeek API 分析并返回答案
4. 自动点击对应选项
5. 跳过已作答题目
6. 答题完成后保持浏览器打开，由用户手动检查并提交

## 环境要求

- Node.js 18 或更高版本
- Edge / Chrome / Chromium 浏览器
- DeepSeek API Key

## 安装

```bash
npm install
npx playwright install chromium
```

## 配置

复制 `.env.example` 为 `.env`，并填写你的 DeepSeek API Key：

```bash
cp .env.example .env
```

编辑 `.env`：

```env
DEEPSEEK_API_KEY=your_api_key_here
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions

# 浏览器：msedge / chrome / chromium
BROWSER=msedge

# 是否无头运行（调试时建议 false）
HEADLESS=false
```

## 使用

### 1. 登录并进入答题页面

先手动在浏览器里登录学习通/雨课堂，复制答题页面的 URL。

### 2. 运行脚本

```bash
npm start -- "https://your-exam-page-url"
```

或者先在 `.env` 中设置 `TARGET_URL`，然后直接：

```bash
npm start
```

### 3. 查看输出

终端会逐题打印：

```text
识别站点：学习通
目标页面：https://...

共找到 15 道题，其中已作答 2 道

#1 [单选题] （）是请求分页存储管理方式和基本分页存储管理方式的区别。
  A. 地址重定向
  B. 不必将作业全部装入内存
  C. 采用快表技术
  D. 不必将作业装入连续区域
AI: {"answers":["B"],"confidence":0.95,"reason":"基本分页需要全部装入内存，请求分页不需要。"}
clicked B
```

### 4. 手动提交

答题完成后，脚本会保持浏览器打开。请人工检查答案，确认无误后手动点击提交。

## 常见问题

### 1. 浏览器没打开 / 找不到 Edge

脚本会优先使用 `BROWSER` 指定的浏览器。如果 Edge 启动失败，会自动回退到 Playwright 自带的 Chromium。

也可以在 `.env` 里改成：

```env
BROWSER=chromium
```

### 2. 提取不到题目

不同学校/不同课程的学习通页面结构可能略有差异。请按 F12 打开开发者工具，选中题目区域，把 class 名发给我，我会帮你调整 `config/sites/chaoxing.js`。

### 3. API 返回失败

- 检查 `DEEPSEEK_API_KEY` 是否正确
- 检查 API Key 是否有余额
- 检查网络是否能访问 `api.deepseek.com`

### 4. 答题被系统检测

本脚本仅供学习交流使用。自动答题可能存在被平台检测的风险，请自行评估并承担后果。

## 项目结构

```
auto-answer-assistant/
├── config/sites/          # 站点选择器配置
│   ├── chaoxing.js        # 学习通
│   ├── yuketang.js        # 雨课堂
│   └── index.js
├── src/
│   ├── browser.js         # 启动浏览器
│   ├── extractor.js       # 提取题目和选项
│   ├── ai.js              # 调用 DeepSeek API
│   ├── answer.js          # 点击答案
│   └── index.js           # 主流程
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 免责声明

本工具仅供学习研究使用，请勿用于任何形式的作弊或违反平台规则的行为。使用本工具产生的一切后果由使用者自行承担。
