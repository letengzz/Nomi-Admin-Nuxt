<script setup lang="ts">
/**
 * 字段说明气泡：放进 Element Plus 的表单行。
 *
 * 关键是它落在 `#label` 插槽里与文字同排，而不是让 ElFormItem 的 label 变成
 * 一个 flex 容器 —— 后者会把所有字段的标签高度一起改掉，等于用一处说明
 * 改了整张表单的节奏。
 */
import { reactive } from 'vue';
import { ElForm, ElFormItem, ElInput } from 'element-plus';
import NomiFieldTip from '../../../components/layout/NomiFieldTip.vue';

const form = reactive({ username: '', nickname: '' });
</script>

<template>
  <ElForm :model="form" label-width="96px" class="tip-form">
    <ElFormItem prop="username">
      <template #label>
        <span class="tip-form__label">用户名</span>
        <NomiFieldTip content="4–20 位字母或数字，登录时使用" />
      </template>
      <ElInput v-model="form.username" placeholder="请输入用户名" />
    </ElFormItem>

    <ElFormItem prop="nickname">
      <template #label>
        <span class="tip-form__label">昵称</span>
        <NomiFieldTip content="展示在通知与评论里，可随时修改" />
      </template>
      <ElInput v-model="form.nickname" placeholder="请输入昵称" />
    </ElFormItem>
  </ElForm>
</template>

<style scoped>
.tip-form {
  max-width: 460px;
}

.tip-form__label {
  margin-right: 4px;
}
</style>
