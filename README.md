<div align="center">

<img src="docs/icon.png" alt="Cyber Obsidian 图标" width="96" height="96" />

# Cyber Obsidian · 赛博黑曜石

**为 DeepSeek Harness（DSH）Web 界面与 DSH NEXT 打造的暗黑极客主题**

[![License: MIT](https://img.shields.io/badge/License-MIT-4d6bfe.svg)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.3.x%20(web)-38bdf8.svg)](package.json)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D24-22c55e.svg)](package.json)

</div>

![Cyber Obsidian 界面预览（模拟数据）](docs/preview.png)

> 上图为使用模拟数据渲染的效果预览，不含真实账户或对话内容。

## 主要功能

- **深邃黑曜石主题**：完整覆写 DSH 设计令牌、侧栏、对话气泡、代码块、菜单与工具步骤卡片，兼顾高对比度与低视觉疲劳。
- **ASCII 字符矩阵与多层点击波纹**：静止时字符几乎隐没在背景中；点击空白区域时，从点击位置向外扩散多层暖金 / 冰蓝彩色字符波纹。
- **底部固定流光输入框**：新会话页输入框固定在底部，带有动态旋转流光细边与底部柔光弥散，并遵循系统“减少动态效果”设置。
- **新会话本地统计仪表盘**：在首页右上角展示会话数、调用轮次、Token 总量、活跃天数、近 12 周活跃热力图、每日趋势与模型分布，支持按工作区、模型与时间范围（7 天 / 30 天）筛选。
- **原创 DeepSeek 像素小蓝鲸桌宠**：
  - 停驻在输入框上沿，支持全窗口自由拖拽、抛掷惯性回落、落地回弹、眨眼、打盹睡觉与摇尾。
  - **9 种随机工作动作**：任务执行期间自动随机切换写字、打字与放大镜检查文稿等动作。
  - **4 种点击互动 + 3 种完成庆祝**：点击可触发随机互动与水花特效，任务成功完成时触发专属庆祝动作与彩带。
  - 跟随屏幕刷新率动态绘制（`requestAnimationFrame`），交互流畅顺滑。
- **独立功能开关**：支持在设置页分别开关主主题、动态矩阵与光环、像素小蓝鲸、统计仪表盘。

![像素鲸九种工作动作合集](docs/whale.gif)

> 上图为九种工作动作的并排演示。实际界面只有一只小蓝鲸，在任务运行时随机切换动作。

## 安装

适用于 **DeepSeek Harness / DSH NEXT 0.3 系列** 的 `web` profile，需要 Node.js 24 或更高版本，零外部依赖、无需构建。

### 方式一：通过 GitHub 标签安装（推荐）

```sh
dsh plugin --profile web add github:zhu101111/dsh-cyber-obsidian#v1.0.0
```

### 方式二：从 GitHub Release 离线安装包安装

在 [Releases](https://github.com/zhu101111/dsh-cyber-obsidian/releases) 下载 `dsh-cyber-obsidian-1.0.0.tgz` 后执行：

```sh
dsh plugin --profile web add ./dsh-cyber-obsidian-1.0.0.tgz
```

安装完成后**完全退出并重新打开 DSH** 即可生效。

## 设置与卸载

- 进入 **「设置 → 通用 → 暗黑矩阵极客主题（Cyber Obsidian）」**，可开启/关闭主题，并分别控制：
  - 动态矩阵与光环
  - 输入框像素小蓝鲸
  - 新会话统计仪表盘
- 启用本主题时会自动关闭纸质主题（Paper Surface），避免两套样式冲突。
- 卸载前建议先在设置中关闭主题，再从插件管理页移除。

## 数据、隐私与限制

- **纯本地读取**：服务端仅在本机读取 `DSH_HOME`（默认 `~/.dsh`）下 `sessions` 的目录名与文件元数据，**不读取任何对话正文**，也不向任何外部服务上传数据。
- **仅限本机回环访问**：本地统计接口 `/cyber-obsidian/stats` 仅允许 `localhost` / `127.x.x.x` / `::1` 同源请求访问。
- **可选用量文件**：Token 用量、费用与余额来自可选的 `.dshw-usage.json` 文件；没有该文件时仍可正常查看本地会话统计与热力图。工作区筛选作用于会话数据，模型筛选作用于用量数据。金额仅供参考，公开分享截图前请注意隐藏个人余额与工作区名称。
- **版本适配**：主题样式依赖 DSH 界面 DOM 结构，宿主大版本升级后可能需要同步适配。仓库内置 `node:test` 单元测试，可运行 `npm test` 验证。

## 致谢与声明

视觉与交互灵感来自 RMvdesi 的 [Obsidian Prism（黑曜棱镜）](https://github.com/RMvdesi/obsidian-prism)（该项目采用 `GPL-3.0-only` 许可证）。本插件的 DSH 适配架构、主题样式、字符波纹绘制、像素蓝鲸形象与全部工作/互动动画均为独立设计与实现，未复用原项目代码或素材。

本项目为独立社区插件，与 DeepSeek 官方及原灵感项目作者无隶属关系。

---

[MIT License](LICENSE) · Copyright (c) 2026 [zhu101111](https://github.com/zhu101111)
