<script setup lang="ts">
/**
 * 混合菜单：顶部一级，点击后侧栏切成该组。
 *
 * 示例只放两条真实存在的文档中心路径 —— `firstChildPath()` 会跳到每组的第一个
 * 子项，所以这里不造假的 `#` 路径，否则一点就跳进一个空路由。
 */
import NomiMixedMenu from '../../../components/layout/NomiMixedMenu.vue';
import type { NomiMenuItem } from '../../../constants/layout';

const list: NomiMenuItem[] = [
  {
    path: '/admin/components',
    title: '组件中心',
    icon: 'ri:apps-2-line',
    children: [{ path: '/admin/components', title: '组件目录', icon: 'ri:list-check' }],
  },
  {
    path: '/admin/templates',
    title: '模板中心',
    icon: 'ri:layout-masonry-line',
    children: [{ path: '/admin/templates', title: '模板目录', icon: 'ri:list-check' }],
  },
];
</script>

<template>
  <div class="mixed">
    <NomiMixedMenu :list="list" />
    <p class="mixed__note">示例只指向两个文档中心，点击不会离开文档页。</p>
  </div>
</template>

<style scoped>
.mixed {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

.mixed__note {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
