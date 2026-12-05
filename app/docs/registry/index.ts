/**
 * registry 汇总层：唯一对外入口。
 *
 * 页面 / 测试 / 以后的检索都只 import 这个文件，不直接摸 base.ts / layout.ts ——
 * 这样「分组顺序」「找不到条目怎么办」「统计口径」只有一处定义，改一次全站一致。
 *
 * 空组也要返回：侧栏需要显示 business(0) / template(0)，让人一眼看到「还没开始」，
 * 而不是让分组自己消失、看起来像没有这个能力域。
 */
import { BASE_DOCS } from './base';
import { LAYOUT_DOCS } from './layout';
import type { ComponentDoc, DocGroup, DocGroupMeta } from './types';

export type {
  ApiStability,
  ComponentDoc,
  DemoEntry,
  DocGroup,
  DocGroupMeta,
  EventRow,
  ExposeRow,
  LocalizedText,
  PropRow,
  SlotRow,
} from './types';
export { BASE_DOCS } from './base';
export { LAYOUT_DOCS } from './layout';

/** 分组元数据：顺序即侧栏顺序（base → layout → business → template）。 */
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
    title: { zh: '区块模板', en: 'Templates' },
    desc: { zh: '带布局与数据契约，整块可粘', en: 'Blocks with layout and data contracts, paste-ready' },
  },
];

/** 全部条目。顺序 = 文件内声明顺序，侧栏按组再排，不依赖这里的顺序。 */
export const ALL_DOCS: readonly ComponentDoc[] = [...BASE_DOCS, ...LAYOUT_DOCS];

const DOC_INDEX: ReadonlyMap<string, ComponentDoc> = new Map(ALL_DOCS.map((doc) => [doc.id, doc]));

/** 按 id 取条目；`?c=` 不可信，所以入参允许 null / undefined / 任意字符串。 */
export function findDoc(id: string | null | undefined): ComponentDoc | undefined {
  if (!id) return undefined;
  return DOC_INDEX.get(id);
}

/** 默认选中的条目：第一条。registry 为空时返回 undefined，由页面出空态。 */
export function firstDocId(): string | undefined {
  return ALL_DOCS[0]?.id;
}

export interface DocGroupSection {
  meta: DocGroupMeta;
  docs: readonly ComponentDoc[];
}

/** 分组视图（含空组），按 meta.order 排序。 */
export function groupDocs(): DocGroupSection[] {
  return [...DOC_GROUP_META]
    .sort((a, b) => a.order - b.order)
    .map((meta) => ({ meta, docs: ALL_DOCS.filter((doc) => doc.group === meta.key) }));
}

/** 各组件数，给侧栏计数与「登记率」用（B 阶段拿它算 31 分之几）。 */
export function registryStats(): Record<DocGroup, number> {
  const stats: Record<DocGroup, number> = { base: 0, layout: 0, business: 0, template: 0 };
  for (const doc of ALL_DOCS) stats[doc.group] += 1;
  return stats;
}

/**
 * 关键词检索：命中 id、中英名、检索别名、中英描述都算。
 * A1 只提供函数，搜索框在 A3 接上 —— 先把口径定下来，避免 A3 各写一套。
 */
export function searchDocs(keyword: string): ComponentDoc[] {
  const query = keyword.trim().toLowerCase();
  if (!query) return [...ALL_DOCS];
  return ALL_DOCS.filter((doc) => {
    const haystack = [
      doc.id,
      doc.name.zh,
      doc.name.en,
      doc.desc.zh,
      doc.desc.en,
      ...(doc.keywords ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });
}
