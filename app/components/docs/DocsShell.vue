<script setup lang="ts">
/**
 * 文档站三栏骨架（v3 §3 A.2 的 DocsShell）。A4 交付的是**窄屏形态**：
 * >800px 侧栏常驻；≤800px 侧栏整体移出视口，靠工具栏按钮唤出抽屉。
 *
 * 三个决定：
 *
 * ① **只有一份侧栏 DOM**。既不写「桌面一个 + 抽屉里再挂一个」，也不在窄屏时把
 *    220px 压成 80px，而是同一棵子树换定位。两份 DOM 会带来两份搜索词、两份
 *    折叠状态、两份 aria 标签 —— 最后以「移动端搜到的和桌面端不一致」收场。
 *
 * ② **几何直接对齐布局层的抽屉**（layout.scss 的 #app-sidebar）：z-index 300/290、
 *    translate3d(-100%) + visibility 过渡 0.28s、遮罩 rgb(15 23 42 / 45%)、
 *    100dvh。换一套数字就意味着两处抽屉滑出速度不一样，用户会以为是卡顿。
 *
 * ③ **滚动锁自己管，不借 html.nomi-drawer-open**：那条 class 被布局层的
 *    `useMobileDrawerEffects` 用「导航即关」的 watcher 清掉，而文档站换组件
 *    正是导航（`?c=`）；借用它等于抽屉开着、页面还能滚。
 *
 * 明确的边界：不做锚点栏（v3 提到的 DocsAnchor）。A4 的验收只有「抽屉 + 暗色 + 三态」，
 * 锚点要先给标题生成 id，属下一片的事。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { CSSProperties } from 'vue';
import { useEventListener, useWindowSize } from '@vueuse/core';
import NomiIcon from '../base/NomiIcon.vue';
import { getMobileDrawerWidth, isMobileWidth } from '../../composables/useLayout';

const props = defineProps<{
  /** 当前条目 id；变化即代表「选完了」，抽屉必须自己关掉 */
  activeId?: string;
  /** 当前条目中文名，窄屏工具栏用它回答「我在看哪一条」 */
  title?: string;
}>();

const { width } = useWindowSize();
const isMobile = computed(() => isMobileWidth(width.value));
const drawerWidth = computed(() => getMobileDrawerWidth(width.value));

/** 抽屉宽度走 CSS 变量交给样式：几何值只有一个来源（getMobileDrawerWidth）。 */
const paneStyle = computed<CSSProperties>(() => ({ '--drawer-w': drawerWidth.value }));

const open = ref(false);

function close(): void {
  open.value = false;
}

/** 选中即收起：换组件的入口只在侧栏里，抽屉不关就会把刚切到的内容盖住。 */
watch(
  () => props.activeId,
  () => close(),
);

useEventListener(document, 'keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape' && open.value) close();
});

/**
 * 开抽屉时锁背景滚动。用内联样式而不是全局 class：这条状态的生命周期完全属于
 * 本组件，写在 <html>/<body> 上的类名没人负责清理时，会变成"某次打开后再也滚不动"。
 */
let savedOverflow: Array<[HTMLElement, string]> = [];

function lockScroll(lock: boolean): void {
  if (!import.meta.client) return;
  if (!lock) {
    for (const [element, value] of savedOverflow) element.style.overflow = value;
    savedOverflow = [];
    return;
  }
  if (savedOverflow.length) return;
  const targets = [document.documentElement, document.body];
  savedOverflow = targets.map((element): [HTMLElement, string] => [element, element.style.overflow]);
  for (const element of targets) element.style.overflow = 'hidden';
}

watch(open, (value) => lockScroll(value));

onBeforeUnmount(() => lockScroll(false));
</script>

<template>
  <div class="shell" :class="{ 'is-drawer-open': open }">
    <div class="shell__bar">
      <button
        type="button"
        class="shell__trigger"
        :aria-expanded="open"
        aria-controls="docs-nav-pane"
        @click="open = !open"
      >
        <NomiIcon :icon="open ? 'ri:close-line' : 'ri:menu-line'" :size="16" />
        <span>{{ open ? '收起' : '目录' }}</span>
      </button>
      <p class="shell__now">{{ title || '未选中组件' }}</p>
    </div>

    <div class="shell__body">
      <aside
        id="docs-nav-pane"
        class="shell__pane"
        :style="paneStyle"
        :aria-hidden="isMobile && !open ? 'true' : undefined"
      >
        <slot name="sidebar" />
      </aside>

      <div v-if="open" class="shell__mask" aria-hidden="true" @click="close" />

      <div class="shell__main"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 14px);
  background: var(--bg);
  overflow: hidden;
}

/* 窄屏工具栏：只在 ≤800px 渲染（display 由媒体查询控制，不靠 JS 判断，
   首帧不会闪一下再消失）。 */
.shell__bar {
  display: none;
  align-items: center;
  gap: var(--sp-2, 8px);
  border-bottom: 1px solid var(--border);
  background: var(--bg-subtle);
  padding: 6px var(--sp-3, 12px);
}

.shell__trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1, 4px);
  flex-shrink: 0;
  padding: 4px var(--sp-2, 8px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--fg);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.shell__trigger:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: 1px;
}

.shell__now {
  overflow: hidden;
  min-width: 0;
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* display: contents —— 桌面端让侧栏保持自己的 220px，骨架不额外包一层盒子；
   窄屏时这一层才变成抽屉本体。 */
.shell__pane {
  display: contents;
}

.shell__body {
  display: flex;
  align-items: stretch;
  min-width: 0;
  min-height: 60vh;
}

.shell__main {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
  flex: 1;
  min-width: 0;
  padding: var(--sp-6, 24px);
}

@media only screen and (max-width: 800px) {
  .shell__bar {
    display: flex;
    position: sticky;
    top: 0;
    z-index: 2;
  }

  .shell__body {
    min-height: 0;
  }

  .shell__pane {
    display: flex;
    position: fixed;
    z-index: 300; /* 与布局层抽屉同层：高于 sticky 顶栏 50 */
    top: 0;
    left: 0;
    height: 100dvh;
    width: min(var(--drawer-w, 288px), 86vw);
    flex-direction: column;
    border-right: 1px solid var(--border);
    background: var(--bg);
    box-shadow: 0 12px 40px rgb(15 23 42 / 18%);
    visibility: hidden;
    transform: translate3d(-100%, 0, 0);
    transition: transform 0.28s var(--ease), visibility 0.28s;
    will-change: transform;
  }

  .shell.is-drawer-open .shell__pane {
    visibility: visible;
    transform: translate3d(0, 0, 0);
  }

  /* 侧栏自己带 220px 定宽与右边框，进抽屉后这两项都要让位。 */
  .shell__pane :deep(.docs-sidebar) {
    width: 100%;
    flex: 1 1 auto;
    border-right: 0;
  }

  /* 触摸目标 ≥44px（与布局层 .el-menu-item 的 48px 同一口径）：桌面端 6px 内边距
     在手指下太窄，点「下一个组件」时容易误中相邻行。 */
  .shell__pane :deep(.docs-sidebar__item) {
    padding: 12px var(--sp-2, 8px);
  }

  .shell__mask {
    position: fixed;
    z-index: 290;
    inset: 0;
    background: rgb(15 23 42 / 45%);
    -webkit-tap-highlight-color: transparent;
  }

  .shell__main {
    padding: var(--sp-4, 16px) var(--sp-3, 12px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .shell__pane {
    transition: none;
  }
}
</style>
