<script setup lang="ts">
/**
 * 迷你图表组（模板中心 · 图表类）。
 *
 * 为什么是零依赖 SVG（v3 §C.2 / D-3）：echarts 体积 ~1MB，演示站是纯静态托管，
 * 为一个"卡片里的趋势线"付这个代价值不值应当由提案决定，而不是由一条模板默认决定。
 * 这四件覆盖了 80% 的卡片场景：走势（折线）、对比（柱状）、占比（环形）、完成度（进度环）。
 *
 * 共同约束：每张图都带 role="img" 与一句 aria-label 概述 —— 图表不能是"只有眼睛
 * 才能读的信息"；进度环额外给 role="progressbar" + aria-valuenow。
 */
interface MiniChartPoint {
  /** x 轴标签，折线/柱状用它做 aria-label 与 tooltip */
  label: string;
  value: number;
}

interface MiniChartSeries {
  name: string;
  points: MiniChartPoint[];
}

const lineSeries: MiniChartSeries = {
  name: '近 7 日订单',
  points: [
    { label: '周一', value: 32 },
    { label: '周二', value: 41 },
    { label: '周三', value: 38 },
    { label: '周四', value: 52 },
    { label: '周五', value: 49 },
    { label: '周六', value: 61 },
    { label: '周日', value: 72 },
  ],
};

const barSeries: MiniChartSeries = {
  name: '各渠道新增',
  points: [
    { label: '站内', value: 48 },
    { label: '搜索', value: 36 },
    { label: '社交', value: 24 },
    { label: '引荐', value: 18 },
    { label: '直访', value: 30 },
  ],
};

/** 环形图的占比，0~100；两段之和恒为 100。 */
const donutShare = 68;
/** 进度环的完成度，0~100。 */
const progressValue = 82;

const LINE_W = 100;
const LINE_H = 48;

/** 折线坐标：横向均分、纵向按 min~max 归一化，留 6px 内边距防描边被裁。 */
function linePoints(series: MiniChartSeries): string {
  const values = series.points.map((point) => point.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const lastIndex = Math.max(values.length - 1, 1);

  return values
    .map((value, index) => {
      const x = (index / lastIndex) * LINE_W;
      const y = LINE_H - 6 - ((value - min) / span) * (LINE_H - 12);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

/** 面积填充：折线两端各补一个底角，闭合成多边形。 */
function areaPoints(series: MiniChartSeries): string {
  const points = linePoints(series);
  if (!points) return '';
  return `0,${LINE_H} ${points} ${LINE_W},${LINE_H}`;
}

/** 柱高归一化到 0~100，最小 4 保证"有值就看得见"。 */
function barHeight(series: MiniChartSeries, value: number): number {
  const values = series.points.map((point) => point.value);
  const max = Math.max(...values) || 1;
  return Math.max((value / max) * 100, 4);
}

/** 环形图周长刻意写成 100：dasharray 就能直接填百分比。 */
const DONUT_RADIUS = 15.9155;
const DONUT_CIRCUMFERENCE = 100;

const donutSegments = [
  { key: 'main', share: donutShare, color: 'var(--brand-600)' },
  { key: 'rest', share: 100 - donutShare, color: 'var(--bg-subtle)' },
];
</script>

<template>
  <div class="charts">
    <!-- 折线：走势 -->
    <figure class="chart">
      <figcaption class="chart__label">{{ lineSeries.name }}</figcaption>
      <svg
        class="chart__svg"
        viewBox="0 0 100 48"
        preserveAspectRatio="none"
        role="img"
        :aria-label="`${lineSeries.name}：整体上升，从 ${lineSeries.points[0]?.value} 到 ${lineSeries.points[lineSeries.points.length - 1]?.value}`"
      >
        <polygon :points="areaPoints(lineSeries)" fill="var(--brand-50)" />
        <polyline
          :points="linePoints(lineSeries)"
          fill="none"
          stroke="var(--brand-600)"
          stroke-width="2"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      <p class="chart__foot">周一 32 → 周日 72</p>
    </figure>

    <!-- 柱状：对比 -->
    <figure class="chart">
      <figcaption class="chart__label">{{ barSeries.name }}</figcaption>
      <div class="chart__bars" role="img" :aria-label="`${barSeries.name}：站内 48、搜索 36、社交 24、引荐 18、直访 30`">
        <span v-for="point in barSeries.points" :key="point.label" class="bar">
          <span class="bar__track">
            <span class="bar__fill" :style="{ height: `${barHeight(barSeries, point.value)}%` }" />
          </span>
          <span class="bar__label">{{ point.label }}</span>
        </span>
      </div>
    </figure>

    <!-- 环形：占比 -->
    <figure class="chart">
      <figcaption class="chart__label">移动端占比</figcaption>
      <svg
        class="chart__svg is-square"
        viewBox="0 0 40 40"
        role="img"
        :aria-label="`移动端占比 ${donutShare}%`"
      >
        <circle
          v-for="(segment, index) in donutSegments"
          :key="segment.key"
          cx="20"
          cy="20"
          :r="DONUT_RADIUS"
          fill="none"
          :stroke="segment.color"
          stroke-width="6"
          :stroke-dasharray="`${segment.share} ${DONUT_CIRCUMFERENCE - segment.share}`"
          :stroke-dashoffset="index === 0 ? 0 : -donutShare"
          transform="rotate(-90 20 20)"
        />
        <text x="20" y="21.5" text-anchor="middle" class="chart__donut-text">{{ donutShare }}%</text>
      </svg>
      <p class="chart__foot">桌面端 {{ 100 - donutShare }}%</p>
    </figure>

    <!-- 进度环：完成度 -->
    <figure class="chart">
      <figcaption class="chart__label">月度目标完成度</figcaption>
      <svg
        class="chart__svg is-square"
        viewBox="0 0 40 40"
        role="progressbar"
        :aria-valuenow="progressValue"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-label="月度目标完成度"
      >
        <circle cx="20" cy="20" r="15.9155" fill="none" stroke="var(--bg-subtle)" stroke-width="4" />
        <circle
          cx="20"
          cy="20"
          r="15.9155"
          fill="none"
          stroke="var(--brand-600)"
          stroke-width="4"
          stroke-linecap="round"
          :stroke-dasharray="`${progressValue} ${100 - progressValue}`"
          transform="rotate(-90 20 20)"
        />
        <text x="20" y="21.5" text-anchor="middle" class="chart__donut-text">{{ progressValue }}%</text>
      </svg>
      <p class="chart__foot">还剩 6 天</p>
    </figure>
  </div>
</template>

<style scoped>
.charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--sp-3, 12px);
}

.chart {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
  margin: 0;
  padding: var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 12px);
  background: var(--bg);
}

.chart__label {
  color: var(--fg-muted);
  font-size: 12px;
}

.chart__svg {
  width: 100%;
  height: 48px;
}

.chart__svg.is-square {
  height: 88px;
}

.chart__donut-text {
  fill: var(--fg);
  font-family: inherit;
  font-size: 7px;
  font-weight: 650;
}

.chart__bars {
  display: flex;
  align-items: flex-end;
  gap: var(--sp-2, 8px);
  height: 88px;
}

.bar {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  height: 100%;
}

.bar__track {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  flex: 1;
}

.bar__fill {
  display: block;
  width: 100%;
  max-width: 18px;
  border-radius: 3px 3px 0 0;
  background: var(--brand-600);
}

.bar__label {
  color: var(--fg-muted);
  font-size: 11px;
}

.chart__foot {
  margin: 0;
  color: var(--fg-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

/* 窄屏：四件从 4 列退到 2 列，柱状图最多 5 根仍然清晰。 */
@media (width <= 800px) {
  .charts {
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  }

  .chart__bars {
    height: 72px;
  }
}
</style>
