<script setup lang="ts">
/**
 * 侧栏菜单：完整形态。
 *
 * 宽度与主题取自 layout store，菜单树取自 menu store —— 没有 props。示例把它
 * 收进 280 × 420 的盒子里：真实布局里它贴边撑满一屏，照搬会把文档页挤变形。
 */
import NomiSidebarMenu from '../../../components/layout/NomiSidebarMenu.vue';
</script>

<template>
  <div class="side">
    <div class="side__box">
      <NomiSidebarMenu />
    </div>
    <p class="side__note">
      点菜单会真的跳转；走查时请用浏览器后退回来。折叠按钮、抽屉与主题切换都读同一份 layout store。
    </p>
  </div>
</template>

<style scoped>
.side {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.side__box {
  width: 280px;
  max-width: 100%;
  height: 420px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.side__note {
  max-width: 60ch;
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.7;
}
</style>
