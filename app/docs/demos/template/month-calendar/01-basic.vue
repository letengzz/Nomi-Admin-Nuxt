<script setup lang="ts">
/**
 * 月视图日历模板（模板中心 · 日历类）。
 *
 * 三个决定：
 *   · **零依赖**（不用 dayjs / 不引 el-calendar）：月视图只需要"当月第一天是周几"
 *     与"这个月有几天"，`Date` 构造函数自己会处理跨月与闰年；
 *   · **"今天"按本地时区算**：用 `getFullYear/getMonth/getDate` 拼 `YYYY-MM-DD`，
 *     不用 `toISOString()` —— 后者是 UTC 日界，东八区用户在 00:00–08:00 会看到
 *     "今天"标在前一天；
 *   · **用真 table**：日历天然是二维表，table + caption 让读屏能报"第几周"，
 *     用 div 网格则要自己补一堆 role，且很容易漏。
 *
 * 明确不做：时区切换、农历、按分钟选择。前两个是"可选件"，第三个属于
 * `el-date-picker` 的领域（见模板条目的反例）。
 */
import { computed, ref } from 'vue';
import NomiIcon from '../../../../components/base/NomiIcon.vue';

interface CalendarEvent {
  /** 本地日期，YYYY-MM-DD；不要带时间与 Z 后缀 */
  date: string;
  title: string;
  /** 同一天多事件时用于排序与配色，缺省按 title 排 */
  tone?: 'brand' | 'success' | 'warn';
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const;

function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

const today = new Date();
const todayKey = toDateKey(today);

/** 示例事件按"当前月"生成，避免写成固定日期导致下个月进来一片空白。 */
const events: CalendarEvent[] = [
  { date: toDateKey(new Date(today.getFullYear(), today.getMonth(), 3)), title: '版本发布', tone: 'brand' },
  { date: toDateKey(new Date(today.getFullYear(), today.getMonth(), 12)), title: '账单日', tone: 'warn' },
  { date: toDateKey(new Date(today.getFullYear(), today.getMonth(), 12)), title: '周会', tone: 'brand' },
  { date: toDateKey(new Date(today.getFullYear(), today.getMonth(), 20)), title: '培训', tone: 'success' },
  { date: toDateKey(new Date(today.getFullYear(), today.getMonth(), 26)), title: '月末结算', tone: 'warn' },
];

/** 光标只指向"当前展示的月份第一天"，切换月份就是换这个 Date。 */
const cursor = ref(new Date(today.getFullYear(), today.getMonth(), 1));

const monthLabel = computed(() => `${cursor.value.getFullYear()} 年 ${cursor.value.getMonth() + 1} 月`);

interface CalendarCell {
  key: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  events: CalendarEvent[];
}

/**
 * 固定 42 格（6 行 × 7 列）：行数随月份变会让切换月份时整页高度跳动，
 * 而月视图的读者正是在连续翻月，跳一次就要重新定位一次。
 */
const cells = computed<CalendarCell[]>(() => {
  const year = cursor.value.getFullYear();
  const month = cursor.value.getMonth();
  const firstDay = new Date(year, month, 1);
  const offset = firstDay.getDay();
  const result: CalendarCell[] = [];

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(year, month, 1 - offset + index);
    const key = toDateKey(date);
    result.push({
      key,
      day: date.getDate(),
      inMonth: date.getMonth() === month,
      isToday: key === todayKey,
      events: events.filter((event) => event.date === key).sort((a, b) => a.title.localeCompare(b.title, 'zh-CN')),
    });
  }

  return result;
});

function shiftMonth(step: number): void {
  cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + step, 1);
}

function backToToday(): void {
  cursor.value = new Date(today.getFullYear(), today.getMonth(), 1);
}

/** 事件点的语气色：语义色 + aria-label 文本，不让信息只藏在小圆点里。 */
const TONE_COLOR: Record<NonNullable<CalendarEvent['tone']>, string> = {
  brand: 'var(--brand-600)',
  success: '#16a34a',
  warn: 'var(--warn)',
};
</script>

<template>
  <div class="cal">
    <header class="cal__head">
      <button type="button" class="cal__nav" aria-label="上一个月" @click="shiftMonth(-1)">
        <NomiIcon icon="ri:arrow-left-s-line" :size="16" />
      </button>
      <p class="cal__month" aria-live="polite">{{ monthLabel }}</p>
      <button type="button" class="cal__nav" aria-label="下一个月" @click="shiftMonth(1)">
        <NomiIcon icon="ri:arrow-right-s-line" :size="16" />
      </button>
      <button type="button" class="cal__today" @click="backToToday">回到本月</button>
    </header>

    <table class="cal__table">
      <caption class="cal__caption">{{ monthLabel }}，共 {{ cells.length }} 格（含上月与下月补位）</caption>
      <thead>
        <tr>
          <th v-for="weekday in WEEKDAYS" :key="weekday" scope="col">{{ weekday }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in 6" :key="row">
          <td
            v-for="cell in cells.slice((row - 1) * 7, row * 7)"
            :key="cell.key"
            class="cal__cell"
            :class="{ 'is-out': !cell.inMonth, 'is-today': cell.isToday }"
            :aria-current="cell.isToday ? 'date' : undefined"
          >
            <span class="cal__day">{{ cell.day }}</span>
            <span v-if="cell.events.length" class="cal__events">
              <span
                v-for="event in cell.events"
                :key="event.title"
                class="cal__dot"
                :style="{ background: TONE_COLOR[event.tone ?? 'brand'] }"
                :aria-label="`${cell.key} ${event.title}`"
                role="img"
              />
            </span>
          </td>
        </tr>
      </tbody>
    </table>

    <p class="cal__legend">
      <span class="cal__legend-item"><i class="cal__dot" :style="{ background: 'var(--brand-600)' }" />发布 / 会议</span>
      <span class="cal__legend-item"><i class="cal__dot" :style="{ background: '#16a34a' }" />培训</span>
      <span class="cal__legend-item"><i class="cal__dot" :style="{ background: 'var(--warn)' }" />结算 / 提醒</span>
    </p>
  </div>
</template>

<style scoped>
.cal {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.cal__head {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
}

.cal__month {
  margin: 0;
  min-width: 124px;
  font-size: var(--text-sm, 13px);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.cal__nav,
.cal__today {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px var(--sp-2, 8px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--fg-muted);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.cal__nav {
  padding: 4px;
}

.cal__today {
  margin-left: auto;
}

.cal__nav:hover,
.cal__today:hover {
  background: var(--bg-subtle);
  color: var(--fg);
}

.cal__nav:focus-visible,
.cal__today:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: 1px;
}

.cal__table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

/* caption 视觉上隐藏但不给 display:none —— 那会让读屏也读不到。 */
.cal__caption {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.cal__table th {
  padding: 4px 0;
  color: var(--fg-muted);
  font-weight: 500;
  font-size: 11px;
}

.cal__cell {
  height: 44px;
  padding: 4px;
  border: 1px solid var(--border);
  vertical-align: top;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

/* 上月/下月补位：降透明度而不是隐藏，读者才知道这格属于相邻月份。 */
.cal__cell.is-out {
  color: var(--fg-muted);
  opacity: 0.45;
}

.cal__cell.is-today {
  border-color: var(--brand-500);
  background: color-mix(in srgb, var(--brand-600) 10%, transparent);
  font-weight: 650;
}

.cal__day {
  display: block;
}

.cal__events {
  display: flex;
  gap: 3px;
  margin-top: 4px;
}

.cal__dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 999px;
}

.cal__legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3, 12px);
  margin: 0;
  color: var(--fg-muted);
  font-size: 11px;
}

.cal__legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

/* 窄屏：隐藏相邻月份补位并压到 36px，保证七列不折行；图例换行由 flex-wrap 负责。 */
@media (width <= 800px) {
  .cal__cell {
    height: 36px;
    padding: 2px;
  }

  .cal__cell.is-out {
    visibility: hidden;
  }
}
</style>
