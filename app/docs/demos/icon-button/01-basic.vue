<script setup lang="ts">
/**
 * 图标按钮：基础三颗。
 *
 * 每颗都带 label —— 它同时是 tooltip 与 aria-label。只画图标不写 label 的按钮，
 * 读屏用户只能听到「按钮」，这是后台最常见的无障碍欠账。
 */
import NomiIconButton from '../../../components/layout/NomiIconButton.vue';
</script>

<template>
  <div class="btn-row">
    <NomiIconButton icon="ri:refresh-line" label="刷新" />
    <NomiIconButton icon="ri:search-line" label="搜索" />
    <NomiIconButton icon="ri:settings-3-line" label="系统设置" />
    <NomiIconButton icon="ri:fullscreen-line" label="全屏" />
  </div>
</template>

<style scoped>
.btn-row {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}
</style>
