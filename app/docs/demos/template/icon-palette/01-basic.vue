<script setup lang="ts">
/**
 * 图标色板模板（模板中心 · 图标类）。
 *
 * 为什么是一张矩阵而不是一堆色块：图标最容易出的错不是"选错颜色"，而是
 * "同一处行内图标用了 18px、旁边用了 20px，颜色又各自写死"。矩阵把
 * **语义色 × 尺寸档位** 摆成一张表，谁跑偏一眼就能看出。
 *
 * 三条约束：
 *   · 只给语义变量名（`var(--danger)`），不给十六进制 —— 写死色值在换主题色
 *     和切暗色时都不会跟随，而且没人会在半年后记得"那个红是 #dc2626"；
 *   · 尺寸只取 B.5 的四个档位（14~16 行内 / 19~20 基准 / ≥24 空态），
 *     不开放任意 px —— 任意 px 是"图标看起来大小不一"的唯一来源；
 *   · 复制的是**粘进 scoped 样式的一行**，不是 inline style：inline style
 *     在暗色与主题切换里优先级最高，最难覆写。
 *
 * 项目现状：没有 `text-danger` 这类语义 utility（`uno.config.ts` 的 theme 只有
 * 品牌色阶），所以语义色的表达就是 CSS 变量。要做 utility 应该去补 uno theme，
 * 而不是在页面里手写一堆内联色值。
 */
import { computed, ref } from 'vue';
import NomiIcon from '../../../../components/base/NomiIcon.vue';
import { copyText } from '../../../../utils/clipboard';

interface PaletteTone {
  /** 语义变量名，复制出去的就是它 */
  token: string;
  /** 中文语义名 */
  label: string;
  /** 什么时候用：一句话，避免"看着好看就用" */
  usage: string;
}

const tones: PaletteTone[] = [
  { token: '--brand-600', label: '品牌', usage: '主操作、当前选中、正向状态' },
  { token: '--danger', label: '危险', usage: '删除、不可撤销、校验失败' },
  { token: '--warn', label: '警告', usage: '待处理、配额接近上限' },
  { token: '--info', label: '信息', usage: '中性提示、辅助说明、归档态' },
  { token: '--fg-muted', label: '次要', usage: '装饰性图标、不可用态占位' },
];

/** B.5 的四个档位：label 直接写在表头，粘走的人不用再翻文档。 */
const sizes = [
  { size: 14, label: '行内' },
  { size: 16, label: '行内偏大' },
  { size: 20, label: '基准' },
  { size: 24, label: '空态 / 引导' },
];

/** 统一用同一个字形做对照：换字形会让"粗细看起来不同"混进尺寸判断。 */
const SAMPLE_ICON = 'ri:checkbox-circle-line';

const copied = ref('');
const status = computed(() =>
  copied.value ? `已复制 ${copied.value}` : '点任意格子复制对应的一行样式',
);

async function copyCell(token: string, size: number): Promise<void> {
  const line = `color: var(${token}); /* 图标尺寸 ${size}px */`;
  const ok = await copyText(line);
  copied.value = ok ? line : '';
}
</script>

<template>
  <div class="palette">
    <!-- 横向滚动必须套在外层：直接给 table 写 display:block 会让 thead 与 tbody
         各自形成一个匿名表格盒，表头与表体的列宽就对不上了。 -->
    <div class="palette__scroll">
      <table class="palette__table">
        <caption class="palette__caption">
          语义色 × 尺寸档位（同一个字形，只换颜色与大小）
        </caption>
        <thead>
          <tr>
            <th scope="col" class="palette__th">语义</th>
            <th v-for="item in sizes" :key="item.size" scope="col" class="palette__th">
              {{ item.size }}px<i class="palette__sublabel">{{ item.label }}</i>
            </th>
            <th scope="col" class="palette__th">用在哪</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="tone in tones" :key="tone.token">
            <th scope="row" class="palette__row-head">
              <code class="palette__token">{{ tone.token }}</code>
              <span class="palette__label">{{ tone.label }}</span>
            </th>
            <td v-for="item in sizes" :key="item.size">
              <button
                type="button"
                class="palette__cell"
                :aria-label="`复制 ${tone.label}色 ${item.size}px 的样式`"
                @click="copyCell(tone.token, item.size)"
              >
                <NomiIcon :icon="SAMPLE_ICON" :size="item.size" :style="{ color: `var(${tone.token})` }" />
              </button>
            </td>
            <td class="palette__usage">{{ tone.usage }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="palette__status" role="status" aria-live="polite">{{ status }}</p>
  </div>
</template>

<style scoped>
.palette {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

/* 外层滚动、内层仍是真 table：窄屏下保住四列尺寸的对比价值，比压缩到看不清更有用。 */
.palette__scroll {
  max-width: 100%;
  overflow-x: auto;
}

.palette__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.palette__caption {
  padding-bottom: var(--sp-2, 8px);
  color: var(--fg-muted);
  font-size: 11px;
  text-align: left;
}

.palette__th {
  padding: var(--sp-2, 8px);
  border-bottom: 1px solid var(--border);
  color: var(--fg-muted);
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
}

.palette__sublabel {
  display: block;
  color: var(--fg-muted);
  font-size: 10px;
  font-style: normal;
  opacity: 0.8;
}

.palette__row-head {
  padding: var(--sp-2, 8px);
  border-bottom: 1px solid var(--border);
  text-align: left;
  white-space: nowrap;
}

.palette__token {
  display: block;
  color: var(--fg);
  font-family: var(--font-mono);
  font-size: 11px;
}

.palette__label {
  color: var(--fg-muted);
  font-size: 11px;
  font-weight: 400;
}

.palette__cell {
  display: flex;
  width: 100%;
  min-width: 44px;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius);
  background: transparent;
  cursor: pointer;
}

.palette__cell:hover,
.palette__cell:focus-visible {
  border-color: var(--border);
  background: var(--bg-subtle);
  outline: none;
}

.palette__cell:focus-visible {
  border-color: var(--brand-500);
}

.palette__usage {
  padding: var(--sp-2, 8px);
  border-bottom: 1px solid var(--border);
  color: var(--fg-muted);
  line-height: 1.6;
}

.palette__status {
  margin: 0;
  color: var(--fg-muted);
  font-size: 11px;
  font-family: var(--font-mono);
  overflow-wrap: anywhere;
}

/* ≤800：说明列太挤，下沉成块；尺寸列保留，四档对比仍然成立。 */
@media (max-width: 800px) {
  .palette__usage {
    display: none;
  }

  .palette__status {
    font-family: inherit;
  }
}
</style>
