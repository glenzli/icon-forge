# Icon Forge 🛠️

[English](#english) | [中文](#chinese)

<a name="english"></a>
## English

**Icon Forge** is an automated pipeline tool for converting AI-generated raw icons into fully compliant assets for Chrome Extensions and Tauri OS desktop applications (macOS/Win/Linux/iOS/Android). It integrates deep learning background removal and high-speed image processing.

### Features
- **AI Background Extraction**: Uses U-2-Net (`rembg`) to extract perfectly transparent irregular icons for web and browser extensions.
- **Apple HIG Squircle**: Automatically pads raw images onto an Apple-standard squircle shape.
- **Multi-Platform Export**: Generates `.icns`, `.ico`, and `.png` packages across all standard dimensions via `@tauri-apps/cli`.
- **Fully Local & Isolated**: Python AI dependencies run in an isolated virtual environment (`venv`), ensuring zero pollution to your global system.

### Installation
```bash
# 1. Clone or navigate to the repository
cd icon-forge

# 2. Run the initialization script
./setup.sh
```

### Usage
Run the CLI tool using Node.js:
```bash
node forge.js -i <path-to-raw-image> -o <output-directory>
```

Run `node forge.js --help` to see all available configuration options (e.g., overriding canvas size, disabling AI extraction, etc.).

---

<a name="chinese"></a>
## 中文

**Icon Forge** 是一个自动化工作流工具，用于将 AI 生成的原始图标自动转换为符合 Chrome 浏览器插件和 Tauri 桌面端/移动端跨平台应用标准格式的资产（macOS/Win/Linux/iOS/Android）。它集成了深度学习抠图和高速图像处理技术。

### 功能亮点
- **AI 背景分离**：使用 U-2-Net (`rembg`) 模型提取完美透明的不规则图标，专为 Web 和浏览器插件设计。
- **苹果 HIG 规范圆角**：自动将原始图像填充为符合苹果设计规范的 Squircle（超椭圆）形状。
- **跨平台多尺寸导出**：通过 `@tauri-apps/cli` 一键生成全平台所需的 `.icns`, `.ico`, 和各尺寸 `.png` 资源包。
- **完全本地化与环境隔离**：Python AI 依赖运行在独立的虚拟环境（`venv`）中，确保对你的全局系统零污染。

### 安装方法
```bash
# 1. 进入代码仓库目录
cd icon-forge

# 2. 运行初始化脚本
./setup.sh
```

### 使用方法
使用 Node.js 运行该 CLI 工具：
```bash
node forge.js -i <输入图片的路径> -o <输出目录的路径>
```

你可以运行 `node forge.js --help` 来查看所有可用的高级配置项（例如：自定义画布尺寸、禁用 AI 抠图等）。
