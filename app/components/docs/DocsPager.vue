<script setup lang="ts">
/**
 * 详情页底部的「上一条 / 返回目录 / 下一条」。
 *
 * 为什么保留它：条目各自成了页面、菜单能直达，但**顺着读**是文档的另一个入口 ——
 * 从菜单进来的人是"查某一条"，从这里往下翻的人是"通读一遍"，两种意图都真实存在。
 *
 * 顺序由 `neighborDocs` 决定，与菜单顺序同源（registry 顺序），所以不会出现
 * 「菜单里相邻、翻页却跳到别的组」。
 */
import NomiIcon from '../base/NomiIcon.vue';
import { docPath, type DocEntry, type LocalizedText } from '../../docs/registry';

defineProps<{
  prev?: DocEntry;
  next?: DocEntry;
  /** 目录页路径（组件中心 / 模板中心的总览） */
  backPath: string;
  /** 目录的中文名，如「组件目录」 */
  backLabel: string;
}>();

const { locale } = useI18n();

/** 名字跟着语言走：详情页的中文名在英文界面里会显得像没翻译完。 */
function nameOf(doc: DocEntry): string {
  const text: LocalizedText = doc.name;
  return text[locale.value.startsWith('en') ? 'en' : 'zh'];
}
</script>

<template>
  <nav class="pager" aria-label="相邻条目">
    <NuxtLink v-if="prev" class="pager__link pager__link--prev" :to="docPath(prev)">
      <NomiIcon icon="ri:arrow-left-line" :size="15" />
      <span class="pager__text">
        <span class="pager__label">上一条</span>
        <span class="pager__name">{{ nameOf(prev) }}</span>
      </span>
    </NuxtLink>
    <span v-else class="pager__holder" aria-hidden="true" />

    <NuxtLink class="pager__back" :to="backPath">
      <NomiIcon icon="ri:list-unordered" :size="14" />
      {{ backLabel }}
    </NuxtLink>

    <NuxtLink v-if="next" class="pager__link pager__link--next" :to="docPath(next)">
      <span class="pager__text">
        <span class="pager__label">下一条</span>
        <span class="pager__name">{{ nameOf(next) }}</span>
      </span>
      <NomiIcon icon="ri:arrow-right-line" :size="15" />
    </NuxtLink>
    <span v-else class="pager__holder" aria-hidden="true" />
  </nav>
</template>

<style scoped>
.pager {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: var(--sp-3, 12px);
  padding-top: var(--sp-4, 16px);
  border-top: 1px solid var(--border);
}

.pager__link {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  min-width: 0;
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: inherit;
  text-decoration: none;
}

.pager__link--prev {
  justify-self: start;
}

.pager__link--next {
  justify-self: end;
  text-align: right;
}

.pager__link:hover {
  border-color: var(--brand-500);
  background: var(--bg-subtle);
}

.pager__link:focus-visible,
.pager__back:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: 1px;
}

.pager__text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1px;
}

.pager__label {
  color: var(--fg-muted);
  font-size: 11px;
}

/* 长名字（`accordion-panel` 这类）不能把三列挤变形：省略号比换行更稳。 */
.pager__name {
  overflow: hidden;
  max-width: 18ch;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pager__back {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1, 4px);
  padding: 4px var(--sp-2, 8px);
  border-radius: var(--radius);
  color: var(--fg-muted);
  font-size: 12px;
  text-decoration: none;
  white-space: nowrap;
}

.pager__back:hover {
  background: var(--bg-subtle);
  color: var(--fg);
}

.pager__holder {
  min-width: 0;
}

/* 窄屏：上下两行而不是三列挤压 —— 375px 下三列会把名字压成两三个字。 */
@media (width <= 640px) {
  .pager {
    grid-template-columns: 1fr;
    justify-items: stretch;
  }

  .pager__link--prev,
  .pager__link--next {
    justify-self: stretch;
  }

  .pager__link--next {
    text-align: left;
  }

  .pager__back {
    justify-self: center;
    order: -1;
  }

  .pager__holder {
    display: none;
  }

  .pager__name {
    max-width: none;
  }
}
</style>
