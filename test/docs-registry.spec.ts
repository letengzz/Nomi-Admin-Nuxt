/**
 * 反漂移测试（v3 §4 B.4）—— 整套文档体系唯一的防腐机制。
 *
 * 要防的不是"今天写错了"，而是"三次改动之后，registry 和磁盘各说各话"：
 *   · 组件加了却没登记 → 组件中心变成过期地图（文件侧孤儿）
 *   · 登记了但源码改名/删除 → 文档站对着空气渲染（声明侧孤儿）
 *   · demo 文件写了但没被引用 → 没人知道它存在；引用了却没有文件 → 预览空白
 *   · props 表和源码对不上 → "这个组件到底支不支持 loading"只能读源码猜
 *
 * 全部用文件扫描判定，不引入 AST：v3 §4 B.4 明说正则粗匹配 + 人工兜底，
 * 代价是复杂泛型可能误判，所以每条断言都带着"命中时该去看哪个文件"的提示。
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_DOCS,
  COMPONENT_DOCS,
  COMPONENT_ROOT,
  DOC_GROUP_META,
  TEMPLATE_CATEGORY_META,
  TEMPLATE_DOCS,
  TEMPLATE_ROOT,
  docPath,
  docPaths,
  docsTitle,
  groupDocs,
  groupTemplates,
  neighborDocs,
  registryStats,
  resolveDocsTitle,
  type DocEntry,
} from '../app/docs/registry';
import { DOC_REGISTRY_IGNORE, registryIgnoreReason } from '../app/docs/registry/ignore';
import { buildDocsMenus } from '../app/constants/docs-menu';
import { MENU_LIST, type NomiMenuItem } from '../app/constants/layout';
import { SEED_RULES, type RuleSeed } from '../shared/constants/seed-data';

// vitest 以项目根目录为工作目录（与 test/icon-system.spec.ts 同口径）。
const ROOT = process.cwd();
const COMPONENTS_DIR = join(ROOT, 'app', 'components');
const DEMOS_DIR = join(ROOT, 'app', 'docs', 'demos');

/** 转成仓库相对路径，报错信息里可直接粘贴给编辑器。 */
function relative(fullPath: string): string {
  return fullPath.slice(ROOT.length + 1).split('\\').join('/');
}

function collectVueFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectVueFiles(full, out);
    else if (extname(full) === '.vue') out.push(relative(full));
  }
  return out;
}

const componentFiles = collectVueFiles(COMPONENTS_DIR).sort();
const demoFiles = collectVueFiles(DEMOS_DIR).sort();

const sourceFiles = new Map(componentFiles.map((path) => [path, readFileSync(join(ROOT, path), 'utf8')]));

/**
 * 从源码里取 `defineProps<{...}>()` 的键名。
 *
 * 先剥注释：JSDoc 里会出现 `格式 集合:名称`、`如 ri:home-4-line` 这类内容，
 * 不剥的话正则会把 `ri` 当成一个 prop —— 误判方向是"源码多出一个键"，
 * 恰好不会让「registry ⊆ 源码」失败，但会污染双向比对。
 */
function extractPropNames(code: string): string[] {
  const start = code.indexOf('defineProps<');
  if (start === -1) return [];
  const end = code.indexOf('}>()', start);
  if (end === -1) return [];
  const block = code
    .slice(start + 'defineProps<'.length, end)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  return [...block.matchAll(/([A-Za-z_$][\w$]*)\s*\??\s*:/g)]
    .map((match) => match[1])
    .filter((name): name is string => Boolean(name));
}

describe('组件中心 registry · 反漂移', () => {
  it('磁盘上的每个组件都能在 registry 找到，或有白名单理由', () => {
    const registeredSources = new Set(COMPONENT_DOCS.map((doc) => doc.source));
    const offenders = componentFiles.filter(
      (path) => !registeredSources.has(path) && !registryIgnoreReason(path),
    );

    expect(offenders).toEqual([]);
    // 反向兜底：白名单条目必须真的存在，否则说明它已经改名/删除却没清理。
    expect(registeredSources.size).toBeGreaterThan(0);
  });

  it('白名单里没有过期项（文件不存在，或其实已登记）', () => {
    const registeredSources = new Set(COMPONENT_DOCS.map((doc) => doc.source));
    const stale = Object.keys(DOC_REGISTRY_IGNORE).filter(
      (path) => !existsSync(join(ROOT, path)) || registeredSources.has(path),
    );

    expect(stale).toEqual([]);
  });

  it('白名单每条都写了理由（不是永久豁免清单）', () => {
    const empty = Object.entries(DOC_REGISTRY_IGNORE)
      .filter(([, reason]) => reason.trim().length < 8)
      .map(([path]) => path);

    expect(empty).toEqual([]);
  });

  it('每个组件条目的 source 文件真实存在', () => {
    const missing = COMPONENT_DOCS.filter((doc) => !existsSync(join(ROOT, doc.source))).map(
      (doc) => `${doc.id} → ${doc.source}`,
    );

    expect(missing).toEqual([]);
  });

  it('每条 demo 引用的文件都存在，且目录名等于所属组件 id', () => {
    const missing: string[] = [];
    const misplaced: string[] = [];

    for (const doc of COMPONENT_DOCS) {
      for (const demo of doc.demos) {
        if (!existsSync(join(DEMOS_DIR, demo.file))) missing.push(`${doc.id} → ${demo.file}`);
        // v3 §3 D-7：demo 目录取 `<id>/`，id 即路径段，不额外套一层分组目录。
        if (demo.file.split('/')[0] !== doc.id) misplaced.push(`${doc.id} → ${demo.file}`);
      }
    }

    expect(missing).toEqual([]);
    expect(misplaced).toEqual([]);
  });

  it('没有未被任何条目引用的孤儿 demo 文件（组件与模板合并算，同表）', () => {
    const referenced = new Set(
      ALL_DOCS.flatMap((doc) => doc.demos.map((demo) => `app/docs/demos/${demo.file}`)),
    );
    const orphans = demoFiles.filter((path) => !referenced.has(path));

    expect(orphans).toEqual([]);
  });

  it('id 全局唯一、可作 ?c= 取值，且双语名与描述非空', () => {
    const ids = ALL_DOCS.map((doc) => doc.id);
    expect(new Set(ids).size).toBe(ids.length);

    const malformed = ALL_DOCS.filter((doc) => !/^[a-z][a-z0-9-]*$/.test(doc.id)).map((doc) => doc.id);
    expect(malformed).toEqual([]);

    const incomplete = ALL_DOCS.filter(
      (doc) =>
        !doc.name.zh.trim() ||
        !doc.name.en.trim() ||
        !doc.desc.zh.trim() ||
        !doc.desc.en.trim() ||
        !/^\d+\.\d+\.\d+/.test(doc.since),
    ).map((doc) => doc.id);

    expect(incomplete).toEqual([]);
  });

  it('registry 声明的 props 都能在源码 defineProps 里找到', () => {
    const drift: string[] = [];

    for (const doc of COMPONENT_DOCS) {
      const code = sourceFiles.get(doc.source);
      if (!code) continue;
      const declared = new Set(extractPropNames(code));

      for (const prop of doc.props ?? []) {
        if (!declared.has(prop.name)) drift.push(`${doc.id}.${prop.name}（源码 ${doc.source} 里没有）`);
      }
    }

    expect(drift).toEqual([]);
  });

  it('首个端到端组件 NomiIcon：props 表与源码双向一致，且没有 name', () => {
    const doc = ALL_DOCS.find((item) => item.id === 'icon');
    expect(doc, 'A5 要求 icon 条目存在').toBeDefined();

    const code = sourceFiles.get(doc!.source) ?? '';
    const inSource = [...new Set(extractPropNames(code))].sort();
    const inRegistry = (doc!.props ?? []).map((prop) => prop.name).sort();

    expect(inSource).toEqual(['fallback', 'icon', 'label', 'size']);
    expect(inRegistry).toEqual(inSource);
    // 旧内联 SVG 版本用的是 `name`，迁移后必须彻底消失（test/icon-system.spec.ts 也拦这个）。
    expect(inRegistry).not.toContain('name');
    expect(code).not.toMatch(/^\s*name\?:/m);
  });

  it('public 条目至少 2 个 demo（边界用法不能缺）', () => {
    const thin = COMPONENT_DOCS.filter(
      (doc) => doc.stability === 'public' && doc.demos.length < 2,
    ).map((doc) => `${doc.id}: ${doc.demos.length}`);

    expect(thin).toEqual([]);
  });

  it('分组元数据覆盖四个分组（含 template），且统计与整张表一致', () => {
    // §4.6：两个中心共用同一张表，DocGroup 含 'template'。组件中心只渲染前三组，
    // 模板中心按 7 类目另排 —— 但分组本身是这张表的一部分，不能从枚举里删掉。
    expect(DOC_GROUP_META.map((meta) => meta.key).sort()).toEqual(
      ['base', 'business', 'layout', 'template'].sort(),
    );

    const sections = groupDocs();
    const counted = sections.reduce((sum, section) => sum + section.docs.length, 0);
    expect(counted).toBe(ALL_DOCS.length);
    expect(Object.values(registryStats()).reduce((sum, count) => sum + count, 0)).toBe(ALL_DOCS.length);
    expect(registryStats().template).toBe(TEMPLATE_DOCS.length);
  });

  it('演示站预渲染清单覆盖两个总览页与全部条目页（静态站只认这张表）', () => {
    const config = readFileSync(join(ROOT, 'nuxt.config.ts'), 'utf8');
    const start = config.indexOf('const DEMO_PRERENDER_ROUTES = [');
    expect(start, 'nuxt.config.ts 里找不到 DEMO_PRERENDER_ROUTES').toBeGreaterThan(-1);

    const routes = config.slice(start, config.indexOf('\n];', start));
    expect(routes).toContain("'/admin/components'");
    expect(routes).toContain("'/admin/templates'");
    // 41 条详情页不再手写：清单里必须是 `...docPaths()`，手写清单漏一条线上就 404。
    expect(routes, '详情页必须由 registry 生成，而不是手写 41 行').toContain('...docPaths()');

    // 带 query 的旧形态已作废：清单里不允许再出现 `?c=` / `?t=` 变体。
    const literals = [...routes.matchAll(/'([^']*)'/g)].map((match) => match[1]);
    expect(literals.filter((route) => route?.includes('?'))).toEqual([]);
  });

  it('docPaths() 与条目一一对应：每个 id 一条路径，两个中心各归其位', () => {
    const paths = docPaths();
    expect(paths.length).toBe(ALL_DOCS.length);
    expect(new Set(paths).size, '路径不能重复').toBe(paths.length);

    for (const doc of ALL_DOCS) {
      const expected = doc.group === 'template'
        ? `${TEMPLATE_ROOT}/${doc.id}`
        : `${COMPONENT_ROOT}/${doc.id}`;
      expect(docPath(doc)).toBe(expected);
    }
  });

  it('上一条/下一条只在同一中心内相邻，且首尾各自缺一头', () => {
    const first = COMPONENT_DOCS[0]!;
    const last = COMPONENT_DOCS[COMPONENT_DOCS.length - 1]!;
    /** 相邻可以跨分组（base 最后一条的下一篇就是 layout 第一条），但不能跨中心。 */
    const centerOf = (doc: DocEntry): string => (doc.group === 'template' ? 'template' : 'component');

    expect(neighborDocs(first).prev).toBeUndefined();
    expect(neighborDocs(last).next).toBeUndefined();

    for (const doc of ALL_DOCS) {
      const { prev, next } = neighborDocs(doc);
      if (prev) expect(centerOf(prev), `${doc.id} 的上一条串到了另一个中心`).toBe(centerOf(doc));
      if (next) expect(centerOf(next), `${doc.id} 的下一条串到了另一个中心`).toBe(centerOf(doc));
    }
  });

  it('菜单标题引用能解析成双语名字（不依赖 i18n 词条）', () => {
    for (const doc of ALL_DOCS) {
      const token = docsTitle('doc', doc.id);
      expect(resolveDocsTitle(token, 'zh')).toBe(doc.name.zh);
      expect(resolveDocsTitle(token, 'en')).toBe(doc.name.en);
    }
    // 失效引用返回 undefined，交给调用方原样显示 —— 不能静默变成空串。
    expect(resolveDocsTitle('docs:doc/not-registered', 'zh')).toBeUndefined();
    // 不是引用的标题（普通词条键 / 自然文案）原样返回 undefined。
    expect(resolveDocsTitle('layout.menu.users', 'zh')).toBeUndefined();
  });

  it('DocsDemo 的预览与源码两份 glob 指向同一批文件且带 ?raw', () => {
    const code = readFileSync(join(ROOT, 'app', 'components', 'docs', 'DocsDemo.vue'), 'utf8');
    const patterns = [...code.matchAll(/import\.meta\.glob\(\s*'([^']+)'/g)].map((match) => match[1]);

    expect(patterns.length, '预览与源码必须各取一次 glob').toBe(2);
    expect(new Set(patterns).size, '两个 glob 的模式必须完全相同，否则会读到两批文件').toBe(1);
    expect(patterns[0]).toContain('docs/demos/');
    expect(code).toContain("query: '?raw'");
  });
});

/**
 * 模板中心的反漂移（2026-12-05 随模板中心一起落地）。
 *
 * 与组件侧同构，但断言的是另一套契约：模板没有 props 表，却有 7 项交付字段。
 * 少了任何一项，模板就会退化成"一段不知道依赖什么、也不知道什么时候别用的代码"，
 * 而这正是模板层最容易腐坏的地方 —— 它不像组件那样有源码可以对照。
 */
describe('模板中心 registry · 反漂移', () => {
  const templateDemoFiles = demoFiles.filter((path) => path.startsWith('app/docs/demos/template/'));

  it('每条模板的 demo 都存在，且目录名等于模板 id', () => {
    const missing: string[] = [];
    const misplaced: string[] = [];

    for (const doc of TEMPLATE_DOCS) {
      for (const demo of doc.demos) {
        if (!existsSync(join(DEMOS_DIR, demo.file))) missing.push(`${doc.id} → ${demo.file}`);
        // 与组件侧同一约定：`template/<id>/`，不按类目再套一层。
        if (demo.file.split('/')[1] !== doc.id) misplaced.push(`${doc.id} → ${demo.file}`);
      }
    }

    expect(missing).toEqual([]);
    expect(misplaced).toEqual([]);
  });

  it('没有未被任何模板引用的孤儿 demo 文件', () => {
    const referenced = new Set(
      TEMPLATE_DOCS.flatMap((doc) => doc.demos.map((demo) => `app/docs/demos/${demo.file}`)),
    );
    expect(templateDemoFiles.filter((path) => !referenced.has(path))).toEqual([]);
  });

  it('模板条目都在同一张表里（ALL_DOCS），group 固定为 template，id 可作 ?t=', () => {
    const ids = TEMPLATE_DOCS.map((doc) => doc.id);
    expect(new Set(ids).size).toBe(ids.length);
    // 整张表的 id 唯一由组件侧那条断言兜住；这里只补"确实进了同一张表"。
    expect(TEMPLATE_DOCS.filter((doc) => doc.group !== 'template')).toEqual([]);
    expect(ALL_DOCS.filter((doc) => doc.group === 'template').length).toBe(TEMPLATE_DOCS.length);
    expect(ids.filter((id) => !/^[a-z][a-z0-9-]*$/.test(id))).toEqual([]);
  });

  it('每条模板的 7 项交付字段都齐全（缺一不算完成）', () => {
    const incomplete: string[] = [];

    for (const doc of TEMPLATE_DOCS) {
      const problems: string[] = [];
      if (!doc.name.zh.trim() || !doc.name.en.trim()) problems.push('名称');
      if (!doc.desc.zh.trim() || !doc.desc.en.trim()) problems.push('描述');
      if (!doc.scenario.fit.zh.trim() || !doc.scenario.fit.en.trim()) problems.push('适用场景');
      if (!doc.scenario.avoid.zh.trim() || !doc.scenario.avoid.en.trim()) problems.push('反例');
      if (!doc.deps.length) problems.push('依赖');
      if (!/export interface/.test(doc.dataContract)) problems.push('数据契约');
      if (!doc.a11y.zh.trim() || !doc.a11y.en.trim()) problems.push('可访问性');
      if (!doc.responsive.zh.trim() || !doc.responsive.en.trim()) problems.push('响应式');
      if (!Array.isArray(doc.i18nKeys)) problems.push('i18n keys');
      if (!doc.demos.length) problems.push('复制即用代码');
      if (!/^\d+\.\d+\.\d+/.test(doc.since)) problems.push('版本');

      if (problems.length) incomplete.push(`${doc.id}: 缺 ${problems.join(' / ')}`);
    }

    expect(incomplete).toEqual([]);
  });

  it('类目元数据覆盖 7 类，且类目合计等于模板条目数', () => {
    expect(TEMPLATE_CATEGORY_META.map((meta) => meta.key).sort()).toEqual(
      ['icon', 'drag', 'rich-text', 'card', 'banner', 'chart', 'calendar'].sort(),
    );

    const sections = groupTemplates();
    const counted = sections.reduce((sum, section) => sum + section.docs.length, 0);
    expect(counted).toBe(TEMPLATE_DOCS.length);
  });

});

/**
 * 菜单 / 路由 / 种子三方一致（2026-12-05 三级拆分后新增）。
 *
 * 为什么必须有一条这样的测试：条目一旦成为独立页面，"有哪些页面"就同时被
 * 三处描述 —— registry（数据）、菜单树（导航）、`SEED_RULES`（真实后端的权限节点）。
 * 三处任意一处漏一条，坏法都是**安静的**：
 *   · registry 有、菜单没有 → 页面活着但没人点得到；
 *   · 菜单有、种子没有 → 演示站能进，真实部署登录后菜单里没有这一项；
 *   · 种子路径写错 → 404，而菜单还能点。
 * 所以这里不比对"数量相等"就算完，而是逐条比对 path 与父子关系。
 */
describe('菜单树 · 路由 · 种子规则', () => {
  const menus = buildDocsMenus();
  const docsRules = SEED_RULES.filter((rule) => rule.name.startsWith('docs/'));

  /** 目录项的 path 是 `#` 占位，展开成叶子路径表。 */
  function leaves(list: readonly NomiMenuItem[]): string[] {
    return list.flatMap((item) => (item.children?.length ? leaves(item.children) : [item.path]));
  }

  it('菜单树只有两个中心入口，叶子顺序与 registry 完全一致', () => {
    expect(menus.map((item) => item.path)).toEqual(['#docs-components', '#docs-templates']);

    expect(leaves(menus)).toEqual([
      COMPONENT_ROOT,
      ...COMPONENT_DOCS.map((doc) => docPath(doc)),
      TEMPLATE_ROOT,
      ...TEMPLATE_DOCS.map((doc) => docPath(doc)),
    ]);
  });

  it('条目全部进菜单（41 个页面对应 41 个菜单项，不含总览）', () => {
    const entryPaths = leaves(menus).filter(
      (path) => path !== COMPONENT_ROOT && path !== TEMPLATE_ROOT,
    );
    expect(entryPaths.length).toBe(ALL_DOCS.length);
    expect(new Set(entryPaths).size).toBe(entryPaths.length);
  });

  it('主菜单里挂的是三级树，旧的单路由叶子已不存在', () => {
    const roots = MENU_LIST.filter((item) => item.path.startsWith('#docs-'));
    expect(roots.length).toBe(2);
    expect(roots.every((item) => (item.children?.length ?? 0) > 0)).toBe(true);

    // 旧形态：`/admin/components` 直接作为一级菜单叶子。它现在只能是"总览"这个子项。
    const topLevelLeaves = MENU_LIST.filter(
      (item) => item.path === COMPONENT_ROOT || item.path === TEMPLATE_ROOT,
    );
    expect(topLevelLeaves, '总览页不该再是一级菜单叶子').toEqual([]);
  });

  it('种子规则与 registry 逐条对齐：路径、类型、标题引用', () => {
    expect(docsRules.length, 'docs 段节点数应为 2 个中心 + 2 个总览 + 10 个目录 + 41 个条目').toBe(55);

    for (const rule of docsRules) {
      expect(rule.path.startsWith('#') || rule.path.startsWith('/admin/'), `${rule.name} 的 path 不合法`).toBe(true);
      if (rule.type === 'menu') expect(rule.path.startsWith('/admin/')).toBe(true);
      if (rule.type === 'menu_dir') expect(rule.path.startsWith('#')).toBe(true);
    }

    for (const doc of ALL_DOCS) {
      const rule = docsRules.find((item) => item.path === docPath(doc));
      expect(rule, `${doc.id} 在 SEED_RULES 里没有对应节点`).toBeDefined();
      expect(rule!.type, `${doc.id} 必须是可导航的 menu`).toBe('menu');
      expect(rule!.title, `${doc.id} 的标题必须是 registry 引用`).toBe(docsTitle('doc', doc.id));
    }
  });

  it('种子的父子关系与分组一致：条目挂在所属分组 / 类目下', () => {
    const byId = new Map(docsRules.map((rule) => [rule.id, rule]));
    const rootOf = (rule: RuleSeed): RuleSeed | undefined => (rule.pid ? byId.get(rule.pid) : undefined);

    for (const doc of ALL_DOCS) {
      const rule = docsRules.find((item) => item.path === docPath(doc))!;
      const parent = rootOf(rule);
      expect(parent, `${doc.id} 没有父节点`).toBeDefined();

      if (doc.group === 'template') {
        expect(parent!.title).toBe(docsTitle('cat', doc.category));
        expect(parent!.type).toBe('menu_dir');
        expect(rootOf(parent!)?.name).toBe('docs/templates');
      } else {
        expect(parent!.title).toBe(docsTitle('group', doc.group));
        expect(parent!.type).toBe('menu_dir');
        expect(rootOf(parent!)?.name).toBe('docs/components');
      }
    }
  });

  it('同层权重排序后与 registry 顺序一致（菜单顺序 = 上一条/下一条顺序）', () => {
    const layoutGroup = docsRules.find((rule) => rule.title === docsTitle('group', 'layout'))!;
    const children = docsRules
      .filter((rule) => rule.pid === layoutGroup.id)
      .sort((a, b) => (b.weigh ?? 0) - (a.weigh ?? 0) || a.id - b.id)
      .map((rule) => rule.path);

    const expected = COMPONENT_DOCS.filter((doc) => doc.group === 'layout').map((doc) => docPath(doc));
    expect(children).toEqual(expected);
  });

  it('页面文件与路由形态一致：两个总览页 + 两条动态详情路由，旧单文件已删', () => {
    for (const page of [
      'app/pages/admin/components/index.vue',
      'app/pages/admin/components/[id].vue',
      'app/pages/admin/templates/index.vue',
      'app/pages/admin/templates/[id].vue',
    ]) {
      expect(existsSync(join(ROOT, page)), `${page} 不存在`).toBe(true);
    }

    // 旧的 `components.vue` 若被重新加回来，Nuxt 会同时注册 `/admin/components`
    // 两次（文件 + 目录 index），冲突只在构建期暴露 —— 这里提前拦住。
    expect(existsSync(join(ROOT, 'app/pages/admin/components.vue'))).toBe(false);
    expect(existsSync(join(ROOT, 'app/pages/admin/templates.vue'))).toBe(false);
  });
});

/**
 * 契约本身也要防漂移（2026-12-05）。
 *
 * 这一条是被一次真实的返工换来的：模板中心初版把 `findDoc / groupDocs /
 * registryStats` 按中心各拆了一套（findTemplate / groupTemplates / templateStats），
 * 页面能跑、测试全绿，但直接违反了 §4.6 的「唯一出口」。测试只断言"数据对不对"
 * 时，**名字跑偏是拦不住的**，所以这里把出口清单也写成断言。
 */
describe('registry 出口契约 · §4.6', () => {
  const code = readFileSync(join(ROOT, 'app', 'docs', 'registry', 'index.ts'), 'utf8');

  it('五个规定的出口都在（groupDocs / findDoc / firstDocId / searchDocs / registryStats）', () => {
    for (const name of ['groupDocs', 'findDoc', 'firstDocId', 'searchDocs', 'registryStats']) {
      expect(code, `index.ts 缺少规定的出口 ${name}`).toContain(`export function ${name}`);
    }
  });

  it('不再出现按中心各拆一套的历史名字', () => {
    for (const stale of ['findTemplate', 'firstTemplateId', 'ALL_TEMPLATES', 'templateStats']) {
      expect(code, `${stale} 是拆分期的旧名字，已被 ${'findDoc / firstDocId / TEMPLATE_DOCS'} 取代`).not.toContain(
        `export function ${stale}`,
      );
      expect(code).not.toContain(`export const ${stale}`);
    }
  });

  it('组件与模板共用同一张表：ALL_DOCS 同时包含两种形态', () => {
    expect(code).toContain('...BUSINESS_DOCS');
    expect(code).toContain('...TEMPLATE_DOCS');
    expect(ALL_DOCS.some((doc) => doc.group === 'template')).toBe(true);
    expect(COMPONENT_DOCS.length + TEMPLATE_DOCS.length).toBe(ALL_DOCS.length);
  });
});
