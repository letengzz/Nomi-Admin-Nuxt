<script setup lang="ts">
/**
 * 组件详情（`/admin/components/<id>`）—— 每个组件一个独立页面。
 *
 * 与旧版（`?c=icon`）的差别不只是 URL：这一页不再渲染页面内侧栏目录。
 * 侧栏目录原本要解决"换组件"，而现在菜单树本身就是那份目录 —— 再放一份，
 * 等于同一份导航出现两次，且两处的选中态还要各管一套。导航交给菜单，
 * 页内只保留「上一条 / 下一条」这种顺着读的路径。
 *
 * 唯一的数据入口仍是 registry：`findDoc` 取条目、`neighborDocs` 取相邻项、
 * `docPath` 生成链接。页面不认识"哪个组件"，只认识"registry 里有没有这条"。
 */
import { computed } from 'vue';
import DocsApiTable from '../../../components/docs/DocsApiTable.vue';
import DocsDemo from '../../../components/docs/DocsDemo.vue';
import DocsPager from '../../../components/docs/DocsPager.vue';
import DocsStateNote from '../../../components/docs/DocsStateNote.vue';
import {
  COMPONENT_ROOT,
  findDoc,
  isComponentDoc,
  neighborDocs,
  type ComponentDoc,
  type LocalizedText,
} from '../../../docs/registry';

definePageMeta({ layout: 'admin' });
defineOptions({ name: 'NomiAdminComponentDetail' });

const route = useRoute();
const { t, locale } = useI18n();

const language = computed<'zh' | 'en'>(() => (locale.value.startsWith('en') ? 'en' : 'zh'));
const text = (value: LocalizedText): string => value[language.value];

/** 路径参数不可信：`/admin/components/stat-card` 是模板 id，必须判形态后判空。 */
const doc = computed<ComponentDoc | undefined>(() => {
  const raw = route.params.id;
  const found = findDoc(Array.isArray(raw) ? raw[0] : raw);
  return found && isComponentDoc(found) ? found : undefined;
});

const neighbors = computed(() => (doc.value ? neighborDocs(doc.value) : {}));

useHead({
  title: computed(() =>
    doc.value ? `${text(doc.value.name)} · ${t('layout.menu.components')}` : t('layout.menu.components'),
  ),
});
</script>

<template>
  <section class="page-content docs-page">
    <template v-if="doc">
      <header class="docs-head">
        <div class="docs-head__title">
          <h1>{{ text(doc.name) }}</h1>
          <code class="docs-head__id">{{ doc.id }}</code>
          <span class="docs-stability" :class="`is-${doc.stability}`">{{ doc.stability }}</span>
        </div>
        <p class="docs-desc">{{ text(doc.desc) }}</p>
        <dl class="docs-meta">
          <div>
            <dt>源码</dt>
            <dd><code>{{ doc.source }}</code></dd>
          </div>
          <div>
            <dt>依赖</dt>
            <dd>{{ doc.deps?.join(' / ') || '无' }}</dd>
          </div>
          <div>
            <dt>登记版本</dt>
            <dd>{{ doc.since }}</dd>
          </div>
        </dl>
      </header>

      <section v-if="doc.demos.length" class="docs-demos">
        <h2 class="docs-block__title">示例</h2>
        <DocsDemo v-for="demo in doc.demos" :key="demo.file" :demo="demo" />
      </section>

      <DocsStateNote v-else icon="ri:code-s-slash-line" title="这条还没配 demo">
        <p>
          demo 是 <code>app/docs/demos/</code> 下的真实源文件，预览与代码块读的是同一个文件 ——
          补一条等于「加一个文件 + 在 registry 里登记一行路径」。
        </p>
      </DocsStateNote>

      <section class="docs-block">
        <h2 class="docs-block__title">API</h2>
        <DocsApiTable :doc="doc" />
      </section>

      <DocsPager
        :prev="neighbors.prev"
        :next="neighbors.next"
        :back-path="COMPONENT_ROOT"
        back-label="返回组件目录"
      />
    </template>

    <DocsStateNote v-else icon="ri:error-warning-line" tone="danger" title="找不到这个组件">
      <p>
        <code>/admin/components/{{ route.params.id }}</code> 不在 registry 里。可能是旧链接，
        或者这条还没登记 —— 侧栏列出的是当前全部组件。
      </p>
      <template #actions>
        <NuxtLink class="docs-action" :to="COMPONENT_ROOT">返回组件目录</NuxtLink>
      </template>
    </DocsStateNote>
  </section>
</template>

<style scoped>
.docs-page {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5, 20px);
  /* 全宽正文在 1440px 上每行太长，代码块又会把视线拉回来；限宽比撑满好读。 */
  max-width: 1080px;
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

.docs-demos,
.docs-block {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
}

.docs-block__title {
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
  color: inherit;
  font-size: 12px;
  text-decoration: none;
}

.docs-action:hover {
  background: var(--bg-subtle);
}

.docs-action:focus-visible {
  outline: 2px solid var(--danger);
  outline-offset: 1px;
}

@media (width <= 640px) {
  .docs-page {
    gap: var(--sp-4, 16px);
  }
}
</style>
