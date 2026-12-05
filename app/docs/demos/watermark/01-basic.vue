<script setup lang="ts">
/**
 * 水印：平铺效果预览。
 *
 * 真实组件是 `position: fixed` 的整页覆盖层，挂进正文会盖住整个文档页，所以
 * 这里用**同一个** buildWatermarkSvg / toWatermarkBackground 画出预览 —— 看到
 * 的平铺密度与真实水印一致，不另写一份示例图形。
 */
import { computed } from 'vue';
import {
  buildWatermarkSvg,
  toWatermarkBackground,
  WATERMARK_TILE,
} from '../../../utils/watermark';

const content = {
  systemName: 'Nomi Admin',
  internalLabel: '内部使用',
  userName: '超级管理员',
  dateTime: '2026-12-05 22:30',
  ip: '10.0.0.8',
};

const light = computed(() => toWatermarkBackground(buildWatermarkSvg(content)));
const dark = computed(() => toWatermarkBackground(buildWatermarkSvg({ ...content, dark: true })));
const size = `${WATERMARK_TILE.width}px ${WATERMARK_TILE.height}px`;
</script>

<template>
  <div class="wm">
    <div class="wm__panel wm__panel--light" :style="{ backgroundImage: light, backgroundSize: size }">
      <span class="wm__label">亮色主题</span>
    </div>
    <div class="wm__panel wm__panel--dark" :style="{ backgroundImage: dark, backgroundSize: size }">
      <span class="wm__label">暗色主题（换浅墨）</span>
    </div>
  </div>
</template>

<style scoped>
.wm {
  display: grid;
  gap: var(--sp-3, 12px);
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.wm__panel {
  position: relative;
  height: 180px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.wm__panel--light {
  background-color: #fff;
}

.wm__panel--dark {
  border-color: #334155;
  background-color: #0f172a;
}

.wm__label {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 1px 6px;
  border-radius: var(--radius, 8px);
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-size: 11px;
}
</style>
