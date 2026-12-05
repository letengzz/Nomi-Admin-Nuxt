/**
 * 两个中心共用的 registry 类型契约（docs/每日更新提示词.md §4.6：**一张表**）。
 *
 * 为什么单独一层：registry 是「代码的投影」，不是第二份真相。这里只描述
 * 源码里已经存在的东西（props / events / slots / expose），任何字段都必须能在
 * 对应 .vue 里找到出处 —— 反漂移测试（A5）会按 source 路径去比对。
 *
 * 「一张表」怎么落：`ALL_DOCS` 是 `DocEntry[]`（组件 + 模板都装在里面），
 * `findDoc / firstDocId / groupDocs / searchDocs / registryStats` 一套出口同时覆盖
 * 两边；`DocGroup` 仍然含 `'template'`。类型上用 `group` 判别联合区分形态 ——
 * 组件承诺 API（props/events/slots/expose），模板承诺 7 项交付字段
 * （适用/反例/依赖/数据契约/可访问性/响应式/i18n，v3 §C.4）。
 *
 * 为什么不用"可选字段堆在一张扁平表里"：模板缺 `dataContract` 或组件缺
 * `stability` 时，可选字段只会安静地留空；判别联合让类型检查当场报红。
 * 所以是「一张表 + 两种形态」，不是「两套表」。
 *
 * 四条硬约定：
 *   1. `demos[].file` 指向 `app/docs/demos/**` 的相对路径（如 `icon/01-basic.vue`），
 *      预览与源码都用它取，禁止另存一份手写示例字符串（那是最常见的腐坏点）。
 *   2. `id` 同时是 `?c=` / `?t=` 的取值，因此必须全局唯一、短、小写连字符。
 *   3. 所有面向人的文案都是 `{ zh, en }`，不在这里做 i18n key 间接层 ——
 *      文档内容本身就是数据，多一层 key 只会让漏翻更难发现。
 *   4. 组件与模板的 id 也不允许重名：两个中心共用一套 `nomi:v1:*` 键空间，
 *      同一个 id 出现在两边时，`?c=` 与 `?t=` 的心智模型会立刻模糊。
 */

/** API 稳定度：决定这个组件能不能被站外依赖。 */
export type ApiStability = 'public' | 'internal' | 'deprecated';

/**
 * 条目分组：三个组件组 + 模板组。
 *
 * 顺序在 index.ts 的 DOC_GROUP_META 里定，不靠枚举顺序。`'template'` 留在
 * 这里而不是移出去：两个中心共用一张表，模板组仍是这张表上的第 4 个分组，
 * 只是它的条目形态是 `TemplateDoc`。
 */
export type DocGroup = 'base' | 'layout' | 'business' | 'template';

/** 组件条目可用的分组（即 DocGroup 去掉 template）。 */
export type ComponentGroup = Exclude<DocGroup, 'template'>;

/** 中英双语文案。 */
export interface LocalizedText {
  zh: string;
  en: string;
}

/** Attributes（含 props）。`type` 存字符串形式，与文档表展示一致。 */
export interface PropRow {
  name: string;
  desc: LocalizedText;
  /** 例如 `'small' | 'large'`、`number | string` */
  type: string;
  /** 默认值也存字符串：`20`、`false`、`—` */
  default?: string;
  required?: boolean;
  /** 首个支持的版本，取 package.json 的 version */
  since?: string;
}

/** Events：`payload` 是回调参数的类型串，没有参数就省略。 */
export interface EventRow {
  name: string;
  desc: LocalizedText;
  payload?: string;
  since?: string;
}

/** Slots：`scope` 是插槽作用域的类型串。 */
export interface SlotRow {
  name: string;
  desc: LocalizedText;
  scope?: string;
  since?: string;
}

/** Expose：`defineExpose` 暴露出来的方法 / 属性。 */
export interface ExposeRow {
  name: string;
  desc: LocalizedText;
  type?: string;
  since?: string;
}

/** 单个 demo。预览与源码同源，靠的就是这里的 `file`。 */
export interface DemoEntry {
  title: LocalizedText;
  desc?: LocalizedText;
  /** 相对 `app/docs/demos/` 的路径，如 `icon/01-basic.vue` */
  file: string;
  /** 代码块是否默认收起；长 demo 用 true。省略时按行数判断（A2 实现） */
  collapsed?: boolean;
}

/**
 * 两种条目共有的字段：一张表里"装得下组件、也装得下模板"的最小交集。
 *
 * 字段只在这里定义一次 —— 两边各写一份 `demos` 的语义，迟早会分叉成
 * "`file` 相对谁"两种理解，而那正是预览与代码块对不上的根源。
 */
interface DocBase {
  /** `?c=` / `?t=` 的取值，全站唯一 */
  id: string;
  name: LocalizedText;
  desc: LocalizedText;
  /** 为空数组表示「已登记、demo 待补」—— 反漂移测试会把它算作未完成，不算孤儿 */
  demos: DemoEntry[];
  /** 首次登记时 package.json 的 version，半年后这是唯一还能查到的线索 */
  since: string;
  /** 检索别名（中英），补 id 与 name 之外的叫法，如「图标」→ icon / ico */
  keywords?: string[];
}

/**
 * 一个组件条目（`group` 只有三组，不含 template）。
 *
 * 组件承诺的是 API：props / events / slots / expose 四张表。模板没有这四张表，
 * 所以它走 `TemplateDoc`；两者在 `DocEntry` 这个联合里同表共存。
 */
export interface ComponentDoc extends DocBase {
  group: ComponentGroup;
  stability: ApiStability;
  /** 源码路径，用于「编辑此页」与反漂移测试比对，如 `app/components/base/NomiIcon.vue` */
  source: string;
  props?: PropRow[];
  events?: EventRow[];
  slots?: SlotRow[];
  expose?: ExposeRow[];
  /** 依赖说明：`element-plus`、`app/composables/useFillTable` 等 */
  deps?: string[];
}

/** 侧栏分组元数据。 */
export interface DocGroupMeta {
  key: DocGroup;
  title: LocalizedText;
  desc: LocalizedText;
  /** 侧栏排序，小的在前 */
  order: number;
}

// --- 侧栏目录契约（组件中心 / 模板中心共用）--------------------------------
//
// DocsSidebar 是同一个组件被两个中心复用，所以它只认这一层，不认 ComponentDoc
// 或 TemplateDoc。`searchText` 在 registry 里一次拼好 —— 侧栏不为每个条目
// 再拼一遍 id/中英名/别名，否则"搜得到"与"搜不到"会各有一套口径。

export interface DocNavItem {
  id: string;
  name: LocalizedText;
  /** 检索文本：id + 中英名 + 描述 + 别名，全部小写 */
  searchText: string;
  /** 右侧小徽标（internal / deprecated / 模板类目），public 时留空 */
  badge?: string;
}

export interface DocNavSection {
  key: string;
  title: LocalizedText;
  /** 空组时给侧栏的提示文案 */
  desc?: LocalizedText;
  docs: DocNavItem[];
}

// --- 模板中心 --------------------------------------------------------------

/**
 * 模板类目（v3 §C.2 首批 7 类）。
 *
 * 枚举而不是自由字符串：类目是侧栏分组、也是"这个模板属于哪一层"的判断依据，
 * 允许自由填就会出现「图标」「icon」「图标类」三个组。
 */
export type TemplateCategory =
  | 'icon'
  | 'drag'
  | 'rich-text'
  | 'card'
  | 'banner'
  | 'chart'
  | 'calendar';

/**
 * 一个模板条目（v3 §C.4 的 7 个交付字段，除 demo 外全部必填）。
 *
 * 模板与组件的区别不在体积，而在**承诺**：组件承诺 API（props/events），
 * 模板承诺"这整块粘到空白页面能跑起来"，所以它必须写清依赖、数据契约与反例。
 * 这些字段不给组件加可选位，是因为可选位等于"可填可不填"——最后一定空着。
 */
export interface TemplateDoc extends DocBase {
  /** 固定值：模板组是这张表上的第 4 组 */
  group: 'template';
  category: TemplateCategory;
  /** 适用场景 + 反例：什么时候**别**用它 */
  scenario: {
    fit: LocalizedText;
    avoid: LocalizedText;
  };
  /** 依赖：第三方库 / 项目内组件 / composable，写清路径 */
  deps: string[];
  /** 数据契约：TS 源码字符串，页面里当代码块展示（不写 `any[]`） */
  dataContract: string;
  /** 可访问性：键盘路径 + aria + 对比度要求 */
  a11y: LocalizedText;
  /** 响应式：≥1200 / 801~1199 / ≤800 三档各一句 */
  responsive: LocalizedText;
  /** 新增的 i18n 词条；空数组表示「文案内置，不新增词条」 */
  i18nKeys: string[];
}

/**
 * 这张表里能装的东西：组件或模板。
 *
 * 页面与测试都按 `group` 判别（`isComponentDoc` / `isTemplateDoc`），
 * 不按"有没有某个字段"猜 —— 猜字段是类型系统失效的开始。
 */
export type DocEntry = ComponentDoc | TemplateDoc;

/** 模板类目元数据；顺序即侧栏顺序。 */
export interface TemplateCategoryMeta {
  key: TemplateCategory;
  title: LocalizedText;
  desc: LocalizedText;
  order: number;
}
