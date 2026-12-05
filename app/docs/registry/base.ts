/**
 * base 组（无业务语义的原子件）。
 *
 * 2026-12-05 B 阶段收编：这里从 1 条契约样例扩到 3 条 —— 图标、公告表单、
 * 富文本编辑器。「展示只进组件中心」的落地口径是**登记才算存在**：
 * 31 个复用件逐个过 public / internal，internal 也必须有 1 个 demo。
 */
import type { ComponentDoc } from './types';

export const BASE_DOCS: readonly ComponentDoc[] = [
  {
    id: 'icon',
    group: 'base',
    stability: 'public',
    name: { zh: '图标', en: 'Icon' },
    desc: {
      zh: '全项目唯一的图标出口：只传 Iconify 名称（业务图标统一 ri:*），尺寸由 font-size 决定，颜色继承 currentColor。',
      en: 'The single icon entry point: pass an Iconify name (ri:* in this project), size follows font-size, color inherits currentColor.',
    },
    source: 'app/components/base/NomiIcon.vue',
    props: [
      {
        name: 'icon',
        desc: { zh: '图标名，格式 `集合:名称`', en: 'Icon name in `collection:name` form' },
        type: 'string',
        default: "''",
        since: '0.1.0',
      },
      {
        name: 'fallback',
        desc: {
          zh: 'icon 为空时的兜底图标；仍为空则整段不渲染',
          en: 'Fallback when icon is empty; renders nothing if both are empty',
        },
        type: 'string',
        default: "''",
        since: '0.1.0',
      },
      {
        name: 'size',
        desc: {
          zh: '字号（px 或 CSS 长度），决定 svg 的 1em 尺寸',
          en: 'Font size (px or CSS length) driving the svg 1em box',
        },
        type: 'number | string',
        default: '20',
        since: '0.1.0',
      },
      {
        name: 'label',
        desc: {
          zh: '无障碍名称；不传按装饰性处理并自动 aria-hidden',
          en: 'Accessible name; when omitted the icon is decorative and gets aria-hidden',
        },
        type: 'string',
        default: "''",
        since: '0.1.0',
      },
    ],
    // 组件没有 defineEmits —— `@click` 等由 attrs 全量透传（inheritAttrs: false + 手工 bind）。
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '只传 icon，尺寸与颜色全部交给父级。',
          en: 'Pass icon only; size and color come from the parent.',
        },
        file: 'icon/01-basic.vue',
      },
      {
        title: { zh: '尺寸与颜色', en: 'Size & color' },
        desc: {
          zh: 'size 决定 1em 尺寸，颜色继承 currentColor。',
          en: 'size sets the 1em box, color inherits currentColor.',
        },
        file: 'icon/02-size-and-color.vue',
      },
    ],
    deps: ['@nuxt/icon', '@iconify-json/ri（本地图标集，运行时不请求 CDN）'],
    since: '0.1.0',
    keywords: ['图标', 'icon', 'ico', 'svg', 'remix'],
  },
  {
    id: 'notice-form',
    group: 'base',
    stability: 'internal',
    name: { zh: '公告表单', en: 'Notice Form' },
    desc: {
      zh: '公告新增 / 编辑共用一张表单：标题、分类、富文本正文、定时发布、置顶、通知方式与通知范围。传 noticeId 即编辑模式，否则为新增。',
      en: 'One form for creating and editing notices: title, category, rich-text body, scheduled publish, pinning, delivery method and scope. Pass noticeId to edit.',
    },
    source: 'app/components/base/NomiNoticeForm.vue',
    props: [
      {
        name: 'noticeId',
        desc: {
          zh: '公告 id；有值即编辑模式，为空则新增',
          en: 'Notice id; a value switches to edit mode, empty means create',
        },
        type: 'number | null',
        default: '—',
        since: '0.1.0',
      },
    ],
    events: [
      {
        name: 'saved',
        desc: { zh: '保存成功后抛出，参数是公告 id', en: 'Emitted after a successful save with the notice id' },
        payload: 'id: number',
        since: '0.1.0',
      },
    ],
    slots: [
      {
        name: 'actions',
        desc: {
          zh: '底部操作区；表单不内置按钮，提交动作由调用方决定',
          en: 'Footer actions; the form ships no buttons, submitting is the caller’s decision',
        },
        scope: '{ submit: () => Promise<void>; submitting: boolean }',
        since: '0.1.0',
      },
    ],
    expose: [
      {
        name: 'submit',
        desc: { zh: '触发校验并提交；操作区的自定义按钮通常调它', en: 'Validate and submit; custom footer buttons usually call it' },
        type: '() => Promise<void>',
        since: '0.1.0',
      },
    ],
    demos: [
      {
        title: { zh: '新增模式', en: 'Create mode' },
        desc: {
          zh: '不传 noticeId 即新增；部门 / 角色选项在挂载时拉取，失败则留空而不是整块报错。',
          en: 'Without noticeId the form creates; department / role options load on mount and degrade to empty instead of failing.',
        },
        file: 'notice-form/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Form / Input / Select / DatePicker / Switch / Row / Col）',
      'app/components/base/NomiRichEditor.vue',
      'app/services/permission.ts',
    ],
    since: '0.1.0',
    keywords: ['公告', 'notice', '表单', 'form', '新增公告', '编辑公告'],
  },
  {
    id: 'rich-editor',
    group: 'base',
    stability: 'internal',
    name: { zh: '富文本编辑器', en: 'Rich Text Editor' },
    desc: {
      zh: 'wangEditor 5 的薄封装：v-model 进出都是完整 HTML，图片走带鉴权的自有上传接口，正文只存 URL；工具栏裁掉了视频与代码块。',
      en: 'A thin wangEditor 5 wrapper: v-model carries full HTML, images upload through the authenticated endpoint and only URLs are stored; video and code blocks are removed from the toolbar.',
    },
    source: 'app/components/base/NomiRichEditor.vue',
    // 只有 defineModel<string>，没有 defineProps —— 表格留空是如实记录，不是漏写。
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: 'v-model 绑定 HTML 字符串；编辑器实例放在 shallowRef 并在卸载时 destroy，切换页面不残留多个工具栏。',
          en: 'v-model binds an HTML string; the editor lives in a shallowRef and is destroyed on unmount so toolbars never stack up.',
        },
        file: 'rich-editor/01-basic.vue',
      },
    ],
    deps: ['@wangeditor/editor', '@wangeditor/editor-for-vue', 'app/services/permission.ts（图片上传）'],
    since: '0.1.0',
    keywords: ['富文本', '编辑器', 'editor', 'wangeditor', 'html'],
  },
];
