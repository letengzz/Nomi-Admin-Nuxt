<script setup lang="ts">
/**
 * 公告表单：新增模式 + 底部自定义操作区。
 *
 * 表单不内置按钮 —— 新增页要「保存并返回」，编辑页要「保存并继续编辑」，
 * 按钮文案与跳转目标都是页面的事。示例用 actions 插槽拿到 submit / submitting，
 * 与 `formRef.value?.submit()` 等价，但不必自己管实例类型。
 */
import { ElButton } from 'element-plus';
import NomiNoticeForm from '../../../components/base/NomiNoticeForm.vue';
</script>

<template>
  <NomiNoticeForm>
    <template #actions="{ submit, submitting }">
      <ElButton type="primary" :loading="submitting" @click="submit">保存公告</ElButton>
    </template>
  </NomiNoticeForm>
</template>
