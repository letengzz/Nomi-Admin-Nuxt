/**
 * layout 组（布局内部件）。
 *
 * 与 base 的区别：这些件的视觉与尺寸依赖布局上下文（内容区宽度、侧栏宽度、
 * 顶栏高度），脱离布局单独展示时「看起来不对」是正常的。所以它们默认
 * `internal` —— 登记、给 1 个 demo、但不承诺 API 稳定；只有复用面确实跨页面
 * 的 field-tip / icon-button / page-content 定为 public，各配 2 个 demo。
 *
 * 2026-12-05 B 阶段收编：layout 从 1 条样例扩到 22 条，覆盖
 * `app/components/layout/` 下的全部复用件。
 */
import type { ComponentDoc } from './types';

export const LAYOUT_DOCS: readonly ComponentDoc[] = [
  {
    id: 'spinner',
    group: 'layout',
    stability: 'internal',
    name: { zh: '加载指示器', en: 'Spinner' },
    desc: {
      zh: '品牌双环加载指示器，取色全部走 --el-color-primary，换主题色与暗色自动跟随。',
      en: 'Branded dual-ring spinner; colors come from --el-color-primary so theme and dark mode follow automatically.',
    },
    source: 'app/components/layout/NomiSpinner.vue',
    props: [
      {
        name: 'size',
        desc: { zh: '边长（px）', en: 'Box size in px' },
        type: 'number',
        default: '64',
        since: '0.1.0',
      },
      {
        name: 'label',
        desc: {
          zh: '下方文案，同时作为 role="status" 的可访问名称',
          en: 'Caption below, also the accessible name of role="status"',
        },
        type: 'string',
        default: "''",
        since: '0.1.0',
      },
    ],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: 'size 控制边长，label 同时是文案与无障碍名称；取色跟随主题色。',
          en: 'size sets the box, label is both caption and accessible name; colors follow the theme.',
        },
        file: 'spinner/01-basic.vue',
      },
    ],
    deps: ['无第三方依赖（内联 SVG + CSS 变量）'],
    since: '0.1.0',
    keywords: ['加载', 'loading', 'spinner', '转圈'],
  },
  {
    id: 'header-bar',
    group: 'layout',
    stability: 'internal',
    name: { zh: '顶栏', en: 'Header Bar' },
    desc: {
      zh: '60px 主行 + 第二行工作标签栏，整块由布局的 #app-header 吸顶。每个按钮的显隐由 useHeaderBar() 的三级开关（硬开关 && 软开关 && 宽度）决定，组件本身不读配置。',
      en: 'A 60px main row plus a work-tab row, made sticky by the layout shell. Each button’s visibility comes from the three-level switches in useHeaderBar(); the component reads no config directly.',
    },
    source: 'app/components/layout/NomiHeaderBar.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '完整顶栏', en: 'Full header' },
        desc: {
          zh: '依赖布局 store 与菜单 store；示例里菜单与标签都是当前会话的真实状态。',
          en: 'Depends on the layout and menu stores; the demo shows the real state of this session.',
        },
        file: 'header-bar/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Dropdown / Popover）',
      '@vueuse/core（useFullscreen / useWindowSize）',
      'app/composables/useHeaderBar.ts / useLayout.ts',
      'app/stores/layout.ts / menu.ts / notification.ts / setting.ts / site.ts',
    ],
    since: '0.1.0',
    keywords: ['顶栏', 'header', '导航', '工作标签', '布局'],
  },
  {
    id: 'sidebar-menu',
    group: 'layout',
    stability: 'internal',
    name: { zh: '侧栏菜单', en: 'Sidebar Menu' },
    desc: {
      zh: '一个组件承担三种渲染：left 的完整树、top-left / dual-menu 的二级切片、dual-menu 额外的一级图标列。top 模式下整块不渲染，外壳宽度塌成 0，不触发 flex 抖动。',
      en: 'One component renders three modes: the full tree for left, a sliced second level for top-left and dual-menu, plus the icon rail for dual-menu. In top mode it renders nothing and collapses to zero width without flex jitter.',
    },
    source: 'app/components/layout/NomiSidebarMenu.vue',
    props: [],
    events: [
      {
        name: 'navigate',
        desc: { zh: '移动端抽屉里点中菜单后触发，布局据此关闭抽屉', en: 'Fires after picking a menu in the mobile drawer so the layout can close it' },
        since: '0.1.0',
      },
    ],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '完整侧栏', en: 'Full sidebar' },
        desc: {
          zh: '高度与主题取自 layout store；示例放进固定尺寸盒子，避免撑开整页。',
          en: 'Height and theme come from the layout store; the demo constrains it to a fixed box.',
        },
        file: 'sidebar-menu/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Menu / Scrollbar / Tooltip）',
      '@vueuse/core（useWindowSize）',
      'app/composables/useLayout.ts（useMobileDrawer）',
      'app/stores/layout.ts / site.ts',
    ],
    since: '0.1.0',
    keywords: ['侧栏', 'sidebar', '菜单', '导航', '折叠'],
  },
  {
    id: 'sidebar-submenu',
    group: 'layout',
    stability: 'internal',
    name: { zh: '侧栏子菜单', en: 'Sidebar Submenu' },
    desc: {
      zh: '递归把菜单树翻译成 ElSubMenu / ElMenuItem，不持有状态；导航统一由父级 ElMenu 的 @select 处理，目录项的 index 以 # 开头由父级过滤。',
      en: 'Recursively maps the menu tree to ElSubMenu / ElMenuItem and holds no state; navigation is handled by the parent ElMenu, and group entries use a # index that the parent filters out.',
    },
    source: 'app/components/layout/NomiSidebarSubmenu.vue',
    props: [
      {
        name: 'list',
        desc: { zh: '菜单树（可递归含 children）', en: 'Menu tree, recursively including children' },
        type: 'readonly NomiMenuItem[]',
        required: true,
        since: '0.1.0',
      },
    ],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '两級菜单', en: 'Two levels' },
        desc: {
          zh: '必须放在 ElMenu 内；index 就是路由 path，点击由父级统一导航。',
          en: 'Must live inside ElMenu; the index is the route path and the parent handles navigation.',
        },
        file: 'sidebar-submenu/01-basic.vue',
      },
    ],
    deps: ['element-plus（Menu / SubMenu / MenuItem）'],
    since: '0.1.0',
    keywords: ['子菜单', 'submenu', '递归', '菜单树'],
  },
  {
    id: 'page-content',
    group: 'layout',
    stability: 'public',
    name: { zh: '内容区容器', en: 'Page Content' },
    desc: {
      zh: '页面内容容器：页面过渡（按 fullPath 取 key）、KeepAlive 交给 NuxtPage、刷新时重建 slot 子树、全屏页用 fixed 浮层盖住布局、定高页把滚动交给表格。',
      en: 'The page content container: page transitions keyed by fullPath, KeepAlive delegated to NuxtPage, refresh rebuilds the slot subtree, full-page routes overlay the layout, and fill pages scroll inside their table.',
    },
    source: 'app/components/layout/NomiPageContent.vue',
    props: [],
    events: [],
    slots: [
      {
        name: 'default',
        desc: { zh: '页面内容（布局的 <slot /> 从这里进来）', en: 'Page content, forwarded from the layout slot' },
        since: '0.1.0',
      },
    ],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '最小内容也会铺满内容区高度；示例用固定高度盒子展示。',
          en: 'Even minimal content fills the content height; the demo uses a fixed-height box.',
        },
        file: 'page-content/01-basic.vue',
      },
      {
        title: { zh: '多块内容', en: 'Multiple blocks' },
        desc: {
          zh: '多个区块时的间距与滚动由容器负责，页面自己不再包一层滚动盒子。',
          en: 'The container owns spacing and scrolling for multiple blocks, so pages do not wrap another scroller.',
        },
        file: 'page-content/02-multiple.vue',
      },
    ],
    deps: [
      'app/composables/useLayout.ts（useLayoutHeight）',
      'app/stores/layout.ts',
      'app/components/layout/NomiPageLoading.vue / NomiTopNotice.vue',
    ],
    since: '0.1.0',
    keywords: ['内容区', 'content', '页面容器', '过渡', '全屏'],
  },
  {
    id: 'breadcrumb',
    group: 'layout',
    stability: 'internal',
    name: { zh: '面包屑', en: 'Breadcrumb' },
    desc: {
      zh: '面包屑只在有侧栏的布局（left / dual-menu）显示，顶部菜单已经表达路径时就冗余。数据来自菜单扁平表，不解析 URL 字符串。',
      en: 'Shown only in layouts with a sidebar (left / dual-menu), where top menus would make it redundant. Levels come from the flattened menu table, not from parsing URLs.',
    },
    source: 'app/components/layout/NomiBreadcrumb.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '当前路径', en: 'Current path' },
        desc: {
          zh: '读的是真实路由与菜单树，所以示例显示的就是你此刻所在的层级。',
          en: 'It reads the real route and menu tree, so the demo shows where you actually are.',
        },
        file: 'breadcrumb/01-basic.vue',
      },
    ],
    deps: ['app/composables/useLayout.ts（useLayoutComputed）', 'useMenuTitle'],
    since: '0.1.0',
    keywords: ['面包屑', 'breadcrumb', '层级', '导航'],
  },
  {
    id: 'work-tab',
    group: 'layout',
    stability: 'internal',
    name: { zh: '工作标签栏', en: 'Work Tab Bar' },
    desc: {
      zh: '多标签栏：点击切换、关闭后激活相邻、固定标签不可关、右键五种关闭操作。滚动用原生 overflow-x + scrollIntoView，关闭时同步写入 keepAliveExclude。',
      en: 'The work-tab bar: click to switch, closing activates a neighbour, pinned tabs cannot close, and the context menu offers five close operations. Scrolling is native overflow-x plus scrollIntoView, and closing syncs keepAliveExclude.',
    },
    source: 'app/components/layout/NomiWorkTab.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '当前标签', en: 'Current tabs' },
        desc: {
          zh: '标签来自 worktab store，示例里看到的是当前会话打开过的页面。',
          en: 'Tabs come from the worktab store; the demo shows the pages opened in this session.',
        },
        file: 'work-tab/01-basic.vue',
      },
    ],
    deps: ['app/stores/layout.ts / worktab.ts', 'app/utils/path.ts（normalizeMenuPath）'],
    since: '0.1.0',
    keywords: ['标签', 'tab', '多标签', 'worktab', 'keepalive'],
  },
  {
    id: 'logo',
    group: 'layout',
    stability: 'internal',
    name: { zh: '品牌标识', en: 'Logo' },
    desc: {
      zh: '全站共用同一枚渐变品牌主标：上传过 LOGO 显示图片，否则使用内置 webp（浅色底透明版 / 深色底圆角底座版）；variant 可切换自动、主标与深色版，名称读 site.name。',
      en: 'One gradient brand mark for the whole site: shows the uploaded logo when present, otherwise the built-in webp (transparent for light backgrounds, rounded dark tile for dark ones); variant selects auto, brand or dark, and the name comes from site.name.',
    },
    source: 'app/components/layout/NomiLogo.vue',
    props: [
      {
        name: 'size',
        desc: { zh: '标记边长（px）', en: 'Mark size in px' },
        type: 'number',
        default: '34',
        since: '0.1.0',
      },
      {
        name: 'showText',
        desc: { zh: '是否在标记右侧显示系统名', en: 'Whether to render the system name next to the mark' },
        type: 'boolean',
        default: 'false',
        since: '0.1.0',
      },
      {
        name: 'variant',
        desc: {
          zh: 'auto 跟随全站主题，brand 固定品牌主标，dark 固定深色背景版',
          en: 'auto follows the site theme, brand forces the primary mark, dark forces the dark-background mark',
        },
        type: "'auto' | 'brand' | 'dark'",
        default: "'auto'",
        since: '0.1.0',
      },
    ],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '三个尺寸 + 带文字；图形与文案都来自系统配置。',
          en: 'Three sizes plus the wordmark; both glyph and text come from site config.',
        },
        file: 'logo/01-basic.vue',
      },
    ],
    deps: ['app/stores/site.ts'],
    since: '0.1.0',
    keywords: ['logo', '品牌', '标识', '系统名'],
  },
  {
    id: 'page-loading',
    group: 'layout',
    stability: 'internal',
    name: { zh: '页面加载遮罩', en: 'Page Loading' },
    desc: {
      zh: '内容区正中的加载遮罩，状态直接取 useLoadingIndicator()：自带 200ms 延迟显示与 500ms 延迟隐藏，快到看不出来的导航不会闪一下。',
      en: 'A loading overlay centred in the content area, driven by useLoadingIndicator(): a 200ms show delay and 500ms hide delay prevent flashes on fast navigations.',
    },
    source: 'app/components/layout/NomiPageLoading.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '触发一次加载', en: 'Trigger a load' },
        desc: {
          zh: '按钮调用 Nuxt 的加载指示器开始 / 结束，遮罩由真实状态驱动。',
          en: 'The button starts and finishes Nuxt’s loading indicator; the overlay reacts to the real state.',
        },
        file: 'page-loading/01-basic.vue',
      },
    ],
    deps: ['app/components/layout/NomiSpinner.vue', 'Nuxt useLoadingIndicator()'],
    since: '0.1.0',
    keywords: ['加载', '遮罩', 'loading', '页面'],
  },
  {
    id: 'icon-button',
    group: 'layout',
    stability: 'public',
    name: { zh: '图标按钮', en: 'Icon Button' },
    desc: {
      zh: '顶栏统一图标按钮：图标 + tooltip + 旋转动效。显隐由 useHeaderBar() 决定，组件不碰 store；必须显式声明 click，否则根节点是 ElTooltip 时点击事件会被丢掉。',
      en: 'The header icon button: icon, tooltip and spin animation. Visibility is decided by useHeaderBar(); the component never touches the store. click must be declared explicitly or it is lost through the ElTooltip root.',
    },
    source: 'app/components/layout/NomiIconButton.vue',
    props: [
      {
        name: 'icon',
        desc: { zh: '图标名（Iconify 格式）', en: 'Icon name in Iconify form' },
        type: 'string',
        required: true,
        since: '0.1.0',
      },
      {
        name: 'label',
        desc: { zh: 'tooltip 文案与无障碍名称', en: 'Tooltip text and accessible name' },
        type: 'string',
        default: "''",
        since: '0.1.0',
      },
      {
        name: 'size',
        desc: { zh: '图标字号（px）', en: 'Icon size in px' },
        type: 'number',
        default: '19',
        since: '0.1.0',
      },
      {
        name: 'active',
        desc: { zh: '选中 / 展开态', en: 'Active / expanded state' },
        type: 'boolean',
        default: 'false',
        since: '0.1.0',
      },
      {
        name: 'dot',
        desc: { zh: '右上角未读红点', en: 'Unread dot in the top-right corner' },
        type: 'boolean',
        default: 'false',
        since: '0.1.0',
      },
      {
        name: 'spinOnHover',
        desc: { zh: '悬浮与点击转满一圈（刷新 / 设置）', en: 'Spin a full turn on hover and click (refresh / settings)' },
        type: 'boolean',
        default: 'false',
        since: '0.1.0',
      },
      {
        name: 'tooltipDisabled',
        desc: { zh: '下拉展开时隐藏 tooltip，避免气泡挡住菜单项', en: 'Hide the tooltip while a dropdown is open so it does not cover items' },
        type: 'boolean',
        default: 'false',
        since: '0.1.0',
      },
    ],
    events: [
      {
        name: 'click',
        desc: { zh: '点击按钮；事件来自内部 button 而不是 ElTooltip 根节点', en: 'Button click; emitted from the inner button, not the ElTooltip root' },
        payload: 'event: MouseEvent',
        since: '0.1.0',
      },
    ],
    slots: [
      {
        name: 'default',
        desc: { zh: '自定义内容；省略时只渲染 icon', en: 'Custom content; renders the icon only when omitted' },
        since: '0.1.0',
      },
    ],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: 'icon + label 即可用；label 同时是 tooltip 与 aria-label。',
          en: 'icon plus label is enough; label is both tooltip and aria-label.',
        },
        file: 'icon-button/01-basic.vue',
      },
      {
        title: { zh: '状态与动效', en: 'States & motion' },
        desc: {
          zh: 'active / dot / spinOnHover 三种状态可以叠加，刷新与设置按钮用它表达「正在处理」。',
          en: 'active, dot and spinOnHover can combine; refresh and settings use it to show work in progress.',
        },
        file: 'icon-button/02-states.vue',
      },
    ],
    deps: ['element-plus（Tooltip）', 'app/components/base/NomiIcon.vue'],
    since: '0.1.0',
    keywords: ['图标按钮', 'icon button', 'tooltip', '旋转'],
  },
  {
    id: 'field-tip',
    group: 'layout',
    stability: 'public',
    name: { zh: '字段说明气泡', en: 'Field Tip' },
    desc: {
      zh: '表单标签后的说明小图标：悬停或键盘聚焦展开，不再白占一行高度。根节点是自己的 span 而不是 ElTooltip，标签里的定位才能稳定落到这颗盒子上。',
      en: 'The small info icon after a form label: opens on hover or keyboard focus and saves a whole line of height. Its root is a span, not ElTooltip, so label-relative positioning stays stable.',
    },
    source: 'app/components/layout/NomiFieldTip.vue',
    props: [
      {
        name: 'content',
        desc: { zh: '气泡里的说明文字', en: 'Text shown in the bubble' },
        type: 'string',
        required: true,
        since: '0.1.0',
      },
      {
        name: 'label',
        desc: { zh: '无障碍名称；默认沿用 content', en: 'Accessible name; falls back to content' },
        type: 'string',
        default: '—',
        since: '0.1.0',
      },
    ],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '跟在标签后面；悬停 / 聚焦都能展开，触屏点一下同样可见。',
          en: 'Placed after a label; hover or focus opens it, and a tap works on touch screens.',
        },
        file: 'field-tip/01-basic.vue',
      },
      {
        title: { zh: '表单行内', en: 'Inside a form row' },
        desc: {
          zh: '与 Element Plus 的 label 同排，不影响输入框对齐。',
          en: 'Sits inline with an Element Plus label without breaking input alignment.',
        },
        file: 'field-tip/02-form-row.vue',
      },
    ],
    deps: ['element-plus（Tooltip）', 'app/components/base/NomiIcon.vue'],
    since: '0.1.0',
    keywords: ['提示', 'tip', '表单', '说明', 'tooltip'],
  },
  {
    id: 'fast-enter',
    group: 'layout',
    stability: 'internal',
    name: { zh: '快速入口', en: 'Fast Enter' },
    desc: {
      zh: '顶栏快速入口：触发器由默认插槽提供（通常是 NomiIconButton），面板内容在这里。读 menu store，接真实后端后入口自动跟着菜单走。',
      en: 'The header shortcut: the trigger comes from the default slot (usually NomiIconButton) and the panel lives here. It reads the menu store, so entries follow the backend menu automatically.',
    },
    source: 'app/components/layout/NomiFastEnter.vue',
    props: [],
    events: [],
    slots: [
      {
        name: 'default',
        desc: { zh: '触发器内容（放在 ElPopover 的 reference 里）', en: 'Trigger content placed in the ElPopover reference' },
        since: '0.1.0',
      },
    ],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '默认插槽放一颗图标按钮即可；面板里取前 8 个菜单入口。',
          en: 'Put an icon button in the default slot; the panel lists the first eight menu entries.',
        },
        file: 'fast-enter/01-basic.vue',
      },
    ],
    deps: ['element-plus（Popover）', 'app/components/base/NomiIcon.vue', 'app/stores/menu.ts'],
    since: '0.1.0',
    keywords: ['快速入口', '快接', 'fast', '快捷', 'popover'],
  },
  {
    id: 'user-menu',
    group: 'layout',
    stability: 'internal',
    name: { zh: '用户菜单', en: 'User Menu' },
    desc: {
      zh: '顶栏里唯一无条件显示的组件（身份入口不该被软开关关掉）：头像、名称与个人中心 / 系统设置 / 退出登录三项。退出时先清服务端 token，再清前端权限。',
      en: 'The one header component that is never soft-switched off: avatar, name and profile / settings / logout. Logout clears the server token first, then local permissions.',
    },
    source: 'app/components/layout/NomiUserMenu.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '显示当前会话身份；示例里点「退出登录」会真的退出，走查时请留意。',
          en: 'Shows the current identity; choosing logout in this demo really signs out, so be aware when reviewing.',
        },
        file: 'user-menu/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Dropdown）',
      'app/stores/user.ts / permission.ts',
      'app/services/permission.ts（logoutAdmin）',
    ],
    since: '0.1.0',
    keywords: ['用户', 'user', '头像', '退出', '账号'],
  },
  {
    id: 'notification',
    group: 'layout',
    stability: 'internal',
    name: { zh: '通知抽屉', en: 'Notification Drawer' },
    desc: {
      zh: '挂在全局层、由事件总线 openNotification 打开的通知抽屉。已读状态放在 notification store，顶栏红点与抽屉小圆点同时消失，刷新也保持。',
      en: 'A notification drawer mounted in the global layer and opened via the openNotification bus event. Read state lives in the notification store so the header dot and list dots clear together and survive refreshes.',
    },
    source: 'app/components/layout/NomiNotification.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '打开抽屉', en: 'Open the drawer' },
        desc: {
          zh: '按钮发一次 openNotification 事件；抽屉本体挂在布局的全局层，不在示例里重复挂载。',
          en: 'The button emits openNotification; the drawer lives in the layout global layer and is not mounted twice here.',
        },
        file: 'notification/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Drawer）',
      '@vueuse/core（useWindowSize）',
      'app/stores/notification.ts',
      'app/services/permission.ts（fetchMyNotices）',
      'app/utils/bus.ts',
    ],
    since: '0.1.0',
    keywords: ['通知', 'notification', '抽屉', '公告', '未读'],
  },
  {
    id: 'top-notice',
    group: 'layout',
    stability: 'internal',
    name: { zh: '顶部公告条', en: 'Top Notice' },
    desc: {
      zh: '置顶公告滚动条：单条过长时跑马灯（hover 暂停），多条按 8s 轮播且两侧箭头 / 圆点可手动切换；数据与铃铛共用 notification store。',
      en: 'A marquee bar for pinned notices: long text scrolls and pauses on hover, multiple notices rotate every 8s with manual arrows and dots; data is shared with the bell through the notification store.',
    },
    source: 'app/components/layout/NomiTopNotice.vue',
    props: [],
    events: [
      {
        name: 'close',
        desc: { zh: '点击关闭；是否「本次会话不再显示」由父级决定', en: 'Close click; whether to hide for the session is the parent’s call' },
        since: '0.1.0',
      },
    ],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '两条置顶', en: 'Two pinned notices' },
        desc: {
          zh: '示例临时写入两条置顶公告，离开时恢复原数据，不影响顶栏未读数。',
          en: 'The demo seeds two pinned notices and restores the previous items on unmount, so unread counts stay untouched.',
        },
        file: 'top-notice/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Tag）',
      'app/stores/notification.ts',
      'app/utils/notice-marquee.ts',
    ],
    since: '0.1.0',
    keywords: ['公告', '顶部', '跑马灯', '轮播', 'notice'],
  },
  {
    id: 'settings-panel',
    group: 'layout',
    stability: 'internal',
    name: { zh: '设置面板', en: 'Settings Panel' },
    desc: {
      zh: '所有布局状态的写入口：菜单模式、主题、标签样式、页面过渡、软开关。改一个下拉框会连锁改 menuType / menuOpen / menuTheme，四个区域组件随之重渲染。',
      en: 'The single write entry for layout state: menu mode, theme, tab style, page transition and soft switches. One change cascades through menuType / menuOpen / menuTheme and re-renders every area component.',
    },
    source: 'app/components/layout/NomiSettingsPanel.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '打开设置', en: 'Open settings' },
        desc: {
          zh: '按钮发 openSetting 事件；面板挂在全局层，改这里的选项会立刻作用到当前页面。',
          en: 'The button emits openSetting; the panel lives in the global layer and changes apply to this page immediately.',
        },
        file: 'settings-panel/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Drawer / Select / Switch / Slider）',
      '@vueuse/core（useWindowSize）',
      'app/composables/useHeaderBar.ts',
      'app/stores/layout.ts / setting.ts',
    ],
    since: '0.1.0',
    keywords: ['设置', 'settings', '主题', '布局', '抽屉'],
  },
  {
    id: 'global-search',
    group: 'layout',
    stability: 'internal',
    name: { zh: '全局搜索', en: 'Global Search' },
    desc: {
      zh: '顶栏搜索框只是触发器，真正的对话框挂在全局层：检索菜单扁平表，历史存在 user store（换设备不同步、换账号不继承）。',
      en: 'The header box is only a trigger; the dialog lives in the global layer. It searches the flattened menu and keeps history in the user store, which is per-device and per-account.',
    },
    source: 'app/components/layout/NomiGlobalSearch.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '打开搜索', en: 'Open search' },
        desc: {
          zh: '按钮发 openSearch 事件；↑↓ 选择、Enter 跳转由对话框自己处理。',
          en: 'The button emits openSearch; the dialog handles arrow keys and Enter itself.',
        },
        file: 'global-search/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Dialog / Input）',
      '@vueuse/core（useWindowSize）',
      'app/stores/menu.ts / user.ts',
      'app/utils/bus.ts',
    ],
    since: '0.1.0',
    keywords: ['搜索', 'search', '全局', '菜单检索'],
  },
  {
    id: 'horizontal-menu',
    group: 'layout',
    stability: 'internal',
    name: { zh: '水平菜单', en: 'Horizontal Menu' },
    desc: {
      zh: '顶部水平菜单（top 布局）：一级直接跳，带子项的用 Dropdown 在 hover 时展开二级。菜单路径去掉语言前缀再比对，切语言后不会整排失高亮。',
      en: 'The top horizontal menu for the top layout: first-level items navigate, items with children expand on hover. Paths are compared without the locale prefix so switching language keeps highlights.',
    },
    source: 'app/components/layout/NomiHorizontalMenu.vue',
    props: [
      {
        name: 'list',
        desc: { zh: '一级菜单树（children 用于二级下拉）', en: 'First-level menu tree; children feed the dropdown' },
        type: 'readonly NomiMenuItem[]',
        required: true,
        since: '0.1.0',
      },
    ],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '示例用 # 占位路径，点开只展开下拉、不发生页面跳转。',
          en: 'The demo uses # placeholder paths, so clicking only opens the dropdown and never navigates away.',
        },
        file: 'horizontal-menu/01-basic.vue',
      },
    ],
    deps: ['element-plus（Dropdown）', 'app/components/base/NomiIcon.vue'],
    since: '0.1.0',
    keywords: ['水平菜单', 'horizontal', '顶部菜单', 'top'],
  },
  {
    id: 'mixed-menu',
    group: 'layout',
    stability: 'internal',
    name: { zh: '混合菜单', en: 'Mixed Menu' },
    desc: {
      zh: '混合菜单（top-left 布局）：顶部只放一级，点击一级跳到它下面第一个可导航叶子，侧栏随之切成该组 children。',
      en: 'The mixed menu for top-left: only first-level items sit on top; clicking one jumps to its first navigable leaf and the sidebar switches to that group’s children.',
    },
    source: 'app/components/layout/NomiMixedMenu.vue',
    props: [
      {
        name: 'list',
        desc: { zh: '一级菜单树', en: 'First-level menu tree' },
        type: 'readonly NomiMenuItem[]',
        required: true,
        since: '0.1.0',
      },
    ],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '示例只给两个文档中心入口，点击不会离开文档页。',
          en: 'The demo only exposes the two docs centers, so clicking never leaves the docs pages.',
        },
        file: 'mixed-menu/01-basic.vue',
      },
    ],
    deps: ['app/composables/useLayout.ts（useLayoutComputed）', 'app/components/base/NomiIcon.vue'],
    since: '0.1.0',
    keywords: ['混合菜单', 'mixed', 'top-left', '一级菜单'],
  },
  {
    id: 'site-footer',
    group: 'layout',
    stability: 'internal',
    name: { zh: '页脚', en: 'Site Footer' },
    desc: {
      zh: '版权与备案页脚：由系统配置的「显示版权声明」开关控制显隐；开关关掉或版权 / 备案号都为空时整块不渲染，不留空白。',
      en: 'The copyright and ICP footer: visibility follows the site config switch; when it is off or both fields are empty the footer renders nothing rather than a blank strip.',
    },
    source: 'app/components/layout/NomiSiteFooter.vue',
    props: [
      {
        name: 'variant',
        desc: { zh: '版式：后台跟随内容流 / 授权页贴底居中', en: 'Layout: admin follows the content flow, auth sits at the bottom centre' },
        type: "'admin' | 'auth'",
        default: "'admin'",
        since: '0.1.0',
      },
    ],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '两种版式', en: 'Both variants' },
        desc: {
          zh: '示例临时补一份版权与备案号（配置为空时页脚本来不渲染），离开后恢复。',
          en: 'The demo temporarily seeds copyright and ICP values (an empty config renders nothing) and restores them on unmount.',
        },
        file: 'site-footer/01-basic.vue',
      },
    ],
    deps: ['app/stores/site.ts'],
    since: '0.1.0',
    keywords: ['页脚', 'footer', '版权', '备案'],
  },
  {
    id: 'watermark',
    group: 'layout',
    stability: 'internal',
    name: { zh: '水印', en: 'Watermark' },
    desc: {
      zh: '常驻挂载但只在软开关打开时绘制：SVG data URI 平铺，不拦截点击。文案由 utils/watermark.ts 拼装（系统名 / 用户 / 时间 / 登录 IP），首帧留空避免水合不一致。',
      en: 'Always mounted but paints only when the soft switch is on: an SVG data URI tile that never blocks clicks. Text is built by utils/watermark.ts (system / user / time / IP) and left empty on the first frame to avoid hydration mismatch.',
    },
    source: 'app/components/layout/NomiWatermark.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '水印平铺效果', en: 'Tile preview' },
        desc: {
          zh: '示例直接用同一份 buildWatermarkSvg 生成铺满的预览；真实组件是 fixed 覆盖层，不在正文里挂载。',
          en: 'The demo paints a tiled preview with the same buildWatermarkSvg; the real component is a fixed overlay and is not mounted inline.',
        },
        file: 'watermark/01-basic.vue',
      },
    ],
    deps: [
      'app/utils/watermark.ts',
      'app/stores/layout.ts / user.ts / permission.ts / setting.ts / site.ts',
    ],
    since: '0.1.0',
    keywords: ['水印', 'watermark', '防盗', '平铺'],
  },
  {
    id: 'global-component',
    group: 'layout',
    stability: 'internal',
    name: { zh: '全局组件宿主', en: 'Global Component Host' },
    desc: {
      zh: '全局浮层宿主（设置面板 / 全局搜索 / 通知抽屉 / 水印）：挂在没有 overflow 的 #app-global 下，保证 position: fixed 相对视口，并让浮层独立于路由生命周期。',
      en: 'Hosts the global overlays (settings, search, notifications, watermark) under #app-global, which has no overflow, so fixed positioning is viewport-relative and overlays outlive route changes.',
    },
    source: 'app/components/layout/NomiGlobalComponent.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '宿主位置与清单', en: 'Host and list' },
        desc: {
          zh: '宿主本身没有视觉，示例画出它的挂载位置与四件浮层，避免整块空白让人误以为坏了。',
          en: 'The host has no visuals; the demo sketches its mount point and four overlays so the blank render is not mistaken for breakage.',
        },
        file: 'global-component/01-basic.vue',
      },
    ],
    deps: [
      'app/constants/layout.ts（HEADER_BAR_CONFIG）',
      'app/components/layout/NomiSettingsPanel.vue / NomiGlobalSearch.vue / NomiNotification.vue / NomiWatermark.vue（异步加载）',
    ],
    since: '0.1.0',
    keywords: ['全局', 'global', '浮层', '宿主', '挂载'],
  },
];
