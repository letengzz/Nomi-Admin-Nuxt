/**
 * layout 组（布局内部件）。
 *
 * 与 base 的区别：这些件的视觉与尺寸依赖布局上下文（内容区宽度、侧栏宽度、
 * 顶栏高度），脱离布局单独展示时「看起来不对」是正常的。所以它们默认
 * `internal` —— 登记、给 1 个 demo、但不承诺 API 稳定。
 *
 * A1 同样只有一条契约样例（NomiSpinner），理由见 base.ts 顶部注释；A2 补了 1 个 demo。
 */
import type { ComponentDoc } from './types';

export const LAYOUT_DOCS: readonly ComponentDoc[] = [
  {
    id: 'spinner',
    group: 'layout',
    stability: 'internal',
    name: { zh: '加载指示器', en: 'Spinner' },
    desc: {
      zh: '品牌双环加载指示器，取色全部走 --el-color-primary，换主题色与暗色自动跟随。',
      en: 'Branded dual-ring spinner; colors come from --el-color-primary so theme and dark mode follow automatically.',
    },
    source: 'app/components/layout/NomiSpinner.vue',
    props: [
      {
        name: 'size',
        desc: { zh: '边长（px）', en: 'Box size in px' },
        type: 'number',
        default: '64',
        since: '0.1.0',
      },
      {
        name: 'label',
        desc: { zh: '下方文案，同时作为 role="status" 的可访问名称', en: 'Caption below, also the accessible name of role="status"' },
        type: 'string',
        default: "''",
        since: '0.1.0',
      },
    ],
    events: [],
    slots: [],
    expose: [],
    demos: [
      {
        title: { zh: '基础用法', en: 'Basic' },
        desc: {
          zh: 'size 控制边长，label 同时是文案与无障碍名称；取色跟随主题色。',
          en: 'size sets the box, label is both caption and accessible name; colors follow the theme.',
        },
        file: 'spinner/01-basic.vue',
      },
    ],
    deps: ['无第三方依赖（内联 SVG + CSS 变量）'],
    since: '0.1.0',
    keywords: ['加载', 'loading', 'spinner', '转圈'],
  },
];
