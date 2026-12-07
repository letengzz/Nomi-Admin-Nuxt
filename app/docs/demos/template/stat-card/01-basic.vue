<script setup lang="ts">
/**
 * 统计卡模板（模板中心 · 卡片类）。
 *
 * 三个决定：
 *   · **涨红跌绿**按国内习惯（与 `layout.scss` 的 `.nomi-trend--up/--down` 同色值），
 *     但颜色是**第二通道**：趋势同时给箭头图标与 +/− 文案，色盲与灰度下仍可读；
 *   · 数值用等宽字形（`font-variant-numeric: tabular-nums`），四张卡的数字才会
 *     纵向对齐 —— 中后台里"数字参差"比配色不统一更显眼；
 *   · 迷你折线是内联 SVG，零依赖。折线只表达形态，不带坐标轴，所以
 *     `preserveAspectRatio="none"` 拉满卡片宽度也不会误导读者。
 */
import { computed } from 'vue';
import NomiIcon from '../../../../components/base/NomiIcon.vue';

interface StatCardData {
  /** 稳定 key，用作 v-for 的 key 与埋点名 */
  key: string;
  label: string;
  /** 已格式化好的展示值，避免组件里拼 ¥ / % */
  value: string;
  /** 相对上一周期的变化百分比，正数=涨 */
  trend: number;
  /** 迷你折线的归一化序列，至少 2 个点 */
  series: number[];
}

const cards: StatCardData[] = [
  {
    key: 'revenue',
    label: '本周营业额',
    value: '¥128,430',
    trend: 12.5,
    series: [32, 41, 38, 52, 49, 61, 72],
  },
  {
    key: 'users',
    label: '活跃用户',
    value: '8,942',
    trend: 8.2,
    series: [48, 52, 50, 58, 57, 63, 66],
  },
  {
    key: 'orders',
    label: '待处理订单',
    value: '1,284',
    trend: -2.1,
    series: [72, 68, 70, 64, 61, 58, 56],
  },
  {
    key: 'conversion',
    label: '转化率',
    value: '68.4%',
    trend: 0,
    series: [50, 50, 51, 50, 50, 50, 50],
  },
];

type TrendTone = 'up' | 'down' | 'flat';

function toneOf(trend: number): TrendTone {
  if (trend > 0) return 'up';
  if (trend < 0) return 'down';
  return 'flat';
}

const TONE_ICON: Record<TrendTone, string> = {
  up: 'ri:arrow-up-line',
  down: 'ri:arrow-down-line',
  flat: 'ri:subtract-line',
};

const TONE_TEXT: Record<TrendTone, string> = {
  up: '较上周上涨',
  down: '较上周下降',
  flat: '与上周持平',
};

/** 趋势文案：正数带 +，负数自带 −，0 不显示符号。 */
function trendText(trend: number): string {
  if (trend === 0) return '0%';
  return `${trend > 0 ? '+' : ''}${trend}%`;
}

/**
 * 把数值序列映射成 SVG 折线坐标（viewBox 0 0 100 32）。
 * 单点时退化为一条水平线，避免 `length - 1 = 0` 的除零。
 */
const sparkPoints = computed(() =>
  cards.map((card) => {
    const values = card.series;
    const max = Math.max(...values);
    const min = Math.min(...values);
    const span = max - min || 1;
    return values
      .map((value, index) => {
        const x = values.length > 1 ? (index / (values.length - 1)) * 100 : 0;
        const y = 28 - ((value - min) / span) * 24;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }),
);
</script>

<template>
  <div class="stats">
    <figure v-for="(card, index) in cards" :key="card.key" class="stat">
      <figcaption class="stat__label">{{ card.label }}</figcaption>
      <strong class="stat__value">{{ card.value }}</strong>

      <p class="stat__trend" :class="`is-${toneOf(card.trend)}`">
        <NomiIcon :icon="TONE_ICON[toneOf(card.trend)]" :size="14" />
        <span class="stat__delta">{{ trendText(card.trend) }}</span>
        <span class="stat__compare">{{ TONE_TEXT[toneOf(card.trend)] }}</span>
      </p>

      <!-- 折线 aria-hidden：数值与趋势文案已经把信息说清楚，再让读屏念一串
           坐标点只是噪音。 -->
      <svg
        class="stat__spark"
        viewBox="0 0 100 32"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <polyline
          :points="sparkPoints[index]"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    </figure>
  </div>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--sp-3, 12px);
}

.stat {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1, 4px);
  margin: 0;
  padding: var(--sp-4, 16px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 12px);
  background: var(--bg);
}

.stat__label {
  color: var(--fg-muted);
  font-size: 12px;
}

.stat__value {
  font-size: 24px;
  font-weight: 650;
  /* 等宽数字：四张卡纵向对齐靠的就是这一行 */
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
}

.stat__trend {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  font-size: 12px;
  font-weight: 600;
}

/* 国内习惯：涨红跌绿（与 layout.scss 同色值）。暗色下这两个饱和色压不住深底，
   提亮一档保证正文级对比度 —— 只提亮不换色相，语义不变。 */
.stat__trend.is-up {
  color: #dc2626;
}

.stat__trend.is-down {
  color: #16a34a;
}

.stat__trend.is-flat {
  color: var(--fg-muted);
}

html.dark .stat__trend.is-up {
  color: #f87171;
}

html.dark .stat__trend.is-down {
  color: #4ade80;
}

.stat__delta {
  font-variant-numeric: tabular-nums;
}

.stat__compare {
  color: var(--fg-muted);
  font-weight: 400;
}

/* 折线颜色继承趋势色，高度固定 32px：卡片宽度变化时只拉伸横向，不拉高。 */
.stat__spark {
  height: 32px;
  margin-top: var(--sp-2, 8px);
  width: 100%;
}

@media (width <= 800px) {
  .stat__value {
    font-size: 20px;
  }
}
</style>
