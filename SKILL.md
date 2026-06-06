---
name: icon-forge
description: Automatically process a raw image logo into a complete set of Chrome Extension icons and Tauri OS desktop icons (macOS/Win/Linux/iOS/Android) using AI background removal and squircle padding. | 自动将原始图像 Logo 转换为全套 Chrome 插件图标和 Tauri 桌面图标（包含 AI 抠图和 Squircle 圆角处理）。
---

# Icon Forge Skill

[English](#english) | [中文](#chinese)

<a name="english"></a>
## English
**Icon Forge** is a CLI pipeline tool that uses AI (`rembg`) to extract transparent backgrounds for browser extensions and uses `sharp` + `@tauri-apps/cli` to generate Apple-standard squircle padded icons for desktop applications.

### Prerequisites
Before running, ensure its dependencies are installed within its directory.
1. Navigate to the tool's directory.
2. Run `./setup.sh` (This installs Node.js packages and sets up an isolated Python `venv` for AI extraction).

### Usage
Run the main script using Node.js:
```bash
node forge.js -i <path-to-raw-image> -o <output-directory>
```

**Options:**
- `-i, --input <path>`: (Required) Path to the raw input image
- `-o, --output <dir>`: (Required) Directory to save the generated icons
- `--skip-rembg`: Skip AI background removal.

---

<a name="chinese"></a>
## 中文
**Icon Forge** 是一个 CLI 流水线工具，它使用 AI (`rembg`) 提取用于浏览器插件的透明背景图标，并使用 `sharp` + `@tauri-apps/cli` 生成符合苹果标准圆角矩形（Squircle）的桌面端应用图标。

### 前置准备
在运行之前，请确保已在该工具目录中安装了依赖。
1. 进入工具所在目录。
2. 运行 `./setup.sh`（这将安装 Node.js 包并为 AI 提取设置独立的 Python `venv`）。

### 使用方法
使用 Node.js 运行主脚本：
```bash
node forge.js -i <输入图片路径> -o <输出目录>
```

**命令行参数：**
- `-i, --input <path>`: （必填）原始输入图片的路径
- `-o, --output <dir>`: （必填）保存生成图标的输出目录
- `--skip-rembg`: 跳过 AI 背景移除步骤。
