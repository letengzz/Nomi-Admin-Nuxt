<script setup lang="ts">
/**
 * 模板中心 · 总览（`/admin/templates`）。
 *
 * 与组件中心同构：7 个类目、13 个模板（条目数从 `TEMPLATE_DOCS` 取，不写死在这里），
 * 每个模板一个独立页面 `/admin/templates/<id>`。类目在这里既是一层菜单，也是总览页的分组标题 ——
 * 两处都从 `TEMPLATE_CATEGORY_META` 取，不另立一份"显示用的类目顺序"。
 */
import { computed } from 'vue';
import NomiIcon from '../../../components/base/NomiIcon.vue';
import {
  TEMPLATE_DOCS,
  TEMPLATE_ROOT,
  docPath,
  groupTemplates,
  type LocalizedText,
} from '../../../docs/registry';

definePageMeta({ layout: 'admin' });
defineOptions({ name: 'NomiAdminTemplates' });

const { t, locale } = useI18n();
useHead({ title: computed(() => t('layout.menu.templates')) });

const language = computed<'zh' | 'en'>(() => (locale.value.startsWith('en') ? 'en' : 'zh'));
const text = (value: LocalizedText): string => value[language.value];

const sections = computed(() => groupTemplates());
const total = computed(() => TEMPLATE_DOCS.length);
const categoryCount = computed(() => sections.value.filter((section) => section.docs.length).length);
</script>

<template>
  <section class="page-content docs-page">
    <header class="docs-page__head">
      <div class="docs-page__intro">
        <h1>{{ t('layout.menu.templates') }}</h1>
        <p>
          共 <strong>{{ total }}</strong> 条，覆盖 {{ categoryCount }} 个类目。模板不是"更大的组件"，
          而是<strong>整块能粘走的区块</strong>：每条都写清依赖、数据契约、适用与反例。
        </p>
      </div>
      <NuxtLink class="docs-page__jump" to="/admin/components">
        <NomiIcon icon="ri:apps-2-line" :size="15" />
        组件中心（原子件）
      </NuxtLink>
    </header>

    <section v-for="section in sections" :key="section.meta.key" class="group">
      <header class="group__head">
        <NomiIcon :icon="section.meta.icon" :size="16" />
        <h2>{{ text(section.meta.title) }}</h2>
        <span class="group__count">{{ section.docs.length }}</span>
        <p class="group__desc">{{ text(section.meta.desc) }}</p>
      </header>

      <ul v-if="section.docs.length" class="cards">
        <li v-for="doc in section.docs" :key="doc.id">
          <NuxtLink class="card" :to="docPath(doc)">
            <span class="card__top">
              <span class="card__name">{{ text(doc.name) }}</span>
            </span>
            <code class="card__id">{{ doc.id }}</code>
            <span class="card__desc">{{ text(doc.desc) }}</span>
          </NuxtLink>
        </li>
      </ul>

      <!-- 空类目也照常列出：它回答"这一类还没做"，而不是让 7 类悄悄变成 6 类。 -->
      <p v-else class="group__empty">这一类还没登记模板。</p>
    </section>

    <p class="docs-page__foot">
      登记表在 <code>app/docs/registry/template.ts</code>，示例源文件在
      <code>app/docs/demos/template/&lt;id&gt;/</code>；新增一条 = 加文件 + 加登记，
      菜单与路由会自动出现。
      <NuxtLink :to="TEMPLATE_ROOT">回到类目列表</NuxtLink>
    </p>
  </section>
</template>

<style scoped>
.docs-page {
  display: flex;
  flex-direction: column;
  gap: var(--sp-6, 24px);
}

.docs-page__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-4, 16px);
  flex-wrap: wrap;
}

.docs-page__intro h1 {
  margin: 0 0 var(--sp-2, 8px);
  font-size: 20px;
  font-weight: 650;
}

.docs-page__intro p {
  margin: 0;
  max-width: 76ch;
  color: var(--fg-muted);
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
}

.docs-page__intro strong {
  color: var(--fg);
  font-variant-numeric: tabular-nums;
}

.docs-page__jump {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1, 4px);
  flex-shrink: 0;
  padding: 5px var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: inherit;
  font-size: 12px;
  text-decoration: none;
}

.docs-page__jump:hover {
  border-color: var(--brand-500);
  background: var(--bg-subtle);
}

.group {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.group__head {
  display: flex;
  align-items: baseline;
  gap: var(--sp-2, 8px);
  flex-wrap: wrap;
  padding-bottom: var(--sp-2, 8px);
  border-bottom: 1px solid var(--border);
}

.group__head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 650;
}

.group__count {
  padding: 0 6px;
  border-radius: 999px;
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.group__desc {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}

.group__empty {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: var(--sp-3, 12px);
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  display: flex;
  height: 100%;
  flex-direction: column;
  gap: var(--sp-1, 4px);
  padding: var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: inherit;
  text-decoration: none;
}

.card:hover {
  border-color: var(--brand-500);
  box-shadow: 0 4px 14px rgb(15 23 42 / 6%);
}

.card:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: 1px;
}

.card__top {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  justify-content: space-between;
}

.card__name {
  font-size: var(--text-sm, 13px);
  font-weight: 600;
}

.card__id {
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 11px;
}

.card__desc {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.6;
}

.docs-page__foot {
  margin: 0;
  padding-top: var(--sp-3, 12px);
  border-top: 1px solid var(--border);
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.8;
}

.docs-page__foot code {
  font-family: var(--font-mono);
}

.docs-page__foot a {
  margin-left: var(--sp-2, 8px);
  color: var(--brand-600);
  text-decoration: none;
}

.docs-page__foot a:hover {
  text-decoration: underline;
}

html.dark .docs-page__foot a {
  color: var(--brand-500);
}

@media (width <= 640px) {
  .docs-page {
    gap: var(--sp-4, 16px);
  }

  .cards {
    grid-template-columns: 1fr;
  }
}
</style>
