<script setup lang="ts">
/**
 * 侧栏子菜单：递归渲染两层。
 *
 * 它必须放在 ElMenu 里 —— ElSubMenu / ElMenuItem 只有在 ElMenu 的 provide 下
 * 才有展开与高亮行为。index 就是路由 path，点击由 ElMenu 的 @select 统一处理，
 * 子菜单自己不导航。
 */
import { ElMenu } from 'element-plus';
import NomiSidebarSubmenu from '../../../components/layout/NomiSidebarSubmenu.vue';
import type { NomiMenuItem } from '../../../constants/layout';

const list: NomiMenuItem[] = [
  { path: '/admin/components', title: '组件中心', icon: 'ri:apps-2-line' },
  {
    path: '#system',
    title: '系统管理',
    icon: 'ri:settings-3-line',
    children: [
      { path: '/admin/system/users', title: '用户管理', icon: 'ri:group-line' },
      { path: '/admin/system/roles', title: '角色管理', icon: 'ri:user-settings-line' },
      {
        path: '#monitor',
        title: '监控',
        icon: 'ri:pulse-line',
        children: [{ path: '/admin/monitor/logs', title: '系统日志', icon: 'ri:file-text-line' }],
      },
    ],
  },
];
</script>

<template>
  <div class="submenu">
    <ElMenu default-active="/admin/components" class="submenu__menu">
      <NomiSidebarSubmenu :list="list" />
    </ElMenu>
    <p class="submenu__note">展开「系统管理」看三级菜单；目录项（# 开头）不可点击。</p>
  </div>
</template>

<style scoped>
.submenu {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.submenu__menu {
  max-width: 260px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.submenu__note {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
