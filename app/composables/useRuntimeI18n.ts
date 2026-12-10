/**
 * 运行期语言管理（前端侧）。
 *
 * 三件事，全部以「语言管理」里的数据库数据为准，静态 zh/en.json 只做兜底：
 *
 *   ① 清单：`/api/i18n/locales` 返回**启用**的语言，右上角切换器直接用它渲染。
 *      后台启用/停用/新增/删除语言后，事件一响这里就重新拉，两处不会各说一套。
 *   ② 译文：`/api/i18n/messages` 返回所有启用语言的非空译文，用「静态快照 + 译文」
 *      整体重建消息树（不是叠加 merge）。这样才能支持「把某条译文清空 → 回退到
 *      内置文案」，否则清空只会让页面保留上一次的旧值。
 *   ③ 切换：数据库里新增的语言（比如 `ja`）没有在 nuxt.config.ts 的 locales 里
 *      声明，@nuxtjs/i18n 的 setLocale 会直接忽略它。这里绕过路由前缀那一层，
 *      直接设置 composer 的 locale；有 URL 前缀的语言仍会顺带把地址栏切过去。
 *
 * 还有一件容易被忽略的事：**服务端渲染的页面也必须是数据库里的文案**。
 * 登录 / 注册 / 忘记密码这些页是 SSR 的，如果服务端只会用内置 zh/en.json，
 * 浏览器先显示内置文案、水合后再被数据库译文替换，用户看到的就是一次文案闪动。
 * 所以插件在 SSR 阶段先把译文装进本次请求的 i18n 实例，并把「差量」写进 payload，
 * 客户端水合时同步复用它（见 applyMessagePayload 与 fetchRuntimeSnapshot）。
 */
import { computed, isRef, toValue, type Ref } from 'vue';
import { diffMessages, mergeMessages, resolvePreferredLocale } from '#shared/utils/i18n';
import { callApi } from '../utils/api';

/** 与 nuxt.config.ts 的 i18n.defaultLocale 一致；接口读不到时的最后兜底。 */
const DEFAULT_RUNTIME_LOCALE = 'zh';

export interface RuntimeLocale {
  code: string;
  name: string;
  nativeName: string;
  weigh: number;
  isDefault: boolean;
}

interface LocalesPayload {
  defaultLocale: string;
  locales: RuntimeLocale[];
}

interface MessagesPayload {
  messages: Record<string, Record<string, unknown>>;
}

/**
 * 数据库译文：`{ zh: { login: {...} }, en: {...} }`，也就是 vue-i18n 的消息树形状。
 * 可以是全量，也可以是筛掉「与内置文案相同」之后的差量。
 */
export type RuntimeMessages = Record<string, Record<string, unknown>>;

/** 一次请求要用的全部运行期 i18n 数据：启用语言 + 译文。 */
export interface RuntimeSnapshot {
  locales: RuntimeLocale[];
  messages: RuntimeMessages;
}

/**
 * 接口拿不到时的兜底清单。
 *
 * 只用于「数据库没就绪 / 网络抖动」这一小段时间，不参与任何持久化 ——
 * 真正的语言清单永远以接口返回为准，否则又会变成第二处配置。
 */
export const FALLBACK_LOCALES: readonly RuntimeLocale[] = [
  { code: 'zh', name: '简体中文', nativeName: '简体中文', weigh: 100, isDefault: true },
  { code: 'en', name: 'English', nativeName: 'English', weigh: 90, isDefault: false },
];

/** 只声明这里真正用到的成员，避免和 vue-i18n / @nuxtjs/i18n 的泛型签名打架。 */
export interface RuntimeI18nLike {
  locale: string | Ref<string>;
  /** 两个列表在不同版本里可能是数组、ref 或 computed，统一用 readArray 读。 */
  availableLocales?: string[] | Ref<string[]>;
  localeCodes?: readonly string[] | Ref<readonly string[]>;
  defaultLocale?: string | Ref<string>;
  getLocaleMessage: (code: string) => Record<string, unknown>;
  setLocaleMessage: (code: string, message: Record<string, unknown>) => void;
}

/** ref / computed / 普通值都能读成数组，读不出来就当空数组。 */
function readArray(value: unknown): string[] {
  const resolved = toValue(value as never);
  return Array.isArray(resolved) ? ([...resolved] as string[]) : [];
}

/** 同上，读字符串。 */
function readText(value: unknown, fallback: string): string {
  const resolved = toValue(value as never);
  return typeof resolved === 'string' && resolved ? resolved : fallback;
}

/** 默认语言的唯一读取口：切换器与插件都要用，别各写一次 `?? 'zh'`。 */
export function runtimeDefaultLocale(i18n: RuntimeI18nLike): string {
  return readText(i18n.defaultLocale, DEFAULT_RUNTIME_LOCALE);
}

/** 当前语言。SSR 阶段由 URL 前缀决定，客户端由用户偏好 + 路由决定。 */
export function runtimeLocale(i18n: RuntimeI18nLike): string {
  return readText(i18n.locale, runtimeDefaultLocale(i18n));
}

/**
 * 静态语言文件的快照（客户端单例 / 服务端进程内一份）。
 *
 * 必须在第一次写库里的译文**之前**取，之后每次刷新都从它重建 ——
 * 就地改会让快照一起被污染，症状是后台清空某条译文后页面还留着旧文案。
 */
let baseMessages: Record<string, Record<string, unknown>> | null = null;

function cloneMessages(message: Record<string, unknown>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(message ?? {})) as Record<string, unknown>;
}

/**
 * 某个语言的内置文案快照。
 *
 * 懒建立而不是一次性建全：SSR 每次请求都会新起一个 i18n 实例，但模块级变量
 * 是进程内的 —— 第一个请求取到的就是内置 zh/en.json，之后一直复用。
 * 空快照不缓存：说明那一刻模块还没把该语言的内置文案加载进来，
 * 缓存下来会把「内置文案 + 译文」变成「只有译文」，缺的键就印成裸键了。
 */
function baseFor(i18n: RuntimeI18nLike, code: string): Record<string, unknown> {
  baseMessages ??= {};
  const cached = baseMessages[code];
  if (cached) return cached;
  const snapshot = cloneMessages(i18n.getLocaleMessage(code) ?? {});
  if (Object.keys(snapshot).length > 0) baseMessages[code] = snapshot;
  return snapshot;
}

/**
 * 启用语言清单的状态。
 *
 * 服务端渲染前就会填好（随 payload 下发），客户端水合首帧右侧的语言切换器
 * 拿到的就是数据库里的清单，不会先渲染出兜底的两条再换掉。
 */
export function localeState(): Ref<RuntimeLocale[]> {
  return useState<RuntimeLocale[]>('nomi:runtime-locales', () => []);
}

/**
 * 数据库译文的状态（SSR 写、客户端读）。
 *
 * 内容可以是**全量**（客户端自己拉接口时），也可以是相对内置文案的**差量**
 * （服务端算好随 payload 下发时）—— 两者都按「内置文案 + 这份译文」重建，
 * 所以下游只认这一个形状，不必区分来源。
 */
export function messagesState(): Ref<RuntimeMessages> {
  return useState<RuntimeMessages>('nomi:runtime-messages', () => ({}));
}

/** 拉取启用语言清单。失败时保留上一次的值，不清空 —— 清空会让切换器突然消失。 */
export async function loadRuntimeLocales(): Promise<RuntimeLocale[]> {
  const state = localeState();
  try {
    const res = await callApi<LocalesPayload>('/api/i18n/locales');
    if (res.code === 200 && res.data?.locales?.length) {
      state.value = res.data.locales;
      return state.value;
    }
  } catch {
    // 接口不通：沿用旧清单（或下面的兜底），页面照常渲染。
  }
  return state.value;
}

/** 把 composer 的语言切到 `code`；它是 ref 还是普通值是 vue-i18n 版本差异。 */
export function setRuntimeLocale(i18n: RuntimeI18nLike, code: string): void {
  if (!code) return;
  if (isRef(i18n.locale)) {
    if (i18n.locale.value !== code) i18n.locale.value = code;
    return;
  }
  if (i18n.locale !== code) i18n.locale = code;
}

/**
 * 缺译文回退到默认语言。
 *
 * vue-i18n 的 `fallbackLocale` 默认是 false，@nuxtjs/i18n 也不替我们设：
 * 「语言管理」里新增的语言一开始必然只有零星几条译文，没有这条回退，
 * 整个界面印的都是 `auth.language.title` 这种裸键。
 *
 * 这里不放 nuxt.config，是因为默认语言本身就是语言管理里的数据 —— 放在运行时，
 * 后台改了默认语言不用重新构建前端。
 */
export function applyRuntimeFallback(
  i18n: RuntimeI18nLike,
  languages: readonly RuntimeLocale[],
): void {
  const fallback = languages.find((item) => item.isDefault)?.code ?? runtimeDefaultLocale(i18n);
  const target = i18n as unknown as { fallbackLocale?: unknown };
  if (isRef(target.fallbackLocale)) {
    if (target.fallbackLocale.value !== fallback) target.fallbackLocale.value = fallback;
    return;
  }
  target.fallbackLocale = fallback;
}

/**
 * 把一份译文装进 i18n 实例：**内置文案 + 这份译文**整体重建。
 *
 * 为什么是「重建」而不是 `mergeLocaleMessage`：merge 只能加不能减，
 * 语言管理里把某条译文清空后，页面会继续显示上一次的旧文案，回不到内置文案。
 *
 * 入参既可以是全量译文，也可以是相对内置文案的差量 —— 结果是同一个，
 * 所以服务端（差量）与客户端（全量）走同一条路，不会各说一套。
 */
export function applyMessagePayload(i18n: RuntimeI18nLike, payload: RuntimeMessages): void {
  // 兜底：库里可能新增了没在 nuxt.config.ts 声明过的语言，它也要能被装上。
  const codes = new Set<string>([...Object.keys(payload), ...readArray(i18n.availableLocales)]);
  for (const code of codes) {
    const base = baseFor(i18n, code);
    // 既没有内置文案、这份译文里也没有它：没东西可装，别凭空造一棵空消息树。
    if (!(code in payload) && Object.keys(base).length === 0) continue;
    i18n.setLocaleMessage(code, mergeMessages(base, payload[code] ?? {}));
  }
}

/**
 * 算出「数据库译文相对内置文案的差量」。
 *
 * SSR 与客户端水合必须用同一份文案，但又不能把整棵消息树塞进 HTML：
 * 这里拿当前实例里的内置文案做基准（此时还没被改写过），只留下真正不同的叶子。
 */
export function diffRuntimeMessages(
  i18n: RuntimeI18nLike,
  messages: RuntimeMessages,
): RuntimeMessages {
  const diff: RuntimeMessages = {};
  for (const [code, value] of Object.entries(messages)) {
    diff[code] = diffMessages(value, baseFor(i18n, code));
  }
  return diff;
}

/**
 * 拉一次「启用语言 + 全量译文」。
 *
 * 服务端渲染前、客户端水合后都要这一份，所以收敛成一个入口：
 * 两条接口任意一条不通就返回 null，调用方按「沿用上一份 / 内置文案」处理。
 */
export async function fetchRuntimeSnapshot(): Promise<RuntimeSnapshot | null> {
  try {
    const [localesRes, messagesRes] = await Promise.all([
      callApi<LocalesPayload>('/api/i18n/locales'),
      callApi<MessagesPayload>('/api/i18n/messages'),
    ]);
    if (messagesRes.code !== 200) return null;
    const locales = localesRes.code === 200 ? (localesRes.data?.locales ?? []) : [];
    return { locales, messages: messagesRes.data?.messages ?? {} };
  } catch {
    return null;
  }
}

/**
 * 拉译文并重建消息树。
 *
 * 先确保语言清单是最新的：停用的语言不该再被注册（否则切过去会读到过期译文）。
 */
export async function applyRuntimeMessages(i18n: RuntimeI18nLike): Promise<void> {
  const locales = await loadRuntimeLocales();
  applyRuntimeFallback(i18n, locales);

  let payload: MessagesPayload | undefined;
  try {
    const res = await callApi<MessagesPayload>('/api/i18n/messages');
    if (res.code === 200) payload = res.data;
  } catch {
    return;
  }
  if (!payload) return;

  applyMessagePayload(i18n, payload.messages ?? {});
}

/**
 * 按用户偏好修正当前语言。
 *
 * 返回三种结果，调用方据此决定要不要改用户偏好：
 *   · `applied`  —— 已切到该语言；
 *   · `fallback` —— 偏好语言已经不在启用清单里（被停用/删除），需要回落到默认语言；
 *   · `skipped`  —— 清单还没拿到 / 偏好就是默认语言，交给 URL 判定即可。
 *
 * 默认语言不强制：它没有 URL 前缀，@nuxtjs/i18n 自己会选中；
 * 硬设反而会把 `/en/admin` 这种地址在第一帧之后打回中文。
 */
export type PreferredOutcome = 'applied' | 'fallback' | 'skipped';

export function applyPreferredLocale(
  i18n: RuntimeI18nLike,
  preferred: string,
): PreferredOutcome {
  const codes = localeState().value.map((item) => item.code);
  if (codes.length === 0) return 'skipped';
  if (!preferred || !codes.includes(preferred)) return 'fallback';
  const target = resolvePreferredLocale(preferred, codes, runtimeDefaultLocale(i18n));
  if (!target) return 'skipped';
  setRuntimeLocale(i18n, target);
  return 'applied';
}

/**
 * 组件侧入口：拿启用语言清单 + 切换语言。
 *
 * `switchLocale` 只在语言有 URL 前缀（即 nuxt.config.ts 里声明过）时才导航；
 * 数据库新增的语言没有前缀，改 composer 就够了，导航反而会 404。
 */
export function useRuntimeI18n() {
  const i18n = useI18n();
  const user = useUserStore();
  const switchLocalePath = useSwitchLocalePath();
  const router = useRouter();
  const state = localeState();

  const locales = computed(() =>
    state.value.length > 0 ? state.value : FALLBACK_LOCALES,
  );

  async function switchLocale(code: string): Promise<void> {
    if (!code || i18n.locale.value === code) return;
    user.setLanguage(code);
    setRuntimeLocale(i18n as unknown as RuntimeI18nLike, code);

    const codes = readArray((i18n as unknown as RuntimeI18nLike).localeCodes);
    if (!codes.includes(code)) return;
    const path = switchLocalePath(code as never);
    if (path && path !== router.currentRoute.value.fullPath) await navigateTo(path);
  }

  return { locales, switchLocale };
}
