<script setup lang="ts">
/**
 * 品牌标识：全站（后台侧栏、顶栏、三张授权页）共用同一枚品牌主标。
 *
 * 上传过 LOGO 仍优先显示系统配置图片；内置标识使用 webp 资源：
 * 浅色背景用透明底 logo.webp，深色背景用带圆角底座的 logo-dark.webp。
 * auto 完全靠 CSS 跟随 html.dark，深色侧栏可以显式指定 variant="dark"。
 */
const site = useSiteStore();

withDefaults(
  defineProps<{
    size?: number;
    showText?: boolean;
    variant?: 'auto' | 'brand' | 'dark';
  }>(),
  { size: 34, showText: false, variant: 'auto' },
);
</script>

<template>
  <div
    class="nomi-logo"
    :class="[`nomi-logo--${variant}`, { 'nomi-logo--text': showText }]"
  >
    <img
      v-if="site.logo"
      class="nomi-logo__image nomi-logo__image--uploaded"
      :src="site.logo"
      :style="{ width: `${size}px`, height: `${size}px` }"
      alt=""
    />
    <template v-else>
      <img
        class="nomi-logo__image nomi-logo__image--brand"
        src="/logo.webp"
        :width="size"
        :height="size"
        :style="{ width: `${size}px`, height: `${size}px` }"
        alt=""
      />
      <img
        class="nomi-logo__image nomi-logo__image--dark"
        src="/logo-dark.webp"
        :width="size"
        :height="size"
        :style="{ width: `${size}px`, height: `${size}px` }"
        alt=""
      />
    </template>
    <span v-if="showText" class="nomi-logo__text">{{ site.name }}</span>
  </div>
</template>

<style scoped>
.nomi-logo {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 10px;
}

.nomi-logo__image {
  display: none;
  flex-shrink: 0;
  object-fit: contain;
}

.nomi-logo__image--uploaded {
  display: block;
  border-radius: 8px;
}

.nomi-logo--brand .nomi-logo__image--brand,
.nomi-logo--dark .nomi-logo__image--dark,
.nomi-logo--auto .nomi-logo__image--brand {
  display: block;
}

html.dark .nomi-logo--auto .nomi-logo__image--brand {
  display: none;
}

html.dark .nomi-logo--auto .nomi-logo__image--dark {
  display: block;
}

.nomi-logo__text {
  overflow: hidden;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
</style>
