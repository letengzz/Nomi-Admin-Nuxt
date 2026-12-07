<script setup lang="ts">
/**
 * 内容区容器：最小内容。
 *
 * 容器会给短页面兜底最小高度（铺满背景），所以示例放到一个固定高度的滚动盒里，
 * 否则它会把文档页撑成两屏。页面自己不需要再包一层滚动盒子。
 */
import NomiPageContent from '../../../components/layout/NomiPageContent.vue';
</script>

<template>
  <div class="page-box">
    <NomiPageContent>
      <section class="page-card">
        <h3>页面标题</h3>
        <p>内容区负责过渡、刷新重建与最小高度；页面只写自己的内容。</p>
      </section>
    </NomiPageContent>
  </div>
</template>

<style scoped>
.page-box {
  height: 320px;
  overflow: auto;
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  background: var(--paper);
}

.page-card {
  padding: var(--sp-4, 16px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

.page-card h3 {
  margin: 0 0 var(--sp-2, 8px);
  font-size: 15px;
}

.page-card p {
  margin: 0;
  color: var(--fg-muted);
  font-size: 13px;
  line-height: 1.7;
}
</style>
