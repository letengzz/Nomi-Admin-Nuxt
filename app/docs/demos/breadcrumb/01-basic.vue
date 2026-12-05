<script setup lang="ts">
/**
 * 面包屑：显示的层级来自当前真实路由与菜单树。
 *
 * 它没有 props —— 换页面就换内容。示例只加一条虚线边框，标出它通常所在的
 * 位置（顶栏左侧、工作标签之上），不模拟导航。
 */
import NomiBreadcrumb from '../../../components/layout/NomiBreadcrumb.vue';
</script>

<template>
  <div class="crumb-row">
    <NomiBreadcrumb />
    <span class="crumb-row__hint">当前页面：组件中心 · 面包屑</span>
  </div>
</template>

<style scoped>
.crumb-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2, 8px) var(--sp-4, 16px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  background: var(--bg-subtle);
}

.crumb-row__hint {
  color: var(--fg-muted);
  font-size: 11px;
}
</style>
