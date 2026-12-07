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
    desc: {
      zh: '统计卡 / 信息卡 / 可折叠卡 / 操作卡',
      en: 'Stat, info, collapsible and action cards',
    },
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
  {
    id: 'icon-button-group',
    group: 'template',
    category: 'icon',
    name: { zh: '图标按钮组', en: 'Icon button group' },
    desc: {
      zh: '一排同层级的图标动作，按「查看 / 编辑 / 危险」分组；条目本身是已有的 `NomiIconButton`，这一块只负责分组、分隔与右侧定位。',
      en: 'A row of same-level icon actions grouped as view / edit / destructive; each item is the existing NomiIconButton and this block only owns grouping, dividers and end alignment.',
    },
    scenario: {
      fit: {
        zh: '列表页或详情页右上角的工具条：刷新、导出、复制链接、编辑、删除——动作多到放不下文字按钮，但每一个都必须有 tooltip。',
        en: 'Toolbars at the top right of list or detail pages where actions no longer fit as text buttons but each still needs a tooltip.',
      },
      avoid: {
        zh: '互斥切换（如显示密度、视图切换）别套这一块：`NomiIconButton` 的 `active` 只是视觉态、没有 `aria-pressed`，做成切换组读屏用户听不出当前档位。要切换组请先给组件补 `aria-pressed`。',
        en: 'Do not use it for mutually exclusive toggles (density, view mode): NomiIconButton\'s active flag is visual only and exposes no aria-pressed, so assistive tech cannot tell the current state. Add aria-pressed to the component first.',
      },
    },
    deps: ['app/components/layout/NomiIconButton.vue（tooltip + 焦点环 + 34×34 热区）'],
    dataContract: `/** 一个图标动作：三个字段都不可省 */
export interface IconAction {
  /** 稳定 id：v-for key 与埋点都用它，不用图标名 */
  id: string;
  /** 真实存在的 ri:* 名字，漏前缀会静默渲染空白 */
  icon: string;
  /** 动作名，同时是 tooltip 与 aria-label，不能为空 */
  label: string;
}

/** 分组：组名进 aria-label，视觉上的竖线只是第二通道 */
export interface IconActionGroup {
  id: string;
  label: string;
  actions: IconAction[];
}`,
    a11y: {
      zh: '容器 role="toolbar" + aria-label，每组 role="group" + 组名；每个按钮的 aria-label 来自 NomiIconButton 的 label（必须传，纯图标按钮不传 label 读屏只剩「按钮」）；危险动作单独成组并贴最右，位置稳定本身就是防护；执行结果用 role="status" aria-live="polite" 播报，不弹 toast 抢焦点。',
      en: 'The container is a labelled toolbar and each group is a labelled role=group; every button is named through NomiIconButton\'s label prop (a bare icon button without it reads as just "button"); the destructive action sits in its own right-aligned group, and results are announced with role=status/aria-live=polite instead of a focus-stealing toast.',
    },
    responsive: {
      zh: '≥1200 单行、危险组靠右；801~1199 单行但间距收紧到 2px；≤800 工具条占满宽度、隐藏竖线分隔、危险组换行到最右并加一条虚线上边界。',
      en: 'One row with the destructive group pushed right ≥1200, one row with 2px gaps at 801–1199, and ≤800 the bar goes full width, dividers disappear and the destructive group wraps to its own dashed-top row.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '三组共 7 个动作（查看 3 / 编辑 3 / 危险 1），点任意一个会在下方状态行播报结果。',
          en: 'Seven actions in three groups (view 3, edit 3, destructive 1); clicking any of them is announced in the status line below.',
        },
        file: 'template/icon-button-group/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['图标', 'icon', '按钮组', 'toolbar', '工具条', '动作'],
  },
  {
    id: 'icon-badge',
    group: 'template',
    category: 'icon',
    name: { zh: '图标徽标', en: 'Icon badge' },
    desc: {
      zh: '状态徽标与计数角标两块：前者是「图标 + 文字 + 语义语气」的三通道编码，后者把未读数贴在图标右上角并对读屏念出单位。',
      en: 'Status chips (icon, text and semantic tone as three channels) plus count badges pinned to an icon\'s top-right that announce their unit to screen readers.',
    },
    scenario: {
      fit: {
        zh: '表格行内状态、卡片头部标签、顶栏铃铛的未读数——凡是"一个短状态 + 可能还有一个数"的位置。',
        en: 'Status cells inside tables, labels on card headers, unread counts on a bell icon: anywhere a short state plus maybe a number lives.',
      },
      avoid: {
        zh: '状态超过 6 种别用彩色徽标：那时应该是一列可筛选的枚举值，六种以上的颜色谁也记不住，配色也会退化成一堆相近的浅色底。',
        en: 'Do not use coloured chips for more than six states; that belongs in a filterable enum column, because nobody remembers six-plus colours and the palette degenerates into similar tints.',
      },
    },
    deps: ['app/components/base/NomiIcon.vue', 'design tokens（`--brand-600` / `--warn` / `--danger` / `--info` / `--fg-muted`）'],
    dataContract: `/** 状态徽标：文字必填，颜色只是第二通道 */
export interface IconBadgeData {
  /** 状态枚举值，不用中文名当 key */
  id: string;
  /** 展示文案，同时是无障碍名称 */
  label: string;
  /** 真实存在的 ri:* 名字 */
  icon: string;
  tone: 'brand' | 'warn' | 'danger' | 'info' | 'neutral';
}

/** 计数角标：0 与 null 语义不同，必须分开 */
export interface CountBadgeData {
  id: string;
  /** 无障碍名称的主体，如「未读消息」 */
  label: string;
  icon: string;
  /** 0 = 这个维度是空（不显示角标）；null = 没有这个维度 */
  count: number | null;
}`,
    a11y: {
      zh: '图标默认 aria-hidden（NomiIcon 不传 label 时自动加），信息由文字承担；计数角标的外层 role="img" + aria-label「未读消息，12 条」，不让读屏只念一个数字；语义语气不参与信息编码，灰度下文字仍然完整。对比度按正文 4.5:1 校验（浅底 10% 混合 + 中深色文字）。',
      en: 'Icons are aria-hidden (NomiIcon adds it when no label is passed) so the text carries the meaning; the count wrapper is role=img with a label like "unread messages, 12", never a bare number; tone is decorative, so greyscale keeps all information. Contrast is checked against the 4.5:1 body-text rule.',
    },
    responsive: {
      zh: '≥1200 徽标单行、间距 12px；801~1199 单行、间距收紧到 8px；≤800 换行展示，并以 46% 宽度两列排布计数项，角标字号不缩（缩了就读不出）。',
      en: 'Single row with 12px gaps ≥1200, single row with 8px gaps at 801–1199, and ≤800 wraps into two 46%-wide columns for counts while the badge font size stays put.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '五个状态徽标（正常 → 异常）+ 四个计数角标，含 128 → 99+ 与计数为 0 不显示两种边界。',
          en: 'Five status chips (healthy to broken) and four count badges, covering the 128 → 99+ clamp and the zero-count case that renders nothing.',
        },
        file: 'template/icon-badge/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['图标', 'icon', '徽标', 'badge', '状态', '角标', '计数'],
  },
  {
    id: 'icon-palette',
    group: 'template',
    category: 'icon',
    name: { zh: '图标色板', en: 'Icon palette' },
    desc: {
      zh: '语义色 × 尺寸档位的一张对照矩阵，同一个字形只换颜色与大小；点格子复制粘进 scoped 样式的一行，不给十六进制。',
      en: 'A semantic-colour by size matrix rendered with one glyph; clicking a cell copies the one line you paste into scoped styles, never a hex value.',
    },
    scenario: {
      fit: {
        zh: '新做一块界面、或 review 别人的图标用法时对照：确认"这个提示该用 warn 还是 danger"、"这个图标该 16 还是 20"。',
        en: 'When building a new block or reviewing someone else\'s icon usage: which tone is this hint, and is this glyph 16 or 20?',
      },
      avoid: {
        zh: '不要把它当取色器：色板里没有品牌色阶以外的颜色，也不提供自定义色值的入口——需要新颜色说明缺的是语义令牌，应该先补令牌再回来。',
        en: 'Do not treat it as a colour picker; it only offers existing semantic tokens and no custom-value entry. Needing a new colour means a token is missing, so add the token first.',
      },
    },
    deps: ['app/components/base/NomiIcon.vue', 'app/utils/clipboard（复制降级）', 'design tokens（语义 CSS 变量）'],
    dataContract: `/** 一行色板：变量名就是复制出去的内容 */
export interface PaletteTone {
  /** 语义 CSS 变量名，形如 --danger */
  token: string;
  /** 中文语义名，如「危险」 */
  label: string;
  /** 什么时候该用它：一句话，避免"看着好看就用" */
  usage: string;
}

/** 一档尺寸：档位固定为 B.5 的四个，不开放任意 px */
export interface PaletteSize {
  /** 14 / 16 / 20 / 24 */
  size: number;
  /** 档位说明，如「行内」「基准」 */
  label: string;
}`,
    a11y: {
      zh: '真 table + caption 让读屏能报"品牌色，20px"；行头 th scope="row" 带语义名与变量名，列头 th scope="col" 带像素与档位；每个格子是 44×44 的 button 并带 aria-label（复制动作要在名字里说出来）；焦点环用 `--brand-500` 边框，不用 outline:none 加阴影蒙过去；复制结果 aria-live 播报。',
      en: 'A real table with a caption so rows and columns are announced together; row headers carry the semantic name and token, column headers the pixel size and tier; each cell is a 44×44 button labelled with what it copies, focus shows a brand-coloured border, and the copy result is announced.',
    },
    responsive: {
      zh: '≥1200 四列尺寸 + 「用在哪」一列全显；801~1199 隐藏「用在哪」、保留四列尺寸；≤800 表格可横向滚动（保住四档对比），窄到放不下的只有说明列，语义色与尺寸两维仍在。',
      en: 'All four size columns plus the usage column ≥1200, usage hidden at 801–1199, and ≤800 the table scrolls sideways so the four tiers stay comparable while only the usage column drops.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '五行语义色 × 四档尺寸共 20 格，点任意一格复制对应样式行并在下方回显。',
          en: 'Five tones by four sizes, twenty cells; clicking one copies the style line and echoes it below.',
        },
        file: 'template/icon-palette/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['图标', 'icon', '色板', 'palette', '语义色', '尺寸', 'token'],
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
  {
    id: 'info-card',
    group: 'template',
    category: 'card',
    name: { zh: '信息卡', en: 'Info card' },
    desc: {
      zh: '只读的「标签 → 值」信息块：标题行带状态徽标，空值显示占位而不是留白，长值两行截断、可复制；数字用等宽字形纵向对齐。',
      en: 'A read-only label/value block: a status chip on the header, a visible placeholder for empty values, two-line clamping with copy for long values, and tabular figures so numbers line up.',
    },
    scenario: {
      fit: {
        zh: '详情页右侧摘要、订单快照、用户档案——字段在 8 个以内、值有长有短、整体只读的位置。',
        en: 'Detail-page summaries, order snapshots, user profiles: up to eight fields, values of mixed length, read-only overall.',
      },
      avoid: {
        zh: '字段超过 12 个、或需要编辑时别用：那是描述列表（`el-descriptions`）与表单的活；卡片一多，纵向空间会被卡片边距吃掉，扫描成本反而高于一张表。',
        en: 'Do not use it for more than twelve fields or anything editable; that is el-descriptions and form territory, and a wall of cards spends its vertical space on margins instead of information.',
      },
    },
    deps: [
      'app/components/base/NomiIcon.vue（标题与复制图标）',
      'app/utils/clipboard（`copyText`，http 内网下退回 execCommand）',
      'design tokens（`--bg` / `--border` / `--fg-muted` / `--radius-lg`）',
    ],
    dataContract: `/** 一行字段：值只有 null / 空串两种"暂无"，不用 undefined */
export interface InfoField {
  /** 稳定 key：v-for key 与「复制哪一个」的标识 */
  key: string;
  /** 字段名，≤800px 时移到值的上方 */
  label: string;
  /** 已格式化好的值；null 或 '' 一律渲染成「—」+ 视觉隐藏的「暂无」 */
  value: string | null;
  /** 长文本两行截断，完整值挂 title，DOM 里仍是全文 */
  multiline?: boolean;
  /** 行尾给复制按钮（订单号、邀请码这类会被取走的值） */
  copyable?: boolean;
  /** 数字 / 金额 / 编码：等宽字形，多张卡纵向才对得齐 */
  numeric?: boolean;
}

export interface InfoCardData {
  id: string;
  /** 真实存在的 ri:* 名字 */
  icon: string;
  title: string;
  /** 标题右侧状态；不给就不渲染徽标 */
  status?: { label: string; tone: 'brand' | 'warn' | 'danger' | 'neutral' };
  fields: InfoField[];
}`,
    a11y: {
      zh: '卡片是 `<section aria-labelledby>` 绑定标题；「标签 → 值」用真 `dl`（读屏念成一对，而不是两段无关文本）；空值渲染「—」并配一句视觉隐藏的「暂无」，不让读屏只念一个破折号；复制按钮的 `aria-label` 写明复制什么，结果由 `aria-live` 播报且不抢焦点；标签 `--fg-muted`、值 `--fg`，正文对比度按 4.5:1 校验。',
      en: 'The card is a section labelled by its heading; label/value pairs use a real dl so each pair is announced together; empty values render a dash plus a visually hidden "none" so screen readers never read a lone dash; copy buttons are labelled with what they copy and announce the result via aria-live without stealing focus; muted labels and full-contrast values keep the 4.5:1 body-text rule.',
    },
    responsive: {
      zh: '≥1200 两列卡片、标签列固定 76px；801~1199 单列、标签仍在左侧；≤800 标签移到值的上方一行（窄屏里「标签列 + 值」会把值压成一两个字符换行），长值不截断、卡片内无横向滚动。',
      en: 'Two card columns with a fixed 76px label column ≥1200, a single column with side labels at 801–1199, and ≤800 the label sits above the value so it never squeezes the text into one-character lines, with no horizontal scrolling inside a card.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '用户档案 + 订单快照两张卡，覆盖状态徽标、空值占位、两行截断、可复制值与等宽金额。',
          en: 'A profile card and an order snapshot covering status chips, empty placeholders, clamped long text, copyable values and tabular amounts.',
        },
        file: 'template/info-card/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['卡片', 'card', '信息', 'info', '详情', 'key-value', '摘要'],
  },
  {
    id: 'collapsible-card',
    group: 'template',
    category: 'card',
    name: { zh: '可折叠卡', en: 'Collapsible card' },
    desc: {
      zh: '标题行整条是按钮、点开才显示正文的分节卡片；折叠状态按卡 id 记忆在 `nomi:v1:docs-card-open`，并且能被外部「全部展开 / 收起」批量改。',
      en: 'A section card whose whole header is a button; the open state is remembered per card id under nomi:v1:docs-card-open and can be batch-changed from outside.',
    },
    scenario: {
      fit: {
        zh: '详情页里字段较多的分节（基础信息 / 高级配置 / 变更记录），默认收起，用户按需展开；也适合一页里并列五六块、但每次只看其中一块的配置页。',
        en: 'Field-heavy sections on a detail page (basics, advanced, change log) that stay collapsed until opened, and config pages with five or six parallel blocks where only one is read at a time.',
      },
      avoid: {
        zh: '用户必须每次都看到的内容别默认收起：错误、审批结论、待办提醒折起来在视觉上等于"这里什么都没说"，指望用户主动点开是不可靠的；这类内容也不该受"上次关掉了"的记忆影响。',
        en: 'Never default-collapse content the user must always see: errors, approval outcomes and reminders read as "nothing here" when folded, and relying on the user to open them is unreliable; such content must also not be silenced by a remembered state.',
      },
    },
    deps: [
      'app/utils/storage-key（`storageKey()` → `nomi:v1:docs-card-open`）',
      '@vueuse/core 的 `useStorage`（项目既有依赖，非新增）',
      'app/components/base/NomiIcon.vue（展开箭头）',
    ],
    dataContract: `export interface CollapsibleCardData {
  /** 记忆键的取值：改标题不该让"已展开"失效 */
  id: string;
  title: string;
  /** 收起时的摘要（如「8 个字段」）：只留一个标题的折叠条没有点开理由 */
  summary?: string;
  /** 首次访问的默认展开态；用户点过之后以记忆值为准 */
  defaultOpen?: boolean;
  /** 正文为空时的提示；不给就会出现一块点开空白的区域 */
  emptyHint?: string;
}

/** 折叠状态：一个对象存全部卡，形如 { [id]: boolean } */
export type CollapseState = Record<string, boolean>;`,
    a11y: {
      zh: '标题是原生 `<button aria-expanded aria-controls>`，Enter / Space 由按钮自带，不需要手写 keydown；收起时正文用 `v-show`（`display:none` 自动移出 Tab 序，`v-if` 则会销毁内容并丢掉内部状态）；正文是 `role="region"` 并由标题 `aria-labelledby` 命名；箭头方向随 `aria-expanded` 翻转，焦点环用 `--brand-500`；点击区最小 44px 高。',
      en: 'The header is a native button with aria-expanded and aria-controls, so Enter and Space come for free; collapsed bodies use v-show so display:none removes them from the tab order without destroying state; the body is a region named by the header, the arrow flips with aria-expanded, focus rings use the brand colour, and the hit area is at least 44px tall.',
    },
    responsive: {
      zh: '≥1200 标题、摘要在同一行且摘要靠右；801~1199 摘要允许折到标题下方一行；≤800 摘要独占一行、正文左内边距收到 16px，标题行高度不缩（缩了触控区就不够 44px）。',
      en: 'Title and summary share one row with the summary pushed right ≥1200, the summary may wrap under the title at 801–1199, and ≤800 the summary takes its own row while the header keeps its 44px touch height.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '四张卡：默认展开 / 默认收起 / 有摘要 / 内容为空各一张；顶部可「全部展开 / 收起 / 清除记忆」，刷新后状态保持。',
          en: 'Four cards covering default-open, default-closed, summary and empty; the toolbar expands, collapses or forgets everything, and the state survives a refresh.',
        },
        file: 'template/collapsible-card/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['卡片', 'card', '折叠', 'collapse', 'expand', '分节', '记忆'],
  },
  {
    id: 'action-card',
    group: 'template',
    category: 'card',
    name: { zh: '操作卡', en: 'Action card' },
    desc: {
      zh: '图标 + 标题 + 一句说明 + 一个动作的入口卡；禁用态写明原因并保留可聚焦，危险动作在卡内做二级确认。',
      en: 'An entry card with icon, title, one sentence and a single action; disabled cards stay focusable and explain why, and destructive actions confirm inline.',
    },
    scenario: {
      fit: {
        zh: '工作台或模块首页的"下一步做什么"入口区：新建、导入、生成报表这类 3~4 个并列入口，每个都值得一句说明。',
        en: 'The "what next" area of a workbench or module home: three or four parallel entries (create, import, generate) that each deserve one explanatory line.',
      },
      avoid: {
        zh: '行内只有一个动作时别套整卡（那是按钮的活）；一屏超过 6 张会变成卡片墙，用户得逐个读完说明才知道该点哪个——那时应该按任务分组或直接列表。',
        en: 'Do not wrap a single inline action in a card, and avoid more than six per screen: it becomes a wall the user must read card by card, which is when grouping or a plain list wins.',
      },
    },
    deps: [
      'app/components/base/NomiIcon.vue（卡片图标）',
      'design tokens（`--brand-50` / `--danger-bg` / `--radius-lg`）',
    ],
    dataContract: `export interface ActionCardAction {
  /** 动词开头的按钮文案 */
  label: string;
  /** primary 一屏只该有一个；danger 必须二次确认 */
  variant: 'primary' | 'secondary' | 'danger';
  /** 填了即禁用；内容必须写"为什么"，不能写"不可用" */
  disabledReason?: string;
}

export interface ActionCardData {
  id: string;
  /** 真实存在的 ri:* 名字 */
  icon: string;
  title: string;
  /** 一句话说明：这条操作为什么存在 */
  desc: string;
  action: ActionCardAction;
  /** 二级确认里的后果说明；danger 必填 */
  confirmText?: string;
}`,
    a11y: {
      zh: '卡片不是点击区（整块可点会把按钮嵌进可交互区域，Tab 会停两次、读屏报两遍同一个动作），只有底部按钮可聚焦；禁用用 `aria-disabled="true"` + 点击守卫而不是 `disabled` 属性——`disabled` 会让按钮掉出 Tab 序，用户永远读不到那行原因，原因通过 `aria-describedby` 绑定；危险动作的二级确认是 `role="group"`，取消在左、确认在右，误触成本落在取消；禁用态靠换色而不是 `opacity`（透明度会把文字压到 4.5:1 以下）；图标 `aria-hidden`，语义由标题与按钮承担。',
      en: 'The card is not a click target, because nesting a button inside a clickable card makes Tab stop twice and screen readers announce the same action twice; disabled uses aria-disabled plus a click guard rather than the disabled attribute, which would drop the button from the tab order and hide the reason linked via aria-describedby; the inline confirmation is a role=group with cancel on the left and confirm on the right; the off state changes colours instead of lowering opacity, which would push text below 4.5:1; icons are aria-hidden since the title and button carry the meaning.',
    },
    responsive: {
      zh: '≥1200 四列等宽、描述固定两行高度让按钮落在同一基线；801~1199 两列；≤800 单列、按钮占满卡宽且高度 44px。',
      en: 'Four equal columns ≥1200 with descriptions pinned to two lines so buttons share a baseline, two columns at 801–1199, and ≤800 a single column with full-width 44px buttons.',
    },
    i18nKeys: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '四张卡覆盖主操作 / 次操作 / 禁用（带原因）/ 危险（卡内二次确认）四态。',
          en: 'Four cards covering primary, secondary, disabled-with-reason and destructive with an inline confirmation.',
        },
        file: 'template/action-card/01-basic.vue',
      },
    ],
    since: '0.1.0',
    keywords: ['卡片', 'card', '操作', 'action', '入口', '工作台', '危险操作'],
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
