<div align="center">
  <img src="assets/icon.png" alt="JoplinPanes" width="72" height="72">
  <h1>JoplinPanes</h1>
  <p>
    <strong>把多篇 Joplin 笔记并排铺上桌面，告别单篇来回切换 —— 直连本机 Joplin，可拖拽自由分栏、在预览里直接勾选待办并自动写回的多面板工作台</strong>
    <br>
    <strong>Put multiple Joplin notes side by side on your desktop and stop switching back and forth — a multi-pane workspace for local Joplin with drag-and-drop splits and interactive preview checklists that write right back</strong>
  </p>
  <p>
    🌐 <a href="README.md"><strong>← 简体中文 README</strong></a> &nbsp;|&nbsp; <strong>English</strong>
  </p>
  <p>
    <a href="https://github.com/RickoNoNo3/joplin-pane/releases/latest"><strong>Download Latest Release (GitHub Releases)</strong></a>
    <br>
    <sub>Windows x64 (<code>.exe</code>) · macOS Apple Silicon (<code>arm64.dmg</code>) · macOS Intel (<code>x64.dmg</code>) · Linux x86_64 (<code>.AppImage</code>)</sub>
  </p>
</div>

<p align="center">
  <img src="docs/images/workspace.png" alt="JoplinPanes multi-pane workspace" width="100%">
</p>

**JoplinPanes** connects to your local Joplin instance, putting the reference notes, project docs, and daily to-dos you constantly switch between side by side in the same workspace:

- **Drag-and-drop splits**: Drag any tab to the top, bottom, left, or right edge of a pane to split it, or drop it in the center to group as tabs. Moving or closing the last tab automatically collapses empty panes (removing a note from the workspace leaves your original Joplin note untouched).
- **Interactive checklists in preview**: Check off to-dos and radio options directly in reading view without switching to the Markdown source — changes write back to Joplin automatically. Toggle between preview and edit at any time, with support for internal note links and image attachments.
- **Built for desktop workflows**: Light and dark themes, compact floating toolbar, always-on-top window pin, system tray minimize, and multi-language UI.

<p align="center">
  <img src="docs/images/split-zones.svg" alt="Drag-and-drop split zones and irregular grid layout" width="100%">
</p>

## Installation & Launch

### npm Global Install

With Node.js (`>= 22.12.0`) installed, install globally with a single command, then run `joplin-panes` to launch (downloads the Electron runtime on first launch):

```sh
npm install -g joplin-panes
joplin-panes
```

### Desktop Installers (Binary)

Download the installer for your platform from [GitHub Releases (Latest)](https://github.com/RickoNoNo3/joplin-pane/releases/latest):

- **Windows x64**: Download `*-win-x64.exe` and double-click to install.
- **macOS**: Choose `*-mac-arm64.dmg` for Apple Silicon (M-series) or `*-mac-x64.dmg` for Intel, then drag into `Applications`.
- **Linux x86_64**: Download `*-linux-x86_64.AppImage`, make it executable (`chmod +x`), and run directly.

> Note: Windows builds are not code-signed and macOS builds are not notarized by Apple.

## Connect to Joplin in 30 Seconds

<p align="center">
  <img src="docs/images/settings-dark.png" alt="JoplinPanes settings dialog" width="580">
</p>

1. **Enable Web Clipper**: In Joplin Desktop, open **Tools / Options → Web Clipper**, enable the Web Clipper service, and copy the **Authorization token**.
2. **Paste the Token**: Click the **Gear (Settings)** icon in the top-right corner of JoplinPanes, paste your **API token** (default URL: `http://127.0.0.1:41184`), and save.
3. **Open Notes & Split Panes**: Click **`＋`** in the top-right corner to search or pick notes from the notebook tree, then drag tabs to split your workspace.
