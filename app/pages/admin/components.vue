<script setup lang="ts">
/**
 * 组件中心 —— 单路由 + `?c=`（v3 §3 A.1 的定稿形态）。
 *
 * 为什么是单路由而不是 `/admin/components/[id]`：后台是 `ssr:false` 的 SPA，
 * 演示站只认 `DEMO_PRERENDER_ROUTES` 里逐条列出的路径。动态路由意味着组件每加
 * 一个就要往清单里补一条，漏一条线上就 404。单路由把「路由数量」变成常量 ——
 * 换组件只改 query，`nuxt.config.ts` 里只需要登记一次 `/admin/components`。
 *
 * 这一片（A4）把三栏骨架换成 DocsShell，并补齐空态 / 错态：
 * 页面自己不再持有任何布局盒子 —— 抽屉、遮罩、滚动锁都在骨架里，
 * 这里只负责「取哪一条 + 渲染哪几段」。
 *
 * 2026-12-05：模板条目与组件条目**同表不同形态**（`DocEntry` 判别联合，
 * registry 仍是一张表、一套出口，见 docs/每日更新提示词.md §4.6）。
 * 组件中心只渲染前三组（base / layout / business）；`?c=` 指向模板 id 时
 * 走"找不到这个条目"的错态，而不是把模板页的字段塞进来渲染。
 */
import { computed } from 'vue';
import DocsApiTable from '../../components/docs/DocsApiTable.vue';
import DocsDemo from '../../components/docs/DocsDemo.vue';
import DocsShell from '../../components/docs/DocsShell.vue';
import DocsSidebar from '../../components/docs/DocsSidebar.vue';
import DocsStateNote from '../../components/docs/DocsStateNote.vue';
import {
  componentNavSections,
  findDoc,
  firstDocId,
  isComponentDoc,
  registryStats,
  COMPONENT_DOCS,
  type ComponentDoc,
  type DocNavSection,
} from '../../docs/registry';

definePageMeta({ layout: 'admin' });
defineOptions({ name: 'NomiAdminComponents' });
useHead({ title: '组件中心 · Nomi Admin' });

const route = useRoute();
const router = useRouter();

const sections = computed<DocNavSection[]>(() => componentNavSections());
const stats = computed(() => registryStats());
const total = computed(() => COMPONENT_DOCS.length);

/**
 * `?c=` 是唯一的选中来源。缺省时回落第一条，但**不回写 URL**：
 * 打开 `/admin/components` 立刻变成 `?c=icon` 会让「分享链接」和「默认页」
 * 变成两个东西，刷新时也容易和 router.replace 打架。
 */
const activeId = computed<string | undefined>(() => {
  const query = route.query.c;
  const id = Array.isArray(query) ? query[0] : query;
  return id || firstDocId('base');
});

/**
 * `findDoc` 返回的是 `DocEntry`（可能是模板），这里必须判形态再收窄：
 * `?c=stat-card` 在类型上不是错误输入，只有运行时的 group 能判定它不属于本页。
 */
const active = computed<ComponentDoc | undefined>(() => {
  const doc = findDoc(activeId.value);
  return doc && isComponentDoc(doc) ? doc : undefined;
});

function select(id: string): void {
  if (id === activeId.value) return;
  void router.replace({ query: { ...route.query, c: id } });
}

/** 错态里的「看第一条」：registry 空时无事可做，故只在有第一条时才渲染按钮。 */
function selectFirst(): void {
  const id = firstDocId('base');
  if (id) select(id);
}
</script>

<template>
  <DocsShell :active-id="activeId" :title="active?.name.zh">
    <template #sidebar>
      <DocsSidebar
        :sections="sections"
        :active-id="activeId"
        label="组件目录"
        placeholder="搜索组件 / 别名"
        @select="select"
      />
    </template>

    <p class="docs-stats">
      已登记 <strong>{{ total }}</strong> 条 · base {{ stats.base }} / layout {{ stats.layout }} /
      business {{ stats.business }}
      <NuxtLink class="docs-link" to="/admin/templates">整块组合（卡片 / 横幅 / 图表…）→ 模板中心</NuxtLink>
    </p>

    <DocsStateNote v-if="!total" icon="ri:inbox-line" title="registry 还是空的">
      <p>
        组件中心的数据来自 <code>app/docs/registry/</code>，目前一条都没登记。补条目 = 在
        <code>base.ts</code> / <code>layout.ts</code> / <code>business.ts</code> 里加一条
        <code>ComponentDoc</code>，再在 <code>app/docs/demos/</code> 下放对应的源文件。
      </p>
    </DocsStateNote>

    <template v-else-if="active">
      <header class="docs-head">
        <div class="docs-head__title">
          <h1>{{ active.name.zh }}</h1>
          <code class="docs-head__id">{{ active.id }}</code>
          <span class="docs-stability" :class="`is-${active.stability}`">{{ active.stability }}</span>
        </div>
        <p class="docs-desc">{{ active.desc.zh }}</p>
        <dl class="docs-meta">
          <div>
            <dt>源码</dt>
            <dd><code>{{ active.source }}</code></dd>
          </div>
          <div>
            <dt>依赖</dt>
            <dd>{{ active.deps?.join(' / ') || '无' }}</dd>
          </div>
          <div>
            <dt>登记版本</dt>
            <dd>{{ active.since }}</dd>
          </div>
        </dl>
      </header>

      <section v-if="active.demos.length" class="docs-demos">
        <h2 class="docs-demos__title">示例</h2>
        <DocsDemo v-for="demo in active.demos" :key="demo.file" :demo="demo" />
      </section>

      <DocsStateNote v-else icon="ri:code-s-slash-line" title="这条还没配 demo">
        <p>
          demo 是 <code>app/docs/demos/</code> 下的真实源文件，预览与代码块读的是同一个文件 ——
          补一条等于「加一个文件 + 在 registry 里登记一行路径」。
        </p>
      </DocsStateNote>

      <DocsApiTable :doc="active" />
    </template>

    <DocsStateNote v-else icon="ri:error-warning-line" tone="danger" title="找不到这个条目">
      <p>
        <code>?c={{ activeId }}</code> 不在 registry 里。可能链接已过期，或该组件还没登记 ——
        侧栏列出的是当前全部内容。
      </p>
      <template #actions>
        <button type="button" class="docs-action" @click="selectFirst">看第一条</button>
      </template>
    </DocsStateNote>
  </DocsShell>
</template>

<style scoped>
.docs-stats {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.docs-stats strong {
  color: var(--fg);
}

/* 指向模板中心的入口：不做成按钮，因为它不是本页的主行动点，
   只是回答"我想找的是卡片/横幅那一类，在哪"。 */
.docs-link {
  margin-left: var(--sp-3, 12px);
  color: var(--brand-600);
  text-decoration: none;
}

.docs-link:hover {
  text-decoration: underline;
}

html.dark .docs-link {
  color: var(--brand-500);
}

.docs-head {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.docs-head__title {
  display: flex;
  align-items: baseline;
  gap: var(--sp-2, 8px);
  flex-wrap: wrap;
}

.docs-head__title h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 650;
}

.docs-head__id {
  padding: 1px 6px;
  border-radius: var(--radius, 8px);
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 12px;
}

.docs-stability {
  padding: 1px 8px;
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--fg-muted);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.docs-stability.is-public {
  border-color: var(--brand-500);
  color: var(--brand-700);
}

/* 暗色下 --brand-700 比背景还暗，public 徽标会糊成一块。 */
html.dark .docs-stability.is-public {
  color: var(--brand-500);
}

.docs-desc {
  margin: 0;
  max-width: 72ch;
  color: var(--fg-muted);
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
}

.docs-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1, 4px) var(--sp-6, 24px);
  margin: 0;
  font-size: 12px;
}

.docs-meta div {
  display: flex;
  min-width: 0;
  gap: var(--sp-2, 8px);
}

.docs-meta dt {
  flex-shrink: 0;
  color: var(--fg-muted);
}

/* 源码路径是全页最长的不可断词：给它 anywhere，375px 下才不会把正文顶出横向滚动条。 */
.docs-meta dd {
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

.docs-meta code {
  font-family: var(--font-mono);
}

.docs-demos {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
}

.docs-demos__title {
  margin: 0;
  color: var(--fg-muted);
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.docs-action {
  padding: 4px var(--sp-3, 12px);
  border: 1px solid var(--danger);
  border-radius: var(--radius);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.docs-action:hover {
  background: var(--bg-subtle);
}

.docs-action:focus-visible {
  outline: 2px solid var(--danger);
  outline-offset: 1px;
}
</style>
