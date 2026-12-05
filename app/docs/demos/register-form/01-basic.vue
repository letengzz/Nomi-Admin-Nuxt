<script setup lang="ts">
/**
 * 注册表单：完整字段与校验。
 *
 * 校验规则来自 utils/register.ts 的纯函数，示例里敲一遍空表单再提交就能看到
 * 7 条规则的真实文案；提交走的是演示环境的接口，不会污染真实数据。
 */
import NomiRegisterForm from '../../../components/auth/NomiRegisterForm.vue';
</script>

<template>
  <div class="form-box">
    <NomiRegisterForm />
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
