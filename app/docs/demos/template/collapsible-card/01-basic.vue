<script setup lang="ts">
/**
 * 可折叠卡模板（模板中心 · 卡片类）。
 *
 * 为什么不是 `<details>`：原生折叠确实免费拿到键盘与语义，但它的开合状态只存在
 * DOM 属性里，页面想加一个「全部展开」或「按查询条件重置」就必须去操作 ref；
 * 而这里的状态本来就是**可序列化的一份数据**（要记忆、要能被外部批量改），
 * 所以用「按钮 + aria-expanded + aria-controls」的受控折叠更合身。
 *
 * 三个决定：
 *   · 记忆键走 `storageKey()` → `nomi:v1:docs-card-open`，且**按卡 id 存**：
 *     改标题不该让「已展开」失效，同理换文案也一样；
 *   · 正文用 `v-show` 而不是 `v-if`：`display:none` 的子树自动移出 Tab 序，
 *     语义上等同于不存在，而 `v-if` 会把内容组件销毁重建（滚动位置、内部状态全丢）；
 *   · 收起时必须能看到摘要：只留一个标题的折叠条，用户没有任何理由点开它。
 */
import { computed } from 'vue';
import { useStorage } from '@vueuse/core';
import NomiIcon from '../../../../components/base/NomiIcon.vue';
import { storageKey } from '../../../../utils/storage-key';

interface CollapsibleCardData {
  id: string;
  title: string;
  /** 收起状态下的摘要：告诉用户里面有什么，别让他靠猜 */
  summary?: string;
  /** 首次访问时的默认展开状态；用户点过之后以记忆值为准 */
  defaultOpen?: boolean;
  /** 内容为空时的提示；不给就会出现一块点开空白的折叠区 */
  emptyHint?: string;
}

const cards: CollapsibleCardData[] = [
  { id: 'basic', title: '基础信息', summary: '8 个字段', defaultOpen: true },
  { id: 'advanced', title: '高级配置', summary: '3 项已开启', defaultOpen: false },
  { id: 'changes', title: '变更记录', summary: '近 30 天 12 条', defaultOpen: false },
  { id: 'audit', title: '审计明细', summary: '暂无', defaultOpen: false, emptyHint: '该账号近 90 天没有触发审计事件。' },
];

/** 每张卡的正文：真实项目里这里是默认插槽，demo 用一张表代替。 */
const BODY: Record<string, string[]> = {
  basic: [
    '账号：zhao.yun@nomi.dev',
    '姓名：赵云',
    '部门：技术中心 / 平台组',
    '角色：系统管理员、审计只读',
    '创建时间：2026-03-11 10:02',
  ],
  advanced: [
    '异地登录拦截：已开启（阈值 2 次 / 10 分钟）',
    '操作日志留存：已开启（180 天）',
    '导出需二次确认：已开启',
    'API 密钥轮换：关闭',
  ],
  changes: [
    '2026-12-04 角色变更 —— 王岚：新增「审计只读」',
    '2026-11-28 部门调整 —— 李澈：测试组 → 平台组',
    '2026-11-16 密码重置 —— 由管理员强制重置',
  ],
};

/** 取正文：`noUncheckedIndexedAccess` 下索引结果可能是 undefined，收敛成空数组。 */
function bodyOf(id: string): string[] {
  return BODY[id] ?? [];
}

/** 一个对象存全部折叠状态：v-for 里不能调 composable，只能在 setup 顶层调一次。 */
const openState = useStorage<Record<string, boolean>>(storageKey('docs-card-open'), {});

function isOpen(card: CollapsibleCardData): boolean {
  return openState.value[card.id] ?? card.defaultOpen ?? false;
}

function toggle(card: CollapsibleCardData): void {
  openState.value = { ...openState.value, [card.id]: !isOpen(card) };
}

/** 批量控制：这正是 `<details>` 做不到的那件事。 */
function setAll(open: boolean): void {
  openState.value = Object.fromEntries(cards.map((card) => [card.id, open]));
}

/** demo 专用：清掉记忆，方便读者反复验证「刷新后仍保持」。 */
function forget(): void {
  openState.value = {};
}

const opened = computed(() => cards.filter((card) => isOpen(card)).length);
</script>

<template>
  <div class="fold-demo">
    <div class="fold-demo__bar">
      <p class="fold-demo__hint">折叠状态存在 <code>nomi:v1:docs-card-open</code>，刷新后保持。</p>
      <div class="fold-demo__actions">
        <button type="button" class="fold-demo__btn" @click="setAll(true)">全部展开</button>
        <button type="button" class="fold-demo__btn" @click="setAll(false)">全部收起</button>
        <button type="button" class="fold-demo__btn" @click="forget">清除记忆</button>
      </div>
    </div>

    <article v-for="card in cards" :key="card.id" class="fold">
      <h3 class="fold__heading">
        <button
          :id="`${card.id}-trigger`"
          type="button"
          class="fold__trigger"
          :aria-expanded="isOpen(card)"
          :aria-controls="`${card.id}-panel`"
          @click="toggle(card)"
        >
          <NomiIcon class="fold__arrow" icon="ri:arrow-down-s-line" :size="16" />
          <span class="fold__title">{{ card.title }}</span>
          <span v-if="card.summary" class="fold__summary">{{ card.summary }}</span>
        </button>
      </h3>

      <div
        v-show="isOpen(card)"
        :id="`${card.id}-panel`"
        class="fold__panel"
        role="region"
        :aria-labelledby="`${card.id}-trigger`"
      >
        <ul v-if="bodyOf(card.id).length" class="fold__list">
          <li v-for="line in bodyOf(card.id)" :key="line" class="fold__item">{{ line }}</li>
        </ul>
        <p v-else class="fold__empty">{{ card.emptyHint }}</p>
      </div>
    </article>

    <p class="fold-demo__status" role="status" aria-live="polite">
      当前展开 {{ opened }} / {{ cards.length }} 张。
    </p>
  </div>
</template>

<style scoped>
.fold-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.fold-demo__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2, 8px);
}

.fold-demo__hint {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}

.fold-demo__hint code {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--bg-subtle);
  font-family: var(--font-mono);
  font-size: 11px;
}

.fold-demo__actions {
  display: flex;
  gap: var(--sp-2, 8px);
}

.fold-demo__btn {
  height: 28px;
  padding: 0 var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius, 8px);
  background: var(--bg);
  color: var(--fg);
  cursor: pointer;
  font-size: 12px;
}

.fold-demo__btn:hover {
  border-color: var(--brand-500);
  color: var(--brand-600);
}

.fold-demo__btn:focus-visible {
  outline: 2px solid var(--brand-500);
  outline-offset: 1px;
}

.fold {
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 12px);
  background: var(--bg);
}

.fold__heading {
  margin: 0;
}

/* 标题行整条是按钮：命中区大，键盘 Tab 一次就到，不需要额外热区 hack。 */
.fold__trigger {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  width: 100%;
  min-height: 44px;
  padding: var(--sp-2, 8px) var(--sp-4, 16px);
  border: 0;
  border-radius: var(--radius-lg, 12px);
  background: transparent;
  color: var(--fg);
  cursor: pointer;
  font-size: 14px;
  text-align: left;
}

.fold__trigger:hover {
  background: var(--bg-subtle);
}

.fold__trigger:focus-visible {
  outline: 2px solid var(--brand-500);
  outline-offset: -2px;
}

/* 箭头方向 = 展开方向：收起时朝下（可以打开），展开时朝上（可以收起）。 */
.fold__arrow {
  flex-shrink: 0;
  color: var(--fg-muted);
  transition: transform 0.18s var(--ease);
}

.fold__trigger[aria-expanded='true'] .fold__arrow {
  transform: rotate(180deg);
}

.fold__title {
  font-weight: 600;
}

.fold__summary {
  margin-left: auto;
  color: var(--fg-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.fold__panel {
  padding: 0 var(--sp-4, 16px) var(--sp-4, 16px) 36px;
  border-top: 1px solid var(--border);
}

.fold__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: var(--sp-3, 12px) 0 0;
  padding: 0;
  list-style: none;
}

.fold__item {
  color: var(--fg);
  font-size: 13px;
  line-height: 20px;
}

.fold__empty {
  margin: var(--sp-3, 12px) 0 0;
  color: var(--fg-muted);
  font-size: 13px;
}

.fold-demo__status {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}

/* ≤800px：摘要不再挤在同一行（标题一长就会把摘要顶出去），正文左内边距收到 12px。 */
@media (max-width: 800px) {
  .fold__trigger {
    flex-wrap: wrap;
  }

  .fold__summary {
    width: 100%;
    margin-left: 24px;
  }

  .fold__panel {
    padding-left: var(--sp-4, 16px);
  }
}
</style>
