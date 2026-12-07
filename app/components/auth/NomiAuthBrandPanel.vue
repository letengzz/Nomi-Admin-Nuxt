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
function createParticles(
  count: number,
  seed: number,
  corner: 'bottom' | 'top',
): BrandParticle[] {
  let state = seed;
  const random = (): number => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  return Array.from({ length: count }, (_, id) => {
    // 粒子向角落收拢，和光晕由浓到淡的层次一致；大部分尺寸小于 1.5px，
    // 只保留微弱的呼吸感，避免变成与参考图不符的「星空」。
    const horizontal = Math.pow(random(), 1.55);
    const vertical = Math.pow(random(), 1.55);
    return {
      id,
      x: corner === 'bottom' ? horizontal * 62 : 100 - horizontal * 52,
      y: corner === 'bottom' ? 100 - vertical * 60 : vertical * 54,
      size: 0.55 + Math.pow(random(), 2) * 1.25,
      opacity: 0.1 + random() * 0.24,
      duration: 4.8 + random() * 5.4,
      delay: -random() * 10,
    };
  });
}

const bottomParticles = createParticles(80, 20261207, 'bottom');
const topParticles = createParticles(56, 20261208, 'top');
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
  background: #f4f7ff;
  background: color-mix(in srgb, var(--el-color-primary, #5d87ff) 6%, var(--bg, #fff));
}

/* 参考图的两团柔光直接铺满品牌区，用径向渐变自然淡出，保留中央大片留白。 */
.brand::before,
.brand::after {
  position: absolute;
  z-index: 0;
  inset: 0;
  content: '';
  pointer-events: none;
}

.brand::before {
  background: radial-gradient(
    ellipse 52% 55% at 6% 92%,
    rgb(42 177 214 / 82%) 0%,
    rgb(77 192 222 / 62%) 24%,
    rgb(142 214 233 / 34%) 46%,
    rgb(214 241 248 / 12%) 62%,
    transparent 78%
  );
}

.brand::after {
  background: radial-gradient(
    ellipse 48% 55% at 96% 4%,
    rgb(157 131 242 / 50%) 0%,
    rgb(180 158 250 / 34%) 28%,
    rgb(214 205 252 / 16%) 52%,
    transparent 76%
  );
}

/* SVG 细噪点模拟参考图的颗粒纸感；遮罩与光晕同位置，中央内容区保持干净。 */
.brand-grain {
  position: absolute;
  z-index: 0;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 180px 180px;
  opacity: 0.55;
  pointer-events: none;
  mix-blend-mode: soft-light;
  filter: contrast(170%);
}

.brand-grain--bottom {
  mask-image: radial-gradient(ellipse 58% 62% at 6% 92%, #000 0%, rgb(0 0 0 / 90%) 38%, transparent 76%);
}

.brand-grain--top {
  mask-image: radial-gradient(ellipse 54% 62% at 96% 4%, #000 0%, rgb(0 0 0 / 85%) 40%, transparent 76%);
}

.brand-particles {
  position: absolute;
  z-index: 0;
  inset: 0;
  pointer-events: none;
}

.brand-particles--bottom {
  color: #259fbd;
  mask-image: radial-gradient(ellipse 58% 62% at 6% 92%, #000 0%, rgb(0 0 0 / 90%) 42%, transparent 76%);
}

.brand-particles--top {
  color: #8b72e6;
  mask-image: radial-gradient(ellipse 54% 62% at 96% 4%, #000 0%, rgb(0 0 0 / 85%) 42%, transparent 76%);
}

.brand-particles span {
  position: absolute;
  display: block;
  background: currentcolor;
  border-radius: 50%;
  box-shadow: 0 0 2px currentcolor;
  opacity: var(--particle-opacity);
  animation: particle-breathe 6s ease-in-out infinite alternate;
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
