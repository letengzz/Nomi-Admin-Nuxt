<script setup lang="ts">
/**
 * 页脚：后台 / 授权页两种版式。
 *
 * 页脚受系统配置的「显示版权声明」开关控制；默认配置下它**本来就不渲染**。
 * 所以示例临时补一份文案（离开时恢复原值），否则预览是一块空白，看起来像坏了。
 */
import { onBeforeUnmount, onMounted } from 'vue';
import NomiSiteFooter from '../../../components/layout/NomiSiteFooter.vue';
import { useSiteStore } from '../../../stores/site';

const site = useSiteStore();
const snapshot = {
  copyrightEnabled: site.info.copyrightEnabled,
  copyright: site.info.copyright,
  icp: site.info.icp,
};

onMounted(() => {
  site.info.copyrightEnabled = true;
  site.info.copyright = '© 2026 Nomi Admin';
  site.info.icp = '京ICP备 00000000 号';
});

onBeforeUnmount(() => {
  site.info.copyrightEnabled = snapshot.copyrightEnabled;
  site.info.copyright = snapshot.copyright;
  site.info.icp = snapshot.icp;
});
</script>

<template>
  <div class="footer-demo">
    <div class="footer-demo__row">
      <span class="footer-demo__label">admin</span>
      <NomiSiteFooter variant="admin" />
    </div>
    <div class="footer-demo__row footer-demo__row--auth">
      <span class="footer-demo__label">auth</span>
      <NomiSiteFooter variant="auth" />
    </div>
  </div>
</template>

<style scoped>
.footer-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.footer-demo__row {
  display: flex;
  align-items: center;
  gap: var(--sp-3, 12px);
  padding: var(--sp-3, 12px);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  background: var(--bg);
}

/* auth 版式是绝对定位（贴授权页底），示例给它一个相对容器看效果。 */
.footer-demo__row--auth {
  position: relative;
  height: 72px;
}

.footer-demo__label {
  flex: none;
  padding: 1px 6px;
  border-radius: var(--radius, 8px);
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 11px;
}
</style>
