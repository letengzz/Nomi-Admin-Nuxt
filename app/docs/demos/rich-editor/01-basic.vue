<script setup lang="ts">
/**
 * 富文本编辑器：v-model 绑定 HTML。
 *
 * 正文里只存图片 URL（走带鉴权的上传接口），不存 base64 —— 否则一条公告
 * 就能把列表接口撑到几十 MB。示例给一段初始内容，方便直接看到工具栏渲染。
 */
import { ref } from 'vue';
import NomiRichEditor from '../../../components/base/NomiRichEditor.vue';

const html = ref('<h3>公告正文</h3><p>支持标题、列表、链接与图片。</p>');
</script>

<template>
  <div class="editor">
    <NomiRichEditor v-model="html" />
    <details class="editor__raw">
      <summary>查看 v-model 的值</summary>
      <pre>{{ html }}</pre>
    </details>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

/* wangEditor 的内容区默认吃满父高；示例给一个固定高度，避免占掉整屏。 */
.editor :deep(.w-e-text-container) {
  height: 220px !important;
}

.editor__raw {
  color: var(--fg-muted);
  font-size: 12px;
}

.editor__raw pre {
  margin: var(--sp-2, 8px) 0 0;
  padding: var(--sp-3, 12px);
  overflow-x: auto;
  border-radius: var(--radius);
  background: var(--bg-subtle);
  font-family: var(--font-mono);
  white-space: pre-wrap;
}
</style>
