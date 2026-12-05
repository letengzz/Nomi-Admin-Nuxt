<script setup lang="ts">
/**
 * 基础用法：`size` 控制边长，`label` 同时是显示文案与无障碍名称。
 *
 * 取色全部走 `--el-color-primary`，所以换主题色 / 切暗色这里会自动跟随，
 * 不需要给它传任何颜色参数。
 */
import NomiSpinner from '../../../components/layout/NomiSpinner.vue';
</script>

<template>
  <div class="spinner-demo">
    <NomiSpinner :size="56" label="正在加载订单…" />
    <NomiSpinner :size="28" label="同步中" />
    <NomiSpinner :size="28" />
  </div>
</template>

<style scoped>
.spinner-demo {
  display: flex;
  align-items: flex-end;
  gap: var(--sp-8, 32px);
  flex-wrap: wrap;
  padding: var(--sp-4, 16px) 0;
}
</style>
