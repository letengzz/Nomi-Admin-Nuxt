<script setup lang="ts">
/**
 * 滑块验证：v-model:value 上报通过状态。
 *
 * 这里展示的是「受控用法」：通过状态由父级持有，组件只负责拖拽与回调。
 * `passCallback` 与 `v-model` 同时可用 —— 前者适合「通过后立刻提交」，
 * 后者适合「通过后才允许点下一步」。
 */
import { ref } from 'vue';
import NomiDragVerify from '../../../components/auth/NomiDragVerify.vue';

const passed = ref(false);
const passCount = ref(0);

function onPass(): void {
  passCount.value += 1;
}
</script>

<template>
  <div class="drag">
    <NomiDragVerify v-model:value="passed" @pass-callback="onPass" />

    <p class="drag__state">
      绑定值：<strong>{{ passed ? 'true（已通过）' : 'false（未通过）' }}</strong>
      <span class="drag__count">passCallback 触发 {{ passCount }} 次</span>
    </p>
  </div>
</template>

<style scoped>
.drag {
  display: flex;
  max-width: 420px;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.drag__state {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2, 8px);
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}

.drag__state strong {
  color: var(--fg);
}

.drag__count {
  margin-left: auto;
}
</style>
