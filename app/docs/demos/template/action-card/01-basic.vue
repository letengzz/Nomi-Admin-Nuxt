<script setup lang="ts">
/**
 * 操作卡模板（模板中心 · 卡片类）。
 *
 * 四个决定：
 *   · **卡片本身不是点击区**：整块套 `@click` 会把按钮嵌进可点区域（nested
 *     interactive），键盘用户按 Tab 时焦点先在卡片、又在按钮上，读屏报两次同样的动作。
 *     所以只有底部的按钮可聚焦，图标与文字纯展示；
 *   · **禁用不靠透明度**：`opacity: 0.5` 会把文字压到 3:1 以下，直接把「为什么不能点」
 *     这段说明也一起压模糊了。禁用态改的是底色与文字色，并保留 `aria-disabled`
 *     而不是 `disabled` —— `disabled` 会让按钮掉出 Tab 序，用户永远发现不了那行原因；
 *   · **危险动作走二级确认而不是弹窗**：确认文案与按钮出现在卡片内部，位置就在
 *     刚才点的地方，误触成本落在左侧的「取消」上；
 *   · 一张卡只允许一个主操作：两个主按钮等于没有主操作。
 */
import { ref } from 'vue';
import NomiIcon from '../../../../components/base/NomiIcon.vue';

interface ActionCardAction {
  /** 动作文案，动词开头，同时是按钮文字 */
  label: string;
  /** primary 一屏只该有一个；danger 必须二次确认 */
  variant: 'primary' | 'secondary' | 'danger';
  /** 填了就表示禁用，内容必须写清"为什么"而不是"不可用" */
  disabledReason?: string;
}

interface ActionCardData {
  id: string;
  /** 真实存在的 ri:* 名字，漏前缀会静默渲染空白 */
  icon: string;
  title: string;
  desc: string;
  action: ActionCardAction;
  /** 二级确认时展示的后果说明；danger 必须给 */
  confirmText?: string;
}

const cards: ActionCardData[] = [
  {
    id: 'project',
    icon: 'ri:add-line',
    title: '新建项目',
    desc: '从空白或模板起一个新项目，同时初始化成员与权限。',
    action: { label: '新建项目', variant: 'primary' },
  },
  {
    id: 'import',
    icon: 'ri:upload-2-line',
    title: '导入数据',
    desc: '支持 CSV / XLSX，导入前先做字段映射与样例校验。',
    action: { label: '选择文件', variant: 'secondary' },
  },
  {
    id: 'report',
    icon: 'ri:file-chart-line',
    title: '生成报表',
    desc: '把当前筛选结果导出为月度经营报表。',
    action: {
      label: '生成报表',
      variant: 'secondary',
      disabledReason: '本月报表配额已用完（20 / 20），下月 1 日 00:00 重置',
    },
  },
  {
    id: 'purge',
    icon: 'ri:delete-bin-6-line',
    title: '清理归档数据',
    desc: '永久删除 2024 年之前的归档记录，不进回收站。',
    action: { label: '清理数据', variant: 'danger' },
    confirmText: '将永久删除 1,284 条归档记录，且无法恢复。',
  },
];

/** 正在等待二次确认的卡 id；空串表示没有。 */
const pending = ref('');
const notice = ref('');

function run(card: ActionCardData): void {
  if (card.action.disabledReason) {
    notice.value = `「${card.title}」暂不可用：${card.action.disabledReason}`;
    return;
  }

  if (card.action.variant === 'danger' && pending.value !== card.id) {
    pending.value = card.id;
    notice.value = `「${card.title}」需要二次确认`;
    return;
  }

  pending.value = '';
  notice.value = `已执行：${card.action.label}（示例不调用真实接口）`;
}

function cancel(): void {
  pending.value = '';
  notice.value = '已取消，没有执行任何操作';
}
</script>

<template>
  <div class="action-demo">
    <div class="action-grid">
      <article v-for="card in cards" :key="card.id" class="action" :class="`is-${card.action.variant}`">
        <header class="action__head">
          <span class="action__icon">
            <NomiIcon :icon="card.icon" :size="18" />
          </span>
          <h3 class="action__title">{{ card.title }}</h3>
        </header>

        <p class="action__desc">{{ card.desc }}</p>

        <div
          v-if="pending === card.id"
          class="action__confirm"
          role="group"
          :aria-label="`确认${card.title}`"
        >
          <p class="action__confirm-text">{{ card.confirmText }}</p>
          <div class="action__confirm-actions">
            <button type="button" class="action__btn is-secondary" @click="cancel">取消</button>
            <button type="button" class="action__btn is-danger" @click="run(card)">确认删除</button>
          </div>
        </div>

        <template v-else>
          <button
            type="button"
            class="action__btn"
            :class="[`is-${card.action.variant}`, { 'is-off': card.action.disabledReason }]"
            :aria-disabled="card.action.disabledReason ? 'true' : undefined"
            :aria-describedby="card.action.disabledReason ? `${card.id}-why` : undefined"
            @click="run(card)"
          >
            {{ card.action.label }}
          </button>
          <p v-if="card.action.disabledReason" :id="`${card.id}-why`" class="action__why">
            {{ card.action.disabledReason }}
          </p>
        </template>
      </article>
    </div>

    <p class="action-demo__notice" role="status" aria-live="polite">
      {{ notice || '四张卡覆盖主操作 / 次操作 / 禁用 / 危险四态，点一下看反馈。' }}
    </p>
  </div>
</template>

<style scoped>
.action-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: var(--sp-3, 12px);
}

.action {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
  padding: var(--sp-4, 16px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 12px);
  background: var(--bg);
}

/* 危险卡用左边界标出来：位置稳定的第二通道，比只换底色更容易在余光里发现。 */
.action.is-danger {
  border-left: 3px solid var(--danger);
}

.action__head {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
}

.action__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius, 8px);
  background: var(--brand-50);
  color: var(--brand-700);
}

.action.is-danger .action__icon {
  background: var(--danger-bg);
  color: var(--danger);
}

.action__title {
  margin: 0;
  color: var(--fg);
  font-size: 14px;
  font-weight: 600;
}

/* 描述固定两行高度：四张卡并排时按钮要落在同一条基线，否则视觉上像没对齐。 */
.action__desc {
  margin: 0;
  min-height: 36px;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 18px;
}

.action__btn {
  height: 32px;
  margin-top: auto;
  padding: 0 var(--sp-3, 12px);
  border: 1px solid transparent;
  border-radius: var(--radius, 8px);
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
}

.action__btn:focus-visible {
  outline: 2px solid var(--brand-500);
  outline-offset: 2px;
}

.action__btn.is-primary {
  background: var(--brand-600);
  color: #fff;
}

.action__btn.is-secondary {
  border-color: var(--border);
  background: var(--bg);
  color: var(--fg);
}

.action__btn.is-danger {
  background: var(--danger);
  color: #fff;
}

/* 禁用态：换底色与文字色，不用 opacity —— 透明度会把「为什么不能点」一起压花。 */
.action__btn.is-off {
  border-color: var(--border);
  background: var(--bg-subtle);
  color: var(--fg-muted);
  cursor: not-allowed;
}

.action__why {
  margin: 0;
  color: var(--fg-muted);
  font-size: 11px;
  line-height: 16px;
}

.action__confirm {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
  margin-top: auto;
  padding: var(--sp-2, 8px);
  border: 1px solid var(--danger);
  border-radius: var(--radius, 8px);
  background: var(--danger-bg);
}

.action__confirm-text {
  margin: 0;
  color: var(--fg);
  font-size: 12px;
  line-height: 18px;
}

.action__confirm-actions {
  display: flex;
  gap: var(--sp-2, 8px);
}

.action__confirm-actions .action__btn {
  flex: 1;
  margin-top: 0;
}

.action-demo__notice {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}

/* ≤800px：单列 + 按钮占满宽度、44px 高（触控区最小尺寸）。 */
@media (max-width: 800px) {
  .action-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .action__btn {
    height: 44px;
  }

  .action__desc {
    min-height: 0;
  }
}
</style>
