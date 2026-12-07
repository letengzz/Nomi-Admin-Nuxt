/**
 * business 组（绑定领域模型、跨页面复用）。
 *
 * 认证页 6 件（`app/components/auth/`）都归在这里：它们绑定 auth 服务、
 * 注册 / 找回密码的校验矩阵与 auth 版式，离开认证场景没有意义。
 * 目录契约要求「internal 也必须登记」，所以它们全部登记、各配 1 个 demo；
 * internal 的含义是「不承诺站外依赖」，不是「可以不写文档」。
 */
import type { ComponentDoc } from './types';

export const BUSINESS_DOCS: readonly ComponentDoc[] = [
  {
    id: 'auth-brand-panel',
    group: 'business',
    stability: 'internal',
    name: { zh: '品牌插画面板', en: 'Auth Brand Panel' },
    desc: {
      zh: '授权页左侧 65vw 品牌区：内联 SVG 插画 + CSS 几何装饰，颜色全部走主色变量，换肤 / 明暗自动跟随；纯视觉件，无表单无请求。',
      en: 'The 65vw brand panel on auth pages: inline SVG art plus CSS geometry, all colored through primary tokens so themes and dark mode follow; purely visual, no form or requests.',
    },
    source: 'app/components/auth/NomiAuthBrandPanel.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '完整版面', en: 'Full panel' },
        desc: {
          zh: '组件本身是 65vw × 100vh；示例用固定高度盒子裁切，只用于看清构图。',
          en: 'The panel is 65vw × 100vh by design; this demo clips it into a fixed-height box so the composition stays visible.',
        },
        file: 'auth-brand-panel/01-basic.vue',
      },
    ],
    deps: ['app/components/layout/NomiLogo.vue', 'app/stores/site.ts', 'i18n：login.leftView.*'],
    since: '0.1.0',
    keywords: ['品牌', '插画', '登录', 'auth', 'brand', '左侧'],
  },
  {
    id: 'auth-top-bar',
    group: 'business',
    stability: 'internal',
    name: { zh: '认证页顶栏', en: 'Auth Top Bar' },
    desc: {
      zh: '授权页右上角工具条：7 个预设主色、语言切换、明暗切换与窄屏 Logo。「偏好先于身份」—— 未登录也能设置，配置存在本地。',
      en: 'The auth-page toolbar: seven preset colors, language and theme switches, and the compact logo. Preferences come before identity and persist locally.',
    },
    source: 'app/components/auth/NomiAuthTopBar.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '组件自身是绝对定位；示例给了一个相对定位的容器，避免它飞到页面顶部。',
          en: 'The bar is absolutely positioned; the demo supplies a relative container so it does not escape to the page top.',
        },
        file: 'auth-top-bar/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Dropdown）',
      'app/stores/setting.ts / site.ts / user.ts',
      'app/utils/theme.ts',
    ],
    since: '0.1.0',
    keywords: ['认证', '顶栏', '主题色', '语言切换', 'auth', 'topbar'],
  },
  {
    id: 'drag-verify',
    group: 'business',
    stability: 'internal',
    name: { zh: '滑块验证', en: 'Drag Verify' },
    desc: {
      zh: 'slide-to-unlock 滑块验证：v-model:value 上报通过状态，拖出容器不失效，监听随卸载清理。纯前端校验只挡误触，不构成安全边界。',
      en: 'A slide-to-unlock widget: v-model:value reports the pass state, dragging outside the track still works, and listeners are cleaned up on unmount. It is anti-mistake UI, not a security boundary.',
    },
    source: 'app/components/auth/NomiDragVerify.vue',
    props: [
      {
        name: 'value',
        desc: { zh: '是否通过；配合 v-model:value 使用', en: 'Whether the check passed; used with v-model:value' },
        type: 'boolean',
        required: true,
        since: '0.1.0',
      },
      {
        name: 'text',
        desc: { zh: '未通过时的轨道文案', en: 'Track label before passing' },
        type: 'string',
        default: '按住滑块拖动',
        since: '0.1.0',
      },
      {
        name: 'successText',
        desc: { zh: '通过后的轨道文案', en: 'Track label after passing' },
        type: 'string',
        default: '验证成功',
        since: '0.1.0',
      },
      {
        name: 'background',
        desc: {
          zh: '轨道底色；默认走 --bg-inset 令牌，暗色不自曝',
          en: 'Track background; defaults to the --bg-inset token so dark mode stays correct',
        },
        type: 'string',
        default: 'var(--bg-inset, #F1F1F4)',
        since: '0.1.0',
      },
      {
        name: 'progressBarBg',
        desc: { zh: '拖动进度条颜色', en: 'Progress bar color' },
        type: 'string',
        default: 'var(--el-color-primary, #5D87FF)',
        since: '0.1.0',
      },
      {
        name: 'completedBg',
        desc: { zh: '通过后的进度条颜色', en: 'Progress color once passed' },
        type: 'string',
        default: '#57D187',
        since: '0.1.0',
      },
      {
        name: 'handlerBg',
        desc: { zh: '滑块底色', en: 'Handler background' },
        type: 'string',
        default: 'var(--bg, #fff)',
        since: '0.1.0',
      },
      {
        name: 'height',
        desc: { zh: '轨道高度（px）', en: 'Track height in px' },
        type: 'number',
        default: '40',
        since: '0.1.0',
      },
    ],
    events: [
      {
        name: 'update:value',
        desc: { zh: '拖动结果变化（v-model:value）', en: 'Pass state changes (v-model:value)' },
        payload: 'value: boolean',
        since: '0.1.0',
      },
      {
        name: 'passCallback',
        desc: { zh: '验证通过时触发一次', en: 'Fires once when the check passes' },
        since: '0.1.0',
      },
    ],
    slots: [],
    expose: [
      {
        name: 'reset',
        desc: { zh: '把滑块复位到初始位置与未通过状态', en: 'Reset the handler and the pass state' },
        type: '() => void',
        since: '0.1.0',
      },
    ],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '拖到最右即通过；示例同时展示 v-model 状态，方便看到复位。',
          en: 'Drag to the far right to pass; the demo shows the bound state so reset is visible.',
        },
        file: 'drag-verify/01-basic.vue',
      },
    ],
    deps: ['@vueuse/core（useEventListener）'],
    since: '0.1.0',
    keywords: ['滑块', '验证', 'drag', 'verify', 'captcha'],
  },
  {
    id: 'forget-password-form',
    group: 'business',
    stability: 'internal',
    name: { zh: '忘记密码表单', en: 'Forget Password Form' },
    desc: {
      zh: '两步找回密码：账号 → 验证码 + 新密码。校验矩阵抽在 utils/forget-password.ts 里可单测，组件只负责翻文案与调接口。',
      en: 'Two-step password recovery: account, then code plus new password. Validation lives in a unit-testable pure module; the component only renders copy and calls the API.',
    },
    source: 'app/components/auth/NomiForgetPasswordForm.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '两步流程', en: 'Two-step flow' },
        desc: {
          zh: '第一步只收集账号；示例在演示环境里不会真的发出验证码请求。',
          en: 'Step one only collects the account; the demo environment does not send real reset codes.',
        },
        file: 'forget-password-form/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Form / Input / Button / Message）',
      'app/services/auth.ts',
      'app/utils/forget-password.ts',
      'app/utils/api.ts（isDemoMode）',
    ],
    since: '0.1.0',
    keywords: ['忘记密码', '找回密码', 'forget', 'password', 'auth'],
  },
  {
    id: 'privacy-policy',
    group: 'business',
    stability: 'internal',
    name: { zh: '隐私政策弹窗', en: 'Privacy Policy Dialog' },
    desc: {
      zh: '注册页的隐私政策弹层：只通过 v-model 暴露开关，同意动作由父级表单决定，不在这里写业务结果。',
      en: 'The privacy dialog on the register page: visibility is a v-model, and the accept action is decided by the parent form.',
    },
    source: 'app/components/auth/NomiPrivacyPolicy.vue',
    // 开关是 defineModel<boolean>，不是显式 defineProps；表格里不列，避免"文档有、源码无"。
    props: [],
    events: [
      {
        name: 'accept',
        desc: { zh: '点击「同意」后触发，同时把 v-model 置回 false', en: 'Fires after clicking agree and also closes the dialog' },
        since: '0.1.0',
      },
    ],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: 'v-model 控制开关；点「同意」会触发 accept 并把开关置回 false。',
          en: 'v-model controls visibility; agreeing emits accept and closes the dialog.',
        },
        file: 'privacy-policy/01-basic.vue',
      },
    ],
    deps: ['element-plus（Dialog / Button）', 'app/utils/register.ts（POLICY_VERSION）'],
    since: '0.1.0',
    keywords: ['隐私政策', '协议', 'privacy', 'dialog', '注册'],
  },
  {
    id: 'register-form',
    group: 'business',
    stability: 'internal',
    name: { zh: '注册表单', en: 'Register Form' },
    desc: {
      zh: '注册表单：4 个字段、7 条规则、密码与确认密码联动、协议勾选与隐私弹窗；回车提交挂在整个表单上，切语言只清校验态。',
      en: 'The sign-up form: four fields, seven rules, password confirmation, terms checkbox and the policy dialog; Enter submits at form level and switching language only clears validation.',
    },
    source: 'app/components/auth/NomiRegisterForm.vue',
    props: [],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: '示例展示完整表单；校验为真实规则，提交不会打到线上接口。',
          en: 'The full form with real validation rules; submitting does not hit production APIs.',
        },
        file: 'register-form/01-basic.vue',
      },
    ],
    deps: [
      'element-plus（Form / Input / Checkbox / Button / Message）',
      'app/components/auth/NomiPrivacyPolicy.vue',
      'app/services/auth.ts',
      'app/utils/register.ts',
    ],
    since: '0.1.0',
    keywords: ['注册', 'register', 'signup', '表单', 'auth'],
  },
];
