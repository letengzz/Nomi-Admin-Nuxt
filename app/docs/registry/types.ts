/**
 * 组件中心 registry 的类型契约。
 *
 * 为什么单独一层：registry 是「代码的投影」，不是第二份真相。这里只描述
 * 源码里已经存在的东西（props / events / slots / expose），任何字段都必须能在
 * 对应 .vue 里找到出处 —— 反漂移测试（A5）会按 source 路径去比对。
 *
 * 三条硬约定：
 *   1. `demos[].file` 指向 `app/docs/demos/**` 的相对路径（如 `icon/01-basic.vue`），
 *      预览与源码都用它取，禁止另存一份手写示例字符串（那是最常见的腐坏点）。
 *   2. `id` 同时是 `?c=` 的取值，因此必须全局唯一、短、小写连字符。
 *   3. 所有面向人的文案都是 `{ zh, en }`，不在这里做 i18n key 间接层 ——
 *      文档内容本身就是数据，多一层 key 只会让漏翻更难发现。
 */

/** API 稳定度：决定这个组件能不能被站外依赖。 */
export type ApiStability = 'public' | 'internal' | 'deprecated';

/** 分组；顺序在 index.ts 的 DOC_GROUP_META 里定，不靠枚举顺序。 */
export type DocGroup = 'base' | 'layout' | 'business' | 'template';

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

/** 一个组件条目。 */
export interface ComponentDoc {
  /** `?c=` 的取值，全站唯一 */
  id: string;
  group: DocGroup;
  stability: ApiStability;
  name: LocalizedText;
  desc: LocalizedText;
  /** 源码路径，用于「编辑此页」与反漂移测试比对，如 `app/components/base/NomiIcon.vue` */
  source: string;
  props?: PropRow[];
  events?: EventRow[];
  slots?: SlotRow[];
  expose?: ExposeRow[];
  /** 为空数组表示「已登记、demo 待补」—— 反漂移测试会把它算作未完成，不算孤儿 */
  demos: DemoEntry[];
  /** 依赖说明：`element-plus`、`app/composables/useFillTable` 等 */
  deps?: string[];
  /** 首次登记时 package.json 的 version，半年后这是唯一还能查到的线索 */
  since: string;
  /** 检索别名（中英），补 id 与 name 之外的叫法，如「图标」→ icon / ico */
  keywords?: string[];
}

/** 侧栏分组元数据。 */
export interface DocGroupMeta {
  key: DocGroup;
  title: LocalizedText;
  desc: LocalizedText;
  /** 侧栏排序，小的在前 */
  order: number;
}
