/**
 * 权限节点 / 角色 / 部门 / 账号 / 语言的**种子数据**。
 *
 * 放在 shared/ 而不是 server/database/ 的原因：
 *   · 服务端首次建表要把它们写进库（server/database/seed.ts）；
 *   · 前端演示站（NUXT_PUBLIC_DEMO=1）不连数据库，直接拿同一份数据渲染。
 * 两边引同一份常量，演示里看到的菜单/部门/成员才和真机种子完全一致；
 * 各写一份迟早会出现「演示有八个菜单、真机只有七个」这种对不上的问题。
 *
 * 这里只放纯数据（无 import、无 Node 依赖），保证能被浏览器打包。
 */

export type RuleType = 'menu_dir' | 'menu' | 'button';

export interface RuleSeed {
  id: number;
  pid: number;
  type: RuleType;
  name: string;
  path: string;
  title: string;
  icon?: string;
  weigh?: number;
  remark?: string;
}

/**
 * 规则节点。`name` 是接口鉴权用的标识（大小写不敏感），`path` 是前端路由。
 * 只有 menu 型需要 path；button 型只对 authNode（按钮显隐）与接口验权有意义。
 *
 * `weigh` 决定同一父级下的先后：菜单树按「权重倒序 + id 正序」排，
 * 所以系统管理下的四件事要显式给权重，否则只能按 id 撞运气。
 */
export const SEED_RULES: readonly RuleSeed[] = [
  { id: 1, pid: 0, type: 'menu', name: 'dashboard', path: '/admin', title: 'layout.menu.dashboard', icon: 'ri:dashboard-line', weigh: 100 },
  { id: 2, pid: 0, type: 'menu', name: 'analytics', path: '/admin/analytics', title: 'layout.menu.analytics', icon: 'ri:bar-chart-line', weigh: 90 },

  { id: 3, pid: 0, type: 'menu_dir', name: 'business', path: '#group-business', title: 'layout.menu.business', icon: 'ri:layout-grid-line', weigh: 80 },
  { id: 9, pid: 3, type: 'menu', name: 'business/orders', path: '/admin/orders', title: 'layout.menu.orders', icon: 'ri:file-list-3-line' },
  { id: 10, pid: 9, type: 'button', name: 'business/orders/index', path: '', title: 'auth.action.view' },
  { id: 11, pid: 9, type: 'button', name: 'business/orders/add', path: '', title: 'auth.action.add' },
  { id: 12, pid: 9, type: 'button', name: 'business/orders/edit', path: '', title: 'auth.action.edit' },
  { id: 13, pid: 9, type: 'button', name: 'business/orders/del', path: '', title: 'auth.action.delete' },
  { id: 14, pid: 3, type: 'menu', name: 'business/orderDetail', path: '/admin/orders/detail', title: 'layout.menu.orderDetail', icon: 'ri:file-text-line' },

  { id: 15, pid: 0, type: 'menu_dir', name: 'system', path: '#group-system', title: 'layout.menu.system', icon: 'ri:settings-3-line', weigh: 70 },

  // 用户管理（id 4-8 沿用旧节点，避免已有安装升级时角色授权指向空 id）
  { id: 4, pid: 15, type: 'menu', name: 'system/user', path: '/admin/system/users', title: 'layout.menu.users', icon: 'ri:group-line', weigh: 60 },
  { id: 5, pid: 4, type: 'button', name: 'system/user/index', path: '', title: 'auth.action.view' },
  { id: 6, pid: 4, type: 'button', name: 'system/user/add', path: '', title: 'auth.action.add' },
  { id: 7, pid: 4, type: 'button', name: 'system/user/edit', path: '', title: 'auth.action.edit' },
  { id: 8, pid: 4, type: 'button', name: 'system/user/del', path: '', title: 'auth.action.delete' },
  { id: 40, pid: 4, type: 'button', name: 'system/user/status', path: '', title: 'auth.action.status' },
  { id: 41, pid: 4, type: 'button', name: 'system/user/resetPwd', path: '', title: 'auth.action.resetPwd' },

  // 部门管理
  { id: 42, pid: 15, type: 'menu', name: 'system/department', path: '/admin/system/departments', title: 'layout.menu.departments', icon: 'ri:organization-chart', weigh: 50 },
  { id: 43, pid: 42, type: 'button', name: 'system/department/index', path: '', title: 'auth.action.view' },
  { id: 44, pid: 42, type: 'button', name: 'system/department/add', path: '', title: 'auth.action.add' },
  { id: 45, pid: 42, type: 'button', name: 'system/department/edit', path: '', title: 'auth.action.edit' },
  { id: 46, pid: 42, type: 'button', name: 'system/department/del', path: '', title: 'auth.action.delete' },

  // 通知公告：字段口径见 announcement 表；权重落在用户(60)与部门(50)之间
  { id: 64, pid: 15, type: 'menu', name: 'system/notice', path: '/admin/system/notices', title: 'layout.menu.notices', icon: 'ri:notification-4-line', weigh: 55 },
  { id: 65, pid: 64, type: 'button', name: 'system/notice/index', path: '', title: 'auth.action.view' },
  { id: 66, pid: 64, type: 'button', name: 'system/notice/add', path: '', title: 'auth.action.add' },
  { id: 67, pid: 64, type: 'button', name: 'system/notice/edit', path: '', title: 'auth.action.edit' },
  { id: 68, pid: 64, type: 'button', name: 'system/notice/del', path: '', title: 'auth.action.delete' },

  // 角色管理（路由是 /admin/system/roles，节点名沿用 system/role）
  { id: 19, pid: 15, type: 'menu', name: 'system/role', path: '/admin/system/roles', title: 'layout.menu.roles', icon: 'ri:user-settings-line', weigh: 40 },
  { id: 20, pid: 19, type: 'button', name: 'system/role/index', path: '', title: 'auth.action.view' },
  { id: 21, pid: 19, type: 'button', name: 'system/role/add', path: '', title: 'auth.action.add' },
  { id: 22, pid: 19, type: 'button', name: 'system/role/edit', path: '', title: 'auth.action.edit' },
  { id: 23, pid: 19, type: 'button', name: 'system/role/del', path: '', title: 'auth.action.delete' },

  { id: 29, pid: 15, type: 'menu', name: 'system/rule', path: '/admin/system/rules', title: 'layout.menu.rules', icon: 'ri:menu-line', weigh: 30 },
  { id: 30, pid: 29, type: 'button', name: 'system/rule/index', path: '', title: 'auth.action.view' },
  { id: 31, pid: 29, type: 'button', name: 'system/rule/add', path: '', title: 'auth.action.add' },
  { id: 32, pid: 29, type: 'button', name: 'system/rule/edit', path: '', title: 'auth.action.edit' },
  { id: 33, pid: 29, type: 'button', name: 'system/rule/del', path: '', title: 'auth.action.delete' },
  { id: 34, pid: 29, type: 'button', name: 'system/rule/sortable', path: '', title: 'auth.action.sortable' },

  // 系统监控：独立分组。系统日志沿用旧的 system/log 节点（id 35/36），
  // 只换父级与路径，权限标识不变，已有角色授权与接口验权都不用动。
  { id: 60, pid: 0, type: 'menu_dir', name: 'monitor', path: '#group-monitor', title: 'layout.menu.monitor', icon: 'ri:computer-line', weigh: 65 },
  { id: 61, pid: 60, type: 'menu', name: 'monitor/online', path: '/admin/monitor/online', title: 'layout.menu.onlineUsers', icon: 'ri:computer-line', weigh: 60 },
  { id: 62, pid: 61, type: 'button', name: 'monitor/online/index', path: '', title: 'auth.action.view' },
  { id: 63, pid: 61, type: 'button', name: 'monitor/online/kick', path: '', title: 'monitor.online.kick' },
  { id: 35, pid: 60, type: 'menu', name: 'system/log', path: '/admin/monitor/logs', title: 'layout.menu.systemLogs', icon: 'ri:file-text-line', weigh: 50 },
  { id: 36, pid: 35, type: 'button', name: 'system/log/index', path: '', title: 'auth.action.view' },

  // 设计资产：组件中心 / 模板中心（2026-12-05 改为三级菜单）。
  //
  // 结构：中心(menu_dir) → 分组 / 类目(menu_dir) → 条目(menu)。
  // 与「业务中心 → 订单管理」同构：每个组件、每个模板都是**一个独立页面**，
  // 因此必须是真实 path 的 menu 节点，而不是 query 变体 —— 菜单、面包屑、
  // 工作标签都按 path 认页面，`?c=` 那种写法在这三处都表达不出来。
  //
  // 标题用 `docs:` 引用（`docs:group/base` / `docs:doc/icon`），名字取自
  // app/docs/registry，不落 i18n 词条：31 个组件再抄 31 组词条，漏一处就是
  // 「菜单显示中文、页面标题显示英文」。解析见 app/composables/useMenuTitle.ts。
  //
  // 权重 20 / 19 仍落在系统监控(65)之后：不是日常作业页面，但要能随时点开。
  { id: 69, pid: 0, type: 'menu_dir', name: 'docs/components', path: '#docs-components', title: 'layout.menu.components', icon: 'ri:apps-2-line', weigh: 20 },
  { id: 70, pid: 0, type: 'menu_dir', name: 'docs/templates', path: '#docs-templates', title: 'layout.menu.templates', icon: 'ri:layout-masonry-line', weigh: 19 },

  // 组件中心：总览 + 三组（base / layout / business）
  { id: 71, pid: 69, type: 'menu', name: 'docs/components/overview', path: '/admin/components', title: 'layout.menu.docsOverview', icon: 'ri:list-unordered', weigh: 40 },
  { id: 72, pid: 69, type: 'menu_dir', name: 'docs/components/base', path: '#docs-components-base', title: 'docs:group/base', icon: 'ri:box-3-line', weigh: 30 },
  { id: 73, pid: 69, type: 'menu_dir', name: 'docs/components/layout', path: '#docs-components-layout', title: 'docs:group/layout', icon: 'ri:layout-line', weigh: 20 },
  { id: 74, pid: 69, type: 'menu_dir', name: 'docs/components/business', path: '#docs-components-business', title: 'docs:group/business', icon: 'ri:briefcase-4-line', weigh: 10 },

  // 基础组件（3）
  { id: 75, pid: 72, type: 'menu', name: 'docs/components/icon', path: '/admin/components/icon', title: 'docs:doc/icon', icon: 'ri:box-3-line', weigh: 30 },
  { id: 76, pid: 72, type: 'menu', name: 'docs/components/notice-form', path: '/admin/components/notice-form', title: 'docs:doc/notice-form', icon: 'ri:box-3-line', weigh: 20 },
  { id: 77, pid: 72, type: 'menu', name: 'docs/components/rich-editor', path: '/admin/components/rich-editor', title: 'docs:doc/rich-editor', icon: 'ri:box-3-line', weigh: 10 },

  // 布局组件（22）：权重按 registry 顺序递减，菜单顺序 =「上一条/下一条」顺序
  { id: 78, pid: 73, type: 'menu', name: 'docs/components/spinner', path: '/admin/components/spinner', title: 'docs:doc/spinner', icon: 'ri:layout-line', weigh: 220 },
  { id: 79, pid: 73, type: 'menu', name: 'docs/components/header-bar', path: '/admin/components/header-bar', title: 'docs:doc/header-bar', icon: 'ri:layout-line', weigh: 210 },
  { id: 80, pid: 73, type: 'menu', name: 'docs/components/sidebar-menu', path: '/admin/components/sidebar-menu', title: 'docs:doc/sidebar-menu', icon: 'ri:layout-line', weigh: 200 },
  { id: 81, pid: 73, type: 'menu', name: 'docs/components/sidebar-submenu', path: '/admin/components/sidebar-submenu', title: 'docs:doc/sidebar-submenu', icon: 'ri:layout-line', weigh: 190 },
  { id: 82, pid: 73, type: 'menu', name: 'docs/components/page-content', path: '/admin/components/page-content', title: 'docs:doc/page-content', icon: 'ri:layout-line', weigh: 180 },
  { id: 83, pid: 73, type: 'menu', name: 'docs/components/breadcrumb', path: '/admin/components/breadcrumb', title: 'docs:doc/breadcrumb', icon: 'ri:layout-line', weigh: 170 },
  { id: 84, pid: 73, type: 'menu', name: 'docs/components/work-tab', path: '/admin/components/work-tab', title: 'docs:doc/work-tab', icon: 'ri:layout-line', weigh: 160 },
  { id: 85, pid: 73, type: 'menu', name: 'docs/components/logo', path: '/admin/components/logo', title: 'docs:doc/logo', icon: 'ri:layout-line', weigh: 150 },
  { id: 86, pid: 73, type: 'menu', name: 'docs/components/page-loading', path: '/admin/components/page-loading', title: 'docs:doc/page-loading', icon: 'ri:layout-line', weigh: 140 },
  { id: 87, pid: 73, type: 'menu', name: 'docs/components/icon-button', path: '/admin/components/icon-button', title: 'docs:doc/icon-button', icon: 'ri:layout-line', weigh: 130 },
  { id: 88, pid: 73, type: 'menu', name: 'docs/components/field-tip', path: '/admin/components/field-tip', title: 'docs:doc/field-tip', icon: 'ri:layout-line', weigh: 120 },
  { id: 89, pid: 73, type: 'menu', name: 'docs/components/fast-enter', path: '/admin/components/fast-enter', title: 'docs:doc/fast-enter', icon: 'ri:layout-line', weigh: 110 },
  { id: 90, pid: 73, type: 'menu', name: 'docs/components/user-menu', path: '/admin/components/user-menu', title: 'docs:doc/user-menu', icon: 'ri:layout-line', weigh: 100 },
  { id: 91, pid: 73, type: 'menu', name: 'docs/components/notification', path: '/admin/components/notification', title: 'docs:doc/notification', icon: 'ri:layout-line', weigh: 90 },
  { id: 92, pid: 73, type: 'menu', name: 'docs/components/top-notice', path: '/admin/components/top-notice', title: 'docs:doc/top-notice', icon: 'ri:layout-line', weigh: 80 },
  { id: 93, pid: 73, type: 'menu', name: 'docs/components/settings-panel', path: '/admin/components/settings-panel', title: 'docs:doc/settings-panel', icon: 'ri:layout-line', weigh: 70 },
  { id: 94, pid: 73, type: 'menu', name: 'docs/components/global-search', path: '/admin/components/global-search', title: 'docs:doc/global-search', icon: 'ri:layout-line', weigh: 60 },
  { id: 95, pid: 73, type: 'menu', name: 'docs/components/horizontal-menu', path: '/admin/components/horizontal-menu', title: 'docs:doc/horizontal-menu', icon: 'ri:layout-line', weigh: 50 },
  { id: 96, pid: 73, type: 'menu', name: 'docs/components/mixed-menu', path: '/admin/components/mixed-menu', title: 'docs:doc/mixed-menu', icon: 'ri:layout-line', weigh: 40 },
  { id: 97, pid: 73, type: 'menu', name: 'docs/components/site-footer', path: '/admin/components/site-footer', title: 'docs:doc/site-footer', icon: 'ri:layout-line', weigh: 30 },
  { id: 98, pid: 73, type: 'menu', name: 'docs/components/watermark', path: '/admin/components/watermark', title: 'docs:doc/watermark', icon: 'ri:layout-line', weigh: 20 },
  { id: 99, pid: 73, type: 'menu', name: 'docs/components/global-component', path: '/admin/components/global-component', title: 'docs:doc/global-component', icon: 'ri:layout-line', weigh: 10 },

  // 业务组件（6）
  { id: 100, pid: 74, type: 'menu', name: 'docs/components/auth-brand-panel', path: '/admin/components/auth-brand-panel', title: 'docs:doc/auth-brand-panel', icon: 'ri:briefcase-4-line', weigh: 60 },
  { id: 101, pid: 74, type: 'menu', name: 'docs/components/auth-top-bar', path: '/admin/components/auth-top-bar', title: 'docs:doc/auth-top-bar', icon: 'ri:briefcase-4-line', weigh: 50 },
  { id: 102, pid: 74, type: 'menu', name: 'docs/components/drag-verify', path: '/admin/components/drag-verify', title: 'docs:doc/drag-verify', icon: 'ri:briefcase-4-line', weigh: 40 },
  { id: 103, pid: 74, type: 'menu', name: 'docs/components/forget-password-form', path: '/admin/components/forget-password-form', title: 'docs:doc/forget-password-form', icon: 'ri:briefcase-4-line', weigh: 30 },
  { id: 104, pid: 74, type: 'menu', name: 'docs/components/privacy-policy', path: '/admin/components/privacy-policy', title: 'docs:doc/privacy-policy', icon: 'ri:briefcase-4-line', weigh: 20 },
  { id: 105, pid: 74, type: 'menu', name: 'docs/components/register-form', path: '/admin/components/register-form', title: 'docs:doc/register-form', icon: 'ri:briefcase-4-line', weigh: 10 },

  // 模板中心：总览 + 7 类目
  { id: 106, pid: 70, type: 'menu', name: 'docs/templates/overview', path: '/admin/templates', title: 'layout.menu.tplOverview', icon: 'ri:list-unordered', weigh: 40 },
  { id: 107, pid: 70, type: 'menu_dir', name: 'docs/templates/icon', path: '#docs-templates-icon', title: 'docs:cat/icon', icon: 'ri:apps-line', weigh: 70 },
  { id: 108, pid: 70, type: 'menu_dir', name: 'docs/templates/card', path: '#docs-templates-card', title: 'docs:cat/card', icon: 'ri:bar-chart-box-line', weigh: 60 },
  { id: 109, pid: 70, type: 'menu_dir', name: 'docs/templates/banner', path: '#docs-templates-banner', title: 'docs:cat/banner', icon: 'ri:notification-3-line', weigh: 50 },
  { id: 110, pid: 70, type: 'menu_dir', name: 'docs/templates/chart', path: '#docs-templates-chart', title: 'docs:cat/chart', icon: 'ri:line-chart-line', weigh: 40 },
  { id: 111, pid: 70, type: 'menu_dir', name: 'docs/templates/calendar', path: '#docs-templates-calendar', title: 'docs:cat/calendar', icon: 'ri:calendar-line', weigh: 30 },
  { id: 112, pid: 70, type: 'menu_dir', name: 'docs/templates/drag', path: '#docs-templates-drag', title: 'docs:cat/drag', icon: 'ri:drag-drop-line', weigh: 20 },
  { id: 113, pid: 70, type: 'menu_dir', name: 'docs/templates/rich-text', path: '#docs-templates-rich-text', title: 'docs:cat/rich-text', icon: 'ri:text', weigh: 10 },

  // 模板（13）：图标类 4 条、卡片类 4 条（v3 §C.2 首批已补齐），横幅 / 图表 / 日历 / 拖拽 / 富文本 各 1 条。
  // 权重按 registry 顺序递减：菜单顺序 = 上一条/下一条顺序，两处不一致时用户会
  // 在"下一篇"上点出一个跳序的目录。
  { id: 114, pid: 107, type: 'menu', name: 'docs/templates/icon-picker', path: '/admin/templates/icon-picker', title: 'docs:doc/icon-picker', icon: 'ri:apps-line', weigh: 40 },
  { id: 121, pid: 107, type: 'menu', name: 'docs/templates/icon-button-group', path: '/admin/templates/icon-button-group', title: 'docs:doc/icon-button-group', icon: 'ri:apps-line', weigh: 30 },
  { id: 122, pid: 107, type: 'menu', name: 'docs/templates/icon-badge', path: '/admin/templates/icon-badge', title: 'docs:doc/icon-badge', icon: 'ri:apps-line', weigh: 20 },
  { id: 123, pid: 107, type: 'menu', name: 'docs/templates/icon-palette', path: '/admin/templates/icon-palette', title: 'docs:doc/icon-palette', icon: 'ri:apps-line', weigh: 10 },
  { id: 115, pid: 108, type: 'menu', name: 'docs/templates/stat-card', path: '/admin/templates/stat-card', title: 'docs:doc/stat-card', icon: 'ri:bar-chart-box-line', weigh: 40 },
  { id: 124, pid: 108, type: 'menu', name: 'docs/templates/info-card', path: '/admin/templates/info-card', title: 'docs:doc/info-card', icon: 'ri:bar-chart-box-line', weigh: 30 },
  { id: 125, pid: 108, type: 'menu', name: 'docs/templates/collapsible-card', path: '/admin/templates/collapsible-card', title: 'docs:doc/collapsible-card', icon: 'ri:bar-chart-box-line', weigh: 20 },
  { id: 126, pid: 108, type: 'menu', name: 'docs/templates/action-card', path: '/admin/templates/action-card', title: 'docs:doc/action-card', icon: 'ri:bar-chart-box-line', weigh: 10 },
  { id: 116, pid: 109, type: 'menu', name: 'docs/templates/notice-banner', path: '/admin/templates/notice-banner', title: 'docs:doc/notice-banner', icon: 'ri:notification-3-line', weigh: 10 },
  { id: 117, pid: 110, type: 'menu', name: 'docs/templates/mini-chart', path: '/admin/templates/mini-chart', title: 'docs:doc/mini-chart', icon: 'ri:line-chart-line', weigh: 10 },
  { id: 118, pid: 111, type: 'menu', name: 'docs/templates/month-calendar', path: '/admin/templates/month-calendar', title: 'docs:doc/month-calendar', icon: 'ri:calendar-line', weigh: 10 },
  { id: 119, pid: 112, type: 'menu', name: 'docs/templates/drag-sort', path: '/admin/templates/drag-sort', title: 'docs:doc/drag-sort', icon: 'ri:drag-drop-line', weigh: 10 },
  { id: 120, pid: 113, type: 'menu', name: 'docs/templates/rich-text', path: '/admin/templates/rich-text', title: 'docs:doc/rich-text', icon: 'ri:text', weigh: 10 },

  // 语言管理：菜单权重落在日志(20)与设置(10)之间
  { id: 47, pid: 15, type: 'menu', name: 'system/language', path: '/admin/system/languages', title: 'layout.menu.languages', icon: 'ri:translate-2', weigh: 15 },
  { id: 48, pid: 47, type: 'button', name: 'system/language/index', path: '', title: 'auth.action.view' },
  { id: 49, pid: 47, type: 'button', name: 'system/language/add', path: '', title: 'auth.action.add' },
  { id: 50, pid: 47, type: 'button', name: 'system/language/edit', path: '', title: 'auth.action.edit' },
  { id: 51, pid: 47, type: 'button', name: 'system/language/del', path: '', title: 'auth.action.delete' },

  { id: 16, pid: 15, type: 'menu', name: 'system/settings', path: '/admin/system/settings', title: 'layout.menu.systemSettings', icon: 'ri:equalizer-line', weigh: 10 },
  { id: 17, pid: 16, type: 'button', name: 'system/settings/index', path: '', title: 'auth.action.view' },
  { id: 18, pid: 16, type: 'button', name: 'system/settings/edit', path: '', title: 'auth.action.edit' },

  { id: 37, pid: 0, type: 'menu', name: 'system/profile', path: '/admin/profile', title: 'layout.menu.profile', icon: 'ri:user-line', weigh: 60 },
  { id: 38, pid: 37, type: 'button', name: 'system/profile/index', path: '', title: 'auth.action.view' },
  { id: 39, pid: 37, type: 'button', name: 'system/profile/edit', path: '', title: 'auth.action.edit' },
];

export interface RoleSeed {
  id: number;
  pid: number;
  name: string;
  /** 代码/接口里引用的稳定标识；名字可以随便改，编码别轻易动 */
  code: string;
  /** `'*'` 表示超级管理员；其余是 SEED_RULES 的 id */
  rules: '*' | number[];
}

/** 三个角色：超管 / 管理员 / 普通用户。id=1 的 `'*'` 让未来新增节点天然对超管可见。 */
export const SEED_ROLES: readonly RoleSeed[] = [
  { id: 1, pid: 0, name: '超级管理员', code: 'super', rules: '*' },
  {
    id: 2,
    pid: 1,
    name: '管理员',
    code: 'admin',
    rules: [
      1, 2, 3, 9, 10, 11, 12, 14,
      4, 5, 6, 7, 8, 40, 41,
      42, 43, 44, 45, 46,
      64, 65, 66, 67, 68,
      16, 17, 18,
      19, 20, 21, 22,
      29, 30, 31, 32,
      35, 36, 47, 48, 49, 50, 51,
      60, 61, 62, 63,
      37, 38, 39,
      // 设计资产：组件中心 / 模板中心（含 38 个条目页）
      69, 70, 71, 72, 73, 74,
      75, 76, 77,
      78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91,
      92, 93, 94, 95, 96, 97, 98, 99,
      100, 101, 102, 103, 104, 105,
      106, 107, 108, 109, 110, 111, 112, 113,
      114, 115, 116, 117, 118, 119, 120,
    ],
  },
  // 普通用户：只有仪表盘和个人中心。角色本身就是「最小权限」的表达，
  // 不需要再靠一个 user_type 字段告诉他「你不能进后台」。
  { id: 3, pid: 1, name: '普通用户', code: 'member', rules: [1, 37, 38, 39] },
];

/** 语言定义。code 必须和 nuxt.config.ts 的 i18n.locales.code 对齐。 */
export interface LanguageSeed {
  code: string;
  name: string;
  nativeName: string;
  weigh: number;
}

export const SEED_LANGUAGES: readonly LanguageSeed[] = [
  { code: 'zh', name: '简体中文', nativeName: '简体中文', weigh: 100 },
  { code: 'en', name: 'English', nativeName: 'English', weigh: 90 },
];

export interface DepartmentSeed {
  id: number;
  pid: number;
  name: string;
  leader: string;
  phone: string;
  weigh: number;
}

/** 组织树：总经办下挂三中心，中心下挂小组。用户管理左侧的树就是这棵树。 */
export const SEED_DEPARTMENTS: readonly DepartmentSeed[] = [
  { id: 1, pid: 0, name: '总经办', leader: '陈明远', phone: '010-88000001', weigh: 100 },
  { id: 2, pid: 1, name: '技术中心', leader: '林知远', phone: '010-88000002', weigh: 90 },
  { id: 3, pid: 2, name: '前端组', leader: '周晓彤', phone: '010-88000003', weigh: 30 },
  { id: 4, pid: 2, name: '后端组', leader: '吴明轩', phone: '010-88000004', weigh: 20 },
  { id: 5, pid: 1, name: '产品设计中心', leader: '陈思远', phone: '010-88000005', weigh: 80 },
  { id: 6, pid: 5, name: '产品组', leader: '孙可欣', phone: '010-88000006', weigh: 30 },
  { id: 7, pid: 5, name: '设计组', leader: '徐子墨', phone: '010-88000007', weigh: 20 },
  { id: 8, pid: 1, name: '市场运营中心', leader: '赵一诺', phone: '010-88000008', weigh: 70 },
  { id: 9, pid: 8, name: '运营组', leader: '钱多多', phone: '010-88000009', weigh: 30 },
  { id: 10, pid: 1, name: '财务部', leader: '孙可欣', phone: '010-88000010', weigh: 60 },
];

export interface AdminSeed {
  id: number;
  username: string;
  nickname: string;
  departmentId: number;
  roleIds: number[];
  /**
   * 演示账号：只在非生产环境（或显式 `SEED_DEMO_ACCOUNTS=1`）创建。
   * 生产环境种子只建 `super` 一个，其余账号由管理员自己拉人。
   */
  demo?: boolean;
}

/**
 * 种子管理员。
 *
 * ★ 这里**没有 password 字段**，而且不能加回来：
 *   写死口令等于每一套新装实例都带同一个公开凭据；口令的解析见
 *   `server/utils/auth/initial-password.ts`（环境变量或启动时随机生成），
 *   落库时由 `server/database/seed.ts` 现算。
 *
 * `id` 必须显式写死：`user_role` 与审计日志都按 id 关联，自增会让每次全新安装
 * 指向不同的人。
 */
export const SEED_ADMINS: readonly AdminSeed[] = [
  { id: 1, username: 'super', nickname: '超级管理员', departmentId: 1, roleIds: [1] },
  { id: 2, username: 'admin', nickname: '管理员', departmentId: 2, roleIds: [2], demo: true },
  { id: 3, username: 'user', nickname: '普通用户', departmentId: 8, roleIds: [3], demo: true },
];

/** 注册页新建的账号默认挂这个角色（普通用户）。 */
export const DEFAULT_ROLE_ID = 3;

export interface UserSeed {
  username: string;
  nickname: string;
  email: string;
  mobile: string;
  motto: string;
  /** enable / disable */
  status: string;
  departmentId: number;
  /** 距今多少天前登录过；不填 = 从未登录 */
  lastLoginDaysAgo?: number;
}

/**
 * 演示员工。全部挂「普通用户」角色，部门落在各小组里，用户管理左树才有内容。
 *
 * 同样不含口令，且只在非生产环境创建（见 `seed.ts` 的 demoAccountsEnabled）。
 */
export const SEED_USERS: readonly UserSeed[] = [
  { username: 'linzhiyuan', nickname: '林知远', email: 'lin@nomi.dev', mobile: '13800000001', motto: '把复杂留在代码里', status: 'enable', departmentId: 2, lastLoginDaysAgo: 1 },
  { username: 'zhouxiaotong', nickname: '周晓彤', email: 'zhou@nomi.dev', mobile: '13800000002', motto: '先跑通，再跑快', status: 'enable', departmentId: 3, lastLoginDaysAgo: 3 },
  { username: 'wumingxuan', nickname: '吴明轩', email: 'wu@nomi.dev', mobile: '13800000003', motto: '', status: 'disable', departmentId: 4 },
  { username: 'chensiyuan', nickname: '陈思远', email: 'chen@nomi.dev', mobile: '13800000004', motto: '数据说话', status: 'enable', departmentId: 5, lastLoginDaysAgo: 9 },
  { username: 'sunkeyin', nickname: '孙可欣', email: 'sun@nomi.dev', mobile: '13800000005', motto: '', status: 'disable', departmentId: 6 },
  { username: 'xuzimo', nickname: '徐子墨', email: 'xu@nomi.dev', mobile: '13800000006', motto: '慢即是快', status: 'enable', departmentId: 7, lastLoginDaysAgo: 21 },
  { username: 'zhaoyinuo', nickname: '赵一诺', email: 'zhao@nomi.dev', mobile: '13800000007', motto: '增长来自细节', status: 'enable', departmentId: 8, lastLoginDaysAgo: 5 },
  { username: 'qianduoduo', nickname: '钱多多', email: 'qian@nomi.dev', mobile: '13800000008', motto: '', status: 'enable', departmentId: 9, lastLoginDaysAgo: 2 },
];
