# GitHub 托管与 Pages 部署

- 源码仓库：<https://github.com/chateda-ichip/ic-design-family-tree>
- 预期网站地址：<https://chateda-ichip.github.io/ic-design-family-tree/>
- 生产分支：`main`
- 发布工作流：`.github/workflows/pages.yml`（GitHub 中显示为 **Publish website**）

网站是静态单页，构建时将数据、样式、脚本和布局嵌入 `dist/index.html`。无需后台服务、数据库、API 密钥或 npm 依赖。仅 `dist/` 会部署到 Pages；生成文件不提交到 Git。

## 首次设置

1. 将审核后的源码推送到仓库的 `main` 分支。
2. 打开仓库 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。不需要创建 `gh-pages` 分支，也不需要选择 `/docs` 目录。
3. 检查 **Actions → Validate and test**，确认当前提交的测试通过。
4. 打开 **Actions → Publish website → Run workflow**，选择 `main` 并运行。
5. 等待 `build` 和 `deploy` 都成功，再打开上述网站地址。部署结果也会显示在工作流摘要和仓库的 **Deployments** 中。

发布工作流会重新执行源码发布检查、数据校验、Python / JavaScript 单元测试和 Chromium 浏览器回归测试。检查失败时不会部署新版本；应查看失败步骤的日志后修复，不要跳过检查。

GitHub Pages 对私有仓库的支持取决于账号套餐；本项目使用公开仓库即可部署。公开仓库中的源码、研究数据、待核验记录和 Git 历史均可被他人访问，Pages 网站也对外公开。

## 日常修改与上线

本机需要 Python 3.10+、Node.js 20+（推荐 22）。按项目 README 安装浏览器测试依赖。

```sh
# 修改 src/、data/ 或其他源文件后验证
python3 build.py
python3 -m unittest discover -s tests -p 'test_release_privacy.py'
python3 -m unittest discover -s tests -p 'test_data.py'
python3 -m unittest discover -s tests -p 'test_contribution.py'
node --test tests/*.test.js

# 只暂存本次需要提交且已经审核的源文件
# 将下面的路径替换为本次实际修改的文件
git add src/example.js
python3 scripts/audit_release.py --staged
git diff --cached --stat
git commit -m "fix: describe the change"
git push origin main
```

不要提交 `dist/`、令牌、`.env`、本机配置或截图。多人协作时建议通过分支和 PR 合并到 `main`，并启用分支保护。

**推送代码只运行 CI，不会自动更新线上网站。** 要上线时，再手动运行 **Publish website**。这样可以在 GitHub 上保存调试中的代码，而不立即替换当前线上版本。工作流只允许发布 `main`。

如果已安装并登录 GitHub CLI，也可以使用：

```sh
# 首次登录（在自己的终端交互完成，不要把令牌写入仓库）
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git

# 触发发布
gh workflow run pages.yml --repo chateda-ichip/ic-design-family-tree --ref main

# 查询结果
gh run list --repo chateda-ichip/ic-design-family-tree --workflow pages.yml
```

## 本地预览

```sh
python3 build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
# 浏览器打开 http://127.0.0.1:8000/
```

构建产物也可以直接用浏览器打开。页面使用 hash 形式的学者永久链接，适用于 GitHub Pages 项目子路径，无需配置服务器路由重写。

## 排查部署问题

- **没有发布任务 / 网站没有更新**：推送不会触发发布；手动运行 **Publish website** 并确认选择了 `main`。
- **Pages 设置或部署权限报错**：检查 Source 是否为 GitHub Actions，仓库或组织是否允许 GitHub Actions，以及 `github-pages` 环境是否要求额外批准。
- **测试失败**：在 Actions 中展开失败步骤；修复后提交并重新运行发布。浏览器测试需要安装 `requirements-dev.txt` 和 Playwright Chromium，工作流已自动安装。
- **首次打开返回 404**：先确认 `deploy` 成功，并访问完整项目地址 `/ic-design-family-tree/`。成功部署后可能需要等待片刻才能访问。
- **回退网站版本**：通过 PR 或 `git revert` 撤销有问题的提交，待 CI 通过后再次运行发布工作流。不要通过强制推送重写公共历史。
