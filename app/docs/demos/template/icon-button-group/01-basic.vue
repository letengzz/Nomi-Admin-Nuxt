<script setup lang="ts">
/**
 * 图标按钮组模板（模板中心 · 图标类）。
 *
 * 组的是「一排同一层级的动作」，不是「一个按钮里塞多个图标」：
 *   · 每个动作都用 `NomiIconButton`（tooltip + 焦点环 + 尺寸），键盘 Tab 顺序、
 *     读屏名称、暗色都跟顶栏按钮完全一致；另写一套 `<button><NomiIcon/></button>`
 *     会让"同一个动作"出现两种交互与两种焦点样式；
 *   · 分组用 `role="group"` + `aria-label` 表达，中间那根竖线只是**第二通道**
 *     （视觉分隔），读屏用户靠 aria-label 知道"这是导出组"；
 *   · 只做**瞬时动作**，不做"互斥切换组"：`NomiIconButton` 的 `active` 目前只是
 *     视觉态，没有 `aria-pressed`，做成切换组会让读屏用户完全看不出当前档位。
 *     要切换组请先给组件补 aria-pressed，再回来复制这一块（见页面「别用」一节）。
 */
import { computed, ref } from 'vue';
import NomiIconButton from '../../../../components/layout/NomiIconButton.vue';

interface IconAction {
  /** 稳定 id：埋点与 v-for key 都用它，不用图标名 */
  id: string;
  /** 必须是真实存在的 ri:* 名字 */
  icon: string;
  /** 动作名：同时是 tooltip 与 aria-label，**不能为空** */
  label: string;
}

/** 数据组：同一层级的"看/导出"动作。 */
const dataActions: IconAction[] = [
  { id: 'refresh', icon: 'ri:refresh-line', label: '刷新' },
  { id: 'download', icon: 'ri:download-2-line', label: '导出' },
  { id: 'copy', icon: 'ri:file-copy-2-line', label: '复制链接' },
];

/** 编辑组：会改数据的动作，与查看类分开，避免误点。 */
const editActions: IconAction[] = [
  { id: 'add', icon: 'ri:add-line', label: '新增' },
  { id: 'edit', icon: 'ri:edit-line', label: '编辑所选' },
  { id: 'save', icon: 'ri:save-line', label: '保存草稿' },
];

/** 当前动作反馈：另一种"状态"只靠 aria-live 播报，不用 toast 抢焦点。 */
const note = ref('还没有操作');

const statusText = computed(() => note.value);

function run(action: IconAction): void {
  note.value = `已执行：${action.label}`;
}
</script>

<template>
  <div class="group">
    <div class="group__bar" role="toolbar" aria-label="列表工具栏">
      <div class="group__seg" role="group" aria-label="查看与导出">
        <NomiIconButton
          v-for="action in dataActions"
          :key="action.id"
          :icon="action.icon"
          :label="action.label"
          @click="run(action)"
        />
      </div>

      <span class="group__divider" aria-hidden="true" />

      <div class="group__seg" role="group" aria-label="编辑">
        <NomiIconButton
          v-for="action in editActions"
          :key="action.id"
          :icon="action.icon"
          :label="action.label"
          @click="run(action)"
        />
      </div>

      <!-- 危险动作单独一组、贴在最右：分组本身就是"离手远一点"的提示。
           这里不给按钮刷红：NomiIconButton 的颜色是它自己的契约，
           在模板里用 :deep 改别人内部样式，下次组件改版就断。 -->
      <div class="group__seg group__seg--end" role="group" aria-label="危险操作">
        <NomiIconButton
          icon="ri:delete-bin-line"
          label="删除所选（不可撤销）"
          @click="run({ id: 'delete', icon: 'ri:delete-bin-line', label: '删除所选' })"
        />
      </div>
    </div>

    <p class="group__status" role="status" aria-live="polite">{{ statusText }}</p>
  </div>
</template>

<style scoped>
.group {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3, 12px);
}

.group__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-1, 4px);
  padding: var(--sp-1, 4px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--bg);
  width: fit-content;
  max-width: 100%;
}

.group__seg {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

/* 靠右的那组把剩余空间吃掉：危险动作永远在最右，位置稳定才敢闭眼点。 */
.group__seg--end {
  margin-left: auto;
}

.group__divider {
  width: 1px;
  height: 20px;
  margin: 0 var(--sp-1, 4px);
  background: var(--border);
}

.group__status {
  margin: 0;
  color: var(--fg-muted);
  font-size: 12px;
  line-height: 1.6;
}

/* ≤800：工具条变成两行，分隔线改横向，避免 8 个 34px 按钮挤成一条看不清的线。 */
@media (max-width: 800px) {
  .group__bar {
    width: 100%;
    row-gap: var(--sp-2, 8px);
  }

  .group__divider {
    display: none;
  }

  .group__seg--end {
    margin-left: 0;
    padding-top: var(--sp-2, 8px);
    border-top: 1px dashed var(--border);
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
