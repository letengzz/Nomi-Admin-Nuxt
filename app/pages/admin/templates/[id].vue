<script setup lang="ts">
/**
 * 模板详情（`/admin/templates/<id>`）—— 每个模板一个独立页面。
 *
 * 与组件详情的区别在**承诺**：这里没有 props 四表，只有 7 项交付字段
 * （适用 / 反例 / 依赖 / 数据契约 / 可访问性 / 响应式 / i18n）+ 复制即用的示例。
 * 少一项就不是"能粘走的区块"，所以 `dl` 逐项列出、缺项一眼可见。
 */
import { computed } from 'vue';
import DocsCodeBlock from '../../../components/docs/DocsCodeBlock.vue';
import DocsDemo from '../../../components/docs/DocsDemo.vue';
import DocsPager from '../../../components/docs/DocsPager.vue';
import DocsStateNote from '../../../components/docs/DocsStateNote.vue';
import {
  TEMPLATE_CATEGORY_META,
  TEMPLATE_ROOT,
  findDoc,
  isTemplateDoc,
  neighborDocs,
  type LocalizedText,
  type TemplateDoc,
} from '../../../docs/registry';

definePageMeta({ layout: 'admin' });
defineOptions({ name: 'NomiAdminTemplateDetail' });

const route = useRoute();
const { t, locale } = useI18n();

const language = computed<'zh' | 'en'>(() => (locale.value.startsWith('en') ? 'en' : 'zh'));
const text = (value: LocalizedText): string => value[language.value];

/** `route.params.id` 也可能命中组件 id，必须判形态后再判空。 */
const doc = computed<TemplateDoc | undefined>(() => {
  const raw = route.params.id;
  const found = findDoc(Array.isArray(raw) ? raw[0] : raw);
  return found && isTemplateDoc(found) ? found : undefined;
});

const neighbors = computed(() => (doc.value ? neighborDocs(doc.value) : {}));

/** 类目名从元数据取：枚举 key 直接上屏会显示成 `rich-text`。 */
const categoryTitle = computed(() => {
  const meta = TEMPLATE_CATEGORY_META.find((item) => item.key === doc.value?.category);
  return meta ? text(meta.title) : '';
});

const i18nLabel = computed(() =>
  doc.value && doc.value.i18nKeys.length
    ? doc.value.i18nKeys.join(' / ')
    : '无新增词条（文案内置在 demo 里）',
);

useHead({
  title: computed(() =>
    doc.value ? `${text(doc.value.name)} · ${t('layout.menu.templates')}` : t('layout.menu.templates'),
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
          <span class="docs-category">{{ categoryTitle }}</span>
        </div>
        <p class="docs-desc">{{ text(doc.desc) }}</p>
      </header>

      <dl class="facts">
        <div class="facts__row">
          <dt>适用</dt>
          <dd>{{ text(doc.scenario.fit) }}</dd>
        </div>
        <div class="facts__row is-avoid">
          <dt>别用</dt>
          <dd>{{ text(doc.scenario.avoid) }}</dd>
        </div>
        <div class="facts__row">
          <dt>依赖</dt>
          <dd>
            <code v-for="dep in doc.deps" :key="dep" class="dep">{{ dep }}</code>
          </dd>
        </div>
        <div class="facts__row">
          <dt>可访问性</dt>
          <dd>{{ text(doc.a11y) }}</dd>
        </div>
        <div class="facts__row">
          <dt>响应式</dt>
          <dd>{{ text(doc.responsive) }}</dd>
        </div>
        <div class="facts__row">
          <dt>i18n</dt>
          <dd>{{ i18nLabel }}</dd>
        </div>
        <div class="facts__row">
          <dt>登记版本</dt>
          <dd>{{ doc.since }}</dd>
        </div>
      </dl>

      <section class="docs-block">
        <h2 class="docs-block__title">数据契约</h2>
        <DocsCodeBlock :code="doc.dataContract" file="数据契约（TS）" />
      </section>

      <section v-if="doc.demos.length" class="docs-block">
        <h2 class="docs-block__title">复制即用</h2>
        <DocsDemo v-for="demo in doc.demos" :key="demo.file" :demo="demo" />
      </section>

      <DocsStateNote v-else icon="ri:code-s-slash-line" title="这条还没配 demo">
        <p>
          模板的"复制即用代码"就是 demo 源文件本身
          （<code>app/docs/demos/template/&lt;id&gt;/</code>），补一条等于「加一个文件 +
          在 registry 里登记一行路径」。
        </p>
      </DocsStateNote>

      <DocsPager
        :prev="neighbors.prev"
        :next="neighbors.next"
        :back-path="TEMPLATE_ROOT"
        back-label="返回模板目录"
      />
    </template>

    <DocsStateNote v-else icon="ri:error-warning-line" tone="danger" title="找不到这个模板">
      <p>
        <code>/admin/templates/{{ route.params.id }}</code> 不在模板 registry 里。
        可能是旧链接，或者这条还没登记 —— 侧栏列出的是当前全部模板。
      </p>
      <template #actions>
        <NuxtLink class="docs-action" :to="TEMPLATE_ROOT">返回模板目录</NuxtLink>
      </template>
    </DocsStateNote>
  </section>
</template>

<style scoped>
.docs-page {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5, 20px);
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

/* 类目徽标与组件中心的 public/internal 同一形态，只是取主色 ——
   "这是模板"比"这是哪个类目"更次要，所以不另设形状。 */
.docs-category {
  padding: 1px 8px;
  border: 1px solid var(--brand-500);
  border-radius: 999px;
  color: var(--brand-700);
  font-size: 11px;
  letter-spacing: 0.04em;
}

html.dark .docs-category {
  color: var(--brand-500);
}

.docs-desc {
  margin: 0;
  max-width: 72ch;
  color: var(--fg-muted);
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
}

.facts {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--border);
}

.facts__row {
  display: flex;
  gap: var(--sp-4, 16px);
  padding: var(--sp-3, 12px);
  background: var(--bg);
}

.facts__row dt {
  flex: 0 0 72px;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.7;
}

.facts__row dd {
  min-width: 0;
  margin: 0;
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

/* 反例用左侧红字标出来：它是这七项里唯一"负面"的信息，
   混在正文字号里最容易被跳过，而跳过它就会把模板用错场景。 */
.facts__row.is-avoid dt {
  color: var(--danger);
}

.dep {
  display: inline-block;
  margin: 0 var(--sp-2, 8px) 2px 0;
  padding: 1px 6px;
  border-radius: var(--radius, 8px);
  background: var(--bg-subtle);
  font-family: var(--font-mono);
  font-size: 12px;
}

.docs-block {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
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

/* 窄屏：dt 从固定 72px 换成独立一行，否则 375px 下"可访问性"这类长标签
   会把正文挤成两三字一行。 */
@media (width <= 640px) {
  .facts__row {
    flex-direction: column;
    gap: var(--sp-1, 4px);
  }

  .facts__row dt {
    flex: none;
  }

  .docs-page {
    gap: var(--sp-4, 16px);
  }
}
</style>
