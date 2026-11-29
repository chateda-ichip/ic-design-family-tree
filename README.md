<div align="center">

<a href="https://chateda-ichip.github.io/ic-design-family-tree/">
  <img src="docs/readme-banner.svg" alt="IC Design Family Tree · 全球集成电路设计学术族谱 — Trace ideas. Connect generations." width="100%">
</a>

# IC Design Family Tree

**每一代电路创新背后，都有值得被记录的学术传承。**

An open, evidence-linked academic genealogy of integrated-circuit design.<br>
Built by **ChatEDA**, for the research community.

[![Validate and test](https://github.com/chateda-ichip/ic-design-family-tree/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/chateda-ichip/ic-design-family-tree/actions/workflows/ci.yml)
[![Publish website](https://github.com/chateda-ichip/ic-design-family-tree/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/chateda-ichip/ic-design-family-tree/actions/workflows/pages.yml)
[![Code license: MIT](https://img.shields.io/badge/code-MIT-5eead4?labelColor=111c2e)](LICENSE)

### [进入学术族谱 · Explore the atlas ↗](https://chateda-ichip.github.io/ic-design-family-tree/)

[项目亮点](#explore) · [快速开始](#quickstart) · [参与共建](#contribute) · [开发文档](#docs) · [部署指南](docs/DEPLOYMENT.md)

</div>

---

<a id="explore"></a>

## 从一个名字，探索一段学术脉络

谁与谁有已记录的博士培养关系？一个研究群体如何跨越机构与代际？哪些关系有明确导师证据，哪些仍需进一步核验？

**IC Design Family Tree** 将集成电路设计领域的学者、培养关系与公开来源连接起来，让学术脉络可以被探索，也可以被追溯、讨论和修正。

当前 **v1.0.0-rc1** 收录 **1,042 位学者、1,017 条已记录关系、152 项来源条目**。这是持续整理中的研究数据集，而不是领域普查或学术排名。

| 探索方式 | 你可以做什么 |
| :--- | :--- |
| **交互式学术族谱** | 在 Placement、Radial、Tree 与 Groups 视图之间切换，缩放、拖拽并聚焦一位学者。 |
| **可区分的关系证据** | 区分已记录的博士导师关系与博士校友名录关系；切换证据范围，不把名录等同于正式指导。 |
| **双语学者检索** | 使用中英文姓名或机构查找学者，浏览研究者目录与学术分支索引。 |
| **研究图谱与来源** | 查看博士年代、机构路径与资料完整度，回到公开来源了解记录依据。 |
| **分享与导出** | 复制稳定的学者链接，导出 SVG 图谱、研究数据 JSON 或博士年代 CSV。 |
| **社区协作** | 提交单条资料更正，或在浏览器中准备 CSV 批量提案，交由维护者审核。 |

### 为探索而构建，也为可追溯而设计

- **无需注册** — 访问网站即可探索；应用不需要账号、追踪脚本或远程数据服务。
- **可以离线打开** — 数据、样式、脚本与全局预计算布局打包在一个 HTML 文件中；访问外部证据链接仍需联网。
- **不替你下结论** — 未知字段留空，待核验记录单独保留；来源日期不等于已完成独立交叉核验。
- **向社区开放** — 代码、记录来源与贡献流程可查看，欢迎基于证据的补充与纠错。

> [!IMPORTANT]
> **关系的证据，比连线本身更重要。** 实线表示已记录的博士导师关系，虚线表示博士校友名录支持的关系，不能据此直接认定正式导师。历史资料的独立交叉核验仍不完整；没有记录，也不代表关系不存在。

<a id="quickstart"></a>

## Quick start · 本地运行

**环境要求：** Python **3.10+**、Node.js **20+**（推荐 **22**）。应用本身无需 `npm install`、数据库或 API 密钥。

```sh
git clone https://github.com/chateda-ichip/ic-design-family-tree.git
cd ic-design-family-tree

# 校验数据并构建独立网页
python3 build.py

# 启动本地预览
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

打开 **http://127.0.0.1:8000/**，也可以直接用浏览器打开 `dist/index.html`。

构建时由 Node.js 离线计算全局布局与布线，访客浏览器不需要重新执行完整的全局优化。**请修改源文件，不要编辑生成的 HTML。**

<details>
<summary><strong>质量检查 · 数据、几何与浏览器回归测试</strong></summary>

```sh
python3 build.py --validate-only
python3 scripts/audit_release.py --tracked
python3 -m unittest discover -s tests -p 'test_release_privacy.py'
python3 -m unittest discover -s tests -p 'test_data.py'
python3 -m unittest discover -s tests -p 'test_contribution.py'
node --test tests/*.test.js

# 浏览器端交互回归（先完成构建）
python3 -m pip install -r requirements-dev.txt
python3 -m playwright install chromium
python3 tests/test_browser.py

# 可选：固定坐标的历史路由器对比与稳定插入基准
node scripts/benchmark-v09.js ../benchmark-current.json
```

可用 `CHROMIUM_PATH=/path/to/chromium` 指定已有浏览器。基准结果见 [V0.9 benchmark](docs/benchmark-v09.json)、[GPE 2.0](docs/GPE_V09.md) 与 [V0.8 benchmark](docs/benchmark-v08.json)。

</details>

<a id="contribute"></a>

## Build it together · 一起补全这张学术地图

不必会写代码，也可以参与。**一条可靠的来源，一次准确的纠错，都能让记录更完整。**

| 我想参与… | 从这里开始 |
| :--- | :--- |
| **补充资料 / 更正关系** | [提交学术资料](https://github.com/chateda-ichip/ic-design-family-tree/issues/new?template=academic-data.yml)，附上学者身份、公开证据链接、准确定位与拟更正内容。 |
| **批量整理数据** | 打开网站的 **Contribute data**，下载 CSV 模板、进行结构检查并生成 JSON 提案，再提交审核。 |
| **开发 / 修复问题** | 阅读 [贡献指南](CONTRIBUTING.md)，创建分支、补充测试并发起 PR。 |
| **反馈体验问题** | [报告 Bug](https://github.com/chateda-ichip/ic-design-family-tree/issues/new?template=bug.yml)，提供复现步骤、浏览器与预期结果。 |

结构检查通过 **≠** 学术事实已经核实。数据不会从浏览器自动写入数据库，贡献也不会自动变成已确认的关系。请勿提交肖像、私人联系方式、非公开记录或未经授权转载的文字与图片。

<a id="docs"></a>

## Under the hood · 开发与文档

**原生 JavaScript + SVG · Python 数据校验与构建 · Node.js 离线布局 · GitHub Actions / Pages**

| 文档 | 内容 |
| :--- | :--- |
| [贡献指南](CONTRIBUTING.md) | 提交资料、代码协作与审核规则 |
| [数据模型](docs/DATA_MODEL.md) | 学者、关系、来源与字段级证据 |
| [布局引擎](docs/PLACEMENT.md) · [GPE 2.0](docs/GPE_V09.md) | 放置、布线与稳定增量布局 |
| [部署指南](docs/DEPLOYMENT.md) | GitHub 托管、手动发布与回退 |
| [RC1 验收清单](docs/RELEASE_RC1.md) · [数据审计](docs/rc1-audit.json) | 当前已完成项与已知限制 |
| [发布安全规范](docs/RELEASE_HYGIENE.md) | 源码范围、凭据检查与隐私边界 |
| [更新记录](CHANGELOG.md) | 版本演进 |

<details>
<summary><strong>Code map · 从哪里开始改代码？</strong></summary>

| 路径 | 职责 |
| :--- | :--- |
| `src/page.html`, `src/styles.css` | 页面结构与视觉样式 |
| `src/state.js`, `src/bootstrap.js` | 共享数据索引、翻译、状态与初始化 |
| `src/placement.js` | 无 DOM、无依赖的图放置引擎 |
| `src/routing.js`, `src/routing-v2.js` | 基线与拥塞感知布线 |
| `src/incremental.js`, `data/layout-anchor.json` | 稳定全局坐标与局部插入 |
| `src/clusters.js`, `src/group-view.js` | 图分组与可展开群组视图 |
| `src/graph.js`, `src/legacy-layout.js` | 图谱渲染、布局、视口与交互 |
| `src/directory.js`, `src/atlas.js` | 学者详情、搜索、索引与研究统计 |
| `src/contribution.js`, `scripts/prepare_contribution.py` | 本地批量提案与独立 CLI 检查 |
| `src/release.js` | 证据筛选、稳定链接与数据导出 |
| `data/` | 规范数据：学者、关系、来源与字段级事实 |
| `research/` | 待核验记录与审核历史；不自动发布为图谱关系 |
| `scripts/dataset.py`, `build.py` | 数据校验与可复现构建 |
| `tests/` | 数据、几何、隐私与浏览器回归测试 |

</details>

### Publication · 代码更新与网站发布分开控制

网站已部署至 **[chateda-ichip.github.io/ic-design-family-tree](https://chateda-ichip.github.io/ic-design-family-tree/)**。

推送 `main` 或提交 PR 会运行 CI；**不会自动更新线上网站**。准备发布时，在 **Actions → Publish website → Run workflow** 选择 `main`，全部检查通过后部署。详细步骤见 [部署指南](docs/DEPLOYMENT.md)。

学者链接使用 `#scholar=<stable-id>&evidence=strict` 形式，支持直接打开对应资料。源码与生成的网站分开管理：`dist/`、凭据、本机配置、截图与缓存不提交；暂存修改后请运行 `python3 scripts/audit_release.py --staged`。

## Credits & rights · 致谢与权利说明

灵感来自 Wei Li 的 [EDA Family Tree](https://wadmes.github.io/eda-family-tree/) 与 EDA 布局思想。本项目的放置、布线实现为独立编写；历史资料和来源链接延续自项目早期版本，**不代表全部已被独立核验**。

原创软件采用 **[MIT License](LICENSE)**。第三方来源及研究数据的权利边界见 **[DATA_NOTICE.md](DATA_NOTICE.md)**；软件许可证不自动覆盖第三方资料，也不表示数据已整体采用开放数据许可证。

---

<div align="center">

**Trace ideas. Connect generations.**<br>
记录知识如何传承，也让记录本身经得起追溯。

[探索族谱 ↗](https://chateda-ichip.github.io/ic-design-family-tree/) · [参与共建](CONTRIBUTING.md) · [提出更正](https://github.com/chateda-ichip/ic-design-family-tree/issues/new/choose)

<sub>Curated by ChatEDA · Built in the open.</sub>

</div>
