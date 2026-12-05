# 迭代状态（v3 程序进度控制台）

> 这份文件由定时任务读写：**每次运行前读它决定做什么，运行后写回**。人也可以直接改——它就是整个 v3 程序的遥控器。
> 规范见 `docs/项目迭代主提示词_v3.md`（阶段门禁 §1、检索反哺 §7、对标与"全面" §8）。

## 一、当前状态

| 项 | 值 |
| --- | --- |
| 当前阶段 | **C**（扩建：模板中心首批 7 类）—— A 于 2026-12-05 A5 收口，B 于 2026-12-05 22:45 收编完成（31/31 + 白名单清零），C1 / C2 已通过 |
| 下一片 | **C3**（横幅类补 3 件：活动横幅 / 顶部提示 info·warn·error / 协议条；顺手改 `nuxt.config.ts` 注释里过期的「38 条」，骨架卡看额度） |
| 上次运行 | 2026-12-06 07:28（C2 通过：卡片类 4/5，骨架卡顺延） |
| 连续卡同一门禁 | 0 次 |
| 未提交文件数 | 0（C2 提交 `f9a71c5` + `25cf02f` 已 push 到 main） |

> **B 阶段状态修正（2026-12-06）**：状态文件在 2026-12-05 19:56 停在「下一片 B1（只出盘查表）」，
> 但同日晚 22:45 / 23:25 的人工会话已完成 B 收编（31 个组件全部登记、`registry/ignore.ts` 差集清零、
> public 3 件各 2 demo）并把双中心拆成独立模块。本次开工先做只读核验：`docs-registry.spec.ts` 31 条全绿、
> 白名单为空、`ALL_DOCS` = 31 组件 + 7 模板，B 门禁（登记率 100% + 反漂移全绿）确认满足，故 2026-12-06 的
> 本片直接开 C1，不再补做一份「盘查表」—— 那张表的内容已经在 registry 本体里。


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

## 三、阶段 C 切片计划（C 阶段全部完成才允许进 D）

每片 ≤8 文件 / ≤3 模块；前一片门禁不通过不开下一片。切片的**顺序依据**是 v3 §C.2 表格的行序
（图标 → 卡片 → 横幅 → 图表 → 日历 → 拖拽 → 富文本），不是"哪个好写先写哪个"：图标类垫的是
`NomiIcon` 这个唯一出口，先把它做透，后面每类都会引用同一套尺寸/语义色口径。

| 片 | 内容 | 主要落点 | 验收标准 | 状态 |
| --- | --- | --- | --- | --- |
| **C1** | 图标类补齐 §C.2 首批 4 件 | `app/docs/registry/template.ts`、`app/docs/demos/template/icon-{button-group,badge,palette}/01-basic.vue`、`shared/constants/seed-data.ts`、`server/database/migrations.ts`、`test/docs-registry.spec.ts` | 4/4 到位，7 项交付字段齐全，菜单/种子/路由三方一致，图标名全部真实存在 | **通过**（2026-12-06；新增 3 件 + 选择器已在，demo 20 格色板 / 7 个动作 / 5+4 徽标） |
| **C2** | 卡片类补 3 件（信息卡 / 可折叠卡 / 操作卡；骨架卡看 C2 后剩余额度） | `template.ts`、`app/docs/demos/template/{info-card,collapsible-card,action-card}/01-basic.vue`、种子 + 迁移 + 测试节点数 | 同 C1；数字统一等宽、趋势涨红跌绿 | **通过**（2026-12-06；卡片类 4/5：统计卡 + 3 件新条目，7 项字段齐全；同层权重改 40/30/20/10 使菜单序 = registry 序。**骨架卡未做**，本片文件额度已满，留 C3） |
| **C3** | 横幅类补 3 件（活动横幅 / 顶部提示 info·warn·error / 协议条） | 同上 | 关闭记忆键必须 `nomi:v1:*` | 待执行（另：上片顺延的骨架卡，视额度插做） |
| **C4** | 图表类补 4 件（折线 / 柱 / 环形 / 进度环 拆成独立条目；组合图看情况） | 同上 | 零依赖 SVG，不进 echarts | 待执行 |
| **C5** | 日历类补 2 件（周视图日程条 / 日期范围快捷选择） | 同上 | "今天"按本地时区，不用 UTC 日界 | 待执行 |
| **C6** | 拖拽类补 3 件（拖拽上传 / 看板三列 / 可调宽分栏） | 同上 | 键盘可达（↑↓ + 空格）与鼠标拖拽同等对待 | 待执行 |
| **C7** | 富文本类补 3 件（工具栏配置 / 只读态 / HTML 净化展示） | 同上 | 展示侧必须走已有 `safeRichHtml` | 待执行 |

> C 阶段收口标准（v3 §1）：7 类各自的 §C.2 首批条目到位、每条 7 项字段齐全、demo 能粘到空白页直接跑。
> 当前 13/29（图标 4 + 卡片 4 + 其余 5 类各 1）。数字只用于定位"还差多少"，不用来邀功。

## 四、阶段 D 入口

| 阶段 | 目标 | 进入条件 |
| --- | --- | --- |
| D 迭代 | 四方向单选（页面美化 / 代码质量 / Bug / 新功能）；选题只能来自 v3 §8.2 的 16 个能力域；每次改动必须指出用了 A~C 的哪个产出 | C 首批 7 类可用（C1~C7 全通过） |

## 五、门禁快照（每次运行后追加一行，保留最近 10 行）

| 日期 | eslint | stylelint | typecheck | vitest | 备注 |
| --- | --- | --- | --- | --- | --- |
| 2026-12-04 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0 | ✅ 37/38 套件（497 passed \| 3 skipped，15.11s） | A1；唯一 fail = `app.spec.ts`（已知 sass 基线） |
| 2026-12-05 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（29.1s，client bundle 97 图标） | ✅ 37/38 套件（497 passed \| 3 skipped，19.79s） | A2；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线） |
| 2026-12-05 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（17.5s） | ✅ 37/38 套件（497 passed \| 3 skipped，14.32s） | A3；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线） |
| 2026-12-05 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（client bundle 97 图标，未增长） | ✅ 37/38 套件（497 passed \| 3 skipped，11.78s）；另单跑 `test/icon-system.spec.ts` 5/5 | A4；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线，报 `VM init failed: macOS 13 < 14`） |
| 2026-12-05 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（22.7s，client bundle 97 图标） | ✅ 39/40 套件（511 passed \| 3 skipped，20.47s；新增 2 条全绿）；另单跑 `test/icon-system.spec.ts` 5/5 | A5；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线：`[sass] Dispatcher closed before compilation completed`，`tokens.scss`） |
| 2026-12-06 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（client bundle 119 → 124 图标 / 33.37KB） | ✅ 39/40 套件（529 passed \| 3 skipped，18.96s）；另单跑 `docs-registry + icon-system + docs-demo` 37/37 | C1；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线，`[sass] Dispatcher closed before compilation completed`） |
| 2026-12-06 | ✅ exit 0 | ✅ exit 0 | ✅ exit 0（client bundle 124 → 126 图标 / 33.78KB） | ✅ 39/40 套件（529 passed \| 3 skipped，18.51s）；另单跑 `docs-registry + docs-demo + icon-system` 37/37 | C2；唯一 fail 仍是 `app.spec.ts`（已知 sass 基线，同上） |

> 已知基线（不算回归，标「已知」即可）：macOS 13 上 `sass-embedded` 阻断 `nuxt build` / `generate:demo`；`app.spec.ts` 因同源失败。
> 跑 vitest / eslint 必须加 `NODE_OPTIONS=""`：本机注入的 `node-language-shim.cjs` 会把它弄崩成 `write EPIPE` 或无输出的退出码 137
> （不是内存问题）。清掉后的基线实测：37 passed / 1 failed(`app.spec.ts`) / 497 tests passed / 3 skipped。

## 六、阻塞与待决策（无人值守时按"默认方案"继续，不许卡住）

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
| D-14 | B 阶段是否还需要补一份"31 条盘查表"文档 | 不补：盘查表的内容已经在 registry 本体里（id / 分组 / stability / demo 数 / 缺项由测试兜住），再抄一份文字表等于给"有哪些组件"造第二份真相。状态文件在本节顶部留了修正说明 | 已按默认执行（2026-12-06） |
| D-15 | 图标按钮组是否做"互斥切换组"（显示密度 / 视图切换） | 不做：`NomiIconButton` 的 `active` 只是视觉态，没有 `aria-pressed`，做成切换组读屏用户听不出当前档位。要做先给组件补 aria-pressed（属 B 阶段"组件行为变更"，单独立项），再回来加模板 | 待用户决策（默认不做） |
| D-16 | 语义色没有 utility 类（`uno.config.ts` 的 theme 只有品牌色阶，无 `text-danger` 这类） | 色板只给 CSS 变量名（`var(--danger)`），不手写十六进制，也不在模板里造 utility。若将来要 utility，应改 uno theme，而不是散落在页面里 | 已按默认执行，可推翻 |
| D-17 | `app/pages/admin/templates/index.vue` 头部注释仍写「7 个类目、7 个模板」，实际已 10 条 | 本片已用满 8 文件额度，未顺手改；下次 C2 改动该文件时一并把「7 个模板」改成「10 条」 | 已修（C2 改成「13 个模板，条目数从 `TEMPLATE_DOCS` 取」） |
| D-18 | `nuxt.config.ts` 的 `DEMO_PRERENDER_ROUTES` 注释仍写「38 条里漏一条…」，实际条目已 44 条 | 注释里的数字不是契约（契约是 `...docPaths()` 这一行，测试也断言它），不带信息收益的纯注释改动不占本片额度 | 待办（C3 改该文件时顺手把数字改成「由 docPaths() 派生」，不再写具体条数） |
| D-19 | 可折叠卡用 `<details>` 还是受控折叠（button + aria-expanded + v-show） | 受控折叠：折叠状态本来就是**可序列化的一份数据**（要按 id 记忆、要能被页面"全部展开/收起"批量改），`<details>` 把状态锁在 DOM 属性里，外部只能靠 ref 摸；代价是键盘与语义要自己写全（aria-expanded / aria-controls / region 命名），已在 demo 里落齐 | 已按默认执行，可推翻 |

## 七、运行日志（每次一行，最新的在最上面）

| 时间 | 阶段/片 | 结果 | 文件数 | 备注 |
| --- | --- | --- | --- | --- |
| 2026-12-06 07:28 | C / C2 | 通过 | 8（新增 3 + 改 5） | 卡片类 4/5：新增 info-card / collapsible-card / action-card，7 项字段齐全；同层权重改 40/30/20/10 保证菜单序 = registry 序；种子 55 → 58 节点、新迁移 `2026-12-06-sync-docs-menu-tree-c2`；骨架卡因文件额度顺延 C3。顺带修 `templates/index.vue` 的「7 个模板」注释（D-17 关单）。提交 `f9a71c5` + `25cf02f`，已 push main（CI 未回读：本机无 gh） |
| 2026-12-06 06:55 | C / C1 | 通过 | 8（新增 3 + 改 5） | 图标类 4/4：新增 icon-button-group / icon-badge / icon-palette，7 项字段齐全；种子补 3 节点（52→55）、迁移抽成 `syncDocsMenuTree` 并登记新迁移；顺带修 `docs-demo.spec.ts` 的等待方式（空 tick 改真实时间，新增 demo 后跑全量必红）。提交 `808cf81`，已 push main（CI 未回读：本机无 gh） |
| 2026-12-05 19:56 | A / A5（收口） | 通过 | 4（新增 3 + 改 1） | 反漂移 13 条（双向孤儿 / source 存在 / demo 存在且目录=id / props⊆源码 / id 唯一 / public≥2 demo / 预渲染已登记 / 两份 glob 同源）+ 端到端真挂载（预览 4 个真图标 + 代码块逐字等于源文件）；顺带修 `DocsCodeBlock` 折叠默认值恒失效。**A 阶段 5 片全部通过**。已提交 `85a533d` 并推送 main（CI 结果未回读） |
| 2026-12-05 14:40 | A / A4 | 通过 | 4（新增 2 + 改 2） | `DocsShell` 一份 DOM 换定位（≤800px fixed 抽屉 + 遮罩 + Esc + 选中即关 + 自管滚动锁）+ `DocsStateNote` 三态件 + 侧栏选中/命中暗色倒挂修复 |
| 2026-12-05 12:47 | A / A3 | 通过 | 3（新增 1 + 改 2） | API 四表同一渲染器 + 侧栏搜索（复用 `searchDocs`）+ 分组折叠记忆 `nomi:v1:docs-nav` |
| 2026-12-05 12:45 | A / A2 | 通过 | 8（新增 5 + 改 3） | 预览/源码同源（两份 glob 同一 key）+ 代码块行号/复制/折叠 + icon 2 demo / spinner 1 demo |
| 2026-12-04 23:55 | A / A1 | 通过 | 7（新增 6 + 改 1） | 单路由 `?c=` 定稿 + registry 类型与 2 条契约样例 + `DocsSidebar` 最小件；demo 留 A2 |
