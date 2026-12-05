<script setup lang="ts">
/**
 * 模板中心 —— 单路由 + `?t=`（与组件中心 `/admin/components?c=` 同构，v3 §C.1）。
 *
 * 为什么与组件中心分成两个路由而不是一个页面两组 tab：
 *   · 两者回答的问题不同：组件中心回答"这个原子件有哪些 props"，
 *     模板中心回答"这整块能不能直接粘走、依赖与数据契约是什么"；
 *   · 数据仍**同表**（`DocEntry` 判别联合，§4.6）：这里只渲染 `group === 'template'`
 *     的那批条目，取条目仍走 `findDoc` / `firstDocId('template')`；
 *   · 单路由 + query 的约束不变：模板每加一个不用往 `DEMO_PRERENDER_ROUTES` 补一条，
 *     静态演示站只认预渲染清单，动态路由漏一条线上就 404。
 *
 * 页面自己不带布局盒子：抽屉 / 遮罩 / 滚动锁都在 DocsShell，这里只管
 * "取哪一条 + 渲染哪几段"，与组件中心共享同一副骨架、同一套侧栏。
 */
import { computed } from 'vue';
import DocsCodeBlock from '../../components/docs/DocsCodeBlock.vue';
import DocsDemo from '../../components/docs/DocsDemo.vue';
import DocsShell from '../../components/docs/DocsShell.vue';
import DocsSidebar from '../../components/docs/DocsSidebar.vue';
import DocsStateNote from '../../components/docs/DocsStateNote.vue';
import {
  TEMPLATE_CATEGORY_META,
  TEMPLATE_DOCS,
  findDoc,
  firstDocId,
  groupTemplates,
  isTemplateDoc,
  templateNavSections,
  type DocNavSection,
  type TemplateDoc,
} from '../../docs/registry';

definePageMeta({ layout: 'admin' });
defineOptions({ name: 'NomiAdminTemplates' });
useHead({ title: '模板中心 · Nomi Admin' });

const route = useRoute();
const router = useRouter();

const sections = computed<DocNavSection[]>(() => templateNavSections());
const total = computed(() => TEMPLATE_DOCS.length);

/** 类目计数从类目视图直接拼，不再维护一份「key → 数字」的映射表。 */
const categoryCounts = computed(() =>
  groupTemplates()
    .map((section) => `${section.meta.title.zh} ${section.docs.length}`)
    .join(' / '),
);

/** `?t=` 是唯一的选中来源；缺省回落第一条，但不回写 URL（理由同组件中心）。 */
const activeId = computed<string | undefined>(() => {
  const query = route.query.t;
  const id = Array.isArray(query) ? query[0] : query;
  return id || firstDocId('template');
});

/** `?t=icon` 命中的是组件，必须判形态后判空 —— 否则会在模板页渲染组件字段。 */
const active = computed<TemplateDoc | undefined>(() => {
  const doc = findDoc(activeId.value);
  return doc && isTemplateDoc(doc) ? doc : undefined;
});

/** 类目名要从元数据取：枚举 key 直接上屏会显示成 `rich-text`。 */
const categoryTitle = computed(() => {
  const meta = TEMPLATE_CATEGORY_META.find((item) => item.key === active.value?.category);
  return meta?.title.zh ?? '';
});

const i18nLabel = computed(() =>
  active.value && active.value.i18nKeys.length ? active.value.i18nKeys.join(' / ') : '无新增词条（文案内置在 demo 里）',
);

function select(id: string): void {
  if (id === activeId.value) return;
  void router.replace({ query: { ...route.query, t: id } });
}

function selectFirst(): void {
  const id = firstDocId('template');
  if (id) select(id);
}
</script>

<template>
  <DocsShell :active-id="activeId" :title="active?.name.zh">
    <template #sidebar>
      <DocsSidebar
        :sections="sections"
        :active-id="activeId"
        nav-key="docs-tpl-nav"
        label="模板目录"
        placeholder="搜索模板 / 别名"
        @select="select"
      />
    </template>

    <p class="tpl-stats">
      已登记 <strong>{{ total }}</strong> 条 · {{ categoryCounts }}
      <NuxtLink class="tpl-link" to="/admin/components">原子件的 props 去组件中心 →</NuxtLink>
    </p>

    <DocsStateNote v-if="!total" icon="ri:inbox-line" title="模板中心还是空的">
      <p>
        模板中心的数据来自 <code>app/docs/registry/template.ts</code>，目前一条都没登记。补条目 =
        在 <code>TEMPLATE_DOCS</code> 里加一条 <code>TemplateDoc</code>，再在
        <code>app/docs/demos/template/&lt;id&gt;/</code> 下放对应的源文件。
      </p>
    </DocsStateNote>

    <template v-else-if="active">
      <header class="tpl-head">
        <div class="tpl-head__title">
          <h1>{{ active.name.zh }}</h1>
          <code class="tpl-head__id">{{ active.id }}</code>
          <span class="tpl-category">{{ categoryTitle }}</span>
        </div>
        <p class="tpl-desc">{{ active.desc.zh }}</p>
      </header>

      <!-- 七项交付字段里的六项（第七项"复制即用代码"就是下面的示例）：
           用 dl 而不是散落的段落，是为了让"缺哪一项"一眼可见。 -->
      <dl class="tpl-facts">
        <div class="tpl-facts__row">
          <dt>适用</dt>
          <dd>{{ active.scenario.fit.zh }}</dd>
        </div>
        <div class="tpl-facts__row is-avoid">
          <dt>别用</dt>
          <dd>{{ active.scenario.avoid.zh }}</dd>
        </div>
        <div class="tpl-facts__row">
          <dt>依赖</dt>
          <dd>
            <code v-for="dep in active.deps" :key="dep" class="tpl-dep">{{ dep }}</code>
          </dd>
        </div>
        <div class="tpl-facts__row">
          <dt>可访问性</dt>
          <dd>{{ active.a11y.zh }}</dd>
        </div>
        <div class="tpl-facts__row">
          <dt>响应式</dt>
          <dd>{{ active.responsive.zh }}</dd>
        </div>
        <div class="tpl-facts__row">
          <dt>i18n</dt>
          <dd>{{ i18nLabel }}</dd>
        </div>
        <div class="tpl-facts__row">
          <dt>登记版本</dt>
          <dd>{{ active.since }}</dd>
        </div>
      </dl>

      <section class="tpl-block">
        <h2 class="tpl-block__title">数据契约</h2>
        <DocsCodeBlock :code="active.dataContract" file="数据契约（TS）" />
      </section>

      <section v-if="active.demos.length" class="tpl-demos">
        <h2 class="tpl-block__title">复制即用</h2>
        <DocsDemo v-for="demo in active.demos" :key="demo.file" :demo="demo" />
      </section>

      <DocsStateNote v-else icon="ri:code-s-slash-line" title="这条还没配 demo">
        <p>
          模板的"复制即用代码"就是 demo 源文件本身（<code>app/docs/demos/template/&lt;id&gt;/</code>），
          补一条等于「加一个文件 + 在 registry 里登记一行路径」。
        </p>
      </DocsStateNote>
    </template>

    <DocsStateNote v-else icon="ri:error-warning-line" tone="danger" title="找不到这个模板">
      <p>
        <code>?t={{ activeId }}</code> 不在模板 registry 里。可能链接已过期，或该模板还没登记 ——
        侧栏列出的是当前全部内容。
      </p>
      <template #actions>
        <button type="button" class="tpl-action" @click="selectFirst">看第一条</button>
      </template>
    </DocsStateNote>
  </DocsShell>
</template>

<style scoped>
.tpl-stats {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.tpl-stats strong {
  color: var(--fg);
}

.tpl-link {
  margin-left: var(--sp-3, 12px);
  color: var(--brand-600);
  text-decoration: none;
}

.tpl-link:hover {
  text-decoration: underline;
}

html.dark .tpl-link {
  color: var(--brand-500);
}

.tpl-head {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.tpl-head__title {
  display: flex;
  align-items: baseline;
  gap: var(--sp-2, 8px);
  flex-wrap: wrap;
}

.tpl-head__title h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 650;
}

.tpl-head__id {
  padding: 1px 6px;
  border-radius: var(--radius, 8px);
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 12px;
}

/* 类目徽标与组件中心的 public/internal 徽标同一形态，只是取主色 ——
   "这是模板"比"这是哪个类目"更次要，所以不另设形状。 */
.tpl-category {
  padding: 1px 8px;
  border: 1px solid var(--brand-500);
  border-radius: 999px;
  color: var(--brand-700);
  font-size: 11px;
  letter-spacing: 0.04em;
}

html.dark .tpl-category {
  color: var(--brand-500);
}

.tpl-desc {
  margin: 0;
  max-width: 72ch;
  color: var(--fg-muted);
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
}

.tpl-facts {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--border);
}

.tpl-facts__row {
  display: flex;
  gap: var(--sp-4, 16px);
  padding: var(--sp-3, 12px);
  background: var(--bg);
}

.tpl-facts__row dt {
  flex: 0 0 72px;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.7;
}

.tpl-facts__row dd {
  min-width: 0;
  margin: 0;
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
  overflow-wrap: anywhere;
}

/* 反例用左侧红条标出来：它是这七项里唯一"负面"的信息，
   混在正文字号里最容易被跳过，而跳过它就会把模板用错场景。 */
.tpl-facts__row.is-avoid dt {
  color: var(--danger);
}

.tpl-dep {
  display: inline-block;
  margin: 0 var(--sp-2, 8px) 2px 0;
  padding: 1px 6px;
  border-radius: var(--radius, 8px);
  background: var(--bg-subtle);
  font-family: var(--font-mono);
  font-size: 12px;
}

.tpl-block {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.tpl-block__title {
  margin: 0;
  color: var(--fg-muted);
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.tpl-demos {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
}

.tpl-action {
  padding: 4px var(--sp-3, 12px);
  border: 1px solid var(--danger);
  border-radius: var(--radius);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.tpl-action:hover {
  background: var(--bg-subtle);
}

.tpl-action:focus-visible {
  outline: 2px solid var(--danger);
  outline-offset: 1px;
}

/* 窄屏：dt 从固定 72px 换成独立一行，否则 375px 下"可访问性"这类长标签
   会把正文挤成两三字一行。侧栏已由 DocsShell 收进抽屉，这里只管正文。 */
@media (width <= 640px) {
  .tpl-facts__row {
    flex-direction: column;
    gap: var(--sp-1, 4px);
  }

  .tpl-facts__row dt {
    flex: none;
  }
}
</style>
