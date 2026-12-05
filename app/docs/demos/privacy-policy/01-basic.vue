<script setup lang="ts">
/**
 * 隐私政策弹窗：v-model 开关 + accept 事件。
 *
 * 弹窗自己不写业务结果 —— 点「同意」只发一个 accept，父级表单决定要不要勾选
 * 协议、要不要继续。这样同一个弹窗能被注册页、邀请页、投放页复用。
 */
import { ref } from 'vue';
import { ElButton } from 'element-plus';
import NomiPrivacyPolicy from '../../../components/auth/NomiPrivacyPolicy.vue';

const visible = ref(false);
const acceptedTimes = ref(0);

function onAccept(): void {
  acceptedTimes.value += 1;
}
</script>

<template>
  <div class="policy">
    <ElButton type="primary" @click="visible = true">查看隐私政策</ElButton>
    <span class="policy__state">同意次数：{{ acceptedTimes }}</span>

    <NomiPrivacyPolicy v-model="visible" @accept="onAccept" />
  </div>
</template>

<style scoped>
.policy {
  display: flex;
  align-items: center;
  gap: var(--sp-3, 12px);
}

.policy__state {
  color: var(--fg-muted);
  font-size: 12px;
}
</style>
