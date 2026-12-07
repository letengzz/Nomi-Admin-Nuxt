<script setup lang="ts">
/**
 * 左侧品牌区：纯视觉组件，无表单、无请求。
 * 品牌名与 LOGO 继续读取系统配置，文案由 i18n 管理。
 */
import NomiLogo from '../layout/NomiLogo.vue';
import { useSiteStore } from '../../stores/site';

const { t } = useI18n();
const site = useSiteStore();

interface BrandParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

/** 固定种子保证 SSR 与客户端粒子位置一致，避免水合抖动。 */
function createParticles(count: number, seed: number): BrandParticle[] {
  let state = seed;
  const random = (): number => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  return Array.from({ length: count }, (_, id) => {
    const angle = random() * Math.PI * 2;
    const radius = Math.pow(random(), 1.25) * 47;
    return {
      id,
      x: 50 + Math.cos(angle) * radius,
      y: 50 + Math.sin(angle) * radius,
      size: 1.2 + random() * 2.6,
      opacity: Math.min(0.9, 0.82 - radius / 100 + random() * 0.16),
      duration: 2.8 + random() * 3.6,
      delay: -random() * 6,
    };
  });
}

const bottomParticles = createParticles(120, 20261207);
const topParticles = createParticles(96, 20261208);
</script>

<template>
  <aside class="brand">
    <div class="brand-grain brand-grain--bottom" aria-hidden="true" />
    <div class="brand-grain brand-grain--top" aria-hidden="true" />

    <div class="brand-particles brand-particles--bottom" aria-hidden="true">
      <span
        v-for="particle in bottomParticles"
        :key="particle.id"
        :style="{
          left: `${particle.x}%`,
          top: `${particle.y}%`,
          width: `${particle.size}px`,
          height: `${particle.size}px`,
          '--particle-opacity': String(particle.opacity),
          animationDuration: `${particle.duration}s`,
          animationDelay: `${particle.delay}s`,
        }"
      />
    </div>
    <div class="brand-particles brand-particles--top" aria-hidden="true">
      <span
        v-for="particle in topParticles"
        :key="particle.id"
        :style="{
          left: `${particle.x}%`,
          top: `${particle.y}%`,
          width: `${particle.size}px`,
          height: `${particle.size}px`,
          '--particle-opacity': String(particle.opacity),
          animationDuration: `${particle.duration}s`,
          animationDelay: `${particle.delay}s`,
        }"
      />
    </div>

    <div class="brand-logo">
      <NomiLogo :size="44" />
      <span class="brand-logo-text">{{ site.name }}</span>
    </div>

    <div class="brand-copy">
      <p class="brand-eyebrow">{{ t('login.leftView.eyebrow') }}</p>
      <h2>{{ t('login.leftView.title', { name: site.name }) }}</h2>
      <p class="brand-description">{{ t('login.leftView.subTitle') }}</p>

      <div class="brand-indicators" aria-hidden="true">
        <span class="is-active" />
        <span />
        <span />
      </div>
    </div>
  </aside>
</template>

<style scoped>
.brand {
  position: relative;
  isolation: isolate;
  flex: none;
  width: 65vw;
  height: 100vh;
  overflow: hidden;
  background: var(--bg, #fff);
}

/* 左下蓝色光晕与右上淡紫光晕，保留参考图的大面积留白。 */
.brand::before,
.brand::after {
  position: absolute;
  z-index: 0;
  content: '';
  pointer-events: none;
  border-radius: 50%;
}

.brand::before {
  bottom: -220px;
  left: -180px;
  width: 640px;
  height: 580px;
  background: radial-gradient(
    ellipse at center,
    color-mix(in srgb, var(--el-color-primary, #5d87ff) 48%, transparent) 0%,
    color-mix(in srgb, var(--el-color-primary, #5d87ff) 24%, transparent) 34%,
    transparent 70%
  );
  filter: blur(32px);
  opacity: 0.9;
}

.brand::after {
  top: -190px;
  right: -170px;
  width: 460px;
  height: 460px;
  background: radial-gradient(circle, rgb(167 139 250 / 20%) 0%, transparent 68%);
  filter: blur(30px);
}

/* 细密噪点 + 背景模糊形成毛玻璃质感；径向遮罩让颗粒随光晕一起淡出。 */
.brand-grain {
  position: absolute;
  z-index: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 180px 180px;
  border-radius: 50%;
  opacity: 0.42;
  pointer-events: none;
  mix-blend-mode: soft-light;
  mask-image: radial-gradient(ellipse at center, #000 0%, rgb(0 0 0 / 85%) 38%, transparent 72%);
  backdrop-filter: blur(10px);
  filter: contrast(140%);
}

.brand-grain--bottom {
  bottom: -220px;
  left: -180px;
  width: 640px;
  height: 580px;
}

.brand-grain--top {
  top: -190px;
  right: -170px;
  width: 460px;
  height: 460px;
}

.brand-particles {
  position: absolute;
  z-index: 0;
  pointer-events: none;
  mask-image: radial-gradient(ellipse at center, #000 0%, rgb(0 0 0 / 90%) 42%, transparent 74%);
}

.brand-particles--bottom {
  bottom: -220px;
  left: -180px;
  width: 640px;
  height: 580px;
  color: var(--el-color-primary, #5d87ff);
}

.brand-particles--top {
  top: -190px;
  right: -170px;
  width: 460px;
  height: 460px;
  color: #a78bfa;
}

.brand-particles span {
  position: absolute;
  display: block;
  background: currentcolor;
  border-radius: 50%;
  box-shadow: 0 0 6px currentcolor;
  opacity: var(--particle-opacity);
  animation: particle-breathe 3s ease-in-out infinite alternate;
}

.brand-logo {
  position: absolute;
  z-index: 1;
  top: 30px;
  left: 32px;
  display: flex;
  gap: 14px;
  align-items: center;
}

.brand-logo-text {
  font-size: 24px;
  font-weight: 500;
  color: var(--fg, #252b35);
  letter-spacing: 0.01em;
}

.brand-copy {
  position: absolute;
  z-index: 1;
  top: 35%;
  right: 8%;
  left: 13.5%;
  animation: brand-reveal 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
}

.brand-eyebrow {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  color: var(--el-color-primary, #5d87ff);
  letter-spacing: 0.22em;
}

.brand-copy h2 {
  margin: 26px 0 22px;
  font-size: clamp(40px, 3.4vw, 54px);
  font-weight: 700;
  line-height: 1.25;
  color: var(--fg, #252b35);
  letter-spacing: -0.035em;
}

.brand-description {
  max-width: 640px;
  margin: 0;
  font-size: 18px;
  font-weight: 400;
  line-height: 1.9;
  color: var(--fg-muted, #8a8f99);
}

.brand-indicators {
  display: flex;
  gap: 18px;
  align-items: center;
  margin-top: 36px;
}

.brand-indicators span {
  display: block;
  width: 18px;
  height: 4px;
  background: var(--border, #d8dce2);
  border-radius: 999px;
}

.brand-indicators .is-active {
  width: 56px;
  background: var(--el-color-primary, #5d87ff);
}

html.dark .brand::before {
  opacity: 0.35;
}

html.dark .brand::after {
  opacity: 0.35;
}

html.dark .brand-grain {
  opacity: 0.2;
}

html.dark .brand-particles {
  opacity: 0.65;
}

@keyframes brand-reveal {
  from {
    opacity: 0;
    transform: translateX(-24px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes particle-breathe {
  from {
    opacity: calc(var(--particle-opacity) * 0.55);
    transform: scale(0.75);
  }

  to {
    opacity: var(--particle-opacity);
    transform: scale(1.2);
  }
}

@media (max-width: 1600px) {
  .brand {
    width: 60vw;
  }

  .brand-copy h2 {
    font-size: clamp(38px, 3.4vw, 48px);
  }
}

@media (max-width: 1360px) {
  .brand-copy {
    right: 7%;
    left: 10%;
  }

  .brand-description {
    font-size: 16px;
  }
}

@media (max-width: 1180px) {
  .brand {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .brand-copy,
  .brand-particles span {
    animation: none;
  }
}
</style>
