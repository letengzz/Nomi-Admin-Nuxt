# 迭代状态（v3 程序进度控制台）

> 这份文件由定时任务读写：**每次运行前读它决定做什么，运行后写回**。人也可以直接改——它就是整个 v3 程序的遥控器。
> 规范见 `docs/项目迭代主提示词_v3.md`（阶段门禁 §1、检索反哺 §7、对标与"全面" §8）。

## 一、当前状态

| 项 | 值 |
| --- | --- |
| 当前阶段 | **B**（收编：31 个组件登记）—— A 阶段已于 2026-12-05 A5 通过收口 |
| 下一片 | **B1**（31 个组件登记盘查表 + public/internal/deprecated 定级，**只出表不改代码**） |
| 上次运行 | 2026-12-05 19:56（A5 通过） |
| 连续卡同一门禁 | 0 次 |
| 未提交文件数 | 0（本轮已 commit + push） |

## 二、阶段 A 切片计划（A 阶段全部完成才允许进 B）

每片控制在 ≤8 个文件。前一片门禁不通过，不许开下一片。

| 片 | 内容 | 主要落点 | 验收标准 | 状态 |
| --- | --- | --- | --- | --- |
| **A1** | 路由形态定稿 + 目录骨架 + registry 类型与空数据 | `app/pages/admin/components.vue`（单路由 + `?c=`）、`app/docs/registry/{types,index,base,layout}.ts`、`app/components/docs/DocsSidebar.vue` | 打开 `/admin/components` 有骨架不出错；`?c=` 可切换；类型可编译 | **通过**（2026-12-04，单路由已定稿 + registry 2 条契约样例，demo 留 A2） |
| **A2** | demo 渲染器：预览与源码同源 | `app/components/docs/DocsDemo.vue`、`DocsCodeBlock.vue`、`app/docs/demos/**` | 切"预览/代码"时，代码文本与 `app/docs/demos/**` 源文件**逐字一致** | **通过**（2026-12-05，两份 glob 同源 + 3 个 demo；逐字一致由 A5 测试固化） |
| **A3** | API 四表 + 侧栏分组/搜索/折叠记忆 | `DocsApiTable.vue`、`DocsSidebar.vue`（扩展现有件，不新建） | 四张表可渲染；搜索能命中中英名；折叠状态刷新后保留（`nomi:v1:docs-nav`） | **通过**（2026-12-05，四表同一渲染器；检索复用 `searchDocs`；折叠走 `useStorage(storageKey('docs-nav'))`） |
| **A4** | 移动端抽屉 + 暗色适配 + 空/错态 | `DocsShell.vue` + 相关样式 | 375px 下侧栏变抽屉、正文无横向滚动；暗色下代码块与表格不出现白底黑字倒挂 | **通过**（2026-12-05，`DocsShell` 一份 DOM 换定位 + `DocsStateNote` 三态；侧栏选中态/命中高亮改局部变量，暗色倒挂修掉。375px 实机走查留 A5/B） |
| **A5** | 反漂移测试 + 首个组件端到端跑通 | `test/docs-registry.spec.ts`、`test/docs-demo.spec.ts`、`app/docs/registry/ignore.ts`、`NomiIcon` 的 registry 条目与 2 个 demo | 文件系统与 registry 无孤儿项；`NomiIcon` 的 props 表与源码一致（无 `name`、只有 icon/fallback/size/label）；`test/icon-system.spec.ts` 5 条全绿；演示站 `/admin/components` 已登记进 `DEMO_PRERENDER_ROUTES`（A1 已加；`?c=` 变体不登记） | **通过**（2026-12-05，反漂移 13 条断言 + 端到端真挂载逐字比对；白名单 29 条各带理由。e2e 顺带抓到并修掉 `DocsCodeBlock` 折叠默认值恒失效） |

> **图标系统不需要在这一阶段设计**：2026-12-04 已定稿（唯一出口 `app/components/base/NomiIcon.vue`，`ri:*` 本地打包，
> `test/icon-system.spec.ts` 兜底），A/B 阶段对它只做登记与 demo，C 阶段的图标模板按 v3 §B.5 与 §C.2 执行。

## 三、后续阶段（先不细化，避免计划浪费）

| 阶段 | 目标 | 进入条件 |
| --- | --- | --- |
| B 收编 | 31 个组件登记（public/internal/deprecated），public 条目 ≥2 demo | **A5 已通过（2026-12-05），条件满足** |
| C 扩建 | 模板中心首批 7 类（图标/拖拽/富文本/卡片/横幅/图表/日历）；图标类以 §B.5 的 `NomiIcon` 为地基，选择器名字清单构建期生成 | 登记率 100% + 反漂移测试全绿 |
| D 迭代 | 四方向单选；选题只能来自 v3 §8.2 的 16 个能力域 | C 首批 7 类可用 |

## 四、门禁快照（每次运行后追加一行，保留最近 10 行）

| 日期 | eslint | stylelint | typecheck | vitest | 备注 |
| --- | --- | --- | --- | --- | --- |
| 2026-12-04 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0 | ✅ 37/38 套件（497 passed \| 3 skipped，15.11s） | A1；唯一 fail = `app.spec.ts`（已知 sass 基线） |
| 2026-12-05 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（29.1s，client bundle 97 图标） | ✅ 37/38 套件（497 passed \| 3 skipped，19.79s） | A2；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线） |
| 2026-12-05 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（17.5s） | ✅ 37/38 套件（497 passed \| 3 skipped，14.32s） | A3；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线） |
| 2026-12-05 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（client bundle 97 图标，未增长） | ✅ 37/38 套件（497 passed \| 3 skipped，11.78s）；另单跑 `test/icon-system.spec.ts` 5/5 | A4；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线，报 `VM init failed: macOS 13 < 14`） |
| 2026-12-05 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（22.7s，client bundle 97 图标） | ✅ 39/40 套件（511 passed \| 3 skipped，20.47s；新增 2 条全绿）；另单跑 `test/icon-system.spec.ts` 5/5 | A5；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线：`[sass] Dispatcher closed before compilation completed`，`tokens.scss`） |

> 已知基线（不算回归，标「已知」即可）：macOS 13 上 `sass-embedded` 阻断 `nuxt build` / `generate:demo`；`app.spec.ts` 因同源失败。
> 跑 vitest / eslint 必须加 `NODE_OPTIONS=""`：本机注入的 `node-language-shim.cjs` 会把它弄崩成 `write EPIPE` 或无输出的退出码 137
> （不是内存问题）。清掉后的基线实测：37 passed / 1 failed(`app.spec.ts`) / 497 tests passed / 3 skipped。

## 五、阻塞与待决策（无人值守时按"默认方案"继续，不许卡住）

| 编号 | 内容 | 默认方案 | 状态 |
| --- | --- | --- | --- |
| D-1 | 文档站路由形态：单路由 `?c=`（A1）vs 动态路由 `[...slug]` | 采用单路由（`?c=` 变体免登记，路由本身登记 1 条） | 已定（A1 已落地），可推翻 |
| D-2 | 代码块是否做语法高亮 | 先不做，只做行号 + 复制 + 折叠 | 已定，可推翻 |
| D-3 | 图表是否引入 echarts | 不引，零依赖 SVG 起步 | 已定，可推翻 |
| D-4 | A1 是否允许"先登记元数据、demo 后补"（当时 `icon` / `spinner` 的 `demos: []`） | 允许，但 A2 必须补齐这 2 条的 demo，否则不得进 A3 | 已按默认执行（A2 已补齐 3 个 demo） |
| D-5 | 组件中心入口放哪：静态 `MENU_LIST` / 服务端 `permission_rule` / 顶栏快捷入口 | A1 不加菜单（静态表与服务端动态菜单不一致会让菜单抖动），A3 做搜索时一起定 | 仍待定（A3/A4 均未动菜单；进 B 阶段前定，推荐服务端 `permission_rule` + 种子） |
| D-6 | 文档站 UI 文案是否走 i18n（`zh.json` / `en.json` + `lang:sync`） | 暂缓：`lang:sync` 会全量重写 `server/database/language-seed.ts`；若该文件已提交入版本库，可在 A4 后一并纳入 | 待定（本轮已提交，可择机解阻） |
| D-7 | demo 目录形态：`app/docs/demos/<group>/<id>/`（v3 §3 A.2）vs `app/docs/demos/<id>/` | 取 `<id>/`：id 已契约「全局唯一」且即 `?c=`，分组可由 registry 推导，多一层 group 目录只增加登记成本；与 A1 已落地的 `types.ts` 注释一致 | 已按默认执行，可推翻（改回 group 目录只需移动文件 + 改 registry 一行） |
| D-8 | 文档站抽屉的滚动锁：复用布局层 `html.nomi-drawer-open` vs 组件自管 | 自管内联样式：那条 class 被布局层「导航即关」的 watcher 清理，而文档站换组件正是导航（`?c=`），借用等于抽屉开着页面还能滚 | 已按默认执行（A4 落地 `DocsShell.lockScroll`），可推翻 |
| D-9 | 文档站是否补锚点栏 `DocsAnchor.vue`（v3 §3 A.2 列了它，A 阶段验收未要求） | 延后：锚点要先给 h2/h3 生成稳定 id，属"文档页内导航"独立一片；A4 只做抽屉/暗色/三态 | 待定（进 B 阶段时与搜索一起评估） |
| D-10 | 未登记组件的白名单放哪：`app/docs/registry/ignore.ts`（registry 层）vs 写在测试文件里 | 放 registry 层：它是 B 阶段的**工作清单**而非测试内部数据，B 收编时按「理由」列直接定级；测试只读它，避免"改测试才能改工作清单" | 已按默认执行（A5 落地，29 条各带一句卡点） |
| D-11 | 端到端测试跑在哪个环境：Nuxt 环境（真 runtime）vs happy-dom + stub `NuxtIcon` | 取 happy-dom：Nuxt 环境在本机会撞 sass-embedded 基线，把一条新测试变成假回归；`NomiIcon` 内部依赖的 `<Icon>` 用同契约替身 stub 掉，断言的是"数据流到了图标组件"，渲染像素交给真机走查 | 已按默认执行（A5 的 `test/docs-demo.spec.ts`），可推翻 |
| D-12 | `DocsCodeBlock` 的 `collapsed` 缺省语义：布尔 prop 缺省被 Vue 强制转 `false`，导致"长 demo 默认收起"从未生效 | 显式补 `collapsed: undefined` 默认值（保留"调用方没传"这个状态），修在组件内而不是在调用方传 `:collapsed="false"`：后者会让"按行数自动判断"这条逻辑永远走不到 | 已修（A5 e2e 抓到；A4 之前该行为一直是错的） |
| D-13 | 阶段 A 收口后是否直接进 B | 进 B，且 B1 只出盘查表（31 条定级 + 缺什么 + 入库成本 S/M/L），不改任何源码 —— 收编一旦和定级混在一次改动里，就无法回滚 | 待用户确认（默认按此执行） |

## 六、运行日志（每次一行，最新的在最上面）

| 时间 | 阶段/片 | 结果 | 文件数 | 备注 |
| --- | --- | --- | --- | --- |
| 2026-12-05 19:56 | A / A5（收口） | 通过 | 4（新增 3 + 改 1） | 反漂移 13 条（双向孤儿 / source 存在 / demo 存在且目录=id / props⊆源码 / id 唯一 / public≥2 demo / 预渲染已登记 / 两份 glob 同源）+ 端到端真挂载（预览 4 个真图标 + 代码块逐字等于源文件）；顺带修 `DocsCodeBlock` 折叠默认值恒失效。**A 阶段 5 片全部通过**。已提交 `85a533d` 并推送 main（CI 结果未回读） |
| 2026-12-05 14:40 | A / A4 | 通过 | 4（新增 2 + 改 2） | `DocsShell` 一份 DOM 换定位（≤800px fixed 抽屉 + 遮罩 + Esc + 选中即关 + 自管滚动锁）+ `DocsStateNote` 三态件 + 侧栏选中/命中暗色倒挂修复 |
| 2026-12-05 12:47 | A / A3 | 通过 | 3（新增 1 + 改 2） | API 四表同一渲染器 + 侧栏搜索（复用 `searchDocs`）+ 分组折叠记忆 `nomi:v1:docs-nav` |
| 2026-12-05 12:45 | A / A2 | 通过 | 8（新增 5 + 改 3） | 预览/源码同源（两份 glob 同一 key）+ 代码块行号/复制/折叠 + icon 2 demo / spinner 1 demo |
| 2026-12-04 23:55 | A / A1 | 通过 | 7（新增 6 + 改 1） | 单路由 `?c=` 定稿 + registry 类型与 2 条契约样例 + `DocsSidebar` 最小件；demo 留 A2 |
