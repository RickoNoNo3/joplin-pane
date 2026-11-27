<div align="center">
  <img src="assets/icon.png" alt="JoplinPanes Icon" width="76" height="76">
  <h1>JoplinPanes</h1>
  <p><strong>你的笔记，按你的方式展开 —— 基于 Joplin Data API 的多面板桌面 Markdown 工作台</strong></p>
</div>

---

在 Joplin 桌面端里处理复杂事项时，一次只能聚焦单篇笔记：当你一边对照文献与项目记录、一边勾选今日待办或比对多份设计稿时，频繁在笔记本和搜索结果之间来回切换会不断打断思路。

**JoplinPanes** 通过连接本地 Joplin 的 Web Clipper Data API，把你的笔记变成可自由拆分、合并与调比例的**多面板桌面工作台**：

- **拖拽分栏，构建不规则网格**：拖动标签页即可向任意面板的上、下、左、右局部拆分，或合并为多标签页，移走最后一个标签自动折叠空面板。
- **渲染视图直接交互**：无需切回源码，直接在预览模式下勾选 Markdown 任务列表（`- [ ]` / `- [x]`）、HTML 复选框（`checkbox`）与同组单选按钮（`radio`），改动精准写回对应 Markdown 原文。
- **三种空间密度与悬浮工具栏**：支持宽松、紧凑、超紧凑（80% 全局缩放）三种密度；紧凑与超紧凑模式自动隐藏顶部标题栏，将操作收敛为可自由拖拽的悬浮工具栏。
- **面板级 Shadow DOM 样式隔离**：每篇笔记在独立 Shadow DOM 中渲染，经 `DOMPurify` 清理后依然支持笔记内联 `<style>` 与 Flex / Grid 排版，面板之间互不串染。
- **实时落盘与上传前比对保护**：每次修改立即保存至本地配置目录；每秒上传前先读取 Joplin 当前正文比对基线，若远端已被改动则保留本地草稿并跳过该条，手动对照使两份正文一致后即可恢复同步；定时自动拉取在检测到最近 10 秒内有本地编辑时自动跳过。

<p align="center">
  <img src="docs/images/workspace.png" alt="JoplinPanes 四面板工作台实拍（合成测试样例）" width="100%">
</p>

---

## 获取与运行

> **发行状态说明**：公开仓库 [`RickoNoNo3/joplin-pane`](https://github.com/RickoNoNo3/joplin-pane) 目前尚未公开正式 Release 下载。仓库的发布工作流（`.github/workflows/release.yml`）已配置自动构建 Linux x64 `AppImage`、Windows x64 NSIS `.exe`、macOS `arm64` / `x64` `.dmg`、npm 归档包 `joplin-panes.tgz` 及 `SHA256SUMS.txt`，并在推送版本标签时创建**待审核的 GitHub Release 草稿（Draft）**。目前未配置代码签名证书，也尚未进行 Windows 与 macOS 实机人工验证。

### 1. 桌面安装包（面向普通用户 · 待 GitHub Release 公开后可用）

Release 公开后，可根据操作系统下载对应安装包按以下方式打开：

- **Windows x64（`JoplinPanes-<版本>-win-x64.exe`）**  
  双击运行 NSIS 安装程序，完成安装后从开始菜单或桌面快捷方式启动 `JoplinPanes`。
- **Linux x64（`JoplinPanes-<版本>-linux-x64.AppImage`）**  
  单文件镜像无需安装，赋予可执行权限后直接启动：
  ```sh
  chmod +x JoplinPanes-*-linux-x64.AppImage
  ./JoplinPanes-*-linux-x64.AppImage
  ```
- **macOS Apple Silicon / Intel（`JoplinPanes-<版本>-mac-arm64.dmg` / `JoplinPanes-<版本>-mac-x64.dmg`）**  
  Apple Silicon（M 系列芯片）选择 `arm64`，Intel 芯片选择 `x64`。双击打开 `.dmg` 磁盘映像，将 `JoplinPanes.app` 拖入 `Applications`（应用程序）文件夹后启动。

### 2. 从 GitHub Release 一行命令全局安装（面向已有 Node.js 环境的用户 · 待 Release 公开后可用）

本机需安装 **Node.js 22.12.0** 或更高版本。待 GitHub Release 公开 `joplin-panes.tgz` 后，可执行一条 `npm install -g` 命令完成全局安装，再运行 `joplin-panes` 启动（依赖的 `electron@45.3.3` 在安装阶段无需 `--allow-scripts`，首次启动 `joplin-panes` 时会联网下载对应平台的 Electron 运行时）：

```sh
npm install -g https://github.com/RickoNoNo3/joplin-pane/releases/latest/download/joplin-panes.tgz
joplin-panes
```

### 3. 从源码运行或本地打包（面向开发者）

开发环境需要 **Node.js 22.12.0** 或更高版本（首次运行 `npm start` 时，`electron@45.3.3` 会联网下载其平台运行时）：

```sh
git clone https://github.com/RickoNoNo3/joplin-pane.git
cd joplin-pane
npm ci
npm start
```

- **快捷启动脚本**：Linux 与 macOS 可直接运行 `./start.sh`（若存在本地构建目录 `dist/linux-unpacked/joplin-panes`，脚本会直接启动该可执行程序，无需经过 Node.js）；Windows 可运行 `start.cmd`。
- **本地打包命令**：
  - `npm run package`：生成当前平台的未打包应用目录（`electron-builder --dir`）。
  - `npm run package:release`：构建当前平台的桌面发行安装包（`electron-builder --publish never`）。
  - `npm run package:npm`：构建供 `npm install -g` 使用的 `dist/joplin-panes.tgz` 归档包。

---

## 30 秒连接你的 Joplin

<p align="center">
  <img src="docs/images/settings-dark.png" alt="JoplinPanes 暗黑模式设置界面（合成测试样例）" width="680">
</p>

1. **开启 Joplin Web Clipper 服务**  
   打开 Joplin 桌面端，进入 **工具 (Tools) / 设置 (Options) → Web Clipper**，启用 Web Clipper 服务，并复制页面中显示的 **授权 Token**。
2. **填入 API 地址与 Token**  
   点击 JoplinPanes 右上角的 **设置（齿轮图标）**，确认 **Joplin Data API 地址**（默认为 `http://127.0.0.1:41184`），粘贴刚才复制的 **API token**，点击 **保存设置**。
3. **打开笔记并展开工作台**  
   点击右上角 **`＋`（打开笔记）**：
   - 左侧**笔记本索引树**默认折叠，按需展开加载对应目录笔记；
   - 顶部搜索框支持 **Joplin 综合搜索语法** 与 **完整 32 位 Note ID** 精确直达；
   - 点击笔记右侧的 `☆ / ★` 可加入或移出本地**收藏夹**。  
   选中的笔记会加入左上第一个面板；如果该笔记已在工作台中打开，则直接激活对应标签页。

---

## 核心功能详解

### 1. 拖拽分栏、不规则网格与自适应标签栏

<p align="center">
  <img src="docs/images/split-zones.svg" alt="拖拽分栏热区、局部递归网格与自适应标签栏示意图" width="100%">
</p>

- **五向拖拽热区**：按住任意标签页的**标题文字**或其右侧的**留白区域**即可拖动：
  - **面板四周 24% 边缘区域**：向对应方向（上 / 下 / 左 / 右）局部拆分面板。拆分仅替换当前目标面板格，支持递归构建任意不规则网格，不会打乱相邻分栏。
  - **面板中央区域**：将标签合并到目标面板的标签栏末尾。
  - **标签栏特定标签上**：在同一面板或跨面板间调整标签排列顺序。
- **空面板自动折叠**：移走或关闭某个面板的最后一个标签时，空置面板会自动折叠回收；**关闭标签仅将其移出工作台，Joplin 中的原笔记会完好保留**。
- **平滑比例调节**：拖动分栏之间的分隔线可在 `10%–90%` 范围内无级调整比例（达到尺寸边界时保持拖拽捕获不脱手，鼠标返回有效范围后继续跟随，松开即保存）；也可聚焦分隔线后使用键盘方向键按 `3%` 步进微调。主窗口缩放时按各层树比例分摊空间。
- **双态自适应标签栏**：当面板宽度充裕时，标签页按标题内容自然延展并在右侧留出底板空白；一旦任意标签需要压缩，该面板内的全部标签会自动切换为**等宽均分**并显示省略号。

---

### 2. 渲染态直接勾选与 Shadow DOM 样式隔离

点击每个标签右侧的 **铅笔 / 预览（眼睛）** 按钮，可随时为该笔记切换 **编辑模式** 与 **渲染模式**。

在**渲染模式**下，你无需进入编辑器即可直接操作任务项与表单选择控件，每次点击只会精准更新对应控件在 Markdown 源码中的状态，并保持当前阅读滚动位置：

```markdown
- [ ] 待办事项
- [x] 已完成事项

<input type="radio" name="priority" value="high" checked> 高
<input type="radio" name="priority" value="low"> 低
<input type="checkbox" checked> 已核对附件
```

- **紧凑列表排版**：Markdown 任务列表（`- [ ]` / `- [x]`）自动隐藏列表圆点，顶层复选框与正文左边缘对齐；普通列表保留项目符号，普通列表与嵌套任务每级采用紧凑的 `1.5em` 缩进。
- **同组单选联动**：具有相同 `name` 属性的 HTML `<input type="radio">` 在当前笔记面板内自动归为同组，点击某一项会自动更新组内其余单选框源码中的 `checked` 属性。
- **独立 Shadow DOM 隔离**：每个笔记视图挂载在独立的 Shadow DOM 中，HTML 经 `DOMPurify` 清理危险标签与属性后，完整支持笔记自带的 `<style>` 标签、行内样式以及 `flex` / `grid` 布局，且所有自定义样式严格限定在当前面板内。
- **附件与内链直通**：自动通过 Data API 加载笔记中的 Joplin 附件图片（`:/<32位资源ID>`）；点击指向其他 Joplin 笔记的内部链接（`:/<32位笔记ID>`）会直接在工作台中打开或激活目标笔记，点击 `#锚点` 在当前面板内平滑定位，外部 `http/https/mailto` 链接则交由系统默认程序打开。
- **原生右键菜单收敛**：文本输入框与 Markdown 编辑器提供「撤销、重做、剪切、复制、粘贴、全选」右键菜单；Markdown 渲染预览区提供「复制、全选」右键菜单；其余界面区域不弹出无关右键菜单。

---

### 3. 外观配色、三种布局密度与可拖拽悬浮工具栏

在设置窗口中，外观与布局密度通过圆角分段按钮组实时切换并立即生效：

| 维度 | 可选项 | 行为与视觉特征 |
| :--- | :--- | :--- |
| **外观配色** | **跟随系统** / **明亮** / **暗黑** | 跟随系统时随操作系统亮暗切换实时响应；主窗口、设置与选笔记窗口保持统一配色。窗口创建时即写入对应主题背景色，并在原生首帧与页面内容同时就绪后才显示窗口，避免白屏闪烁。 |
| **宽松密度** | `宽松 (Comfortable)` | **100% 页面缩放**。显示顶部应用标题栏与标语，使用常规页边距、面板间距与标签栏高度，工具栏固定在右上角。 |
| **紧凑密度** | `紧凑 (Compact)` | **100% 页面缩放**。隐藏顶部应用标题栏，大幅收窄面板外边距、分隔线宽度、标签高度与正文内边距；工具栏变为**固定悬浮工具栏**。 |
| **超紧凑密度** | `超紧凑 (Ultra compact)` | 沿用紧凑模式的无标题栏与悬浮工具栏布局，同时将主窗口与所有模态对话框的页面缩放设为 **80%**，适合小尺寸屏幕或高密度多栏同屏。 |

- **悬浮工具栏操控（紧凑 / 超紧凑模式）**：通过工具栏左侧的六点控制柄可任意拖动位置，坐标自动保存；窗口缩小时自动约束在可见范围内。控制柄获得焦点时，支持使用键盘 `↑` `↓` `←` `→` 方向键移动（每次 `8px`，按住 `Shift` 键加速至每次 `24px`）。

---

### 4. 11 种界面语言与多语种正文混排

- **内置语言目录**：默认**跟随系统**（按系统语言偏好顺序匹配地区代码，未匹配时回退至英语），也可在设置中手动选择：  
  `English` · `中文` · `日本語` · `한국어` · `Kiswahili` · `Русский` · `Deutsch` · `Français` · `Tiếng Việt` · `ภาษาไทย` · `العربية`
- **即选即生效**：切换语言后立即应用于主窗口、设置窗口、选笔记窗口、状态提示、错误信息、系统托盘菜单及原生右键菜单，且**不会丢失设置窗口中尚未保存的输入草稿和列表多选状态**。
- **混排文本方向自适应**：应用界面框架固定使用从左到右（LTR）布局，而笔记渲染视图与 Markdown 编辑器均根据内容自动判定文本方向（`dir="auto"` / `unicode-bidi: plaintext`），原生支持阿拉伯语（RTL）及多语种混合排版；代码块（`<pre>`）始终保持从左到右（LTR）显示。

---

### 5. 数据同步与本地存储机制

<p align="center">
  <img src="docs/images/sync-flow.svg" alt="JoplinPanes 本地存储与 Data API 同步流程示意图" width="100%">
</p>

- **本地实时落盘 + 每秒上传前比对**：
  - 在编辑器或渲染控件中产生本地修改时，应用会记录修改前正文的 SHA-256 基线摘要（`baseHash`），并立即将草稿写入本地配置文件。
  - 后台每秒扫描待同步草稿，上传前先向 Joplin 请求当前正文（`GET /notes/:id?fields=body`）并与本地草稿和基线比较：
    1. **远端未改动**：若 Joplin 中的正文与本地基线一致，执行 `PUT /notes/:id` 上传更新；
    2. **正文已一致**：若 Joplin 中的正文已与本地草稿完全相同，直接清除待上传标记并解除冲突状态；
    3. **冲突保留草稿并跳过**：若 Joplin 中的正文既不同于本地草稿、也不同于本地基线（或旧草稿缺少基线），则**保留本地草稿并跳过该条笔记的上传**（其余笔记继续正常同步），同时在同步状态中提示对比两份内容。
  - **手动对照解除**：当出现上述冲突提示时，只需对照 Joplin 与 JoplinPanes 中的两份内容，手动修改使两边正文完全一致，即可自动解除该条冲突并恢复后续同步。
  - **并发编辑注意**：Joplin Data API 不提供原子条件写入（Compare-And-Swap），上传前检查与写入并非原子操作，日常使用时**仍应避免在 Joplin 与 JoplinPanes 两端同时编辑同一篇笔记**。若 Joplin 未启动或网络异常，本地草稿会完整保留并在后续每秒轮询中自动重试。
- **定时拉取与 10 秒防覆盖礼让**：开启「自动同步（定时拉取）」后，应用按设定的分钟间隔（最小 1 分钟）从 Joplin 拉取当前已打开笔记的最新内容。**当最近 10 秒内发生过本地修改时，定时拉取会自动跳过**；处于待上传状态（`dirty`）的笔记始终保持本地草稿，不会被自动拉取或手动同步覆盖。
- **手动立即同步**：点击工具栏同步图标或托盘菜单中的「立即同步」，会先尝试上传待提交修改，确认无上传错误后再拉取已打开且无待上传草稿的笔记。同步按钮的悬停提示会实时显示待上传笔记数量、版本不一致提示、连接错误或同步状态。
- **配置目录与存储结构**：
  - **Windows**：`%USERPROFILE%\AppData\LocalLow\JoplinPanes\`
  - **Linux / macOS**：`~/.config/JoplinPanes/`
  - 配置文件为 `settings.json`，采用临时文件原子替换方式写入（Unix 文件权限 `0600`），保存连接设置、收藏夹、已打开笔记正文缓存、窗口坐标与尺寸、最大化状态、分栏布局树、标签编辑/渲染模式、语言、外观、密度及悬浮工具栏位置。Electron 会话数据保存在同一目录下的 `session/` 中。
  - **旧版配置自动迁移**：若首次启动时默认 `JoplinPanes` 配置目录尚未创建，而同级目录存在 `JoplinTasks` 配置目录，应用会自动将其完整迁移至 `JoplinPanes`，保留所有笔记草稿、布局与会话数据。

---

### 6. 窗口自适应、键盘操作与系统集成

- **多显示器边界与小屏适配**：
  - 默认逻辑像素尺寸：主窗口 `1200×800`（常规最小 `520×350`）、设置窗口 `700×720`（常规最小 `500×450`）、打开笔记窗口 `850×720`（常规最小 `500×450`）。
  - 创建或恢复窗口、移除外接显示器或工作区分辨率变化时，所有打开的窗口都会以所在显示器的可用工作区为边界（四周留出 `24px` 逻辑像素以容纳原生窗口装饰和显示缩放）自动修正尺寸、位置与最小尺寸。
  - 当选笔记窗口宽度收窄（`≤ 540px`）时，笔记本目录树与搜索结果会自动从左右分栏切换为上下排列。
- **标签列表多选与快捷键关闭**：
  - 设置窗口底部的「当前显示的标签页」列表与选笔记结果中的长标题均支持自动换行。
  - 在设置标签列表中，支持鼠标结合 `Ctrl` / `Shift` 多选、方向键 `↑` `↓` / `Home` / `End` 移动焦点、`空格` 切换选中、`Ctrl/Cmd + A` 全选，以及按 `Delete` 键或点击 `－` 按钮一键关闭所有选中标签。
- **系统桌面集成**：设置中支持开启 **永在最前**、**关闭时最小化到托盘** 与 **开机启动**（Linux 通过 `~/.config/autostart/JoplinPanes.desktop` 注册，Windows 与 macOS 调用系统登录项接口）。

---

## 开发与自动化验证

开发时可通过环境变量 `JOPLINPANES_CONFIG` 指定独立的配置目录，避免影响日常使用的配置数据：

```sh
JOPLINPANES_CONFIG=/tmp/joplinpanes-dev npm start
```

仓库内置了完整的单元与端到端 UI 自动化测试套件（在 Linux 环境下使用隔离的临时配置目录、实际 Electron 窗口与模拟 Joplin Data API 服务进行验证）：

```sh
npm test                  # 核心布局模型、窗口边界计算、配置迁移与多语言解析单元测试
npm run test:ui           # Linux 实际窗口、模态对话框、分栏布局恢复、渲染控件交互与同步端到端测试
npm run test:appearance   # 分段按钮、系统配色实时跟随、悬浮工具栏拖拽、密度恢复与 Shadow DOM 样式隔离测试
npm run test:resize       # 分隔线指针捕获、边界钳制、快速拖拽与比例持久化测试
npm run test:lists        # Markdown 任务列表对齐、普通列表符号、嵌套缩进与复选框写回测试
npm run test:windows      # 多分辨率/小屏幕工作区窗口尺寸、位置与最小尺寸自适应测试
npm run test:compact-menu # 超紧凑模式 80% 缩放恢复、全窗口缩放切换、预览文本选择与右键菜单测试
npm run test:tabs         # 三种密度下的标签自适应/等宽切换、底板留白与标题/空白区域拖拽排序测试
npm run test:identity     # 独立临时主目录下的应用标识、JoplinTasks 配置迁移与开机启动入口测试
npm run test:i18n         # 11 种语言切换、系统语言匹配、原生菜单、窄屏多密度排布、设置草稿保留与阿拉伯语 RTL 测试
```
