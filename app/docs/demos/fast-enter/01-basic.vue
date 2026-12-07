<script setup lang="ts">
/**
 * 快速入口：触发器走默认插槽。
 *
 * 为什么触发器不给组件内置：顶栏的显隐是「硬开关 && 软开关 && 宽度」三级决定，
 * 宽度门限由 useHeaderBar 统一算；组件只管面板内容，不重复判断一次。
 */
import NomiFastEnter from '../../../components/layout/NomiFastEnter.vue';
import NomiIconButton from '../../../components/layout/NomiIconButton.vue';
</script>

<template>
  <div class="fast">
    <NomiFastEnter>
      <NomiIconButton icon="ri:apps-2-line" label="快速入口" />
    </NomiFastEnter>
    <span class="fast__hint">点图标展开：取菜单扁平表前 8 项，跳过详情页</span>
  </div>
</template>

<style scoped>
.fast {
  display: flex;
  align-items: center;
  gap: var(--sp-3, 12px);
}

.fast__hint {
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
