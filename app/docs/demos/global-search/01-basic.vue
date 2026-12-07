<script setup lang="ts">
/**
 * 全局搜索：顶栏只发事件，对话框在全局层。
 *
 * 示例按钮发的是真实的 `openSearch` 总线事件，所以打开的就是布局里那个对话框 ——
 * 不重复挂载第二份，避免出现「两个搜索框同时弹出来」。
 */
import { ElButton } from 'element-plus';
import { emitNomiBus } from '../../../utils/bus';
</script>

<template>
  <div class="search-demo">
    <ElButton @click="emitNomiBus('openSearch')">打开全局搜索</ElButton>
    <span class="search-demo__hint">↑↓ 选择，Enter 跳转，Esc 关闭</span>
  </div>
</template>

<style scoped>
.search-demo {
  display: flex;
  align-items: center;
  gap: var(--sp-3, 12px);
}

.search-demo__hint {
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
