<div align="center">
  <img src="assets/icon.png" alt="JoplinPanes" width="72" height="72">
  <h1>JoplinPanes</h1>
  <p>
    <strong>把多篇 Joplin 笔记并排铺上桌面，告别单篇来回切换 —— 直连本机 Joplin，可拖拽自由分栏、在预览里直接勾选待办并自动写回的多面板工作台</strong>
    <br>
    <strong>Put multiple Joplin notes side by side on your desktop and stop switching back and forth — a multi-pane workspace for local Joplin with drag-and-drop splits and interactive preview checklists that write right back</strong>
  </p>
  <p>
    🌐 <strong>简体中文</strong> &nbsp;|&nbsp; <a href="README_EN.md"><strong>English README →</strong></a>
  </p>
  <p>
    <a href="https://github.com/RickoNoNo3/joplin-pane/releases/latest"><strong>下载最新版（GitHub Releases）</strong></a>
    <br>
    <sub>Windows x64 (<code>.exe</code>) · macOS Apple Silicon (<code>arm64.dmg</code>) · macOS Intel (<code>x64.dmg</code>) · Linux x86_64 (<code>.AppImage</code>)</sub>
  </p>
</div>

<p align="center">
  <img src="docs/images/workspace.png" alt="JoplinPanes 多面板工作台实拍" width="100%">
</p>

**JoplinPanes** 连接本机 Joplin，把常来回切换的参考资料、项目记录与今日待办并排列在同一工作台里对照推进：

- **拖拽标签自由分栏**：按住标签拖向面板四周即可上下左右拆分，拖向中央合并为多标签页；移走或关闭最后一个标签自动收起空面板（仅移出工作台，Joplin 原笔记完好保留）。
- **预览态直接勾选回写**：无需切回源码，在阅读视图中直接点击勾选待办与选项，改动自动写回 Joplin；随时一键切换编辑与预览，支持笔记内链跳转与附件图片显示。
- **顺手融入桌面**：支持亮暗主题、紧凑悬浮工具栏、窗口置顶、最小化到托盘与多语言界面。

<p align="center">
  <img src="docs/images/split-zones.svg" alt="拖拽分栏与不规则网格示意图" width="100%">
</p>

## 安装与启动

### npm 全局安装

需 Node.js（`>= 22.12.0`）环境，一行命令全局安装，随后运行 `joplin-panes` 启动（首次启动时联网下载 Electron 运行时）：

```sh
npm install -g joplin-panes
joplin-panes
```

### 桌面安装包（Binary）

直接从 [GitHub Releases 最新版](https://github.com/RickoNoNo3/joplin-pane/releases/latest) 下载对应系统的安装包：

- **Windows x64**：下载 `*-win-x64.exe` 安装程序，双击运行。
- **macOS**：Apple Silicon（M 系列）选择 `*-mac-arm64.dmg`，Intel 选择 `*-mac-x64.dmg`，拖入 `Applications` 启动。
- **Linux x86_64**：下载 `*-linux-x86_64.AppImage`，赋予可执行权限（`chmod +x`）后直接运行。

> 注：当前发行包未配置 Windows 代码签名证书，macOS 包未做 Apple 公证（Notarization）。

## 30 秒连上 Joplin

<p align="center">
  <img src="docs/images/settings-dark.png" alt="JoplinPanes 设置界面" width="580">
</p>

1. **开启 Web Clipper**：在 Joplin 桌面端进入 **工具 (Tools) / 设置 (Options) → Web Clipper**，启用服务并复制 **授权 Token**。
2. **填入 Token**：点击 JoplinPanes 右上角 **齿轮（设置）**，粘贴 **API token**（默认地址 `http://127.0.0.1:41184`）并保存。
3. **打开笔记并分栏**：点击右上角 **`＋`** 搜索或从目录树点选笔记，拖动标签开始分栏。
