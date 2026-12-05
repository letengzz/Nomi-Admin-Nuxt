<script setup lang="ts">
/**
 * 图标系统唯一出口 —— 对应 docs/图标系统详解.md 的 ArtSvgIcon。
 *
 * 全项目只允许通过本组件渲染图标：
 *   · 图标名统一走 Iconify 协议（`集合:名称`），本项目业务图标一律 `ri:*`（Remix Icon）；
 *   · 底层是 @nuxt/icon + 本地 @iconify-json/ri，构建期打包，运行时不请求 CDN；
 *   · 尺寸由 font-size 决定（Iconify 的 svg 是 1em），所以传 `size` 而不是宽高；
 *   · 颜色继承 `currentColor`，主题色 / 暗色 / 语义色都靠父级 color 自动跟随；
 *   · 属性全量透传，`@click`、`title`、`aria-*`、`data-*` 不会被吞。
 *
 * 为什么不再维护内联 SVG 路径表：手绘图标每加一个都要画一遍、粗细与圆角难以跨
 * 图标对齐，且无法按语义检索。改用 Remix Icon 后新增图标零成本（写名字即可），
 * 代价是必须离线打包，这一点由 nuxt.config 的 icon 段保证。
 */
import { computed, useAttrs, watchEffect } from 'vue';

const props = withDefaults(
  defineProps<{
    /** Iconify 图标名，格式 `集合:名称`，如 `ri:home-4-line` */
    icon?: string;
    /** 图标名为空时的兜底图标；不传则整段不渲染 */
    fallback?: string;
    /** 字号（px 或 CSS 长度），决定 svg 的 1em 尺寸 */
    size?: number | string;
    /** 无障碍名称；不传时按装饰性图标处理，自动加 aria-hidden */
    label?: string;
  }>(),
  { icon: '', fallback: '', size: 20, label: '' },
);

// 关闭默认透传，改由 bindAttrs 控制落点：避免 class 同时打到占位 span 与 svg 上。
defineOptions({ name: 'NomiIcon', inheritAttrs: false });

const attrs = useAttrs();

const resolvedIcon = computed(() => props.icon || props.fallback);

const bindAttrs = computed(() => {
  const { class: cls, style, ...rest } = attrs as Record<string, unknown>;
  const decorative = !props.label && rest['aria-label'] === undefined && rest.role === undefined;

  return {
    // 放在 spread 之前：调用方显式传入的 aria-label / role 优先。
    'aria-hidden': decorative ? 'true' : undefined,
    focusable: 'false',
    ...rest,
    'aria-label': props.label || rest['aria-label'],
    class: cls,
    style,
  };
});

// 漏写 `集合:` 前缀时 Iconify 会静默渲染空白，开发期必须叫出来。
if (import.meta.dev) {
  watchEffect(() => {
    const name = props.icon;
    if (name && !name.includes(':')) {
      console.warn(`[NomiIcon] 图标名缺少命名空间前缀："${name}"，正确形式如 "ri:home-4-line"`);
    }
  });
}
</script>

<template>
  <Icon v-if="resolvedIcon" v-bind="bindAttrs" :name="resolvedIcon" :size="size" class="nomi-icon" />
</template>

<style scoped>
/* 稳定钩子：菜单 / 顶栏等父级用它批量改字号与颜色，不依赖内部 svg 结构。 */
.nomi-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: -0.125em;
}
</style>
