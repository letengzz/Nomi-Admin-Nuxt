<script setup lang="ts">
/**
 * 通知抽屉：通过总线事件打开。
 *
 * 抽屉挂在布局的全局层；示例只发事件，不重复挂载 —— 两份抽屉会出现「点一次
 * 打开两个」的假象，而且已读状态会各存一份。
 */
import { ElButton } from 'element-plus';
import { emitNomiBus } from '../../../utils/bus';
</script>

<template>
  <div class="notice-demo">
    <ElButton @click="emitNomiBus('openNotification')">打开通知抽屉</ElButton>
    <span class="notice-demo__hint">打开时会拉一次最新公告；失败保留上一次内容</span>
  </div>
</template>

<style scoped>
.notice-demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3, 12px);
}

.notice-demo__hint {
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
