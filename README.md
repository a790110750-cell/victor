# Cursor 学习助手（新手版）

这是一个面向新手的网页小程序，帮助你学习完整流程：
- 用 Cursor 开发网页
- 维护网页
- 继续增加功能
- 部署到线上（Vercel）

## 默认技术方案
- HTML + CSS + JavaScript
- 不依赖框架，先保证可理解、可运行

## 项目结构
- `src/index.html`：页面结构
- `src/style.css`：页面样式
- `src/main.js`：页面交互与本地存储
- `.cursor/rules/tech-stack-defaults.mdc`：Cursor 默认规则
- `docs/deploy-vercel.md`：部署步骤
- `docs/maintenance-checklist.md`：维护与回归步骤

## 本地预览
方法 1（推荐，Python 已安装时）：
1. 在项目根目录打开终端
2. 运行：`python -m http.server 5500`
3. 浏览器打开：`http://localhost:5500/src/`

方法 2（直接打开）：
- 双击 `src/index.html` 即可查看（部分浏览器环境下功能可能受限）

## 下一步建议
1. 先按页面里的任务打卡完成一次完整流程
2. 在 FAQ 区补充你自己的常见问题
3. 按 `docs/deploy-vercel.md` 完成第一次上线
