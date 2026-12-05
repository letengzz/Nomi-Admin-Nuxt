/**
 * base 组（无业务语义的原子件）。
 *
 * A1 只有一条**契约样例**：它的作用是让「单路由 + `?c=` + 分组渲染」这条链路
 * 有真实数据可走，不是宣布 NomiIcon 已完成收编。A2 已补 2 个 demo（预览与源码
 * 同源），完整的 props 边界用例留到 B 阶段 —— 那时才有反漂移测试来兜住。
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
        desc: { zh: 'icon 为空时的兜底图标；仍为空则整段不渲染', en: 'Fallback when icon is empty; renders nothing if both are empty' },
        type: 'string',
        default: "''",
        since: '0.1.0',
      },
      {
        name: 'size',
        desc: { zh: '字号（px 或 CSS 长度），决定 svg 的 1em 尺寸', en: 'Font size (px or CSS length) driving the svg 1em box' },
        type: 'number | string',
        default: '20',
        since: '0.1.0',
      },
      {
        name: 'label',
        desc: { zh: '无障碍名称；不传按装饰性处理并自动 aria-hidden', en: 'Accessible name; when omitted the icon is decorative and gets aria-hidden' },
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
];
