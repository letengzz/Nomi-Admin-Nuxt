<script setup lang="ts">
/**
 * 图标 + 文字徽标模板（模板中心 · 图标类）。
 *
 * 三个决定：
 *   · **文字永远在**：状态不能只用颜色和图标表达。色弱、灰度打印、截图转灰度
 *     这三条路都会把"红点 vs 绿点"抹平，而文字不会；
 *   · 语气（tone）走语义变量（`--brand-600` / `--warn` / `--danger` / `--info`
 *     / `--fg-muted`），不写十六进制 —— 换主题色、切暗色时整排徽标一起跟随；
 *   · 计数徽标用 `aria-label` 带上单位（"未读消息，12 条"），否则读屏只会念
 *     一个孤零零的数字，听的人不知道它数的是什么。
 */
import NomiIcon from '../../../../components/base/NomiIcon.vue';

type BadgeTone = 'brand' | 'warn' | 'danger' | 'info' | 'neutral';

interface IconBadgeData {
  /** 稳定 id：状态枚举值，不用中文名当 key */
  id: string;
  /** 展示文案，同时是无障碍名称 */
  label: string;
  /** 必须是真实存在的 ri:* 名字 */
  icon: string;
  tone: BadgeTone;
}

/** 一行状态徽标：覆盖五种语气，顺序按"从正常到异常"。 */
const statuses: IconBadgeData[] = [
  { id: 'active', label: '已启用', icon: 'ri:checkbox-circle-line', tone: 'brand' },
  { id: 'pending', label: '待审核', icon: 'ri:time-line', tone: 'warn' },
  { id: 'rejected', label: '已驳回', icon: 'ri:close-circle-line', tone: 'danger' },
  { id: 'archived', label: '已归档', icon: 'ri:archive-line', tone: 'info' },
  { id: 'draft', label: '草稿', icon: 'ri:draft-line', tone: 'neutral' },
];

interface CountBadgeData {
  /** 稳定 id */
  id: string;
  /** 无障碍名称的主体：「未读消息」 */
  label: string;
  icon: string;
  /** 计数；0 表示不显示，null 表示"没有这个维度"（两者不同） */
  count: number | null;
}

const counts: CountBadgeData[] = [
  { id: 'notice', label: '未读通知', icon: 'ri:notification-3-line', count: 3 },
  { id: 'message', label: '未读消息', icon: 'ri:mail-line', count: 12 },
  { id: 'overdue', label: '逾期工单', icon: 'ri:error-warning-line', count: 128 },
  { id: 'inbox', label: '收件箱', icon: 'ri:inbox-line', count: 0 },
];

/** 超过 99 一律显示 99+：三位数会把铃铛挤变形，而"很多"这个信息已经够了。 */
const countText = (count: number): string => (count > 99 ? '99+' : String(count));

const countLabel = (item: CountBadgeData): string =>
  `${item.label}，${item.count === null ? '暂无' : countText(item.count)} 条`;
</script>

<template>
  <div class="badges">
    <section class="badges__block">
      <h3 class="badges__title">状态徽标（图标 + 文字 + 语气）</h3>
      <ul class="badges__row">
        <li v-for="item in statuses" :key="item.id">
          <span class="chip" :class="`chip--${item.tone}`">
            <NomiIcon :icon="item.icon" :size="14" />
            {{ item.label }}
          </span>
        </li>
      </ul>
    </section>

    <section class="badges__block">
      <h3 class="badges__title">计数徽标（角标贴图标右上角）</h3>
      <ul class="badges__row">
        <li v-for="item in counts" :key="item.id" class="badges__count">
          <span class="badges__icon" :aria-label="countLabel(item)" role="img">
            <NomiIcon :icon="item.icon" :size="20" />
            <span v-if="item.count" class="badges__dot">{{ countText(item.count) }}</span>
          </span>
          <span class="badges__name">{{ item.label }}</span>
        </li>
      </ul>
      <p class="badges__note">计数为 0 时不显示角标（空数据不该出现一个"0"的噪点）。</p>
    </section>
  </div>
</template>

<style scoped>
.badges {
  display: flex;
  flex-direction: column;
  gap: var(--sp-6, 24px);
}

.badges__block {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.badges__title {
  margin: 0;
  color: var(--fg);
  font-size: 13px;
  font-weight: 600;
}

.badges__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3, 12px);
  margin: 0;
  padding: 0;
  list-style: none;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1, 4px);
  padding: 2px var(--sp-2, 8px);
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
}

/* 五种语气只改一个变量，边框/底色都从它混合出来 —— 加一种语气只需加一行。 */
.chip--brand {
  color: var(--brand-600);
}

.chip--warn {
  color: var(--warn);
}

.chip--danger {
  color: var(--danger);
}

.chip--info {
  color: var(--info);
}

.chip--neutral {
  color: var(--fg-muted);
}

.badges__count {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  color: var(--fg-muted);
}

.badges__icon {
  position: relative;
  display: inline-flex;
}

/* 角标贴右上：min-width 保证一位数与两位数不会一个圆一个椭圆。 */
.badges__dot {
  position: absolute;
  top: -4px;
  right: -8px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--danger);
  color: #fff;
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  line-height: 16px;
  text-align: center;
}

.badges__name {
  font-size: 12px;
}

.badges__note {
  margin: 0;
  color: var(--fg-muted);
  font-size: 11px;
}

/* 801~1199：只收紧间距，徽标仍是一行一个语义。
   ≤800：状态徽标改成两列栅格，避免 5 个中文 chip 把行尾挤断。 */
@media (max-width: 800px) {
  .badges__row {
    gap: var(--sp-2, 8px);
  }

  .badges__count {
    width: 46%;
  }
}
</style>
