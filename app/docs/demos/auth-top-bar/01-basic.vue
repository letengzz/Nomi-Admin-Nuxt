<script setup lang="ts">
/**
 * 认证页顶栏：绝对定位 + 工具条。
 *
 * 组件用 `position: absolute; top: 18px` 贴住授权页右上角，所以示例必须给一个
 * 相对定位的容器；否则它会以最近的定位祖先为基准，飞到文档页外面去。
 */
import NomiAuthTopBar from '../../../components/auth/NomiAuthTopBar.vue';
</script>

<template>
  <div class="topbar-clip">
    <span class="topbar-clip__hint">授权页右上角工具条（7 个主色 / 语言 / 明暗 / Logo）</span>
    <NomiAuthTopBar />
  </div>
</template>

<style scoped>
.topbar-clip {
  position: relative;
  height: 112px;
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  background: var(--bg-subtle);
}

.topbar-clip__hint {
  position: absolute;
  top: 52px;
  left: 16px;
  max-width: calc(100% - 32px);
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
