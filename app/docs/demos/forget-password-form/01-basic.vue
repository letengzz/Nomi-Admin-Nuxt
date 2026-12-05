<script setup lang="ts">
/**
 * 忘记密码：两步流程的第一步。
 *
 * 组件没有 props —— 它绑定的是 auth 服务与 utils/forget-password 的校验矩阵，
 * 页面只负责摆放。示例宽度取授权页表单盒的 440px，方便看真实换行。
 */
import NomiForgetPasswordForm from '../../../components/auth/NomiForgetPasswordForm.vue';
</script>

<template>
  <div class="form-box">
    <NomiForgetPasswordForm />
  </div>
</template>

<style scoped>
.form-box {
  max-width: 440px;
  padding: var(--sp-4, 16px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg, 12px);
  background: var(--bg);
}
</style>
