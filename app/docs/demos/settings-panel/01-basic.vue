<script setup lang="ts">
/**
 * 设置面板：通过总线事件打开。
 *
 * 面板是所有布局状态的写入口。示例按钮发的是真实 `openSetting`，打开后改任意
 * 一项（菜单模式 / 主题 / 标签样式 / 过渡）都会立刻作用到当前页面 —— 这就是
 * 它和「只读展示组件」的区别。
 */
import { ElButton } from 'element-plus';
import { emitNomiBus } from '../../../utils/bus';
</script>

<template>
  <div class="setting-demo">
    <ElButton @click="emitNomiBus('openSetting')">打开设置面板</ElButton>
    <span class="setting-demo__hint">改动会立刻生效，刷新后保留（localStorage）</span>
  </div>
</template>

<style scoped>
.setting-demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3, 12px);
}

.setting-demo__hint {
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
