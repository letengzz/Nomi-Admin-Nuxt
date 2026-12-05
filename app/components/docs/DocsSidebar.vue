<script setup lang="ts">
/**
 * 文档站侧栏：分组 + 搜索 + 折叠记忆（A3），2026-12-05 起**两个中心共用**。
 *
 * 三个决定：
 *
 * ① **检索口径只有一处**：这里不自己写 filter，直接调 `filterNavSections`
 *    （registry/index.ts）。侧栏只认 `DocNavSection`，不认 ComponentDoc / TemplateDoc ——
 *    组件中心与模板中心的分组维度不同（组件按 base/layout/business，模板按 7 类目），
 *    但"目录长什么样、怎么搜、折叠怎么记"必须完全一样，否则用户在两个中心之间
 *    换页时要重新学一遍交互。
 *
 * ② **折叠状态存 `nomi:v1:*`**（版本化键由 utils/storage-key 生成，不手写字符串）：
 *    刷新后保留，换 schema 版本自动丢弃。`navKey` 由页面传入（组件中心 `docs-nav`、
 *    模板中心 `docs-tpl-nav`），两边各记各的折叠状态 —— 共用一个键会出现
 *    "在组件中心折叠了 chart，到模板中心发现图标类目也没了"。
 *    搜索时**强制展开**：搜出来的结果被折叠藏起来，等于搜索失败。
 *
 * ③ **命中片段用分段渲染而不是 v-html**：高亮只是把字符串切成"命中的 / 未命中的"，
 *    用 `v-for` 出 `<mark>` 就够了，没必要为此开一个 HTML 注入面。
 *
 * 留给 A4 的断点已由 DocsShell 接管：本文件只管内容与状态，**不含任何媒体查询** ——
 * 抽屉的定位、遮罩、滚动锁都是骨架的事，侧栏换到抽屉里仍是这样一棵子树。
 */
import { computed, ref } from 'vue';
import { useStorage } from '@vueuse/core';
import NomiIcon from '../base/NomiIcon.vue';
import { filterNavSections, type DocNavSection } from '../../docs/registry';
import { storageKey } from '../../utils/storage-key';

const props = withDefaults(
  defineProps<{
    sections: DocNavSection[];
    /** 当前条目 id；`?c=` / `?t=` 非法时为空，此时没有任何一项高亮 */
    activeId?: string;
    /** 折叠记忆的存储键名（不含 `nomi:v1:` 前缀）；两个中心各用一个 */
    navKey?: string;
    /** 导航区的 aria-label 与搜索框的 aria-label */
    label?: string;
    /** 搜索框占位文案 */
    placeholder?: string;
  }>(),
  {
    activeId: '',
    navKey: 'docs-nav',
    label: '文档目录',
    placeholder: '搜索条目 / 别名',
  },
);

const emit = defineEmits<{ select: [id: string] }>();

const keyword = ref('');
const searching = computed(() => keyword.value.trim().length > 0);

/** 只持久化"折叠了哪些组"，其余状态（搜索词）刻意不存：下次打开应该看到完整目录。 */
const navState = useStorage<{ collapsed: string[] }>(storageKey(props.navKey), { collapsed: [] });

const collapsedKeys = computed<Set<string>>(() => new Set(navState.value?.collapsed ?? []));

function isCollapsed(key: string): boolean {
  // 搜索时一律展开，否则命中项被折叠 = 看起来没搜到。
  if (searching.value) return false;
  return collapsedKeys.value.has(key);
}

function toggleGroup(key: string): void {
  const next = new Set(collapsedKeys.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  navState.value = { ...navState.value, collapsed: [...next] };
}

/**
 * 未搜索时保留全部组（空组显示"待收编"，让人看到还没开始的能力域）；
 * 搜索时只留有命中的组，组内条目也已过滤。
 */
const visibleSections = computed(() =>
  searching.value ? filterNavSections(props.sections, keyword.value) : props.sections,
);

const hitCount = computed(() =>
  visibleSections.value.reduce((total, section) => total + section.docs.length, 0),
);

interface TextSegment {
  text: string;
  hit: boolean;
}

/** 按关键词把文本切成命中/未命中片段；`text` 原样保留，只做定位不改写。 */
function highlight(text: string): TextSegment[] {
  const query = keyword.value.trim().toLowerCase();
  if (!query) return [{ text, hit: false }];

  const segments: TextSegment[] = [];
  const lower = text.toLowerCase();
  let cursor = 0;
  let at = lower.indexOf(query);

  while (at !== -1) {
    if (at > cursor) segments.push({ text: text.slice(cursor, at), hit: false });
    segments.push({ text: text.slice(at, at + query.length), hit: true });
    cursor = at + query.length;
    at = lower.indexOf(query, cursor);
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), hit: false });
  return segments;
}
</script>

<template>
  <nav class="docs-sidebar" :aria-label="label">
    <div class="docs-sidebar__search">
      <NomiIcon icon="ri:search-line" :size="14" />
      <input
        v-model="keyword"
        type="search"
        class="docs-sidebar__input"
        :placeholder="placeholder"
        :aria-label="label"
        @keydown.esc="keyword = ''"
      />
      <button
        v-if="searching"
        type="button"
        class="docs-sidebar__clear"
        aria-label="清空搜索"
        @click="keyword = ''"
      >
        <NomiIcon icon="ri:close-line" :size="14" />
      </button>
    </div>

    <p v-if="searching" class="docs-sidebar__hint">命中 {{ hitCount }} 条</p>

    <section v-for="section in visibleSections" :key="section.key" class="docs-sidebar__group">
      <button
        type="button"
        class="docs-sidebar__title"
        :aria-expanded="!isCollapsed(section.key)"
        :disabled="!section.docs.length"
        @click="toggleGroup(section.key)"
      >
        <NomiIcon
          :icon="isCollapsed(section.key) ? 'ri:arrow-right-s-line' : 'ri:arrow-down-s-line'"
          :size="14"
        />
        <span class="docs-sidebar__title-text">{{ section.title.zh }}</span>
        <span class="docs-sidebar__count">{{ section.docs.length }}</span>
      </button>

      <ul v-if="section.docs.length && !isCollapsed(section.key)" class="docs-sidebar__list">
        <li v-for="doc in section.docs" :key="doc.id">
          <button
            type="button"
            class="docs-sidebar__item"
            :class="{ 'is-active': doc.id === activeId }"
            :aria-current="doc.id === activeId ? 'true' : undefined"
            :title="doc.name.en"
            @click="emit('select', doc.id)"
          >
            <span class="docs-sidebar__name">
              <template v-for="(segment, index) in highlight(doc.name.zh)" :key="index">
                <mark v-if="segment.hit" class="docs-sidebar__hit">{{ segment.text }}</mark>
                <template v-else>{{ segment.text }}</template>
              </template>
            </span>
            <span v-if="doc.badge" class="docs-sidebar__badge">{{ doc.badge }}</span>
          </button>
        </li>
      </ul>

      <p v-else-if="!section.docs.length" class="docs-sidebar__empty">
        {{ section.desc?.zh }} · 待收编
      </p>
    </section>

    <p v-if="searching && !hitCount" class="docs-sidebar__empty">
      没有匹配「{{ keyword.trim() }}」的条目。试试英文名或别名（如 icon / 图标）。
    </p>
  </nav>
</template>

<style scoped>
.docs-sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
  box-sizing: border-box;
  width: 220px;
  flex: 0 0 220px;
  padding: var(--sp-4, 16px) var(--sp-3, 12px);
  border-right: 1px solid var(--border);
  overflow-y: auto;
}

.docs-sidebar__search {
  display: flex;
  align-items: center;
  gap: var(--sp-1, 4px);
  padding: 4px var(--sp-2, 8px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--fg-muted);
}

.docs-sidebar__search:focus-within {
  border-color: var(--brand-500);
}

.docs-sidebar__input {
  min-width: 0;
  flex: 1;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--fg);
  font: inherit;
  font-size: 12px;
}

/* 原生的 clear 按钮与右侧自绘的 X 重复，且样式与主题不搭，隐藏掉。 */
.docs-sidebar__input::-webkit-search-cancel-button {
  display: none;
  appearance: none;
}

.docs-sidebar__clear {
  display: inline-flex;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--fg-muted);
  cursor: pointer;
}

.docs-sidebar__hint {
  margin: calc(var(--sp-2, 8px) * -1) 0 0;
  color: var(--fg-muted);
  font-size: 11px;
}

.docs-sidebar__group {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1, 4px);
}

.docs-sidebar__title {
  display: flex;
  align-items: center;
  gap: var(--sp-1, 4px);
  width: 100%;
  padding: 2px var(--sp-2, 8px);
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: var(--fg-muted);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
}

.docs-sidebar__title:disabled {
  cursor: default;
}

.docs-sidebar__title-text {
  flex: 1;
  text-align: left;
}

.docs-sidebar__count {
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.docs-sidebar__list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.docs-sidebar__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2, 8px);
  width: 100%;
  padding: 6px var(--sp-2, 8px);
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: var(--fg);
  font: inherit;
  font-size: var(--text-sm, 13px);
  text-align: left;
  cursor: pointer;
}

.docs-sidebar__item:hover {
  background: var(--bg-subtle);
}

/* 选中态不直接用 --brand-50：它映射到 --el-color-primary-light-9，在暗色下
   仍是近白的淡蓝（项目没引 Element Plus 的暗色主题），于是暗色页面里会出现
   一条白底深字的选中行 —— 正是 A4 要查的"倒挂"。改成按主色透明度混合，
   亮色得淡蓝、暗色得深蓝，且用户换主题色时自动跟随。 */
.docs-sidebar__item.is-active {
  background: color-mix(in srgb, var(--brand-600) 16%, transparent);
  color: var(--brand-700);
  font-weight: 600;
}

/* 暗色下 --brand-700（primary-dark-2）比背景还暗，选中项文字换浅一档。 */
html.dark .docs-sidebar__item.is-active {
  color: var(--brand-500);
}

.docs-sidebar__item:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: 1px;
}

.docs-sidebar__hit {
  background: var(--warn-bg);
  color: var(--warn);
  border-radius: 2px;
}

/* 暗色：--warn(#b45309) 落在 --warn-bg(#2a2110) 上只有 ≈2.5:1，命中高亮反而成了
   整页最难读的一段。提亮到 #fbbf24，与 logs.vue 的暗色彩色板同源。 */
html.dark .docs-sidebar__hit {
  color: #fbbf24;
}

.docs-sidebar__badge {
  color: var(--fg-muted);
  font-weight: 400;
  font-size: 11px;
}

.docs-sidebar__empty {
  margin: 0;
  padding: 2px var(--sp-2, 8px);
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.6;
}
</style>
