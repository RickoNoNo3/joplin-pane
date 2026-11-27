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

推送 `v*` 标签会触发 `.github/workflows/release.yml`：自动执行 `npm run version:check`、运行测试、构建 Windows / macOS / Linux 安装包与同一份 `joplin-panes.tgz`、生成 `SHA256SUMS.txt`，并上传至待审核的 **GitHub Release 草稿（Draft）**。

### 4. 核对并公开 Release（自动触发 npm 发布）

1. 打开仓库的 [GitHub Releases](https://github.com/RickoNoNo3/joplin-pane/releases) 页面，检查草稿中的各平台产物、`joplin-panes.tgz`、`SHA256SUMS.txt` 与发布说明。
2. 确认无误后点击 **Publish release** 公开正式版本（`releases/latest` 随之生效）。
3. 公开正式 Release 后会自动触发 `.github/workflows/npm-publish.yml`（勾选为 `prerelease` 的版本自动跳过）：工作流从该 Release 下载同一份 `joplin-panes.tgz` 与 `SHA256SUMS.txt`，校验版本标签、SHA-256 摘要及包内 `package.json` 元数据，随后通过 **npm Trusted Publishing（OIDC）** 自动执行 `npm publish ./release-assets/joplin-panes.tgz --access public --provenance`。

---

## npm Trusted Publishing 与手动发布说明

- **一次性 OIDC 绑定（无 Token 存储）**：`1.0.0` 首发版本通过本地手动发布建立 `joplin-panes` 包；后续在 npm 平台的 `joplin-panes` 包设置中一次性绑定 GitHub 仓库 `RickoNoNo3/joplin-pane` 与工作流文件 `npm-publish.yml`（绑定需维护者本人完成 2FA 验证）。发包全程依赖 GitHub OIDC，不在 GitHub 存储任何 npm token。
- **避免同版本重复发布**：常规发版直接由公开正式 GitHub Release 触发 Action 发布，切勿对同一版本同时执行本地手动 `npm publish` 与 Action 自动发布。

仅在特殊排障需绕过 Action 时，才在本地构建并手动发布：

```sh
npm run package:npm
npm publish dist/joplin-panes.tgz
```
