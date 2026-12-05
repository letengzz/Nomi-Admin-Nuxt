<script setup lang="ts">
/**
 * 单个 demo 卡：预览 / 代码 切换（v3 §3 A.2 / A.3）。
 *
 * 这套文档站的命门在这里：**预览与源码同源**。
 * 同一个 glob 模式取两遍 —— 一遍拿组件、一遍拿 `?raw` 文本 —— 两边的 key 都是
 * 磁盘上的同一个文件，因此"屏幕上跑的"和"代码块里显示的"在物理上不可能不一致。
 * 绝不另存一份 `code: string` 手写示例：那是这套体系最常见的腐坏点
 * （改了组件忘了改示例，示例就成了会撒谎的文档）。
 *
 * 两遍 glob 都**不是 eager**：60 个 demo 全部 eager 会把首屏体积翻倍，
 * 而用户一次只看一条组件的 2~3 个 demo。
 */
import { computed, onMounted, ref, shallowRef, watch, type Component } from 'vue';
import NomiIcon from '../base/NomiIcon.vue';
import DocsCodeBlock from './DocsCodeBlock.vue';
import type { DemoEntry } from '../../docs/registry';

type DemoModule = { default: Component };

const comps = import.meta.glob('../../docs/demos/**/*.vue') as Record<
  string,
  () => Promise<DemoModule>
>;
const raws = import.meta.glob('../../docs/demos/**/*.vue', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

/**
 * glob 的 key 形态取决于 Vite 版本与模式写法（可能是 `../../docs/demos/x.vue`，
 * 也可能被解析成 `/app/docs/demos/x.vue`）。用**后缀**匹配而不是拼死一个前缀，
 * 免得将来改模式写法时这里静默失效。
 */
function pickLoader<T>(map: Record<string, T>, file: string): T | undefined {
  const suffix = `docs/demos/${file}`;
  const key = Object.keys(map).find((item) => item.endsWith(suffix));
  return key ? map[key] : undefined;
}

const props = defineProps<{ demo: DemoEntry }>();

const tab = ref<'preview' | 'code'>('preview');
const status = ref<'loading' | 'ready' | 'missing' | 'error'>('loading');
const component = shallowRef<Component | null>(null);
const source = ref('');

async function load(file: string): Promise<void> {
  status.value = 'loading';
  component.value = null;
  source.value = '';

  const compLoader = pickLoader(comps, file);
  const rawLoader = pickLoader(raws, file);

  // 两个 glob 必须同时命中：只有预览没有源码，或者反过来，都说明文件不见了。
  if (!compLoader || !rawLoader) {
    status.value = 'missing';
    return;
  }

  try {
    const [mod, text] = await Promise.all([compLoader(), rawLoader()]);
    component.value = mod.default;
    source.value = text;
    status.value = 'ready';
  } catch (error) {
    console.error(`[docs] demo 加载失败：${file}`, error);
    status.value = 'error';
  }
}

onMounted(() => void load(props.demo.file));

watch(
  () => props.demo.file,
  (file) => {
    tab.value = 'preview';
    void load(file);
  },
);

const statusText = computed(() => {
  switch (status.value) {
    case 'missing':
      return `找不到 demo 源文件 app/docs/demos/${props.demo.file} —— registry 里的路径和磁盘对不上了`;
    case 'error':
      return 'demo 加载失败，详情见浏览器控制台';
    default:
      return '加载中…';
  }
});
</script>

<template>
  <article class="demo">
    <header class="demo__head">
      <div class="demo__heading">
        <h3 class="demo__title">{{ demo.title.zh }}</h3>
        <code class="demo__file">demos/{{ demo.file }}</code>
      </div>
      <div class="demo__tabs" role="tablist" aria-label="预览与代码">
        <button
          v-for="item in (['preview', 'code'] as const)"
          :key="item"
          type="button"
          role="tab"
          class="demo__tab"
          :class="{ 'is-active': tab === item }"
          :aria-selected="tab === item"
          @click="tab = item"
        >
          {{ item === 'preview' ? '预览' : '代码' }}
        </button>
      </div>
    </header>

    <p v-if="demo.desc" class="demo__desc">{{ demo.desc.zh }}</p>

    <div v-show="tab === 'preview'" class="demo__stage">
      <p v-if="status !== 'ready'" class="demo__hint" :class="`is-${status}`">
        <NomiIcon
          :icon="status === 'loading' ? 'ri:loader-4-line' : 'ri:error-warning-line'"
          :size="16"
        />
        <span>{{ statusText }}</span>
      </p>
      <component :is="component" v-else />
    </div>

    <DocsCodeBlock
      v-if="tab === 'code' && status === 'ready'"
      :code="source"
      :file="`app/docs/demos/${demo.file}`"
    />
  </article>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
  padding: var(--sp-4, 16px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 12px);
  background: var(--bg);
}

.demo__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3, 12px);
  flex-wrap: wrap;
}

.demo__heading {
  display: flex;
  align-items: baseline;
  gap: var(--sp-2, 8px);
  min-width: 0;
}

.demo__title {
  margin: 0;
  font-size: var(--text-sm, 14px);
  font-weight: 600;
}

.demo__file {
  overflow: hidden;
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.demo__tabs {
  display: inline-flex;
  flex-shrink: 0;
  padding: 2px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg-subtle);
}

.demo__tab {
  padding: 3px var(--sp-3, 12px);
  border: 0;
  border-radius: calc(var(--radius) - 2px);
  background: transparent;
  color: var(--fg-muted);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.demo__tab.is-active {
  background: var(--bg);
  box-shadow: 0 1px 2px rgb(15 23 42 / 8%);
  color: var(--fg);
  font-weight: 600;
}

.demo__tab:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: -1px;
}

.demo__desc {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.6;
}

.demo__stage {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
  padding: var(--sp-4, 16px);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  background: var(--bg-subtle);
}

.demo__hint {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-2, 8px);
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.6;
}

.demo__hint.is-missing,
.demo__hint.is-error {
  color: var(--danger);
}
</style>
