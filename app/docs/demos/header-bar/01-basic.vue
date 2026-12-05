<script setup lang="ts">
/**
 * 顶栏：完整形态。
 *
 * 它读 5 个 store 与 useHeaderBar 的三级开关，没有 props —— 所以示例看到的是
 * 当前会话的真实顶栏：菜单按钮、刷新、快速入口、面包屑、全屏、语言、搜索、
 * 通知、设置、用户菜单是否出现，全由「当前布局 + 宽度 + 软开关」决定。
 */
import NomiHeaderBar from '../../../components/layout/NomiHeaderBar.vue';
</script>

<template>
  <div class="bar">
    <NomiHeaderBar />
    <p class="bar__note">
      拉到窄屏 / 切换布局模式后，同一份代码会渲染出不同的按钮组合 —— 这就是三级开关的用途。
    </p>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

.bar__note {
  margin: 0;
  padding: 0 var(--sp-4, 16px) var(--sp-3, 12px);
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.7;
}
</style>
