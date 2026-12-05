<script setup lang="ts">
/**
 * 组件中心 —— 单路由 + `?c=`（v3 §3 A.1 的定稿形态）。
 *
 * 为什么是单路由而不是 `/admin/components/[id]`：后台是 `ssr:false` 的 SPA，
 * 演示站只认 `DEMO_PRERENDER_ROUTES` 里逐条列出的路径。动态路由意味着组件每加
 * 一个就要往清单里补一条，漏一条线上就 404。单路由把「路由数量」变成常量 ——
 * 换组件只改 query，`nuxt.config.ts` 里只需要登记一次 `/admin/components`。
 *
 * 这一片（A3）交付 API 四表 + 侧栏搜索与折叠记忆。
 * 明确不在本片：移动端抽屉与暗色细节走查（A4）、反漂移测试（A5）。
 */
import { computed } from 'vue';
import NomiIcon from '../../components/base/NomiIcon.vue';
import DocsApiTable from '../../components/docs/DocsApiTable.vue';
import DocsDemo from '../../components/docs/DocsDemo.vue';
import DocsSidebar from '../../components/docs/DocsSidebar.vue';
import {
  ALL_DOCS,
  findDoc,
  firstDocId,
  groupDocs,
  registryStats,
  type DocGroupSection,
} from '../../docs/registry';

definePageMeta({ layout: 'admin' });
defineOptions({ name: 'NomiAdminComponents' });
useHead({ title: '组件中心 · Nomi Admin' });

const route = useRoute();
const router = useRouter();

const sections = computed<DocGroupSection[]>(() => groupDocs());
const stats = computed(() => registryStats());
const total = computed(() => ALL_DOCS.length);

/**
 * `?c=` 是唯一的选中来源。缺省时回落第一条，但**不回写 URL**：
 * 打开 `/admin/components` 立刻变成 `?c=icon` 会让「分享链接」和「默认页」
 * 变成两个东西，刷新时也容易和 router.replace 打架。
 */
const activeId = computed<string | undefined>(() => {
  const query = route.query.c;
  const id = Array.isArray(query) ? query[0] : query;
  return id || firstDocId();
});

const active = computed(() => findDoc(activeId.value));

function select(id: string): void {
  if (id === activeId.value) return;
  void router.replace({ query: { ...route.query, c: id } });
}
</script>

<template>
  <div class="docs-layout">
    <DocsSidebar :sections="sections" :active-id="activeId" @select="select" />

    <div class="docs-main">
      <p class="docs-stats">
        已登记 <strong>{{ total }}</strong> 条 ·
        base {{ stats.base }} / layout {{ stats.layout }} / business {{ stats.business }} / template
        {{ stats.template }}
      </p>

      <template v-if="active">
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

        <section v-else class="docs-placeholder">
          <NomiIcon icon="ri:code-s-slash-line" :size="18" />
          <p>
            这条还没配 demo。demo 是 <code>app/docs/demos/</code> 下的真实源文件，预览与
            代码块读的是同一个文件 —— 补一条等于「加一个文件 + 在 registry 里登记一行路径」。
          </p>
        </section>

        <DocsApiTable :doc="active" />
      </template>

      <section v-else class="docs-placeholder docs-placeholder--error">
        <NomiIcon icon="ri:error-warning-line" :size="18" />
        <p>
          没有 id 为 <code>{{ activeId ?? '(空)' }}</code> 的条目。可能链接已过期，
          或该组件还没登记 —— 侧栏里列出的是当前 registry 的全部内容。
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.docs-layout {
  display: flex;
  align-items: stretch;
  min-height: 60vh;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 14px);
  background: var(--bg);
  overflow: hidden;
}

.docs-main {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
  flex: 1;
  min-width: 0;
  padding: var(--sp-6, 24px);
}

.docs-stats {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.docs-stats strong {
  color: var(--fg);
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
  gap: var(--sp-2, 8px);
}

.docs-meta dt {
  color: var(--fg-muted);
}

.docs-meta dd {
  margin: 0;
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

.docs-placeholder {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-2, 8px);
  padding: var(--sp-4, 16px);
  border: 1px dashed var(--border);
  border-radius: var(--radius, 8px);
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
}

.docs-placeholder p {
  margin: 0;
}

.docs-placeholder code {
  font-family: var(--font-mono);
}

.docs-placeholder--error {
  border-color: var(--danger);
  color: var(--danger);
}
</style>
