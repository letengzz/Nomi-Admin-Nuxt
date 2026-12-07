<script setup lang="ts">
/**
 * 组件中心 · 总览（`/admin/components`）。
 *
 * 这一页回答"这里有什么"：3 个分组、31 个组件，按组铺成卡片。
 * 每个卡片指向**独立页面** `/admin/components/<id>` —— 和「业务中心 → 订单管理」
 * 一样，条目本身就是菜单项，不再靠 query 切内容。
 *
 * 为什么总览页还要存在：31 个菜单项平铺在侧栏里，人找东西是"先想类别再想名字"；
 * 总览页把三层结构一次摊开，比在侧栏里展开两层更快。它同时是「返回目录」的落点。
 */
import { computed } from 'vue';
import NomiIcon from '../../../components/base/NomiIcon.vue';
import {
  COMPONENT_DOCS,
  COMPONENT_ROOT,
  docPath,
  groupDocs,
  isComponentDoc,
  registryStats,
  type ComponentDoc,
  type LocalizedText,
} from '../../../docs/registry';

definePageMeta({ layout: 'admin' });
defineOptions({ name: 'NomiAdminComponents' });

const { t, locale } = useI18n();
useHead({ title: computed(() => t('layout.menu.components')) });

const language = computed<'zh' | 'en'>(() => (locale.value.startsWith('en') ? 'en' : 'zh'));
const text = (value: LocalizedText): string => value[language.value];

/** 三个组件分组；模板组归模板中心，这里不重复列出。 */
const sections = computed(() =>
  groupDocs()
    .filter((section) => section.meta.key !== 'template')
    .map((section) => ({
      meta: section.meta,
      docs: section.docs.filter(isComponentDoc),
    })),
);

const total = computed(() => COMPONENT_DOCS.length);
const stats = registryStats();

/** 公开 API 的组件单独计数：它是"能不能被站外依赖"的唯一判据。 */
const publicCount = computed(() => COMPONENT_DOCS.filter((doc) => doc.stability === 'public').length);

function badgeOf(doc: ComponentDoc): string {
  return doc.stability === 'public' ? '' : doc.stability;
}
</script>

<template>
  <section class="page-content docs-page">
    <header class="docs-page__head">
      <div class="docs-page__intro">
        <h1>{{ t('layout.menu.components') }}</h1>
        <p>
          共 <strong>{{ total }}</strong> 个复用件 · base {{ stats.base }} / layout {{ stats.layout }} /
          business {{ stats.business }} · 公开 API {{ publicCount }} 个。
          每个组件一个独立页面，源码路径、props 与可跑示例都在页内。
        </p>
      </div>
      <NuxtLink class="docs-page__jump" to="/admin/templates">
        <NomiIcon icon="ri:layout-masonry-line" :size="15" />
        模板中心（整块组合）
      </NuxtLink>
    </header>

    <section v-for="section in sections" :key="section.meta.key" class="group">
      <header class="group__head">
        <NomiIcon :icon="section.meta.icon" :size="16" />
        <h2>{{ text(section.meta.title) }}</h2>
        <span class="group__count">{{ section.docs.length }}</span>
        <p class="group__desc">{{ text(section.meta.desc) }}</p>
      </header>

      <ul class="cards">
        <li v-for="doc in section.docs" :key="doc.id">
          <NuxtLink class="card" :to="docPath(doc)">
            <span class="card__top">
              <span class="card__name">{{ text(doc.name) }}</span>
              <span v-if="badgeOf(doc)" class="card__badge" :class="`is-${doc.stability}`">
                {{ badgeOf(doc) }}
              </span>
            </span>
            <code class="card__id">{{ doc.id }}</code>
            <span class="card__desc">{{ text(doc.desc) }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <p class="docs-page__foot">
      源码在 <code>app/components/</code>，登记表在 <code>app/docs/registry/</code>；
      新增一个组件 = 加源码 + 加一条登记，菜单与路由会自动出现。
      <NuxtLink :to="COMPONENT_ROOT">回到第一组</NuxtLink>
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

/* 键盘走查时"当前卡片"必须看得见：卡片是这一页唯一的主交互。 */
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

.card__badge {
  flex-shrink: 0;
  padding: 0 6px;
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--fg-muted);
  font-size: 10px;
  letter-spacing: 0.04em;
}

.card__badge.is-deprecated {
  border-color: var(--danger);
  color: var(--danger);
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
