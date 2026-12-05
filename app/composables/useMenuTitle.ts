/**
 * 菜单显示名称 → 当前语言文案。
 *
 * 菜单的 `title` 有三种合法写法：
 *   · registry 引用，如 `docs:doc/icon` —— 名字取自 `app/docs/registry`，
 *     按当前语言取 `name.zh / name.en`（组件中心 / 模板中心那 38 个条目走这条）；
 *   · 词条键，如 `layout.menu.users` —— 走 i18n，跟着右上角语言切换；
 *   · 直接文案，如「用户管理」—— 原样显示（多语言站点也能这样写死一个通用词）。
 *
 * 为什么组件条目不复用词条键：那要求 38 个组件在 zh.json / en.json / 种子规则里
 * 各出现一次，四处齐步走才不出错；而"名字"在 registry 里本来就有，再抄一份
 * 只会得到「菜单显示中文、页面标题显示英文」这种半截翻译。
 *
 * 判定顺序：先看引用前缀，再用 `isI18nEntryKey`（至少两段点分）+ `te()` 确认词条
 * 真的存在 —— 只有「像键 + 确实有译文」才翻译，避免把用户写的普通英文单词当成 key 吃掉。
 */
import { isI18nEntryKey } from '#shared/utils/i18n';
import { DOCS_TITLE_PREFIX, resolveDocsTitle } from '../docs/registry';

export function useMenuTitle() {
  const { t, te, locale } = useI18n();

  return function menuTitle(title?: string | null): string {
    if (!title) return '';
    if (title.startsWith(DOCS_TITLE_PREFIX)) {
      const language = locale.value.startsWith('en') ? 'en' : 'zh';
      // 引用失效（条目被删）时退回原样显示：宁可露出一行 `docs:doc/xxx`，
      // 也不要静默返回空串 —— 空串会让菜单项看着像"没配名字"，更难排查。
      return resolveDocsTitle(title, language) ?? title;
    }
    if (!isI18nEntryKey(title)) return title;
    const key = title.trim();
    return te(key) ? t(key) : title;
  };
}
