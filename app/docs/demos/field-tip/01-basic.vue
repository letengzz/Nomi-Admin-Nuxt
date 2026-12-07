<script setup lang="ts">
/**
 * 字段说明气泡：跟在文字后面。
 *
 * 悬停、键盘 Tab 聚焦、触屏点一下都能展开；示例把同一个组件摆三次，
 * 是为了看它在不同字号下（正文 / 12px / 继承）都不会糊成小灰点。
 */
import NomiFieldTip from '../../../components/layout/NomiFieldTip.vue';
</script>

<template>
  <ul class="tip-list">
    <li>
      <span>普通字号</span>
      <NomiFieldTip content="说明文字收进这颗图标，标签不再被顶宽" />
    </li>
    <li class="tip-list__small">
      <span>12px</span>
      <NomiFieldTip content="字号变小，图标仍按 14px 渲染，不会缩成噪点" />
    </li>
    <li class="tip-list__long">
      <span>长文案</span>
      <NomiFieldTip
        content="气泡最大宽度由 ElTooltip 控制，长文案会自动换行，不会撑破页面"
        label="长文案说明"
      />
    </li>
  </ul>
</template>

<style scoped>
.tip-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
  margin: 0;
  padding: 0;
  list-style: none;
}

.tip-list li {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
}

.tip-list__small {
  font-size: 12px;
}

.tip-list__long span {
  color: var(--fg-muted);
}
</style>
