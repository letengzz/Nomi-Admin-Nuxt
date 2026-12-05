<script setup lang="ts">
/**
 * 品牌插画面板：完整版面。
 *
 * 组件本身按 65vw × 100vh 设计（它是授权页的整块左栏），所以示例用固定高度
 * 盒子把它裁进可读范围 —— 直接铺开会把整个文档页顶成两屏高，反而看不清构图。
 */
import NomiAuthBrandPanel from '../../../components/auth/NomiAuthBrandPanel.vue';
</script>

<template>
  <div class="brand-clip">
    <NomiAuthBrandPanel />
  </div>
</template>

<style scoped>
.brand-clip {
  position: relative;
  height: 320px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

/* 只在示例里把 65vw × 100vh 收成容器尺寸；真实页面保持原设计比例。 */
.brand-clip :deep(.brand) {
  width: 100%;
  height: 100%;
}
</style>
