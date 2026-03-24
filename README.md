# OpenClaw Desktop

<p align="center">
  <img src="./src-tauri/icons/icon.png" width="120" alt="OpenClaw Desktop Logo">
</p>

<p align="center">
  <b>OpenClaw Desktop</b> 是一个开源的 Windows 桌面客户端，用于连接本地运行的 OpenClaw 服务，提供流畅的 AI 对话体验和完整的用量统计分析。
</p>

<p align="center">
  <a href="#功能特性">功能特性</a> •
  <a href="#技术栈">技术栈</a> •
  <a href="#快速开始">快速开始</a> •
  <a href="#开发指南">开发指南</a> •
  <a href="#项目结构">项目结构</a> •
  <a href="#截图预览">截图预览</a> •
  <a href="#贡献指南">贡献指南</a> •
  <a href="#许可证">许可证</a>
</p>

***

## ✨ 功能特性

### 🤖 AI 对话

- **多模型支持**：支持 GPT-4o、Claude 3.5、DeepSeek 等多种模型
- **模型切换器**：会话级模型记忆，支持智能推荐和快捷模板
- **实时对话流**：流畅的消息收发体验
- **会话管理**：创建、编辑、删除会话，自动保存历史记录

### 📊 用量统计

- **多维度分析**：Token 消耗、请求次数、成本统计
- **模型级分析**：按模型细分的使用分布和成本占比
- **时间维度**：日/周/月趋势图表
- **货币切换**：支持 USD/CNY 双货币显示
- **数据导出**：支持 CSV 格式导出

### ⚙️ 系统配置

- **本地连接**：配置本地 OpenClaw 服务地址和访问令牌
- **模型元数据**：管理模型库、计费价格和供应商信息
- **代理设置**：支持 HTTP/HTTPS 代理配置

### 🛠️ 扩展功能

- **技能工作室**：管理和配置 AI 技能
- **定时任务**：自动化任务调度
- **自动化工作流**：可视化工作流编排（开发中）

***

## 🛠️ 技术栈

| 类别        | 技术                                                                                |
| --------- | --------------------------------------------------------------------------------- |
| **桌面框架**  | [Tauri v2](https://tauri.app/) - Rust 后端 + Web 前端                                 |
| **前端框架**  | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)    |
| **路由**    | [React Router v7](https://reactrouter.com/)                                       |
| **状态管理**  | [Zustand](https://github.com/pmndrs/zustand)                                      |
| **UI 组件** | [Tailwind CSS v4](https://tailwindcss.com/) + [Shadcn/ui](https://ui.shadcn.com/) |
| **图表**    | [Recharts](https://recharts.org/)                                                 |
| **图标**    | [Lucide React](https://lucide.dev/)                                               |
| **构建工具**  | [Vite](https://vitejs.dev/)                                                       |

***

## 🚀 快速开始

### 环境要求

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://www.rust-lang.org/) 1.70+
- Windows 10/11

### 安装依赖

```bash
# 克隆项目
git clone https://github.com/yourusername/openclaw-desktop.git
cd openclaw-desktop

# 安装前端依赖
npm install

# 安装 Tauri CLI（如果尚未安装）
npm install -g @tauri-apps/cli
```

### 开发模式

```bash
# 启动开发服务器（前端 + Tauri）
npm run tauri dev
```

### 构建发布版本

```bash
# 构建 Windows 安装包
npm run tauri build
```

构建完成后，安装包位于 `src-tauri/target/release/bundle/` 目录。

***

## 🧑‍💻 开发指南

### 项目结构

```
openclaw-desktop/
├── src/                          # 前端源码
│   ├── components/ui/            # UI 组件（Button, Card, Modal 等）
│   ├── features/                 # 功能模块
│   │   ├── chat/                 # 对话功能
│   │   ├── settings/             # 设置功能
│   │   ├── usage/                # 用量统计
│   │   ├── scheduler/            # 定时任务
│   │   └── skills/               # 技能工作室
│   ├── pages/                    # 页面组件
│   ├── stores/                   # Zustand 状态管理
│   ├── services/                 # API 服务
│   ├── types/                    # TypeScript 类型定义
│   └── utils/                    # 工具函数
├── src-tauri/                    # Tauri/Rust 后端
│   ├── src/                      # Rust 源码
│   ├── icons/                    # 应用图标
│   └── tauri.conf.json           # Tauri 配置
└── package.json
```

### 可用脚本

| 命令                    | 说明                  |
| --------------------- | ------------------- |
| `npm run dev`         | 启动 Vite 开发服务器（仅前端）  |
| `npm run build`       | 构建前端生产版本            |
| `npm run tauri dev`   | 启动 Tauri 开发模式（完整应用） |
| `npm run tauri build` | 构建 Tauri 生产版本       |

### 代码规范

- 使用 TypeScript 进行类型检查
- 组件使用函数式组件 + Hooks
- 状态管理使用 Zustand
- UI 组件基于 Shadcn/ui 设计系统
- 遵循 ESLint 和 Prettier 配置

***

## 📸 截图预览

> 截图将在后续版本中添加

### 对话界面

- 模型切换器支持智能推荐
- 实时消息流显示
- 会话侧边栏管理

### 用量统计

- 模型使用分布堆叠图
- 成本分析饼图
- Token 消耗趋势图
- 数据导出功能

### 系统配置

- 本地服务连接设置
- 模型元数据管理
- 计费价格配置

***

## 🤝 贡献指南

我们欢迎所有形式的贡献！

### 如何贡献

1. **Fork** 本仓库
2. 创建你的功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的修改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个 **Pull Request**

### 贡献规范

- 确保代码通过 TypeScript 类型检查 (`npx tsc --noEmit`)
- 遵循现有的代码风格和命名约定
- 为新功能添加适当的文档
- 确保在 Windows 平台上测试通过

### 报告问题

如果你发现了 bug 或有功能建议，请通过 [GitHub Issues](https://github.com/yourusername/openclaw-desktop/issues) 提交。

***

## 📝 待办事项 (TODO)

- [x] 基础项目架构搭建
- [x] 对话功能实现
- [x] 模型切换器
- [x] 用量统计图表
- [x] 本地连接配置
- [x] 模型元数据管理
- [ ] 深色/浅色主题切换
- [ ] 多语言支持 (i18n)
- [ ] 数据同步和备份
- [ ] 插件系统
- [ ] 自动化工作流编辑器
- [ ] macOS 和 Linux 支持

***

## 📄 许可证

本项目采用 [MIT](LICENSE) 许可证开源。

```
MIT License

Copyright (c) 2024 OpenClaw Desktop Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

***

## 🙏 致谢

- [Tauri](https://tauri.app/) - 优秀的跨平台桌面应用框架
- [React](https://react.dev/) - 强大的前端库
- [Tailwind CSS](https://tailwindcss.com/) - 实用的 CSS 框架
- [Shadcn/ui](https://ui.shadcn.com/) - 精美的 UI 组件
- [Recharts](https://recharts.org/) - 灵活的图表库

***

<p align="center">
  Made with ❤️ by OpenClaw Desktop Team
</p>
