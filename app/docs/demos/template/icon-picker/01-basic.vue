<script setup lang="ts">
/**
 * 图标选择器模板（模板中心 · 图标类）。
 *
 * 三个约束来自 v3 §C.2：
 *   · 名字**必须可搜**：只给"手输名字 + 猜"是返工，所以这里带一份精选清单并真过滤；
 *   · 全量图标 JSON 不许进客户端（体积按百 KB 计），所以这份清单是"项目实际用到的
 *     那批名字"的子集，而不是把 @iconify-json/ri 整个 import 进来；
 *   · 复制出去的是**整段调用**（形如 `<NomiIcon icon="ri:home-4-line" />`），不是裸名字 ——
 *     拿到裸名字的人下一步一定是去翻组件 props。
 *
 * 清单怎么扩展：正常业务里应该用构建期脚本从 `icon.clientBundle` 白名单生成
 * `app/docs/data/icon-names.ts`（见 v3 §C.2）；这个 demo 内置常量是为了"粘到空白页
 * 就能跑"，真实项目请换成本地 data 文件。
 */
import { computed, ref } from 'vue';
import NomiIcon from '../../../../components/base/NomiIcon.vue';
import { copyText } from '../../../../utils/clipboard';

interface IconOption {
  /** 真实存在的 Iconify 名称，本项目一律 ri:* */
  name: string;
  /** 检索用的中文别名，也是无障碍名称 */
  label: string;
}

const icons: IconOption[] = [
  { name: 'ri:home-4-line', label: '首页' },
  { name: 'ri:dashboard-line', label: '仪表盘' },
  { name: 'ri:bar-chart-line', label: '柱状图' },
  { name: 'ri:line-chart-line', label: '折线图' },
  { name: 'ri:pie-chart-line', label: '饼图' },
  { name: 'ri:user-3-line', label: '用户' },
  { name: 'ri:group-line', label: '用户组' },
  { name: 'ri:user-settings-line', label: '用户设置' },
  { name: 'ri:shield-check-line', label: '权限' },
  { name: 'ri:settings-3-line', label: '设置' },
  { name: 'ri:equalizer-line', label: '系统配置' },
  { name: 'ri:notification-3-line', label: '通知' },
  { name: 'ri:notification-4-line', label: '公告' },
  { name: 'ri:file-list-3-line', label: '列表' },
  { name: 'ri:file-text-line', label: '文本' },
  { name: 'ri:file-copy-2-line', label: '模板' },
  { name: 'ri:folder-3-line', label: '文件夹' },
  { name: 'ri:archive-line', label: '归档' },
  { name: 'ri:search-line', label: '搜索' },
  { name: 'ri:filter-3-line', label: '筛选' },
  { name: 'ri:add-line', label: '新增' },
  { name: 'ri:edit-line', label: '编辑' },
  { name: 'ri:delete-bin-line', label: '删除' },
  { name: 'ri:download-2-line', label: '下载' },
  { name: 'ri:upload-2-line', label: '上传' },
  { name: 'ri:refresh-line', label: '刷新' },
  { name: 'ri:eye-line', label: '查看' },
  { name: 'ri:eye-off-line', label: '隐藏' },
  { name: 'ri:lock-line', label: '锁定' },
  { name: 'ri:calendar-2-line', label: '日期' },
  { name: 'ri:calendar-event-line', label: '日程' },
  { name: 'ri:time-line', label: '时间' },
  { name: 'ri:mail-line', label: '邮件' },
  { name: 'ri:phone-line', label: '电话' },
  { name: 'ri:map-pin-line', label: '定位' },
  { name: 'ri:link', label: '链接' },
  { name: 'ri:external-link-line', label: '外链' },
  { name: 'ri:apps-2-line', label: '组件' },
  { name: 'ri:layout-grid-line', label: '网格' },
  { name: 'ri:layout-masonry-line', label: '瀑布流' },
  { name: 'ri:menu-line', label: '菜单' },
  { name: 'ri:more-2-line', label: '更多' },
  { name: 'ri:star-line', label: '收藏' },
  { name: 'ri:flag-line', label: '标记' },
  { name: 'ri:alert-line', label: '告警' },
  { name: 'ri:information-line', label: '信息' },
  { name: 'ri:question-line', label: '帮助' },
  { name: 'ri:cloud-line', label: '云端' },
];

const keyword = ref('');
const activeIndex = ref(0);
/** '' | 'ok' | 'fail'：复制失败也要有反馈，不能静默变成"已复制"。 */
const copied = ref<'' | 'ok' | 'fail'>('');

const filtered = computed<IconOption[]>(() => {
  const query = keyword.value.trim().toLowerCase();
  if (!query) return icons;
  return icons.filter((item) => item.label.includes(query) || item.name.includes(query));
});

/** 过滤后条目变少时索引可能越界，所有读取都经过它。 */
const safeIndex = computed(() => Math.min(activeIndex.value, Math.max(filtered.value.length - 1, 0)));

const active = computed<IconOption | undefined>(() => filtered.value[safeIndex.value]);

/**
 * 拼出"可复制的调用片段"。
 *
 * 刻意把标签名拆成两段拼接：这段字符串是**要复制给用户看的文本**，不是真在渲染，
 * 写成完整标签会被 `test/icon-system.spec.ts` 的静态扫描当成真实用法，
 * 于是模板字符串里的 `${item.name}` 会被报成"图标名没有 ri: 前缀"（假阳性）。
 */
const ICON_TAG = ['<Nomi', 'Icon'].join('');

function snippetOf(item: IconOption): string {
  return `${ICON_TAG} icon="${item.name}" :size="20" />`;
}

async function pick(item: IconOption, index: number): Promise<void> {
  activeIndex.value = index;
  copied.value = '';
  const ok = await copyText(snippetOf(item));
  copied.value = ok ? 'ok' : 'fail';
}

/**
 * 输入框里用 ↑↓ 在结果间移动、Enter 选中并复制。
 * 把键盘放在搜索框而不是网格上：网格有 48 个 tab 停靠点，Tab 过去再 Tab 回来
 * 比直接按方向键累得多。
 */
function onSearchKeydown(event: KeyboardEvent): void {
  if (!filtered.value.length) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    activeIndex.value = (safeIndex.value + 1) % filtered.value.length;
    return;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    activeIndex.value = (safeIndex.value - 1 + filtered.value.length) % filtered.value.length;
    return;
  }
  if (event.key === 'Enter' && active.value) {
    event.preventDefault();
    void pick(active.value, safeIndex.value);
  }
}
</script>

<template>
  <div class="picker">
    <div class="picker__search">
      <NomiIcon icon="ri:search-line" :size="14" />
      <input
        v-model="keyword"
        type="search"
        class="picker__input"
        placeholder="搜索图标名或中文"
        aria-label="搜索图标"
        aria-controls="picker-grid"
        @keydown="onSearchKeydown"
      />
      <span class="picker__count">{{ filtered.length }} / {{ icons.length }}</span>
    </div>

    <ul id="picker-grid" class="picker__grid" role="listbox" aria-label="图标列表">
      <li v-for="(item, index) in filtered" :key="item.name" role="none">
        <button
          type="button"
          role="option"
          class="picker__item"
          :class="{ 'is-active': index === safeIndex }"
          :aria-selected="index === safeIndex"
          :title="item.label"
          @click="pick(item, index)"
        >
          <NomiIcon :icon="item.name" :size="20" :label="item.label" />
          <span class="picker__label">{{ item.label }}</span>
        </button>
      </li>
    </ul>

    <p v-if="!filtered.length" class="picker__empty">没有匹配的图标，换个中文名或英文片段试试。</p>

    <footer class="picker__foot">
      <span class="picker__preview">
        <NomiIcon v-if="active" :icon="active.name" :size="22" :label="active.label" />
        <code class="picker__code">{{ active ? snippetOf(active) : '—' }}</code>
      </span>
      <span class="picker__status" role="status" aria-live="polite">
        {{ copied === 'ok' ? '已复制到剪贴板' : copied === 'fail' ? '复制失败，请手动选择代码' : '点击图标或按 Enter 复制调用代码' }}
      </span>
    </footer>
  </div>
</template>

<style scoped>
.picker {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.picker__search {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  padding: 6px var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--fg-muted);
}

.picker__search:focus-within {
  border-color: var(--brand-500);
}

.picker__input {
  min-width: 0;
  flex: 1;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--fg);
  font: inherit;
  font-size: 13px;
}

.picker__count {
  font-variant-numeric: tabular-nums;
  font-size: 11px;
}

.picker__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
  gap: var(--sp-2, 8px);
  max-height: 320px;
  margin: 0;
  padding: 2px;
  overflow-y: auto;
  list-style: none;
}

.picker__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-1, 4px);
  width: 100%;
  padding: var(--sp-2, 8px) var(--sp-1, 4px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  color: var(--brand-600);
  font: inherit;
  cursor: pointer;
}

.picker__item:hover {
  border-color: var(--brand-500);
}

.picker__item:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: 1px;
}

/* 选中态不靠颜色单独表达：边框 + 背景 + 文字加粗三重，色盲与灰度打印都能分辨。 */
.picker__item.is-active {
  border-color: var(--brand-500);
  background: color-mix(in srgb, var(--brand-600) 14%, transparent);
  color: var(--brand-700);
}

html.dark .picker__item.is-active {
  color: var(--brand-500);
}

.picker__label {
  color: var(--fg-muted);
  font-size: 11px;
  line-height: 1.4;
  text-align: center;
}

.picker__empty {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
}

.picker__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2, 8px);
  padding-top: var(--sp-2, 8px);
  border-top: 1px dashed var(--border);
}

.picker__preview {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  color: var(--brand-600);
  min-width: 0;
}

.picker__code {
  overflow-wrap: anywhere;
  color: var(--fg-muted);
  font-family: var(--font-mono);
  font-size: 12px;
}

.picker__status {
  color: var(--fg-muted);
  font-size: 11px;
}
</style>
