<script setup lang="ts">
/**
 * 工作标签栏：当前会话的真实标签。
 *
 * 标签来自 worktab store（持久化在本地）。示例不往 store 里塞演示标签 ——
 * 那会污染真实的标签栏，刷新后还在。要看滚动与右键菜单，先多开几个页面。
 */
import NomiWorkTab from '../../../components/layout/NomiWorkTab.vue';
</script>

<template>
  <div class="tab-demo">
    <NomiWorkTab />
    <p class="tab-demo__note">
      右键标签可关闭左侧 / 右侧 / 其他 / 全部；固定标签不可关闭，关闭时同步 keepAliveExclude。
    </p>
  </div>
</template>

<style scoped>
.tab-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

.tab-demo__note {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.6;
}
</style>
