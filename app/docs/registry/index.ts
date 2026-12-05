/**
 * registry 汇总层：两个中心**唯一**的对外入口。
 *
 * 页面 / 测试 / 侧栏都只 import 这个文件，不直接摸 base.ts / layout.ts /
 * business.ts / template.ts —— 这样「分组顺序」「找不到条目怎么办」「统计口径」
 * 「检索口径」各只有一处定义，改一次全站一致。
 *
 * 出口清单按 docs/每日更新提示词.md §4.6 固定为五个函数：
 *   groupDocs / findDoc / firstDocId / searchDocs / registryStats
 * 组件与模板**共用**这五个（`DocGroup` 含 `'template'`，`ALL_DOCS` 装 `DocEntry[]`）。
 * 此前把它们按中心各拆一套（findTemplate / groupTemplates / templateStats …）是
 * 违约的：同一件事两套名字，等于给"统计口径"和"检索口径"各留了一个分叉点。
 *
 * 五个之外只留两类，都写清了理由：
 *   · `groupTemplates`：模板中心的侧栏按 **7 类目**分组，而 `groupDocs` 只按
 *     DocGroup 分组（template 只是其中一组），类目维度没有别的出口能表达；
 *   · `*NavSections` / `filterNavSections`：`DocsSidebar` 的入参适配
 *     （`DocNavSection`），属视图契约，不是数据出口。
 *
 * 空组也要返回：侧栏需要显示 business(0) 与还没落地的模板类目，让人一眼看到
 * 「还没开始」，而不是让分组自己消失、看起来像没有这个能力域。
 */
import { BASE_DOCS } from './base';
import { BUSINESS_DOCS } from './business';
import { LAYOUT_DOCS } from './layout';
import { TEMPLATE_CATEGORY_META, TEMPLATE_DOCS } from './template';
import type {
  ComponentDoc,
  DocEntry,
  DocGroup,
  DocGroupMeta,
  DocNavItem,
  DocNavSection,
  TemplateCategoryMeta,
  TemplateDoc,
} from './types';

export type {
  ApiStability,
  ComponentDoc,
  ComponentGroup,
  DemoEntry,
  DocEntry,
  DocGroup,
  DocGroupMeta,
  DocNavItem,
  DocNavSection,
  EventRow,
  ExposeRow,
  LocalizedText,
  PropRow,
  SlotRow,
  TemplateCategory,
  TemplateCategoryMeta,
  TemplateDoc,
} from './types';
export { BASE_DOCS } from './base';
export { BUSINESS_DOCS } from './business';
export { LAYOUT_DOCS } from './layout';
export { TEMPLATE_CATEGORY_META, TEMPLATE_DOCS } from './template';

/**
 * 分组元数据：顺序即侧栏顺序（base → layout → business → template）。
 *
 * `template` 这一组的 docs 不是 ComponentDoc，但分组本身仍是这张表的一部分：
 * 组件中心的统计行只取前三组，模板中心的侧栏按类目另排 —— 分组数据共用，
 * 展示口径各取所需。
 */
export const DOC_GROUP_META: readonly DocGroupMeta[] = [
  {
    key: 'base',
    order: 1,
    title: { zh: '基础组件', en: 'Base' },
    desc: { zh: '无业务语义的原子件', en: 'Atomic components without business semantics' },
  },
  {
    key: 'layout',
    order: 2,
    title: { zh: '布局组件', en: 'Layout' },
    desc: { zh: '布局内部件，依赖容器上下文', en: 'Layout internals that depend on their container' },
  },
  {
    key: 'business',
    order: 3,
    title: { zh: '业务组件', en: 'Business' },
    desc: { zh: '绑定领域模型、跨页面复用', en: 'Bound to the domain model, reused across pages' },
  },
  {
    key: 'template',
    order: 4,
    title: { zh: '模板区块', en: 'Templates' },
    desc: { zh: '整块可粘的区块，带数据契约', en: 'Copy-paste blocks with a data contract' },
  },
];

/** 全部条目：组件三组 + 模板组，装在同一张表里（§4.6）。 */
export const ALL_DOCS: readonly DocEntry[] = [
  ...BASE_DOCS,
  ...LAYOUT_DOCS,
  ...BUSINESS_DOCS,
  ...TEMPLATE_DOCS,
];

const DOC_INDEX: ReadonlyMap<string, DocEntry> = new Map(ALL_DOCS.map((doc) => [doc.id, doc]));

/** 按 id 取条目；`?c=` / `?t=` 都不可信，所以入参允许 null / undefined / 任意字符串。 */
export function findDoc(id: string | null | undefined): DocEntry | undefined {
  if (!id) return undefined;
  return DOC_INDEX.get(id);
}

/**
 * 默认选中的条目：按分组顺序取第一条。
 *
 * 传 `group` 可限定在某一组（模板中心用 `firstDocId('template')`）——
 * 不传时是整张表的第一条，这样"打开组件中心默认选第一个组件"仍然成立，
 * 因为 base 组排在 template 组之前。
 */
export function firstDocId(group?: DocGroup): string | undefined {
  if (!group) return ALL_DOCS[0]?.id;
  return ALL_DOCS.find((doc) => doc.group === group)?.id;
}

/** 类型判别：模板条目。页面拿到 `findDoc` 的结果后必须先判形态再读字段。 */
export function isTemplateDoc(doc: DocEntry): doc is TemplateDoc {
  return doc.group === 'template';
}

/** 类型判别：组件条目（`stability` / `source` / props 表只在它上面）。 */
export function isComponentDoc(doc: DocEntry): doc is ComponentDoc {
  return doc.group !== 'template';
}

/** 组件条目（三组）；模板侧要的是"组件之外的那部分"时用它，而不是再建一张表。 */
export const COMPONENT_DOCS: readonly ComponentDoc[] = ALL_DOCS.filter(isComponentDoc);

export interface DocGroupSection {
  meta: DocGroupMeta;
  docs: readonly DocEntry[];
}

/** 分组视图（含空组），按 meta.order 排序；template 组里的条目是 TemplateDoc。 */
export function groupDocs(): DocGroupSection[] {
  return [...DOC_GROUP_META]
    .sort((a, b) => a.order - b.order)
    .map((meta) => ({ meta, docs: ALL_DOCS.filter((doc) => doc.group === meta.key) }));
}

/** 各组条目数，给侧栏计数与「登记率」用；四组之和恒等于 ALL_DOCS.length。 */
export function registryStats(): Record<DocGroup, number> {
  const stats: Record<DocGroup, number> = { base: 0, layout: 0, business: 0, template: 0 };
  for (const doc of ALL_DOCS) stats[doc.group] += 1;
  return stats;
}

// --- 模板类目视图（§4.6 五个出口之外的唯一数据出口）-----------------------

export interface TemplateCategorySection {
  meta: TemplateCategoryMeta;
  docs: readonly TemplateDoc[];
}

/**
 * 模板类目视图（含空类目），按类目顺序排序。
 *
 * 为什么不能复用 `groupDocs`：那里 template 只占**一组**，而模板中心要按
 * v3 §C.2 的 7 类目分开（图标/卡片/横幅/图表/日历/拖拽/富文本）。
 * 类目是模板独有的第二维度，不是"又一个分组"，所以单独一个出口。
 */
export function groupTemplates(): TemplateCategorySection[] {
  const templates = ALL_DOCS.filter(isTemplateDoc);
  return [...TEMPLATE_CATEGORY_META]
    .sort((a, b) => a.order - b.order)
    .map((meta) => ({ meta, docs: templates.filter((doc) => doc.category === meta.key) }));
}

// --- 检索与侧栏契约 --------------------------------------------------------
//
// 检索只有一份实现：先把条目的可搜字段拼成 `searchText`，匹配就是一次
// includes。侧栏、页面内搜索、测试都走这条路径 —— 各写一套 includes 的下场是
// 「搜英文名能命中、搜别名不能」，然后要在三个地方各修一遍。

/** 把若干字段拼成检索文本；空值直接跳过，统一小写。 */
function joinSearchText(parts: readonly (string | undefined)[]): string {
  return parts
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(' ')
    .toLowerCase();
}

/** 模板的可搜文本要多带类目名，方便「搜 图表 找到 mini-chart」。 */
function searchTextOf(doc: DocEntry): string {
  const category = isTemplateDoc(doc)
    ? TEMPLATE_CATEGORY_META.find((meta) => meta.key === doc.category)
    : undefined;

  return joinSearchText([
    doc.id,
    doc.name.zh,
    doc.name.en,
    doc.desc.zh,
    doc.desc.en,
    category?.title.zh,
    category?.title.en,
    ...(doc.keywords ?? []),
  ]);
}

/**
 * 关键词检索：命中 id、中英名、检索别名、中英描述、模板类目名都算。
 *
 * 传 `group` 可限定范围（组件中心只搜前三组、模板中心只搜 template）——
 * 两个中心共用这一个函数，不各自再写一份 filter。
 */
export function searchDocs(keyword: string, group?: DocGroup): DocEntry[] {
  const pool = group ? ALL_DOCS.filter((doc) => doc.group === group) : ALL_DOCS;
  const query = keyword.trim().toLowerCase();
  if (!query) return [...pool];
  return pool.filter((doc) => searchTextOf(doc).includes(query));
}

function toNavItem(doc: DocEntry): DocNavItem {
  // 徽标只表达"这条是 internal / deprecated"；模板的类目由分组标题表达，
  // 不再重复上徽标（同一个信息在侧栏出现两次，会让徽标变成噪声）。
  const badge = isComponentDoc(doc) && doc.stability !== 'public' ? doc.stability : '';
  return { id: doc.id, name: doc.name, searchText: searchTextOf(doc), badge };
}

/** 组件中心的侧栏目录：base / layout / business 三组（template 归模板中心）。 */
export function componentNavSections(): DocNavSection[] {
  return groupDocs()
    .filter((section) => section.meta.key !== 'template')
    .map((section) => ({
      key: section.meta.key,
      title: section.meta.title,
      desc: section.meta.desc,
      docs: section.docs.map(toNavItem),
    }));
}

/** 模板中心的侧栏目录：按 7 类目分组（含空类目）。 */
export function templateNavSections(): DocNavSection[] {
  return groupTemplates().map((section) => ({
    key: section.meta.key,
    title: section.meta.title,
    desc: section.meta.desc,
    docs: section.docs.map(toNavItem),
  }));
}

/**
 * 按关键词过滤目录：只留命中的条目与仍有条目的组。
 * 空关键词原样返回（包括空组），这样"没搜"和"搜了没结果"是两种视觉。
 */
export function filterNavSections(sections: readonly DocNavSection[], keyword: string): DocNavSection[] {
  const query = keyword.trim().toLowerCase();
  if (!query) return [...sections];
  return sections
    .map((section) => ({
      ...section,
      docs: section.docs.filter((doc) => doc.searchText.includes(query)),
    }))
    .filter((section) => section.docs.length > 0);
}
