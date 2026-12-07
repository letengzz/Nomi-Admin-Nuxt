<script setup lang="ts">
/**
 * 拖拽排序模板（模板中心 · 拖拽类）。
 *
 * 三个决定：
 *   · **不引 vuedraggable**（v3 §C.2 明令）：一次排序需求拖进 40KB 的库，
 *     换来的只是"少写 20 行"，而原生 HTML5 DnD 在这类列表重排上够用；
 *   · **键盘与鼠标同等重要**：空格拾起 / ↑↓ 移动 / 空格放下 / Esc 取消，
 *     并且每次移动都用 aria-live 播报"第几项移到第几项"——只做鼠标的话，
 *     读屏用户完全无法重排；
 *   · **就地重排，不做跨列表搬运**：跨列表需要"源与目标都可变"，那是另一套数据流，
 *     硬塞进一个模板会让代码在两件事之间打结。需要时另起一条模板。
 */
import { ref } from 'vue';
import NomiIcon from '../../../../components/base/NomiIcon.vue';

interface DragSortItem {
  /** 稳定标识：用索引当 key 会让重排后焦点跳到别的项上 */
  id: string;
  label: string;
}

const items = ref<DragSortItem[]>([
  { id: 'dashboard', label: '仪表盘' },
  { id: 'analytics', label: '数据分析' },
  { id: 'orders', label: '订单列表' },
  { id: 'users', label: '用户管理' },
  { id: 'roles', label: '角色管理' },
  { id: 'logs', label: '操作日志' },
]);

/** 鼠标拖拽中的项；键盘拾起用另一个变量，两者互不干扰。 */
const draggingId = ref<string | null>(null);
const grabbedId = ref<string | null>(null);
const liveText = ref('');

function indexOf(id: string | null): number {
  if (!id) return -1;
  return items.value.findIndex((item) => item.id === id);
}

/** 把 from 位置的项插到 to 位置；越界与原地不动一律直接返回。 */
function moveTo(from: number, to: number): void {
  const total = items.value.length;
  if (from < 0 || to < 0 || from === to || from >= total || to >= total) return;

  const next = [...items.value];
  const [moved] = next.splice(from, 1);
  if (!moved) return;
  next.splice(to, 0, moved);
  items.value = next;
  liveText.value = `「${moved.label}」已移到第 ${to + 1} 项，共 ${total} 项`;
}

function onDragStart(event: DragEvent, item: DragSortItem): void {
  draggingId.value = item.id;
  liveText.value = `正在拖动「${item.label}」`;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    // 必须 setData：Firefox 不设 dataTransfer 时 dragstart 会被当成"没开始"。
    event.dataTransfer.setData('text/plain', item.id);
  }
}

/** 掠过即换位：比"松手才算"更容易看清结果，也不需要 drop 目标高亮。 */
function onDragOver(event: DragEvent, index: number): void {
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  const from = indexOf(draggingId.value);
  if (from === -1 || from === index) return;
  moveTo(from, index);
}

function onDragEnd(): void {
  draggingId.value = null;
}

function onKeydown(event: KeyboardEvent, item: DragSortItem, index: number): void {
  if (event.key === ' ' || event.key === 'Spacebar') {
    event.preventDefault();
    const grabbing = grabbedId.value !== item.id;
    grabbedId.value = grabbing ? item.id : null;
    liveText.value = grabbing ? `已拾起「${item.label}」，用上下方向键移动` : `已放下「${item.label}」`;
    return;
  }

  if (event.key === 'Escape' && grabbedId.value) {
    event.preventDefault();
    grabbedId.value = null;
    liveText.value = '已取消拖动，顺序未变';
    return;
  }

  // 没拾起时方向键应该正常滚动页面，不能被这里吃掉。
  if (grabbedId.value !== item.id) return;

  if (event.key === 'ArrowUp' && index > 0) {
    event.preventDefault();
    moveTo(index, index - 1);
  } else if (event.key === 'ArrowDown' && index < items.value.length - 1) {
    event.preventDefault();
    moveTo(index, index + 1);
  }
}
</script>

<template>
  <div class="sort">
    <p class="sort__hint">
      拖动行即可重排；键盘：Tab 聚焦行 → 空格拾起 → ↑↓ 移动 → 空格放下（Esc 取消）。
    </p>

    <ul class="sort__list" role="list" aria-label="可排序列表">
      <li
        v-for="(item, index) in items"
        :key="item.id"
        class="sort__item"
        :class="{ 'is-dragging': draggingId === item.id, 'is-grabbed': grabbedId === item.id }"
        draggable="true"
        tabindex="0"
        :aria-grabbed="grabbedId === item.id || draggingId === item.id"
        @dragstart="onDragStart($event, item)"
        @dragover="onDragOver($event, index)"
        @dragend="onDragEnd"
        @drop.prevent
        @keydown="onKeydown($event, item, index)"
      >
        <NomiIcon class="sort__handle" icon="ri:drag-move-2-line" :size="16" />
        <span class="sort__index" aria-hidden="true">{{ index + 1 }}</span>
        <span class="sort__label">{{ item.label }}</span>
        <span class="sort__id">{{ item.id }}</span>
      </li>
    </ul>

    <p class="sort__live" role="status" aria-live="polite">{{ liveText || '尚未移动' }}</p>
  </div>
</template>

<style scoped>
.sort {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.sort__hint,
.sort__live {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.6;
}

.sort__list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
  margin: 0;
  padding: 0;
  list-style: none;
}

.sort__item {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  min-height: 48px;
  padding: 0 var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  cursor: grab;
  /* 拖动中不允许浏览器把整页当成滚动手势 */
  touch-action: none;
}

.sort__item:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: 1px;
}

.sort__item:hover {
  border-color: var(--brand-500);
}

.sort__item.is-dragging {
  opacity: 0.6;
}

/* 键盘拾起用虚线框而不是只换底色：透明底 + 虚线在任何主题下都能看出"拿起来了"。 */
.sort__item.is-grabbed {
  border-style: dashed;
  border-color: var(--brand-500);
  background: color-mix(in srgb, var(--brand-600) 10%, transparent);
}

.sort__handle {
  color: var(--fg-muted);
  cursor: grab;
}

.sort__index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: var(--bg-subtle);
  color: var(--fg-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.sort__label {
  flex: 1;
  font-size: var(--text-sm, 13px);
}

.sort__id {
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 11px;
}

@media (width <= 800px) {
  .sort__item {
    min-height: 44px;
  }

  .sort__id {
    display: none;
  }
}
</style>
