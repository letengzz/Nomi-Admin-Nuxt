<script setup lang="ts">
/**
 * 用户菜单：头像 + 下拉。
 *
 * 注意：示例里的「退出登录」走真实流程（先删服务端 token，再清本地权限），
 * 点了就会退出。文档页没有对它做拦截 —— 加拦截反而会掩盖真实行为。
 */
import NomiUserMenu from '../../../components/layout/NomiUserMenu.vue';
</script>

<template>
  <div class="user-demo">
    <NomiUserMenu />
    <span class="user-demo__hint">个人中心 / 系统设置 / 退出登录</span>
  </div>
</template>

<style scoped>
.user-demo {
  display: flex;
  align-items: center;
  gap: var(--sp-4, 16px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

.user-demo__hint {
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
