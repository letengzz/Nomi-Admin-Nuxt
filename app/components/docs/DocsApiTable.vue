<script setup lang="ts">
/**
 * API 四表：Attributes / Events / Slots / Expose（v3 §3 A.2 / A.4）。
 *
 * 为什么是"一个组件渲染四张表"而不是四个组件：四张表的差别只在**列定义**，
 * 骨架（标题 / 计数 / 横向滚动 / 空态）完全一样。拆成四个组件等于把同一段
 * 骨架复制四遍，改一次样式要改四处 —— 这正是 v3 §7 要堵的重复。
 *
 * 这里只渲染 registry 里**声明过**的行，不做任何"从源码推 props"的推断：
 * 声明的真伪由反漂移测试（A5）去比对源码，渲染层只负责忠实展示。
 * 所以某张表为空时如实显示"没有 XXX"，而不是假装它不存在。
 */
import { computed } from 'vue';
import type {
  ComponentDoc,
  EventRow,
  ExposeRow,
  PropRow,
  SlotRow,
} from '../../docs/registry';

type ApiRow = PropRow | EventRow | SlotRow | ExposeRow;

interface ApiColumn {
  label: string;
  value: (row: ApiRow) => string;
  /** 等宽字体：类型串、默认值、版本号对齐后更好扫读 */
  mono?: boolean;
}

interface ApiSection {
  key: string;
  title: string;
  columns: ApiColumn[];
  rows: ApiRow[];
}

const props = defineProps<{ doc: ComponentDoc }>();

/**
 * 列定义按类型收窄（`'payload' in row` → EventRow），不写 `as` 断言：
 * 断言会把"字段改名"变成静默的 `undefined`，而这里改字段名会直接编译失败。
 */
const allSections = computed<ApiSection[]>(() => [
  {
    key: 'props',
    title: 'Attributes',
    rows: props.doc.props ?? [],
    columns: [
      { label: '名称', value: (row) => row.name, mono: true },
      { label: '说明', value: (row) => row.desc.zh },
      { label: '类型', value: (row) => ('type' in row ? (row.type ?? '—') : '—'), mono: true },
      {
        label: '默认值',
        value: (row) => ('default' in row ? (row.default ?? '—') : '—'),
        mono: true,
      },
      { label: '必填', value: (row) => ('required' in row && row.required ? '是' : '否') },
      { label: '版本', value: (row) => row.since ?? '—', mono: true },
    ],
  },
  {
    key: 'events',
    title: 'Events',
    rows: props.doc.events ?? [],
    columns: [
      { label: '名称', value: (row) => row.name, mono: true },
      { label: '说明', value: (row) => row.desc.zh },
      { label: '回调参数', value: (row) => ('payload' in row ? (row.payload ?? '—') : '—'), mono: true },
      { label: '版本', value: (row) => row.since ?? '—', mono: true },
    ],
  },
  {
    key: 'slots',
    title: 'Slots',
    rows: props.doc.slots ?? [],
    columns: [
      { label: '名称', value: (row) => row.name, mono: true },
      { label: '说明', value: (row) => row.desc.zh },
      { label: '作用域', value: (row) => ('scope' in row ? (row.scope ?? '—') : '—'), mono: true },
      { label: '版本', value: (row) => row.since ?? '—', mono: true },
    ],
  },
  {
    key: 'expose',
    title: 'Expose',
    rows: props.doc.expose ?? [],
    columns: [
      { label: '名称', value: (row) => row.name, mono: true },
      { label: '说明', value: (row) => row.desc.zh },
      { label: '类型', value: (row) => ('type' in row ? (row.type ?? '—') : '—'), mono: true },
      { label: '版本', value: (row) => row.since ?? '—', mono: true },
    ],
  },
]);

const sections = computed(() => allSections.value.filter((section) => section.rows.length > 0));

/** 空表不画一张只有表头的空表格，合并成一行说明，省得占掉半屏。 */
const absent = computed(() =>
  allSections.value.filter((section) => section.rows.length === 0).map((section) => section.title),
);
</script>

<template>
  <div class="api">
    <section v-for="section in sections" :key="section.key" class="api__section">
      <h3 class="api__title">
        <span>{{ section.title }}</span>
        <span class="api__count">{{ section.rows.length }}</span>
      </h3>
      <div class="api__scroll">
        <table class="api__table">
          <thead>
            <tr>
              <th v-for="column in section.columns" :key="column.label" scope="col">
                {{ column.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in section.rows" :key="`${section.key}-${row.name}`">
              <td
                v-for="column in section.columns"
                :key="column.label"
                :class="{ 'is-mono': column.mono }"
              >
                {{ column.value(row) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <p v-if="absent.length" class="api__absent">
      {{ doc.name.zh }} 没有 {{ absent.join(' / ') }} —— 这四项之外它只靠 attrs 透传。
    </p>
  </div>
</template>

<style scoped>
.api {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
}

.api__section {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.api__title {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  margin: 0;
  font-size: var(--text-sm, 14px);
  font-weight: 600;
}

.api__count {
  padding: 0 6px;
  border-radius: 999px;
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.api__scroll {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.api__table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  font-size: 12px;
}

.api__table th,
.api__table td {
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border-bottom: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}

.api__table thead th {
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-weight: 600;
  white-space: nowrap;
}

.api__table tbody tr:last-child td {
  border-bottom: 0;
}

.api__table td {
  color: var(--fg);
  line-height: 1.6;
}

.api__table td.is-mono {
  font-family: var(--font-mono);
  white-space: nowrap;
}

.api__absent {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.6;
}
</style>
