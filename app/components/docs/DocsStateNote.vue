<script setup lang="ts">
/**
 * 文档站的空态 / 错态提示条（A4）。
 *
 * 为什么抽成一个件，而不是留在页面里：页面里它要出现三次（这条没配 demo /
 * `?c=` 指向不存在的条目 / registry 一条都没有），骨架全是「图标 + 说明 +
 * 可选动作」。留三份副本，改一次间距要改三处，改漏的那处就是"看起来一样的
 * 两个空态"。
 *
 * 为什么用 tone 而不是让调用方传颜色：空/错是**语义**，颜色只是它的表现。
 * 传 `#dc2626` 的地方在换主题色或加第三态时一定会漏改。
 *
 * 暗色下的对比度是这里唯一的硬指标（v3 A.5「暗色不出现倒挂」）：
 *   · 亮色：--danger(#dc2626) 落在 --danger-bg(#fef2f2) 上 ≈ 4.9:1
 *   · 暗色：同一个红落在 #2a1315 上只有 ≈ 3.6:1 —— 正文级不达标，故提到 #fca5a5(≈10:1)
 *   这也与 logs.vue 里 `html.dark .json-view` 的写法一致：亮色一套局部变量，暗色再覆盖。
 */
import NomiIcon from '../base/NomiIcon.vue';

withDefaults(
  defineProps<{
    icon: string;
    /** 语气：muted = 还没做/没有内容；danger = 参数错了/找不到 */
    tone?: 'muted' | 'danger';
    /** 一句话标题；省略则只显示正文 */
    title?: string;
  }>(),
  { tone: 'muted', title: '' },
);
</script>

<template>
  <section class="note" :class="`note--${tone}`">
    <NomiIcon :icon="icon" :size="18" />
    <div class="note__body">
      <p v-if="title" class="note__title">{{ title }}</p>
      <div class="note__text"><slot /></div>
      <div v-if="$slots.actions" class="note__actions"><slot name="actions" /></div>
    </div>
  </section>
</template>

<style scoped>
.note {
  --note-bg: var(--bg-subtle);
  --note-border: var(--border);
  --note-fg: var(--fg-muted);
  --note-title: var(--fg);

  display: flex;
  align-items: flex-start;
  gap: var(--sp-2, 8px);
  padding: var(--sp-4, 16px);
  border: 1px dashed var(--note-border);
  border-radius: var(--radius);
  background: var(--note-bg);
  color: var(--note-fg);
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
}

.note--danger {
  --note-bg: var(--danger-bg);
  --note-border: var(--danger);
  --note-fg: var(--danger);
  --note-title: var(--danger);
}

/* 暗色：#dc2626 在 #2a1315 上只有 3.6:1，读起来比亮色更吃力。
   改写成组件自己的局部变量，而不是在调用处写死颜色。 */
html.dark .note--danger {
  --note-fg: #fca5a5;
  --note-title: #fca5a5;
}

.note__body {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: var(--sp-1, 4px);
}

.note__title {
  margin: 0;
  color: var(--note-title);
  font-size: var(--text-sm, 13px);
  font-weight: 600;
}

.note__text {
  overflow-wrap: anywhere;
}

.note__text :deep(p) {
  margin: 0;
}

.note__text :deep(code) {
  font-family: var(--font-mono);
  font-size: 12px;
}

.note__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2, 8px);
  margin-top: var(--sp-1, 4px);
}
</style>
