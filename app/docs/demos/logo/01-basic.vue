<script setup lang="ts">
/**
 * 品牌标识：尺寸与文字。
 *
 * 图形来自系统配置：上传过 LOGO 显示图片，否则使用内置 webp 品牌主标；所以
 * 同一段代码在不同部署里长得不一样是预期行为，不是缓存没刷。
 */
import NomiLogo from '../../../components/layout/NomiLogo.vue';
</script>

<template>
  <div class="logo-row">
    <NomiLogo :size="28" variant="brand" />
    <NomiLogo :size="34" variant="brand" />
    <NomiLogo :size="46" variant="brand" />
    <NomiLogo :size="34" variant="brand" show-text />
  </div>
  <div class="logo-row logo-row--dark">
    <NomiLogo :size="28" variant="dark" />
    <NomiLogo :size="34" variant="dark" />
    <NomiLogo :size="46" variant="dark" />
    <NomiLogo :size="34" variant="dark" show-text />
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

.logo-row--dark {
  color: #f8fafc;
  background: #111827;
  border-color: #111827;
}
</style>
