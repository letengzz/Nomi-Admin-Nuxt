<script setup lang="ts">
/**
 * 富文本编辑器模板（模板中心 · 富文本类）。
 *
 * 这条件不是"再包一层编辑器"，而是演示**编辑 → 净化 → 渲染**这条链：
 *   · 编辑：`NomiRichEditor`（wangEditor 5）输出完整 HTML；
 *   · 净化：`safeRichHtml`（DOMPurify + 与服务端同一份标签白名单）；
 *   · 渲染：净化后的 HTML 才允许进 DOM。
 *
 * 为什么左预置了一段"脏"内容：只给空编辑器，读者不会想到"我贴进去的
 * `<img onerror>` 会不会执行"。把脏数据放在默认值里，一打开就能看见它被清掉。
 *
 * 复制到业务页时记得：服务端入库前还有一次净化（`server/utils/rich-html.ts`），
 * 这里的前端净化是**纵深防御**，不是唯一防线。
 */
import { computed, ref } from 'vue';
import NomiRichEditor from '../../../../components/base/NomiRichEditor.vue';
import { safeRichHtml } from '../../../../utils/safe-html';

/**
 * 预置脏数据：结束标签刻意拆成两段拼接 —— 这段内容在页面上是"被净化的输入"，
 * 但写在源码里就等于给 SFC 解析器递了一个真正的结束标签，整个 script 块会被截断。
 */
const DIRTY_SNIPPET = [
  '<h2>系统维护公告</h2>',
  '<p>12 月 8 日 02:00–04:00 进行数据库维护，期间后台只读。</p>',
  '<p><strong>影响范围</strong>：全部业务模块。</p>',
  '<img src="x" onerror="alert(1)" />',
  '<script>alert(1)<',
  '/script>',
].join('');

const html = ref(DIRTY_SNIPPET);

/** SSR 下 safeRichHtml 返回空串（没有 DOM），后台是 SPA，因此这里只影响静态构建。 */
const preview = computed(() => safeRichHtml(html.value));
</script>

<template>
  <div class="rte">
    <div class="rte__pane">
      <p class="rte__label">编辑（NomiRichEditor）</p>
      <NomiRichEditor v-model="html" />
    </div>

    <div class="rte__pane">
      <p class="rte__label">只读渲染（safeRichHtml 净化后）</p>
      <!-- eslint-disable-next-line vue/no-v-html -- 内容已经过 safeRichHtml 白名单净化，见 app/utils/safe-html.ts -->
      <article v-if="preview" class="rte__preview" v-html="preview" />
      <p v-else class="rte__empty">净化结果为空：可能是没有 DOM 的构建期，或内容全被白名单挡掉了。</p>
    </div>
  </div>
</template>

<style scoped>
.rte {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--sp-3, 12px);
  align-items: start;
}

.rte__pane {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.rte__label {
  margin: 0;
  color: var(--fg-muted);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.rte__preview,
.rte__empty {
  min-height: 180px;
  margin: 0;
  padding: var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  font-size: var(--text-sm, 13px);
  line-height: 1.7;
}

.rte__empty {
  color: var(--fg-muted);
}

.rte__preview :deep(h2) {
  margin: 0 0 var(--sp-2, 8px);
  font-size: 16px;
}

.rte__preview :deep(p) {
  margin: 0 0 var(--sp-2, 8px);
}

.rte__preview :deep(img) {
  max-width: 100%;
  height: auto;
}

/* 窄屏：上下堆叠，工具栏本身可横向滚动（wangEditor 自带），不动它的布局。 */
@media (width <= 800px) {
  .rte {
    grid-template-columns: 1fr;
  }

  .rte__preview,
  .rte__empty {
    min-height: 120px;
  }
}
</style>
