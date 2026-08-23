---
name: icon-forge
description: "Transform an existing icon or logo into Chrome extension PNGs and Tauri desktop/mobile icon formats, with optional local AI background removal. Use when supplied artwork needs resizing and packaging; do not use to design a new logo or promise independent platform-specific artwork."
---

# Icon Forge

把用户提供的现有图标转换为 Chrome 扩展资源，以及 macOS、Windows、Linux、iOS、Android 所需的 Tauri 图标格式。不要把这个 skill 当作 Logo 创作工具，也不要把格式兼容表述成各平台已经独立完成视觉适配。

## 执行合同

- 从包含本文件的仓库目录运行 `forge.js`。
- 优先使用高分辨率正方形 PNG；其他输入格式不属于当前测试合同。
- 输入文件不会被修改。输出目录中的固定文件名可能被覆盖；需要保留旧结果时使用新的候选目录。
- Chrome 扩展图标使用可选的 `rembg` 结果。桌面端和移动端图标使用原始输入生成的同一张圆角母图。

## 工作流

1. 检查输入文件、目标输出目录以及用户是否需要背景移除。
2. 检查 `node_modules`；需要背景移除时再检查 `venv` 中的 `rembg`。依赖缺失时按 README 的平台安装方式处理，不要在用户要求跳过抠图时安装 Python 依赖。
3. 输入已有合适背景或透明度时使用：

   ```bash
   node forge.js -i <输入图片> -o <新输出目录> --skip-rembg
   ```

   需要 AI 背景移除时省略 `--skip-rembg`。

4. 仅在用户明确要求自定义尺寸时传入 `--ext-sizes`、`--canvas-size`、`--inset-size` 或 `--corner-radius`；先用 `node forge.js --help` 核对参数。
5. 只有命令以零状态退出，并且至少存在以下代表性产物时才报告成功：

   - `extension/icon-16.png` 和 `extension/icon-128.png`
   - `tauri/icon.icns`
   - `tauri/icon.ico`
   - `tauri/icon.png`
   - `tauri/android/` 与 `tauri/ios/`

失败时保留真实错误并停止，不要把部分产物描述成完整成功。
