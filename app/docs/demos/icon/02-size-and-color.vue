<script setup lang="ts">
/**
 * 尺寸与颜色：`size` 决定一行文字的高度，颜色继承 `currentColor`。
 *
 * 所以"给图标上色"永远是给父级写 color —— 组件本身不接受 color 属性，
 * 也就不存在"图标色和文字色不一致"这类问题。
 */
import NomiIcon from '../../../components/base/NomiIcon.vue';

const sizes = [16, 20, 24, 32];
</script>

<template>
  <div class="size-demo">
    <div class="size-demo__row">
      <span v-for="size in sizes" :key="size" class="size-demo__cell">
        <NomiIcon icon="ri:star-line" :size="size" />
        <code>{{ size }}</code>
      </span>
    </div>

    <div class="size-demo__row size-demo__row--colors">
      <NomiIcon icon="ri:check-double-line" :size="20" label="语义色：成功" class="is-success" />
      <NomiIcon icon="ri:error-warning-line" :size="20" label="语义色：危险" class="is-danger" />
      <NomiIcon icon="ri:information-line" :size="20" label="语义色：弱化" class="is-muted" />
      <span class="size-demo__note">颜色来自父级 color，组件不接管</span>
    </div>
  </div>
</template>

<style scoped>
.size-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
}

.size-demo__row {
  display: flex;
  align-items: center;
  gap: var(--sp-4, 16px);
  flex-wrap: wrap;
}

.size-demo__cell {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

.size-demo__cell code {
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 11px;
}

.size-demo__row--colors {
  gap: var(--sp-6, 24px);
  color: var(--fg);
}

.is-success {
  color: var(--brand-600);
}

.is-danger {
  color: var(--danger);
}

.is-muted {
  color: var(--fg-muted);
}

.size-demo__note {
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
