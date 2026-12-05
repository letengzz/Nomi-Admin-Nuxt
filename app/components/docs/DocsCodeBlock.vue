<script setup lang="ts">
/**
 * 代码块（v3 §3 A.4 的取舍：行号 + 复制 + 折叠 + 横向滚动，**不做语法高亮**）。
 *
 * 为什么不做高亮：高亮要引 shiki / prism 这类构建期依赖，而它换来的只是"更好看"。
 * 先验证文档站真的有人用，再决定要不要为它加一个重依赖 —— 顺序反了就是先背包袱。
 *
 * 为什么这个组件只接收字符串、不知道 demo 文件在哪：它是纯展示件，A3 的 API 表
 * 旁边的示例、C 阶段模板页都会复用它。文件路径的解析属于 DocsDemo 的职责。
 */
import { computed, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import NomiIcon from '../base/NomiIcon.vue';
import { copyText } from '../../utils/clipboard';

const props = withDefaults(
  defineProps<{
    code: string;
    /** 上方文件名，显示它是为了让人一眼看到「代码来自哪个源文件」 */
    file?: string;
    /** 强制收起 / 强制展开；省略时按行数判断 */
    collapsed?: boolean;
    /** 超过这个行数默认收起，避免单个 demo 铺满整屏把侧栏挤出视野 */
    maxLines?: number;
  }>(),
  // `collapsed: undefined` 不能省：布尔 prop 缺省时 Vue 会强制转成 `false`，
  // 于是 `props.collapsed === false` 恒成立，「按行数自动收起」这条永远不走。
  // 显式给一个 undefined 默认值，Vue 才保留「调用方没传」这个状态（A5 e2e 抓到）。
  { file: '', maxLines: 20, collapsed: undefined },
);

/**
 * 只裁掉**末尾**换行：`?raw` 拿到的原文以 \n 结尾，直接 split 会多出一个空行号；
 * 中间的缩进与空行一律保留 —— 屏幕上看到的必须和源文件逐字一致，否则
 * 「预览与源码同源」这条就只是口号。
 */
const lines = computed(() => (props.code ? props.code.replace(/\n$/, '').split('\n') : []));

const overflowing = computed(() => lines.value.length > props.maxLines);

const expanded = ref(!overflowing.value || props.collapsed === false);

// 切到另一条 demo 时，折叠状态要回到该条自己的默认值，不能沿用上一条的展开状态。
watch(
  () => props.code,
  () => {
    expanded.value = !overflowing.value || props.collapsed === false;
  },
);

const visibleLines = computed(() =>
  expanded.value ? lines.value : lines.value.slice(0, props.maxLines),
);

const hiddenCount = computed(() => Math.max(lines.value.length - props.maxLines, 0));

async function handleCopy(): Promise<void> {
  const ok = await copyText(props.code);
  if (ok) {
    ElMessage.success('已复制到剪贴板');
    return;
  }
  ElMessage.error('复制失败：浏览器拒绝了剪贴板访问，请手动选中复制');
}
</script>

<template>
  <figure class="code">
    <figcaption class="code__head">
      <span class="code__file">
        <NomiIcon icon="ri:file-code-line" :size="14" />
        <code>{{ file || 'source' }}</code>
      </span>
      <span class="code__meta">{{ lines.length }} 行</span>
      <button type="button" class="code__btn" @click="handleCopy">
        <NomiIcon icon="ri:file-copy-line" :size="14" />
        <span>复制</span>
      </button>
    </figcaption>

    <div class="code__body">
      <ol class="code__lines">
        <li v-for="(line, index) in visibleLines" :key="index">
          <code>{{ line }}</code>
        </li>
      </ol>
    </div>

    <button
      v-if="overflowing"
      type="button"
      class="code__toggle"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <NomiIcon :icon="expanded ? 'ri:arrow-up-s-line' : 'ri:arrow-down-s-line'" :size="14" />
      <span>{{ expanded ? '收起' : `展开全部（还有 ${hiddenCount} 行）` }}</span>
    </button>
  </figure>
</template>

<style scoped>
.code {
  margin: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-subtle);
  overflow: hidden;
}

.code__head {
  display: flex;
  align-items: center;
  gap: var(--sp-3, 12px);
  padding: 6px var(--sp-3, 12px);
  border-bottom: 1px solid var(--border);
  color: var(--fg-muted);
  font-size: 12px;
}

.code__file {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1, 4px);
  min-width: 0;
  flex: 1;
}

.code__file code {
  overflow: hidden;
  font-family: var(--font-mono);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.code__meta {
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.code__btn {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1, 4px);
  flex-shrink: 0;
  padding: 2px var(--sp-2, 8px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--fg);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.code__btn:hover {
  border-color: var(--brand-500);
  color: var(--brand-700);
}

.code__body {
  max-height: 520px;
  overflow: auto;
  overscroll-behavior: contain;
}

/* 行号用 counter 而不是把序号插进 DOM：否则复制 / 选中文本会把行号一起带上。 */
.code__lines {
  min-width: max-content;
  margin: 0;
  padding: var(--sp-2, 8px) 0;
  list-style: none;
  counter-reset: doc-code-line;
}

.code__lines li {
  display: flex;
  gap: var(--sp-3, 12px);
  padding: 0 var(--sp-3, 12px);
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.7;
  white-space: pre;
}

.code__lines li::before {
  flex: 0 0 2.5em;
  color: var(--fg-muted);
  font-variant-numeric: tabular-nums;
  text-align: right;
  opacity: 0.6;
  counter-increment: doc-code-line;
  content: counter(doc-code-line);
}

.code__lines li code {
  color: var(--fg);
  font-family: inherit;
  font-size: inherit;
}

.code__toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-1, 4px);
  width: 100%;
  padding: 6px;
  border: 0;
  border-top: 1px solid var(--border);
  background: transparent;
  color: var(--fg-muted);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.code__toggle:hover {
  color: var(--brand-700);
}
</style>
