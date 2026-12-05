/**
 * 反漂移白名单：**有源码文件、但还没有 registry 条目**的组件。
 *
 * 为什么需要它：`test/docs-registry.spec.ts` 断言「磁盘上每个 .vue 都能在 registry
 * 里找到」，否则组件中心会随着代码增长而变成过期地图。但 A 阶段只收了 2 条契约
 * 样例（icon / spinner），剩下 29 个还没登记 —— 白名单就是这段差集的显式记录。
 *
 * 两条纪律（缺一条这个文件就会腐坏成"甩包袱清单"）：
 *   1. **每条必须写理由**，否则三个月后没人敢删，白名单就成了永久豁免。
 *   2. 它是 B 阶段的**工作清单**，不是免登记许可证：B 收编时从「理由」列能直接看出
 *      该定 public / internal / deprecated，以及卡在哪个前置件上。
 *
 * 文档站自己的 UI（`app/components/docs/`）不在此表内逐条列出 —— 它们由前缀
 * 规则统一豁免，理由见 `DOCS_UI_REASON`（6 条同源，逐条抄一遍只会制造噪音）。
 */

/** 文档站自身 UI 的路径前缀：它是「文档的载体」，不是被文档的组件。 */
export const DOCS_UI_PREFIX = 'app/components/docs/';

export const DOCS_UI_REASON =
  '文档站自身 UI（Docs* 前缀），是被文档的载体而非资产，且写进 registry 会形成自指循环';

/**
 * 未登记组件：路径 → 为什么还没登记（写清卡点，不写"待办"）。
 *
 * 顺序与 `app/components/` 的目录顺序一致，方便 B 阶段按组推进。
 */
export const DOC_REGISTRY_IGNORE: Readonly<Record<string, string>> = {
  // ── auth/（6）：认证页专用，全部强页面耦合，B 阶段统一登记 internal ──
  'app/components/auth/NomiAuthBrandPanel.vue': '登录/注册页左侧品牌插画，独占版面；属手绘例外件，B 阶段 internal + 1 demo',
  'app/components/auth/NomiAuthTopBar.vue': '认证页顶栏，位置由 auth 布局决定，脱离布局无意义',
  'app/components/auth/NomiDragVerify.vue': '验证码拖拽，C 阶段「拖拽」类目的参照实现；届时单独写 demo 讲清"不是拖拽排序"',
  'app/components/auth/NomiForgetPasswordForm.vue': '忘记密码表单，绑定 auth 服务与校验规则，页面独占',
  'app/components/auth/NomiPrivacyPolicy.vue': '协议弹层，纯静态文案，无 API 可承诺',
  'app/components/auth/NomiRegisterForm.vue': '注册表单，绑定 auth 服务与校验规则，页面独占',

  // ── base/（2 待登记）──
  'app/components/base/NomiNoticeForm.vue': '绑定公告模型 + 上传接口，业务语义强；B 阶段与 business 组一起定级，避免两次改',
  'app/components/base/NomiRichEditor.vue': 'wangEditor 封装，是 C 阶段富文本模板的地基；等模板层一起登记，props 表一次写全',

  // ── layout/（21 待登记）──
  'app/components/layout/NomiBreadcrumb.vue': '依赖路由与菜单树推导层级，internal',
  'app/components/layout/NomiFastEnter.vue': '工作台快捷入口，数据来自菜单表，绑定权限过滤',
  'app/components/layout/NomiFieldTip.vue': '表单提示小件，复用面广 → B 阶段 public 候选（第 2 批）',
  'app/components/layout/NomiGlobalComponent.vue': '全局挂载容器（弹窗/抽屉宿主），无独立视觉，无法演示',
  'app/components/layout/NomiGlobalSearch.vue': '全局搜索，依赖菜单索引与权限点，internal',
  'app/components/layout/NomiHeaderBar.vue': '顶栏骨架，尺寸取自布局变量，脱离布局会错位',
  'app/components/layout/NomiHorizontalMenu.vue': '横向菜单，依赖 permission_rule 数据与布局模式',
  'app/components/layout/NomiIconButton.vue': '图标按钮，B 阶段与 NomiIcon 同批登记 public（tooltip + 旋转是它的增值点）',
  'app/components/layout/NomiLogo.vue': '品牌字形，属图标例外表登记的手绘资产，不进 NomiIcon',
  'app/components/layout/NomiMixedMenu.vue': '混合菜单，依赖布局模式切换，internal',
  'app/components/layout/NomiNotification.vue': '通知抽屉，依赖 useNoticePolling 与通知 store',
  'app/components/layout/NomiPageContent.vue': '页面内容容器，复用面最广 → B 阶段 public 候选（第 2 批首位）',
  'app/components/layout/NomiPageLoading.vue': '页面级加载遮罩，与路由钩子同生共死',
  'app/components/layout/NomiSettingsPanel.vue': '设置面板，依赖 setting store 与主题切换链路',
  'app/components/layout/NomiSidebarMenu.vue': '侧栏菜单骨架，依赖菜单树与折叠状态，internal',
  'app/components/layout/NomiSidebarSubmenu.vue': 'v3 §4 B.1 点名的 internal 典型：强上下文依赖，不承诺 API 稳定',
  'app/components/layout/NomiSiteFooter.vue': '页脚，版权与备案文案来自站点配置',
  'app/components/layout/NomiTopNotice.vue': '顶部公告条，C 阶段「横幅」类目的参照实现，届时随模板一起登记',
  'app/components/layout/NomiUserMenu.vue': '用户菜单，依赖 auth store 与退出登录流程',
  'app/components/layout/NomiWatermark.vue': '水印覆盖层，靠全局配置渲染，无交互可演示',
  'app/components/layout/NomiWorkTab.vue': '多标签栏，依赖 layout store 与路由缓存',
};

/**
 * 取豁免理由：命中返回理由，未命中返回 undefined（= 必须登记）。
 *
 * 用函数而不是让调用方自己判前缀，是因为「文档站 UI 也豁免」这条规则只应该
 * 有一处定义 —— 否则测试与将来的登记脚本会各判一套，迟早不一致。
 */
export function registryIgnoreReason(path: string): string | undefined {
  if (path.startsWith(DOCS_UI_PREFIX)) return DOCS_UI_REASON;
  return DOC_REGISTRY_IGNORE[path];
}
