/**
 * 模板中心 registry（v3 §C.2 首批 7 类，2026-12-05 落地）。
 *
 * 与 `base.ts` / `layout.ts` 的分工：那两个文件登记的是「能 import 的组件」，
 * 这里是「整块能粘的组合」—— 它没有 props 契约，但有数据契约、依赖清单、
 * 适用/反例、可访问性与响应式三档，因为模板的价值全在「换一个页面还能不能跑」。
 *
 * 每一条的 demo 都放在 `app/docs/demos/template/<id>/01-basic.vue`：预览与代码块
 * 读的是同一个磁盘文件，所以页面上看到的和复制走的一定是同一段代码。
 */
import type { TemplateCategoryMeta, TemplateDoc } from './types';

/**
 * 类目元数据：顺序即侧栏顺序，也决定「7 类是不是都到位」的验收口径。
 * desc 会在类目为空时作为侧栏提示，所以写的是「这一类该长什么样」。
 */
export const TEMPLATE_CATEGORY_META: readonly TemplateCategoryMeta[] = [
  {
    key: 'icon',
    order: 1,
    icon: 'ri:apps-line',
    title: { zh: '图标', en: 'Icons' },
    desc: { zh: '选择器 / 按钮组 / 徽标 / 色板，底座是 NomiIcon', en: 'Picker, button groups, badges and palettes on top of NomiIcon' },
  },
  {
    key: 'card',
    order: 2,
    icon: 'ri:bar-chart-box-line',
    title: { zh: '卡片', en: 'Cards' },
    desc: { zh: '统计卡 / 信息卡 / 操作卡', en: 'Stat, info and action cards' },
  },
  {
    key: 'banner',
    order: 3,
    icon: 'ri:notification-3-line',
    title: { zh: '横幅', en: 'Banners' },
    desc: { zh: '公告条 / 活动横幅 / 顶部提示', en: 'Notice bars, campaign banners and top alerts' },
  },
  {
    key: 'chart',
    order: 4,
    icon: 'ri:line-chart-line',
    title: { zh: '图表', en: 'Charts' },
    desc: { zh: '零依赖 SVG 的迷你折线 / 柱 / 环 / 进度环', en: 'Dependency-free SVG mini charts: line, bar, donut, progress ring' },
  },
  {
    key: 'calendar',
    order: 5,
    icon: 'ri:calendar-line',
    title: { zh: '日历', en: 'Calendar' },
    desc: { zh: '月视图事件点 / 周视图日程条 / 日期范围', en: 'Month grid with events, week schedule, range picking' },
  },
  {
    key: 'drag',
    order: 6,
    icon: 'ri:drag-drop-line',
    title: { zh: '拖拽', en: 'Drag & drop' },
    desc: { zh: '列表排序 / 拖拽上传 / 看板 / 可调分栏', en: 'Sortable lists, drop upload, kanban, resizable split' },
  },
  {
    key: 'rich-text',
    order: 7,
    icon: 'ri:text',
    title: { zh: '富文本', en: 'Rich text' },
    desc: { zh: '工具栏配置 / 只读态 / 净化展示', en: 'Toolbar presets, read-only rendering, sanitized display' },
  },
];

export const TEMPLATE_DOCS: readonly TemplateDoc[] = [
  // ── 图标 ────────────────────────────────────────────────────────────────
  {
    id: 'icon-picker',
    group: 'template',
    category: 'icon',
    name: { zh: '图标选择器', en: 'Icon picker' },
    desc: {
      zh: '按名字搜索、点击复制整段调用、即时预览的图标面板；名字清单取自项目已用的 ri 集合，不把全量图标 JSON 打进客户端。',
      en: 'Searchable icon panel: click to copy a ready-to-paste call; names come from the ri subset already used by the project, never the full icon JSON.',
    },
    scenario: {
      fit: {
        zh: '后台里需要"给某个字段挑一个图标"的表单（菜单图标、分类图标、状态图标）。',
        en: 'Forms where an admin picks an icon for a field: menu icons, category icons, status icons.',
      },
      avoid: {
        zh: '只是展示一组固定图标时别用 —— 那是 `NomiIcon` 的活；把选择器塞进普通展示位只会多一层交互负担。',
        en: 'Do not use it to merely display a fixed set of icons; that is NomiIcon\'s job, and a picker adds interaction nobody asked for.',
      },
    },
    deps: ['app/components/base/NomiIcon.vue', 'app/utils/clipboard（复制降级）'],
    dataContract: `/** 可选项：名字必须是真实存在的 Iconify 名称 */
export interface IconPickerItem {
  /** 带集合前缀，本项目一律 ri:* */
  name: string;
  /** 检索用的中文别名，也是无障碍名称 */
  label: string;
}

export interface IconPickerModel {
  name: string;
  label: string;
}`,
    a11y: {
      zh: '搜索框有 aria-label，↑↓ 在结果间移动选中项、Enter 复制；结果区 role="listbox"、每项 role="option" + aria-selected，选中态用边框 + 底色 + 加粗三重编码而不是只换颜色；复制结果由 aria-live 播报。',
      en: 'The search box is labelled, arrows move the active option and Enter copies; results use role=listbox/option with aria-selected, and selection is encoded by border, fill and weight rather than colour alone. Copy results are announced via aria-live.',
    },
    responsive: {
      zh: '≥1200 六列 / 801~1199 四列 / ≤800 三列，格子边长用 minmax 自适应，不出现横向滚动。',
      en: 'Six columns ≥1200, four at 801–1199, three ≤800; tiles use minmax so the panel never scrolls sideways.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '搜索过滤 + 选中预览 + 点击复制 `<NomiIcon>` 整句。',
          en: 'Filter by name, preview the selection, click to copy a full `<NomiIcon>` call.',
        },
        file: 'template/icon-picker/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['图标', 'icon', 'picker', '选择器', '复制'],
  },

  // ── 卡片 ────────────────────────────────────────────────────────────────
  {
    id: 'stat-card',
    group: 'template',
    category: 'card',
    name: { zh: '统计卡', en: 'Stat card' },
    desc: {
      zh: '数值 + 趋势 + 迷你折线的一体卡；涨红跌绿按国内习惯，数字用等宽字形对齐，趋势同时给箭头与文案，不只靠颜色。',
      en: 'Value, trend and inline sparkline in one card; red-up/green-down per the local convention, tabular figures, and trend conveyed by arrow and text as well as colour.',
    },
    scenario: {
      fit: {
        zh: '仪表盘顶部的 3~6 个关键指标（营业额、用户数、转化率），每个指标都带一个对比周期。',
        en: 'Three to six KPIs at the top of a dashboard, each with a comparison period.',
      },
      avoid: {
        zh: '指标超过 8 个、或需要横向对比多个维度时别用卡片墙 —— 那种场景用表格更省纵向空间。',
        en: 'Do not build a wall of cards for more than eight KPIs or for cross-dimensional comparison; a table uses the vertical space far better.',
      },
    },
    deps: ['零第三方依赖（内联 SVG 折线 + CSS 变量）'],
    dataContract: `export interface StatCardData {
  /** 稳定 key，用作 v-for 的 key 与埋点名 */
  key: string;
  label: string;
  /** 已格式化好的展示值，避免组件里拼 ¥ / % */
  value: string;
  /** 相对上一周期的变化百分比，正数=涨 */
  trend: number;
  /** 迷你折线的归一化序列，至少 2 个点 */
  series: number[];
}`,
    a11y: {
      zh: '整卡是一个 figure，label 为 figcaption；趋势用「↑ 12.5%」这样的文本，不只靠红绿；迷你折线 aria-hidden（信息已在数值与趋势里）。',
      en: 'Each card is a figure with a figcaption; trend text reads "↑ 12.5%" and never relies on colour alone; the sparkline is aria-hidden because the value and trend already carry the meaning.',
    },
    responsive: {
      zh: '≥1200 四列 / 801~1199 两列 / ≤800 单列，卡内数值在 ≤800 时从 24px 降到 20px，防止长数字换行。',
      en: 'Four columns ≥1200, two at 801–1199, one ≤800; the value drops from 24px to 20px on small screens so long numbers stay on one line.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '四张卡：涨、跌、无变化、负数趋势各一张，演示颜色与文案的双通道。',
          en: 'Four cards covering up, down, flat and negative trends to show the two-channel encoding.',
        },
        file: 'template/stat-card/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['卡片', 'card', '统计', '指标', 'kpi', '趋势'],
  },

  // ── 横幅 ────────────────────────────────────────────────────────────────
  {
    id: 'notice-banner',
    group: 'template',
    category: 'banner',
    name: { zh: '公告条', en: 'Notice banner' },
    desc: {
      zh: '可关闭并在下次打开时保持关闭的顶部公告条，三种语气（info / warn / danger），关闭状态走 `nomi:v1:*` 命名空间的存储键。',
      en: 'Dismissible top banner in three tones (info, warn, danger); the dismissed state persists under the `nomi:v1:*` key namespace.',
    },
    scenario: {
      fit: {
        zh: '需要用户读一次、但不该每次都读的整站提示：维护窗口、新功能上线、配额提醒。',
        en: 'Site-wide messages users should read once but not every visit: maintenance windows, feature launches, quota reminders.',
      },
      avoid: {
        zh: '一次性、必须每次都看到的安全警告别做成可关闭横幅 —— 那属于弹窗或错误页，而不是能被 X 掉的条。',
        en: 'Do not use a dismissible banner for one-off warnings that must always be seen; those belong in a dialog or error page, not in something users can close.',
      },
    },
    deps: ['app/utils/storage-key（`storageKey()` 生成版本化键）'],
    dataContract: `export interface NoticeBannerData {
  /** 关闭记忆的稳定标识：改文案不应让"已关闭"失效 */
  id: string;
  tone: 'info' | 'warn' | 'danger';
  text: string;
  /** 可选行动点；没有就不渲染按钮 */
  action?: { label: string; href: string };
}`,
    a11y: {
      zh: '容器 role="status"，warn/danger 不自动获得焦点（避免打断读屏）；关闭按钮 aria-label 写成「关闭提示：<标题>」；语气同时用图标与文案表达，不只靠底色。',
      en: 'The container is role=status and never steals focus; the close button is labelled with the banner title; tone is conveyed by icon and text, not background colour alone.',
    },
    responsive: {
      zh: '≥1200 单行、行动点在右；801~1199 允许文案两行；≤800 全文换行并把行动点下沉为整宽按钮。',
      en: 'One line with the action on the right ≥1200, two lines allowed at 801–1199, and on ≤800 the text wraps with the action becoming a full-width button.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '三条不同语气的公告，点 X 后记住关闭状态（刷新后仍关闭）。',
          en: 'Three tones with dismissal memory that survives a refresh.',
        },
        file: 'template/notice-banner/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['横幅', 'banner', '公告', 'notice', '提示', 'bar'],
  },

  // ── 图表 ────────────────────────────────────────────────────────────────
  {
    id: 'mini-chart',
    group: 'template',
    category: 'chart',
    name: { zh: '迷你图表组', en: 'Mini charts' },
    desc: {
      zh: '折线、柱状、环形、进度环四个零依赖 SVG 件；颜色全部走语义色变量，换主题与暗色自动跟随。',
      en: 'Line, bar, donut and progress ring built on zero dependencies; colours come from semantic tokens so themes and dark mode follow for free.',
    },
    scenario: {
      fit: {
        zh: '卡片内部、表格单元格、侧栏摘要这类"只需要看趋势形态"的小图（宽 ≤320px）。',
        en: 'Small charts inside cards, table cells or side summaries where only the shape of the trend matters (≤320px wide).',
      },
      avoid: {
        zh: '需要缩放、多轴、图例联动或上万点时别用 —— 那时应该提 echarts 提案，而不是给 SVG 手写一套交互。',
        en: 'Do not use these when you need zooming, multiple axes, linked legends or tens of thousands of points; that is when an echarts proposal is warranted instead of hand-rolling interactions on SVG.',
      },
    },
    deps: ['零第三方依赖（内联 SVG + CSS 变量）'],
    dataContract: `export interface MiniChartPoint {
  /** x 轴标签，折线/柱状用它做 aria-label 与 tooltip */
  label: string;
  value: number;
}

export interface MiniChartSeries {
  name: string;
  points: MiniChartPoint[];
}`,
    a11y: {
      zh: '每张图都有 role="img" 与一句 aria-label 概述（如「近 7 日订单，整体上升」）；进度环用 role="progressbar" + aria-valuenow；不用红绿区分系列，颜色之外还有形状或标注。',
      en: 'Each chart is role=img with a one-line summary in aria-label; the progress ring uses role=progressbar with aria-valuenow; series are told apart by shape or label, not colour alone.',
    },
    responsive: {
      zh: '图宽 100%、高度按 viewBox 固定（不随容器抖动）；≤800 时柱状图自动减到 7 根以内，避免柱子细成 1px。',
      en: 'Width is 100% with a fixed viewBox height; on ≤800 the bar chart drops to at most seven bars so they never become 1px slivers.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '四个件并排：折线看走势、柱状看对比、环形看占比、进度环看完成度。',
          en: 'All four side by side: trend, comparison, share and completion.',
        },
        file: 'template/mini-chart/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['图表', 'chart', '折线', '柱状', '环形', '进度', 'svg'],
  },

  // ── 日历 ────────────────────────────────────────────────────────────────
  {
    id: 'month-calendar',
    group: 'template',
    category: 'calendar',
    name: { zh: '月视图日历', en: 'Month calendar' },
    desc: {
      zh: '六行七列的月视图：今天高亮、有事件的日期打点、上下月切换；"今天"按本地时区计算，不依赖 UTC 日界。',
      en: 'A 6×7 month grid with today highlighted, event dots and month paging; "today" is computed in local time, not at the UTC boundary.',
    },
    scenario: {
      fit: {
        zh: '需要在月尺度上看"哪天有事"的场景：排期、考勤、公告生效日。',
        en: 'Anything that asks "what happens on which day" at month scale: scheduling, attendance, publication dates.',
      },
      avoid: {
        zh: '需要精确到分钟的双向选择请用 `el-date-picker` —— 自己给日历加时间轴，交互成本远高于收益。',
        en: 'For minute-precision two-way picking use el-date-picker; adding a time axis to a hand-built calendar costs far more than it returns.',
      },
    },
    deps: ['零第三方依赖（Date + Intl，不引 dayjs）'],
    dataContract: `export interface CalendarEvent {
  /** 本地日期，YYYY-MM-DD；不要带时间与 Z 后缀 */
  date: string;
  title: string;
  /** 同一天多事件时用于排序与配色，缺省按 title 排 */
  tone?: 'brand' | 'success' | 'warn';
}`,
    a11y: {
      zh: '表格结构用 table + caption（读屏能报"第几周"）；今天用 aria-current="date"；事件点同时给出 aria-label 文本，不让信息只存在于小圆点里。',
      en: 'A real table with a caption so screen readers can announce weeks; today carries aria-current=date; event dots expose text via aria-label instead of hiding it in a dot.',
    },
    responsive: {
      zh: '≥1200 单元格 44px 高、可显示事件标题；801~1199 只显示圆点；≤800 隐藏非本月日期并缩到 36px，保持七列不折行。',
      en: '44px cells with event titles ≥1200, dots only at 801–1199, and ≤800 hides out-of-month days and shrinks to 36px so seven columns never wrap.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '默认定位到今天，可切上下月；有事件的日期在格内打点。',
          en: 'Opens on today, pages by month, marks days that have events.',
        },
        file: 'template/month-calendar/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['日历', 'calendar', '月视图', '日期', 'month'],
  },

  // ── 拖拽 ────────────────────────────────────────────────────────────────
  {
    id: 'drag-sort',
    group: 'template',
    category: 'drag',
    name: { zh: '拖拽排序列表', en: 'Sortable list' },
    desc: {
      zh: '基于原生 HTML5 drag 事件的排序列表，键盘可用（↑↓ 移动、空格拾起/放下），并提供 aria-live 播报"第几项移到第几项"。',
      en: 'A sortable list on native HTML5 drag events that also works from the keyboard (arrows to move, space to pick up) and announces moves via aria-live.',
    },
    scenario: {
      fit: {
        zh: '同一列表内部的顺序调整：菜单排序、字段顺序、看板列顺序。',
        en: 'Reordering within one list: menu order, field order, kanban column order.',
      },
      avoid: {
        zh: '跨列表搬运或需要拖拽上传时别硬套 —— 那是另一套数据流（源与目标都要可变），本模板只解决"就地重排"。',
        en: 'Do not force it onto cross-list moves or drop uploads; those need mutable source and target, while this template only reorders in place.',
      },
    },
    deps: ['零第三方依赖（原生 HTML5 DnD + Pointer/Keyboard 事件）'],
    dataContract: `export interface DragSortItem {
  /** 稳定标识：用索引当 key 会让重排后焦点跳到别的项上 */
  id: string;
  label: string;
}`,
    a11y: {
      zh: '列表 role="list"，每项有拖拽把手（aria-label「拖动第 N 项」）；键盘：Tab 聚焦、空格拾起、↑↓ 移动、空格放下、Esc 取消；每次移动用 aria-live="polite" 播报新位置。',
      en: 'The list is role=list and each row has a grab handle labelled "drag item N"; keyboard: Tab to focus, space to pick up, arrows to move, space to drop, Esc to cancel, with each move announced via aria-live=polite.',
    },
    responsive: {
      zh: '三档都为单列，仅行高变化（56 / 52 / 48）；≤800 时把手加大到 44×44 触控区，拖动期间禁止页面滚动（touch-action: none）。',
      en: 'Single column at all three widths with row heights 56/52/48; ≤800 the handle grows to a 44×44 touch target and page scrolling is suppressed during a drag.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '鼠标拖拽与键盘（空格 + ↑↓）两种路径都能重排，顺序变化会有播报。',
          en: 'Both mouse dragging and keyboard (space + arrows) reorder the list, and each move is announced.',
        },
        file: 'template/drag-sort/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['拖拽', 'drag', '排序', 'sort', 'dnd', '列表'],
  },

  // ── 富文本 ──────────────────────────────────────────────────────────────
  {
    id: 'rich-text',
    group: 'template',
    category: 'rich-text',
    name: { zh: '富文本编辑器', en: 'Rich text editor' },
    desc: {
      zh: '接在 `NomiRichEditor` 上的编辑 + 只读对照：左边编辑 HTML，右边走 `safeRichHtml` 净化后渲染，脏标签会被清掉而不是被执行。',
      en: 'An edit/read-only pair on top of NomiRichEditor: the left side edits HTML, the right side renders it through safeRichHtml so dirty tags are stripped rather than executed.',
    },
    scenario: {
      fit: {
        zh: '公告、协议、帮助中心这类"后台写、前台读"的长文本。',
        en: 'Long-form content written in the admin and read on the site: notices, agreements, help centre.',
      },
      avoid: {
        zh: '只写一两行的备注别用富文本 —— 工具栏占掉的高度比输入区还多；那种场景用 `el-input type="textarea"`。',
        en: 'Do not use it for a one-line remark; the toolbar takes more room than the field. Use a plain textarea there.',
      },
    },
    deps: [
      'app/components/base/NomiRichEditor.vue（wangEditor 5）',
      'app/utils/safe-html.ts（DOMPurify 纵深净化）',
      'shared/constants/rich-html.ts（标签/属性白名单）',
    ],
    dataContract: `export interface RichTextDraft {
  /** 编辑器输出的 HTML 草稿；入库前服务端还会再净化一次 */
  html: string;
  /** 最后编辑时间（毫秒时间戳），用于"未保存"提示 */
  updatedAt: number;
}`,
    a11y: {
      zh: '编辑器容器给 aria-label；工具栏按钮由 wangEditor 自带 aria-pressed；只读区用 `<article>` 渲染并保留标题层级，不塞进 div 堆里。',
      en: 'The editor container takes an aria-label; wangEditor supplies aria-pressed on toolbar buttons; the read-only side renders inside an article and keeps heading levels.',
    },
    responsive: {
      zh: '≥1200 左右两栏对照；801~1199 上下堆叠、工具栏不换行（横向滚动）；≤800 默认只显示编辑区，只读预览折叠为可展开块。',
      en: 'Side-by-side ≥1200, stacked at 801–1199 with a scrollable toolbar, and ≤800 shows the editor only with the preview collapsed into an expandable block.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '编辑 → 净化 → 渲染：粘贴 `<script>` 与 `<img onerror>` 会被清掉，正文样式保留。',
          en: 'Edit, sanitize, render: pasted script tags and onerror handlers are stripped while formatting survives.',
        },
        file: 'template/rich-text/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['富文本', 'rich text', 'editor', '编辑器', 'wangEditor', '净化'],
  },
];
