<script setup lang="ts">
/**
 * 基础用法：只传 `icon`。
 *
 * 这里显式 import 而不依赖全局自动注册 —— demo 是会被复制到别处使用的，
 * 让读者看清"从哪来"比省一行更重要。
 */
import NomiIcon from '../../../components/base/NomiIcon.vue';

const items = [
  { icon: 'ri:home-4-line', label: '首页' },
  { icon: 'ri:user-3-line', label: '用户' },
  { icon: 'ri:settings-3-line', label: '设置' },
  { icon: 'ri:notification-3-line', label: '通知' },
];
</script>

<template>
  <ul class="icon-row">
    <li v-for="item in items" :key="item.icon" class="icon-row__item">
      <NomiIcon :icon="item.icon" :size="22" :label="item.label" />
      <code>{{ item.icon }}</code>
    </li>
  </ul>
</template>

<style scoped>
.icon-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-4, 16px);
  margin: 0;
  padding: 0;
  list-style: none;
}

.icon-row__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2, 8px);
  min-width: 88px;
  padding: var(--sp-3, 12px) var(--sp-2, 8px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--brand-600);
}

.icon-row__item code {
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 11px;
}
</style>
