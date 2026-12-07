<script setup lang="ts">
/**
 * 信息卡模板（模板中心 · 卡片类）。
 *
 * 三个决定：
 *   · 「标签 → 值」用真 `<dl>` + 成对的行，不用两个 div 拼列宽：读屏会把
 *     「订单号，SO-…」念成一对，div 版只会念出一串互不相干的文本；
 *   · 空值是「—」加一句视觉隐藏的「暂无」，不是留白 —— 留白分不清
 *     「没有这个字段」和「这个字段没值」，而详情页里这两件事含义完全不同；
 *   · 长值两行截断（`line-clamp`），完整内容靠 `title` 与复制按钮兜住：
 *     详情页侧栏只有 300px 上下，不截断会把整列撑成一条瀑布。
 */
import { ref } from 'vue';
import NomiIcon from '../../../../components/base/NomiIcon.vue';
import { copyText } from '../../../../utils/clipboard';

interface InfoField {
  /** 稳定 key：v-for key 与「复制哪一个」的标识 */
  key: string;
  /** 字段名，展示在值的左侧（≤800px 时移到值的上方） */
  label: string;
  /** 已格式化好的值；null / '' 一律按「暂无」渲染，不渲染空字符串 */
  value: string | null;
  /** 长文本两行截断，完整值挂 title */
  multiline?: boolean;
  /** 行尾给一个复制按钮（订单号、邀请码这类会被复制的值） */
  copyable?: boolean;
  /** 数字 / 金额 / 编码：用等宽字形，纵向才对得齐 */
  numeric?: boolean;
}

interface InfoCardData {
  id: string;
  icon: string;
  title: string;
  /** 标题右侧状态；不给就不渲染徽标 */
  status?: { label: string; tone: 'brand' | 'warn' | 'danger' | 'neutral' };
  fields: InfoField[];
}

const cards: InfoCardData[] = [
  {
    id: 'profile',
    icon: 'ri:user-3-line',
    title: '用户档案',
    status: { label: '已实名', tone: 'brand' },
    fields: [
      { key: 'phone', label: '手机号', value: '138****6621', copyable: true, numeric: true },
      { key: 'email', label: '邮箱', value: 'zhao.yun@nomi.dev' },
      { key: 'dept', label: '所属部门', value: '技术中心 / 平台组' },
      { key: 'last-login', label: '最近登录', value: '2026-12-05 21:48', numeric: true },
      { key: 'invite', label: '邀请码', value: 'NOMI-7F3K', copyable: true, numeric: true },
      {
        key: 'remark',
        label: '备注',
        value: '该账号于 2026-09 完成实名迁移，原手机号已停用，登录仍需短信验证码。',
        multiline: true,
      },
      { key: 'backup', label: '备用邮箱', value: null },
    ],
  },
  {
    id: 'order',
    icon: 'ri:file-list-3-line',
    title: '订单快照',
    status: { label: '待审核', tone: 'warn' },
    fields: [
      { key: 'no', label: '订单号', value: 'SO-20261206-0031', copyable: true, numeric: true },
      { key: 'amount', label: '订单金额', value: '¥ 12,480.00', numeric: true },
      { key: 'count', label: '商品件数', value: '18', numeric: true },
      { key: 'created', label: '下单时间', value: '2026-12-06 09:12', numeric: true },
      { key: 'channel', label: '下单渠道', value: '小程序' },
      {
        key: 'note',
        label: '处理备注',
        value: '客户要求 12 月 9 日前送达，仓库反馈需拆单发货，待运营确认后进入拣货。',
        multiline: true,
      },
    ],
  },
];

const notice = ref('');

/** 复制结果用 aria-live 播报：焦点留在按钮上，读屏才知道刚才发生了什么。 */
async function copyField(field: InfoField): Promise<void> {
  if (!field.value) return;
  const ok = await copyText(field.value);
  notice.value = ok ? `已复制${field.label}` : `复制${field.label}失败，请手动选中复制`;
}
</script>

<template>
  <div class="info-demo">
    <div class="info-cards">
      <section
        v-for="card in cards"
        :key="card.id"
        class="info"
        :aria-labelledby="`${card.id}-title`"
      >
        <header class="info__head">
          <NomiIcon :icon="card.icon" :size="16" />
          <h3 :id="`${card.id}-title`" class="info__title">{{ card.title }}</h3>
          <span v-if="card.status" class="info__status" :class="`is-${card.status.tone}`">
            {{ card.status.label }}
          </span>
        </header>

        <dl class="info__list">
          <div v-for="field in card.fields" :key="field.key" class="info__row">
            <dt class="info__label">{{ field.label }}</dt>
            <dd class="info__value">
              <template v-if="field.value">
                <span
                  class="info__text"
                  :class="{ 'is-clamp': field.multiline, 'is-numeric': field.numeric }"
                  :title="field.multiline ? field.value : undefined"
                >
                  {{ field.value }}
                </span>
                <button
                  v-if="field.copyable"
                  type="button"
                  class="info__copy"
                  :aria-label="`复制${field.label}`"
                  @click="copyField(field)"
                >
                  <NomiIcon icon="ri:file-copy-line" :size="14" />
                </button>
              </template>
              <template v-else>
                <span aria-hidden="true">—</span>
                <span class="info__visually-hidden">暂无</span>
              </template>
            </dd>
          </div>
        </dl>
      </section>
    </div>

    <p class="info-demo__notice" role="status" aria-live="polite">
      {{ notice || '点行尾的复制按钮可以取走订单号、邀请码这类值。' }}
    </p>
  </div>
</template>

<style scoped>
.info-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.info-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--sp-3, 12px);
}

.info {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
  padding: var(--sp-4, 16px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 12px);
  background: var(--bg);
}

.info__head {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  color: var(--fg-muted);
}

.info__title {
  margin: 0;
  color: var(--fg);
  font-size: 14px;
  font-weight: 600;
}

/* 徽标贴右侧：卡片头部的视觉重量落在标题上，状态只是补充。 */
.info__status {
  margin-left: auto;
  padding: 1px var(--sp-2, 8px);
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
}

.info__status.is-brand {
  color: var(--brand-600);
}

.info__status.is-warn {
  color: var(--warn);
}

.info__status.is-danger {
  color: var(--danger);
}

.info__status.is-neutral {
  color: var(--fg-muted);
}

.info__list {
  display: flex;
  flex-direction: column;
  margin: 0;
}

.info__row {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: var(--sp-2, 8px);
  padding: 6px 0;
}

/* 只给相邻行画分隔线：第一行与卡片头部之间已经有间距，再加一条会显得挤。 */
.info__row + .info__row {
  border-top: 1px dashed var(--border);
}

.info__label {
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 20px;
}

.info__value {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-1, 4px);
  margin: 0;
  min-width: 0;
  font-size: 13px;
  line-height: 20px;
}

.info__text {
  min-width: 0;
  overflow-wrap: anywhere;
}

/* 两行截断：截断只发生在视觉上，DOM 里仍是完整文本，读屏照常念全。 */
.info__text.is-clamp {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.info__text.is-numeric {
  font-variant-numeric: tabular-nums;
}

.info__copy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: var(--radius, 8px);
  background: transparent;
  color: var(--fg-muted);
  cursor: pointer;
}

.info__copy:hover {
  background: var(--bg-subtle);
  color: var(--brand-600);
}

.info__copy:focus-visible {
  outline: 2px solid var(--brand-500);
  outline-offset: 1px;
}

.info__visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.info-demo__notice {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}

/* ≤800px：标签从左侧列改为上方一行 —— 窄屏里「标签列 + 值」会把值压到
   一两个字符换行，读起来比上下堆叠更累。 */
@media (max-width: 800px) {
  .info__row {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
  }

  .info__label {
    line-height: 16px;
  }
}
</style>
