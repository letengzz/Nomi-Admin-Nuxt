<script setup lang="ts">
/**
 * 水平菜单：一级直达 + 二级下拉。
 *
 * 示例的 path 全部用 `#` 占位 —— `go()` 会跳过 `#` 开头的项，所以点开只展开
 * 下拉、不发生跳转。文档页里放可跳转菜单，一点就把读者带走了。
 */
import NomiHorizontalMenu from '../../../components/layout/NomiHorizontalMenu.vue';
import type { NomiMenuItem } from '../../../constants/layout';

const list: NomiMenuItem[] = [
  { path: '#dashboard', title: '工作台', icon: 'ri:dashboard-line' },
  {
    path: '#business',
    title: '业务管理',
    icon: 'ri:file-list-3-line',
    children: [
      { path: '#orders', title: '订单列表', icon: 'ri:file-list-3-line' },
      { path: '#detail', title: '订单详情', icon: 'ri:file-text-line' },
    ],
  },
  {
    path: '#system',
    title: '系统管理',
    icon: 'ri:settings-3-line',
    children: [
      { path: '#users', title: '用户管理', icon: 'ri:group-line' },
      { path: '#roles', title: '角色管理', icon: 'ri:user-settings-line' },
    ],
  },
  { path: '#templates', title: '模板中心', icon: 'ri:layout-masonry-line' },
];
</script>

<template>
  <div class="menu-demo">
    <NomiHorizontalMenu :list="list" />
    <p class="menu-demo__note">示例路径以 # 开头，只展开下拉、不导航。</p>
  </div>
</template>

<style scoped>
.menu-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

.menu-demo__note {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
