/**
 * 反漂移白名单：**有源码文件、但还没有 registry 条目**的组件。
 *
 * 2026-12-05 B 阶段收编完成：`app/components/` 下 31 个复用件全部登记，
 * 这个表回到空。保留文件与函数本身，是因为它仍然承担两件事：
 *   1. 文档站自己的 UI（`app/components/docs/`）走前缀规则统一豁免 ——
 *      它们是承载展示的工具，不是被展示的资产，登记进来会形成自指循环；
 *   2. 下一批组件（新加的 auth 页 / 实验件）需要一个显式的差集落点，
 *      而不是让测试直接把门禁打开。新增豁免必须写「卡在哪」，不许写「待办」。
 *
 * 纪律不变：白名单是**工作清单**，不是永久豁免许可证。
 */

/** 文档站自身 UI 的路径前缀：它是「文档的载体」，不是被文档的组件。 */
export const DOCS_UI_PREFIX = 'app/components/docs/';

export const DOCS_UI_REASON =
  '文档站自身 UI（Docs* 前缀），是被文档的载体而非资产，且写进 registry 会形成自指循环';

/**
 * 未登记组件：路径 → 为什么还没登记（写清卡点，不写"待办"）。
 *
 * 当前为空：31 个复用件已全部登记，`test/docs-registry.spec.ts` 的
 * 「磁盘文件 ↔ registry」双向断言在不开豁免的情况下通过。
 */
export const DOC_REGISTRY_IGNORE: Readonly<Record<string, string>> = {};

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
