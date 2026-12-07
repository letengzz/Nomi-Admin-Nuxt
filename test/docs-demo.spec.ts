/**
 * 首个组件端到端跑通（A5 的"实跑"那一半）。
 *
 * 前面的 docs-registry.spec.ts 只能证明"磁盘与 registry 对得上"，证不了
 * **渲染链路真的通**：glob 能不能解析、?raw 拿到的是不是同一个文件、
 * 切到"代码"页显示的是不是源文件原文。这三件事任何一件断了，静态断言全绿也没用。
 *
 * 所以这里真挂载一次 `DocsDemo`（组件 → demo 源文件 → 预览 → 代码块 全链）：
 *   ① 预览里必须出现 NomiIcon 渲染出来的图标（不是空壳）
 *   ② 代码块的每一行拼起来必须**逐字等于** app/docs/demos/icon/01-basic.vue
 *   ③ 展开/折叠后行数回到文件真实行数（折叠不能吞内容）
 *
 * 用 happy-dom 而不是 Nuxt 环境：这条测试要的是"链路通"，不是"SSR 正确"；
 * Nuxt 环境在 macOS 13 上会撞 sass-embedded 基线，那会把一条新测试变成假回归。
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { describe, expect, it } from 'vitest';
import DocsDemo from '../app/components/docs/DocsDemo.vue';
import { ALL_DOCS } from '../app/docs/registry';

/**
 * `NomiIcon` 内部渲染的是 @nuxt/icon 的 `<Icon>`，它靠 Nuxt 自动导入注册。
 * happy-dom 里没有这层注册，于是给它一个同契约的替身：只认 name/size，
 * 渲染成可断言的标签 —— 这样断言的是"数据流到了图标组件"，而不是图标像素。
 */
const IconStub = defineComponent({
  name: 'Icon',
  props: {
    name: { type: String, default: '' },
    size: { type: [Number, String], default: 20 },
  },
  template: '<i class="stub-icon" :data-icon="name" :data-size="size" />',
});

const iconDoc = ALL_DOCS.find((doc) => doc.id === 'icon');
const basicDemo = iconDoc?.demos[0];
const demoPath = basicDemo ? `app/docs/demos/${basicDemo.file}` : '';
const demoText = readFileSync(join(process.cwd(), demoPath), 'utf8');

/**
 * 等动态 import（glob loader）落地。
 *
 * 判据必须包含「加载中提示消失」：loading 态里 DocsDemo 自己也会渲染一个
 * NomiIcon（转圈），只数 `.stub-icon` 会把它当成"demo 已经渲染好了"，
 * 于是断言拿到 1 个图标就提前通过/失败 —— 这条测试第一版就是栽在这上面。
 *
 * 等待方式在 2026-12-06 改过一次：原来是「20 次 flushPromises + setTimeout(0)」，
 * 数的**轮次**而不是时间。单跑这条测试够用，跑全量时会红 —— demo 的组件与 `?raw`
 * 两次动态 import 要排队穿过 Vite 的 transform 队列，20 个空 tick 在加载完成前
 * 就用光了，于是断言拿到 loading 态（页面里只有一个转圈图标），报 "expected 1 to be 4"。
 * 改成真实时间截止（2.5s）+ 10ms 轮询：判据一字未动，只是"等多久"从数次数换成看时间。
 */
async function settle(wrapper: VueWrapper): Promise<void> {
  const deadline = Date.now() + 2500;
  while (Date.now() < deadline) {
    if (!wrapper.find('.demo__hint').exists() && wrapper.find('.demo__stage .stub-icon').exists()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
    await flushPromises();
  }
}

describe('组件中心 · NomiIcon 端到端', () => {
  it('registry → demo 文件 → 预览 → 代码块，四段都通且同源', async () => {
    expect(basicDemo, 'registry 里应有 icon 的 01-basic demo').toBeDefined();

    const wrapper = mount(DocsDemo, {
      props: { demo: basicDemo! },
      // 两层都要给：`Icon` 是模板里写的名字，`NuxtIcon` 是 Nuxt 组件转译后
      // 实际解析到的组件名 —— 只 stub 前者的话，真 NuxtIcon 仍会被挂载并在
      // setup 里抛 NUXT_E1001（没有 Nuxt 应用上下文）。
      global: { stubs: { Icon: IconStub, NuxtIcon: IconStub } },
    });

    await settle(wrapper);

    // ① 预览：4 个真实图标渲染出来了，且名字来自 demo 源文件里的数组。
    const icons = wrapper.findAll('.demo__stage .stub-icon');
    expect(icons.length, '预览必须是真渲染，不是空壳').toBe(4);
    expect(icons.map((icon) => icon.attributes('data-icon'))).toEqual([
      'ri:home-4-line',
      'ri:user-3-line',
      'ri:settings-3-line',
      'ri:notification-3-line',
    ]);
    expect(wrapper.find('.demo__hint').exists(), '加载中/找不到的提示不应残留').toBe(false);

    // ② 代码：切到"代码"页。该 demo 55 行 > 默认 20 行阈值，所以先断言
    //    "长 demo 默认收起"真的生效（A.4 的取舍，缺了它单个 demo 会铺满整屏）。
    const codeTab = wrapper.findAll('.demo__tab').find((tab) => tab.text() === '代码');
    expect(codeTab, '代码页签应存在').toBeDefined();
    await codeTab!.trigger('click');
    await flushPromises();

    const toggle = wrapper.find('.code__toggle');
    expect(toggle.exists(), '超过 maxLines 时应出现展开按钮').toBe(true);
    expect(wrapper.element.querySelectorAll('.code__lines li').length).toBe(20);
    expect(toggle.attributes('aria-expanded')).toBe('false');

    await toggle.trigger('click');
    await flushPromises();
    expect(toggle.attributes('aria-expanded')).toBe('true');

    // 用 DOM 的 textContent 而不是 VTU 的 text()：后者会 trim，缩进一丢就不再"逐字"。
    const lines = Array.from(wrapper.element.querySelectorAll('.code__lines li code')).map(
      (node) => node.textContent ?? '',
    );
    const expected = demoText.replace(/\n$/, '');

    expect(lines.join('\n')).toBe(expected);
    expect(lines.length).toBe(expected.split('\n').length);

    // ③ 切回预览仍然正常（装载状态没有在切页签时被清空）。
    const previewTab = wrapper.findAll('.demo__tab').find((tab) => tab.text() === '预览');
    await previewTab!.trigger('click');
    await flushPromises();
    expect(wrapper.findAll('.demo__stage .stub-icon').length).toBe(4);

    wrapper.unmount();
  });
});
