<script setup lang="ts">
/**
 * 页面加载遮罩：手动触发一次真实的加载指示器。
 *
 * 组件自己没有开关 —— 它订阅 Nuxt 的 `useLoadingIndicator()`。所以示例按钮调
 * start / finish，遮罩随之出现与消失；布局里那份遮罩也会同步出现，这是同一份
 * 全局状态，不是示例挂了两个。
 */
import { onBeforeUnmount } from 'vue';
import { ElButton } from 'element-plus';
import NomiPageLoading from '../../../components/layout/NomiPageLoading.vue';

const { start, finish } = useLoadingIndicator();
let timer: ReturnType<typeof setTimeout> | undefined;

function trigger(): void {
  if (timer) clearTimeout(timer);
  start();
  timer = setTimeout(() => {
    finish();
    timer = undefined;
  }, 1200);
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
  finish();
});
</script>

<template>
  <div class="loading-demo">
    <ElButton type="primary" @click="trigger">模拟一次页面加载</ElButton>
    <div class="loading-demo__stage">
      <NomiPageLoading />
    </div>
  </div>
</template>

<style scoped>
.loading-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.loading-demo :deep(.el-button) {
  align-self: flex-start;
}

.loading-demo__stage {
  position: relative;
  height: 220px;
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  background: var(--paper);
}
</style>
