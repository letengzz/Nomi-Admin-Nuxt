/**
 * registry 汇总层：两个中心**唯一**的对外入口。
 *
 * 页面 / 测试 / 菜单都只 import 这个文件，不直接摸 base.ts / layout.ts /
 * business.ts / template.ts —— 这样「分组顺序」「找不到条目怎么办」「统计口径」
 * 「检索口径」「路由怎么拼」各只有一处定义，改一次全站一致。
 *
 * 出口清单按 docs/每日更新提示词.md §4.6 固定为五个函数：
 *   groupDocs / findDoc / firstDocId / searchDocs / registryStats
 * 组件与模板**共用**这五个（`DocGroup` 含 `'template'`，`ALL_DOCS` 装 `DocEntry[]`）。
 * 此前把它们按中心各拆一套（findTemplate / groupTemplates / templateStats …）是
 * 违约的：同一件事两套名字，等于给"统计口径"和"检索口径"各留了一个分叉点。
 *
 * 五个之外只留两类，都写清了理由：
 *   · `groupTemplates`：模板中心按 **7 类目**分组，而 `groupDocs` 只按
 *     DocGroup 分组（template 只是其中一组），类目维度没有别的出口能表达；
 *   · `docPath` / `docPaths` / `neighborDocs` / `docsTitle` / `resolveDocsTitle`：
 *     **路由与菜单是 registry 的派生量**。条目一旦成为独立页面，路径就必须由这里
 *     算出来 —— 菜单树、预渲染清单、详情页的上下篇都读同一份推导，
 *     任何一处手写路径都会漂移成 404；菜单标题同理，只有 registry 一份名字。
 *
 * 空组也要返回：总览页需要显示 business(0) 与还没落地的模板类目，让人一眼看到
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
    icon: 'ri:box-3-line',
  },
  {
    key: 'layout',
    order: 2,
    title: { zh: '布局组件', en: 'Layout' },
    desc: { zh: '布局内部件，依赖容器上下文', en: 'Layout internals that depend on their container' },
    icon: 'ri:layout-line',
  },
  {
    key: 'business',
    order: 3,
    title: { zh: '业务组件', en: 'Business' },
    desc: { zh: '绑定领域模型、跨页面复用', en: 'Bound to the domain model, reused across pages' },
    icon: 'ri:briefcase-4-line',
  },
  {
    key: 'template',
    order: 4,
    title: { zh: '模板区块', en: 'Templates' },
    desc: { zh: '整块可粘的区块，带数据契约', en: 'Copy-paste blocks with a data contract' },
    icon: 'ri:layout-masonry-line',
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

/** 按 id 取条目；路由参数（`[id].vue` 的 `id`）不可信，所以入参允许 null / undefined / 任意字符串。 */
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

// --- 路由 ------------------------------------------------------------------
//
// 2026-12-05 起每个条目是**独立页面**（`/admin/components/icon`），不再走
// `/admin/components?c=icon`：组件/模板要像「业务中心 → 订单管理」那样出现在
// 菜单里，而菜单只能指向真实路径 —— query 变体进不了菜单树，也进不了面包屑。
//
// 代价是预渲染清单从 2 条涨到 40 条，所以清单不手写，由 `docPaths()` 生成：
// 手写的清单一漏就是线上 404，而这里的第一条约定是「registry 是唯一真相」。

export const COMPONENT_ROOT = '/admin/components';
export const TEMPLATE_ROOT = '/admin/templates';

/** 条目对应的站内路径（详情页）。 */
export function docPath(doc: DocEntry): string {
  return `${isTemplateDoc(doc) ? TEMPLATE_ROOT : COMPONENT_ROOT}/${doc.id}`;
}

/** 全部详情页路径：`nuxt.config` 的演示预渲染清单直接消费它。 */
export function docPaths(): string[] {
  return ALL_DOCS.map(docPath);
}

export interface DocNeighbors {
  prev?: DocEntry;
  next?: DocEntry;
}

/**
 * 同中心内的上一条 / 下一条。
 *
 * 顺序 = 菜单顺序 = registry 顺序（base → layout → business，模板按类目序），
 * 所以详情页的「上一篇 / 下一篇」与侧栏上下相邻的两条永远一致；跨中心不串门
 * （组件读到模板、模板读到组件，会让人以为两者可以替换）。
 */
export function neighborDocs(doc: DocEntry): DocNeighbors {
  const pool: readonly DocEntry[] = isTemplateDoc(doc) ? TEMPLATE_DOCS : COMPONENT_DOCS;
  const index = pool.findIndex((item) => item.id === doc.id);
  if (index < 0) return {};
  return { prev: pool[index - 1], next: pool[index + 1] };
}

// --- 菜单标题 --------------------------------------------------------------
//
// 38 个条目不再往 i18n 里塞 38 组词条：菜单标题改成对 registry 的**引用**
// （`docs:doc/icon`），显示时按当前语言取 `name.zh / name.en`。
//
// 为什么不让菜单存中文名后靠 i18n 词条翻译：那样加一个组件要同时改
// registry、zh.json、en.json、种子规则四处，而前三处任意一处漏掉只表现为
// 「菜单里出现一行 docs:doc/icon 或者一行中文」—— 属于最难被发现的那种坏。
// 引用方案下，"名字"只有 registry 一份。

export type DocsTitleKind = 'doc' | 'group' | 'cat';

/** 菜单标题前缀：`docs:<kind>/<key>`，与 i18n 词条键（点分）互不混淆。 */
export const DOCS_TITLE_PREFIX = 'docs:';

/** 构造菜单标题引用（菜单树与种子规则共用，避免两边写法不一致）。 */
export function docsTitle(kind: DocsTitleKind, key: string): string {
  return `${DOCS_TITLE_PREFIX}${kind}/${key}`;
}

/**
 * 把标题引用解析成当前语言的文案；不是引用（或引用的 key 不存在）时返回
 * `undefined`，交给调用方按原逻辑处理（普通词条键 / 原样显示）。
 */
export function resolveDocsTitle(token: string, locale: 'zh' | 'en'): string | undefined {
  if (!token.startsWith(DOCS_TITLE_PREFIX)) return undefined;
  const [kind, key] = token.slice(DOCS_TITLE_PREFIX.length).split('/');
  if (!kind || !key) return undefined;

  if (kind === 'doc') {
    const doc = findDoc(key);
    return doc ? doc.name[locale] : undefined;
  }
  if (kind === 'group') {
    return DOC_GROUP_META.find((meta) => meta.key === key)?.title[locale];
  }
  if (kind === 'cat') {
    return TEMPLATE_CATEGORY_META.find((meta) => meta.key === key)?.title[locale];
  }
  return undefined;
}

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

// --- 检索 ------------------------------------------------------------------
//
// 检索只有一份实现：先把条目的可搜字段拼成 `searchText`，匹配就是一次
// includes。测试与「全局搜索」都走这条路径 —— 各写一套 includes 的下场是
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
