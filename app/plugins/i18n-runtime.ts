/**
 * 把「语言管理」搬进运行时 i18n。
 *
 * 静态 zh/en.json 只做兜底：接口下发的是数据库里启用的语言 + 非空译文，
 * 客户端用「静态快照 + 译文」整体重建消息树。之所以不是简单的
 * `mergeLocaleMessage`，是因为 merge 只能加、不能减：把某条译文清空后，
 * 页面会继续显示上一次的旧文案，回不到内置文案。
 *
 * 六个时机：
 *   · 服务端渲染前 —— 先装好数据库译文再渲染，SSR 出来的 HTML 就是最终文案。
 *     登录 / 注册 / 忘记密码这些页是 SSR 的，少了这一步就会出现「先显示内置
 *     文案、水合后再换成数据库译文」的那一下闪动；
 *   · 客户端水合前 —— 复用服务端随 payload 下发的差量，第一帧与 SSR 一致；
 *   · 每次导航前 —— 按用户偏好纠正 i18n 误判的语言，消除中文闪现；
 *   · onNuxtReady —— 水合完成后再拉一次最新译文（后台刚改过的文案在这里生效）；
 *   · nomi:i18n-updated —— 语言管理保存后派发，译文与切换器同时刷新；
 *   · 每次路由导航后 —— 数据库新增的语言（如 `ja`）没有 URL 前缀，
 *     @nuxtjs/i18n 会把地址栏判回默认语言，这里按用户偏好盖回去。
 */
import { resolveNavigationLocale } from '#shared/utils/i18n';
import {
  applyMessagePayload,
  applyPreferredLocale,
  applyRuntimeFallback,
  applyRuntimeMessages,
  diffRuntimeMessages,
  fetchRuntimeSnapshot,
  localeState,
  messagesState,
  runtimeDefaultLocale,
  runtimeLocale,
  type RuntimeI18nLike,
} from '../composables/useRuntimeI18n';

/** @nuxtjs/i18n 的 switch 钩子载荷；模块没有导出对应类型，这里只声明用到的字段。 */
interface BeforeLocaleSwitchPayload {
  oldLocale: string;
  newLocale: string;
  initialSetup: boolean;
}

export default defineNuxtPlugin(async (nuxtApp) => {
  const i18n = (nuxtApp as unknown as { $i18n?: RuntimeI18nLike }).$i18n;
  if (!i18n) return;

  // useState 只能在同步阶段取到：放进 await 之后再调，靠的是异步上下文透传，
  // 这里先拿引用，下面无论怎么 await 都能安全赋值。
  const locales = localeState();
  const messages = messagesState();

  /**
   * 服务端：渲染之前就把译文装好。
   *
   * 只下发**当前语言**的差量：首帧只看得见当前语言，其它语言由水合后的
   * sync() 补全；而整棵消息树有近十万字符，每页都塞一遍只会拖慢首屏。
   * 接口不通时直接返回 —— 宁可退回内置文案，也不能让整页 500。
   */
  if (import.meta.server) {
    const snapshot = await fetchRuntimeSnapshot();
    if (!snapshot) return;

    if (snapshot.locales.length > 0) locales.value = snapshot.locales;
    applyRuntimeFallback(i18n, locales.value);

    const active = runtimeLocale(i18n);
    const diff = diffRuntimeMessages(i18n, { [active]: snapshot.messages[active] ?? {} });
    messages.value = diff;
    applyMessagePayload(i18n, diff);
    return;
  }

  // 客户端：先把 SSR 下发的差量装上再水合，第一帧就是数据库里的文案。
  // `/admin/**` 是纯 SPA，没有这份 payload，此时 applyMessagePayload 只是建立
  // 内置文案快照，真正的译文由下面的 sync() 拉到。
  applyMessagePayload(i18n, messages.value);

  /** 重新拉清单与译文，并把用户偏好语言重新应用一遍。 */
  const sync = async (): Promise<void> => {
    await applyRuntimeMessages(i18n);
    const user = useUserStore();
    const outcome = applyPreferredLocale(i18n, user.language);
    // 偏好语言被停用或删除：偏好要跟着改，否则下次启动还会去找一个不存在的语言。
    if (outcome === 'fallback') user.setLanguage(runtimeDefaultLocale(i18n));
  };

  /**
   * 导航前就把语言纠正过来，消除「先中文后英文」的闪现。
   *
   * @nuxtjs/i18n 的全局中间件每次导航都会按目标 URL 的前缀重判语言。后台菜单
   * 跳转用的是不带前缀的路径（`navigateTo('/admin/users')`），英文状态下点菜单
   * 会被判回中文、先渲染一帧中文，再靠下面的 afterEach 改回英文；
   * URL 的前缀也会在这一跳里丢掉。
   *
   * 钩子发生在 i18n 落语言之前：把 newLocale 改成用户偏好后，i18n 自己会把
   * 无前缀路径重定向回带前缀版本，整条链路从第一帧就是正确的语言。
   * 首屏跳过，让别人分享的 /en/... 由 URL 自己决定语言。
   */
  nuxtApp.hook('i18n:beforeLocaleSwitch', ((data: BeforeLocaleSwitchPayload) => {
    data.newLocale = resolveNavigationLocale(
      data.newLocale,
      useUserStore().language,
      data.initialSetup,
    );
  }) as never);

  onNuxtReady(() => void sync());
  window.addEventListener('nomi:i18n-updated', () => void sync());

  nuxtApp.$router.afterEach(() => {
    const user = useUserStore();
    const outcome = applyPreferredLocale(i18n, user.language);
    // 导航后才发现在用的语言被停用了：偏好同步回默认语言，避免下次启动再找一遍。
    if (outcome === 'fallback') user.setLanguage(runtimeDefaultLocale(i18n));
  });
});
