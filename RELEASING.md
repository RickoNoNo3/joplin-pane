# 版本与发布指南（Maintainer Guide）

## 单一版本来源

`package.json` 中的 `version` 字段是全仓库唯一的版本来源：

- **应用内显示**：设置界面展示的软件版本号直接读取自 `package.json`。
- **桌面安装包文件名**：`electron-builder` 按 `${productName}-${version}-${os}-${arch}.${ext}` 自动拼装版本。
- **npm 归档包**：`npm run package:npm` 自动从 `package.json` 与 `package-lock.json` 提取版本生成 `dist/joplin-panes.tgz`。

---

## 标准发版流程

### 1. 升级版本号

使用 `version:bump` 同步更新 `package.json` 和 `package-lock.json`（不会自动生成 Git 提交或标签）：

```sh
npm run version:bump -- patch   # 或 minor / major / 精确版本号（如 1.2.0）
```

随时可运行以下命令校验 `package.json` 与 `package-lock.json` 版本是否一致：

```sh
npm run version:check
```

### 2. 提交并创建版本标签

先提交版本变更（保持工作区干净），再基于当前 `HEAD` 创建本地 `v<version>` 轻量标签：

```sh
git add package.json package-lock.json
git commit -m "chore(release): v$(node -p "require('./package.json').version")"
npm run version:tag
```

### 3. 推送并触发 CI 构建

显式推送 `main` 分支与刚创建的版本标签：

```sh
git push origin main "v$(node -p "require('./package.json').version")"
```

推送 `v*` 标签会触发 `.github/workflows/release.yml`：自动执行 `npm run version:check`、运行测试、构建 Windows / macOS / Linux 安装包与 `joplin-panes.tgz`、生成 `SHA256SUMS.txt`，并创建待审核的 **GitHub Release 草稿（Draft）**。

### 4. 核对并公开 Release

1. 打开仓库的 [GitHub Releases](https://github.com/RickoNoNo3/joplin-pane/releases) 页面，检查草稿中的各平台产物与发布说明。
2. 确认无误后点击 **Publish release** 正式公开（`releases/latest` 与 `releases/latest/download/joplin-panes.tgz` 随之生效）。

---

## 手动发布到 npm（可选）

如需将版本同步发布至 npm 官方注册表，可在本地构建归档包并登录 npm 后手动发布：

```sh
npm run package:npm
npm publish dist/joplin-panes.tgz
```
