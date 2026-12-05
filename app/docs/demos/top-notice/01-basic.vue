<script setup lang="ts">
/**
 * 顶部公告条：两条置顶公告的轮播。
 *
 * 数据来自 notification store。示例临时写入两条演示公告，离开时还原原数组 ——
 * 否则顶栏铃铛的未读数会被示例数据污染，走查时反而分不清真假。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
import NomiTopNotice from '../../../components/layout/NomiTopNotice.vue';
import { useNotificationStore } from '../../../stores/notification';
import type { NoticeItem } from '../../../types/permission';

const notification = useNotificationStore();
const previous = [...notification.items];
const visible = ref(true);

function demoNotice(id: number, title: string, category: NoticeItem['category']): NoticeItem {
  return {
    id,
    title,
    category,
    content: '',
    publishTime: 0,
    isTop: 1,
    notifyMethod: 'internal',
    notifyScope: 'all',
    scopeIds: [],
    status: 1,
    creatorId: 0,
    creatorName: '演示数据',
    createTime: 0,
    updateTime: 0,
    published: true,
  };
}

onMounted(() => {
  notification.setItems([
    demoNotice(90001, '系统将于本周六 22:00 进行例行维护，请提前保存工作', 'notice'),
    demoNotice(90002, '新版组件中心已上线，31 个复用件全部可查', 'activity'),
  ]);
});

onBeforeUnmount(() => {
  notification.setItems(previous);
});
</script>

<template>
  <div class="banner-demo">
    <NomiTopNotice v-if="visible" @close="visible = false" />
    <div v-else class="banner-demo__closed">
      <span>已关闭（父级收到 close 事件）</span>
      <button type="button" class="banner-demo__again" @click="visible = true">重新显示</button>
    </div>
  </div>
</template>

<style scoped>
.banner-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.banner-demo__closed {
  display: flex;
  align-items: center;
  gap: var(--sp-3, 12px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  color: var(--fg-muted);
  font-size: 12px;
}

.banner-demo__again {
  padding: 2px 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: transparent;
  color: var(--fg);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
</style>
