<script setup lang="ts">
/**
 * 品牌标识：尺寸与文字。
 *
 * 图形来自系统配置：上传过 LOGO 显示图片，否则退回内置 N 形；所以同一段代码
 * 在不同部署里长得不一样是预期行为，不是缓存没刷。
 */
import NomiLogo from '../../../components/layout/NomiLogo.vue';
</script>

<template>
  <div class="logo-row">
    <NomiLogo :size="28" />
    <NomiLogo :size="34" />
    <NomiLogo :size="46" />
    <NomiLogo :size="34" show-text />
  </div>
</template>

<style scoped>
.logo-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-6, 24px);
  padding: var(--sp-4, 16px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}
</style>
