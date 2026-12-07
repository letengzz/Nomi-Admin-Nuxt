<script setup lang="ts">
/**
 * 全局组件宿主：宿主本身没有视觉。
 *
 * 直接挂一块空白会让人以为组件坏了，所以这里画出它在布局里的位置与四件浮层。
 * 真实挂载点在 layout 的 `#app-global`；再挂一次会出现两份设置面板、两份搜索
 * 对话框，所以示例**不**重复挂载，只说明结构。
 */
import NomiIcon from '../../../components/base/NomiIcon.vue';

const slots = [
  { key: 'settings-panel', name: '设置面板', icon: 'ri:equalizer-line', desc: 'openSetting' },
  { key: 'global-search', name: '全局搜索', icon: 'ri:search-line', desc: 'openSearch' },
  { key: 'notification', name: '通知抽屉', icon: 'ri:notification-3-line', desc: 'openNotification' },
  { key: 'watermark', name: '水印', icon: 'ri:water-flash-line', desc: '软开关控制' },
];
</script>

<template>
  <div class="host">
    <div class="host__frame">
      <div v-for="item in slots" :key="item.key" class="host__slot">
        <NomiIcon :icon="item.icon" :size="18" />
        <span class="host__name">{{ item.name }}</span>
        <code class="host__key">{{ item.desc }}</code>
      </div>
    </div>
    <p class="host__note">
      <code>&lt;NomiGlobalComponent /&gt;</code> 挂在 <code>#app-global</code>（无 overflow
      的宿主）下，四件浮层按 <code>HEADER_BAR_CONFIG</code> 的开关异步加载。
    </p>
  </div>
</template>

<style scoped>
.host {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.host__frame {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--border);
}

.host__slot {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  padding: var(--sp-3, 12px);
  background: var(--bg);
  color: var(--fg-muted);
}

.host__name {
  color: var(--fg);
  font-size: 13px;
}

.host__key {
  margin-left: auto;
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 11px;
}

.host__note {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.7;
}

.host__note code {
  font-family: var(--font-mono);
}
</style>
