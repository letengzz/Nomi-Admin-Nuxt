<script setup lang="ts">
/**
 * 图标按钮：状态与旋转动效。
 *
 * active 用于「展开态」（例如搜索面板已打开），dot 用于未读，spinOnHover 用于
 * 刷新 / 设置这类「点一下正在处理」的动作。三者可以叠加，但一个按钮最多表达
 * 一个语义 —— 未读红点就别再叠选中态了。
 */
import { ref } from 'vue';
import NomiIconButton from '../../../components/layout/NomiIconButton.vue';

const active = ref(true);
const clicked = ref(0);

function onClick(): void {
  clicked.value += 1;
}
</script>

<template>
  <div class="states">
    <div class="states__row">
      <NomiIconButton
        icon="ri:search-line"
        label="展开搜索"
        :active="active"
        @click="active = !active"
      />
      <span class="states__hint">active = {{ active }}</span>
    </div>

    <div class="states__row">
      <NomiIconButton icon="ri:notification-3-line" label="通知（有未读）" dot />
      <span class="states__hint">dot：未读红点</span>
    </div>

    <div class="states__row">
      <NomiIconButton icon="ri:refresh-line" label="刷新（点击旋转）" spin-on-hover @click="onClick" />
      <span class="states__hint">spinOnHover：已点 {{ clicked }} 次</span>
    </div>
  </div>
</template>

<style scoped>
.states {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.states__row {
  display: flex;
  align-items: center;
  gap: var(--sp-3, 12px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

.states__hint {
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
