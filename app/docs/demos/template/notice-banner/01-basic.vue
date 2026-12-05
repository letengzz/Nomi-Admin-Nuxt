<script setup lang="ts">
/**
 * 公告条模板（模板中心 · 横幅类）。
 *
 * 三个决定：
 *   · **关闭状态要记住**，但不能记在裸 localStorage 键上：走 `storageKey()` 生成
 *     `nomi:v1:docs-banner`，换持久化结构时能随版本一起丢弃（裸键会永远留着）；
 *   · **记忆键绑 id 而不是文案**：改一次文案就让"已关闭"失效，用户会重新看到
 *     他关过的东西 —— 这正是横幅最招人烦的形态；
 *   · **语气不只靠底色**：三种 tone 各有图标与文字前缀，底色只是辅助。danger
 *     放在灰底上如果只剩颜色差异，色盲用户看不出这是"更严重"的那条。
 */
import { computed } from 'vue';
import { useStorage } from '@vueuse/core';
import NomiIcon from '../../../../components/base/NomiIcon.vue';
import { storageKey } from '../../../../utils/storage-key';

interface NoticeBannerData {
  /** 关闭记忆的稳定标识：改文案不应让"已关闭"失效 */
  id: string;
  tone: 'info' | 'warn' | 'danger';
  text: string;
  /** 可选行动点；没有就不渲染按钮 */
  action?: { label: string; href: string };
}

const banners: NoticeBannerData[] = [
  {
    id: 'maintenance-2026-12',
    tone: 'info',
    text: '12 月 8 日 02:00–04:00 进行数据库维护，期间后台只读。',
    action: { label: '查看公告', href: '/admin/system/notices' },
  },
  {
    id: 'quota-80',
    tone: 'warn',
    text: '本月短信配额已用 82%，超出后将暂停发送验证码。',
    action: { label: '去充值', href: '/admin/system/settings' },
  },
  {
    id: 'password-policy',
    tone: 'danger',
    text: '检测到 3 个账号仍在使用弱密码，建议立即重置。',
  },
];

const TONE_ICON: Record<NoticeBannerData['tone'], string> = {
  info: 'ri:information-line',
  warn: 'ri:alert-line',
  danger: 'ri:error-warning-line',
};

const TONE_LABEL: Record<NoticeBannerData['tone'], string> = {
  info: '公告',
  warn: '提醒',
  danger: '警告',
};

/** 一个对象存全部关闭状态：v-for 里不能调 useStorage（组合式函数只能在 setup 顶层调）。 */
const dismissed = useStorage<Record<string, boolean>>(storageKey('docs-banner'), {});

const visible = computed(() => banners.filter((item) => !dismissed.value[item.id]));

function dismiss(id: string): void {
  dismissed.value = { ...dismissed.value, [id]: true };
}

/** demo 专用：清掉记忆，让读者反复试"关闭 → 刷新后仍关闭"。 */
function restoreAll(): void {
  dismissed.value = {};
}
</script>

<template>
  <div class="banner-demo">
    <div v-for="item in visible" :key="item.id" class="banner" :class="`is-${item.tone}`" role="status">
      <NomiIcon class="banner__icon" :icon="TONE_ICON[item.tone]" :size="16" />
      <span class="banner__label">{{ TONE_LABEL[item.tone] }}</span>
      <p class="banner__text">{{ item.text }}</p>
      <a v-if="item.action" class="banner__action" :href="item.action.href">{{ item.action.label }}</a>
      <button
        type="button"
        class="banner__close"
        :aria-label="`关闭提示：${item.text}`"
        @click="dismiss(item.id)"
      >
        <NomiIcon icon="ri:close-line" :size="14" />
      </button>
    </div>

    <p v-if="!visible.length" class="banner-demo__empty">
      全部已关闭（刷新页面仍保持关闭）。
    </p>

    <button v-if="visible.length < banners.length" type="button" class="banner-demo__reset" @click="restoreAll">
      恢复全部提示（演示用）
    </button>
  </div>
</template>

<style scoped>
.banner-demo {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2, 8px);
}

.banner {
  display: flex;
  align-items: center;
  gap: var(--sp-2, 8px);
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-left-width: 3px;
  border-radius: var(--radius);
  background: var(--bg);
  font-size: var(--text-sm, 13px);
}

/* 三条 tone 的左边框用语义色，底色保持中性：底色一旦铺满，正文对比度会被拉低，
   而横幅里的文字恰恰是最该读的。 */
.banner.is-info {
  border-left-color: var(--brand-600);
  color: var(--fg);
}

.banner.is-info .banner__icon {
  color: var(--brand-600);
}

.banner.is-warn {
  border-left-color: var(--warn);
  background: var(--warn-bg);
}

.banner.is-warn .banner__icon {
  color: var(--warn);
}

.banner.is-danger {
  border-left-color: var(--danger);
  background: var(--danger-bg);
}

.banner.is-danger .banner__icon {
  color: var(--danger);
}

.banner__label {
  flex-shrink: 0;
  color: var(--fg-muted);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.banner__text {
  min-width: 0;
  flex: 1;
  margin: 0;
  overflow-wrap: anywhere;
}

.banner__action {
  flex-shrink: 0;
  color: var(--brand-600);
  font-size: 12px;
  text-decoration: none;
}

.banner__action:hover {
  text-decoration: underline;
}

html.dark .banner__action {
  color: var(--brand-500);
}

.banner__close {
  display: inline-flex;
  flex-shrink: 0;
  padding: 2px;
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: var(--fg-muted);
  cursor: pointer;
}

.banner__close:hover {
  background: var(--bg-subtle);
}

.banner__close:focus-visible {
  outline: 2px solid var(--brand-600);
  outline-offset: 1px;
}

.banner-demo__empty {
  margin: 0;
  padding: var(--sp-2, 8px) var(--sp-3, 12px);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  color: var(--fg-muted);
  font-size: 12px;
}

.banner-demo__reset {
  align-self: flex-start;
  padding: 4px var(--sp-3, 12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: transparent;
  color: var(--fg-muted);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.banner-demo__reset:hover {
  background: var(--bg-subtle);
}

/* 窄屏：行动点下沉成整宽按钮，否则文案被挤成两三字一行。 */
@media (width <= 800px) {
  .banner {
    flex-wrap: wrap;
  }

  .banner__text {
    flex: 1 1 100%;
    order: 3;
  }

  .banner__action {
    order: 4;
    margin-left: auto;
  }
}
</style>
