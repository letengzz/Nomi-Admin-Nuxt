/**
 * 组件中心 / 模板中心的菜单树 —— **从 registry 生成，不手写**。
 *
 * 形态：中心（目录）→ 分组（目录）→ 条目（页面），三层，和「业务中心 → 订单管理」
 * 一样是"每个条目一个独立页面"。之前那版是单路由 + `?c=` / `?t=`，条目进不了
 * 菜单树 —— 而菜单只能指向真实路径，query 变体既不能高亮、也不能进面包屑。
 *
 * 为什么不把 31 个组件的菜单项抄一份到这里：
 *   · 抄一份就等于给"有哪些组件"造第二份真相，registry 加一条、这里漏一条，
 *     菜单里就少一个入口，而页面本身还活着 —— 这种"少一个"几乎没人会发现；
 *   · 排序也要抄（base → layout → business），两处排序迟早不一致，菜单顺序
 *     和"上一篇/下一篇"顺序会分叉。
 *
 * 所以这里只做「registry → NomiMenuItem」的形状转换，一条数据都不新增。
 */
import type { NomiMenuItem } from './layout';
import {
  COMPONENT_ROOT,
  TEMPLATE_ROOT,
  docPath,
  docsTitle,
  groupDocs,
  groupTemplates,
  type DocEntry,
} from '../docs/registry';

/** 题库：目录项的 path 一律 `#` 开头（父级 ElMenu 会过滤掉，不可点击）。 */
const DIR_PREFIX = '#docs-';

/**
 * 条目 → 菜单项。
 *
 * 图标取所属分组/类目的图标，而不是每个条目各挑一个：
 * 31 个组件挑 31 个图标，既挑不完（很多组件没有天然对应物），也会让"图标"
 * 从导航线索退化成装饰。图标表达「它在哪一组」，条目的区分交给名字。
 */
function toLeaf(doc: DocEntry, icon: string): NomiMenuItem {
  return { path: docPath(doc), title: docsTitle('doc', doc.id), icon };
}

/** 组件中心：总览 + 三个分组（每组下的组件各占一个菜单项）。 */
function componentSection(): NomiMenuItem {
  return {
    path: `${DIR_PREFIX}components`,
    title: 'layout.menu.components',
    icon: 'ri:apps-2-line',
    children: [
      {
        // 总览也是一页：它回答"这个中心有什么"，比直接落到第一个组件更像目录首页。
        path: COMPONENT_ROOT,
        title: 'layout.menu.docsOverview',
        icon: 'ri:list-unordered',
      },
      ...groupDocs()
        .filter((section) => section.meta.key !== 'template')
        .map((section) => ({
          path: `${DIR_PREFIX}components-${section.meta.key}`,
          title: docsTitle('group', section.meta.key),
          icon: section.meta.icon,
          children: section.docs.map((doc) => toLeaf(doc, section.meta.icon)),
        })),
    ],
  };
}

/** 模板中心：总览 + 7 类目（每类目下的模板各占一个菜单项）。 */
function templateSection(): NomiMenuItem {
  return {
    path: `${DIR_PREFIX}templates`,
    title: 'layout.menu.templates',
    icon: 'ri:layout-masonry-line',
    children: [
      {
        path: TEMPLATE_ROOT,
        title: 'layout.menu.tplOverview',
        icon: 'ri:list-unordered',
      },
      ...groupTemplates().map((section) => ({
        path: `${DIR_PREFIX}templates-${section.meta.key}`,
        title: docsTitle('cat', section.meta.key),
        icon: section.meta.icon,
        children: section.docs.map((doc) => toLeaf(doc, section.meta.icon)),
      })),
    ],
  };
}

/**
 * 两条一级入口的菜单树。
 *
 * 每次调用都重新生成（不缓存成模块级常量）：registry 是纯数据，重算的成本
 * 只是数组映射；缓存反而会在测试里留下"上一个用例改了 registry"的残留。
 */
export function buildDocsMenus(): NomiMenuItem[] {
  return [componentSection(), templateSection()];
}
