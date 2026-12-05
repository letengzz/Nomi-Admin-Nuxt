<script setup lang="ts">
/**
 * 内容区容器：多个区块。
 *
 * 区块之间的间距由容器统一给（而不是每个页面各写一套 padding）—— 换布局密度时
 * 只改一处。示例同时验证「短页面兜底高度」不会把区块卡片拉变形。
 */
import NomiPageContent from '../../../components/layout/NomiPageContent.vue';

const blocks = [
  { key: 'summary', title: '概览', text: '三张卡片的间距由内容区统一给，页面不再逐个写 margin。' },
  { key: 'table', title: '列表', text: '定高页会关闭最小高度，把纵向滚动交给表格内部。' },
  { key: 'chart', title: '趋势', text: '图表宽度跟随内容区，窄屏时自动纵向堆叠。' },
];
</script>

<template>
  <div class="page-box">
    <NomiPageContent>
      <section v-for="block in blocks" :key="block.key" class="page-card">
        <h3>{{ block.title }}</h3>
        <p>{{ block.text }}</p>
      </section>
    </NomiPageContent>
  </div>
</template>

<style scoped>
.page-box {
  height: 360px;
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
  font-size: 14px;
}

.page-card p {
  margin: 0;
  color: var(--fg-muted);
  font-size: 13px;
  line-height: 1.7;
}
</style>
