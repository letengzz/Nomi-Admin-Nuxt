/**
 * 图标系统的机器校验。
 *
 * 图标这套东西最容易出两类「静默失败」：
 *   ① 名字拼错或漏写 `ri:` 前缀 —— Iconify 渲染空白，页面不报错；
 *   ② 绕过唯一出口直接 import @iconify —— 主题、尺寸、无障碍全部失效。
 * 两者都只在界面上表现为「少了点什么」，靠人工走查很难拦住，所以钉成单测。
 *
 * 扫描范围包含 server/：菜单图标存在数据库里，迁移映射表也是图标名的来源。
 */
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import ri from '@iconify-json/ri/icons.json';
import { describe, expect, it } from 'vitest';
import { SEED_RULES } from '#shared/constants/seed-data';

// vitest 以项目根目录为工作目录；不用 import.meta.url，happy-dom 下它不是 file: 协议。
const ROOT = process.cwd();
const SCAN_DIRS = ['app', 'shared', 'server'];
const SCAN_EXTS = new Set(['.vue', '.ts', '.mjs']);
const ICON_NAME = /ri:[a-z0-9-]+/g;
const KNOWN_ICONS = new Set(Object.keys(ri.icons));

function collectFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.nuxt' || entry.name === '.output') continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, out);
    else if (SCAN_EXTS.has(extname(full))) out.push(full);
  }
  return out;
}

const files = SCAN_DIRS.flatMap((dir) => {
  try {
    return collectFiles(join(ROOT, dir));
  } catch {
    return [];
  }
});

const sources = files.map((file) => ({
  file,
  path: file.slice(ROOT.length),
  code: readFileSync(file, 'utf8'),
}));

describe('图标系统', () => {
  it('所有 ri:* 图标名都真实存在于 Remix Icon 集合中', () => {
    const missing: string[] = [];

    for (const { path, code } of sources) {
      for (const match of code.matchAll(ICON_NAME)) {
        const name = match[0].slice('ri:'.length);
        if (!KNOWN_ICONS.has(name)) missing.push(`${path}: ${match[0]}`);
      }
    }

    expect(missing).toEqual([]);
  });

  it('NomiIcon 只接受 icon 属性，不再有 name 写法', () => {
    const offenders = sources
      .filter(({ path }) => path.startsWith('/app'))
      .flatMap(({ path, code }) =>
        [...code.matchAll(/<NomiIcon(?:Button)?\b[\s\S]*?\/?>/g)]
          .filter((tag) => /(?:^|\s):?name=/.test(tag[0]))
          .map((tag) => `${path}: ${tag[0].slice(0, 60)}`),
      );

    expect(offenders).toEqual([]);
  });

  it('静态图标名都带形如 ri: 的命名空间前缀', () => {
    const offenders: string[] = [];

    for (const { path, code } of sources) {
      if (!path.startsWith('/app')) continue;
      for (const tag of code.matchAll(/<NomiIcon(?:Button)?\b[\s\S]*?\/?>/g)) {
        // 只看字面量写法：:icon="expr" 由数据层保证，动态值在另一条用例覆盖
        for (const attr of tag[0].matchAll(/(?:^|\s)icon="([^"]*)"/g)) {
          const value = attr[1]?.trim() ?? '';
          if (value && !value.includes(':')) offenders.push(`${path}: ${value}`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('菜单种子里的图标全部合法（数据库初始值就靠它）', () => {
    const invalid = SEED_RULES.filter((rule) => {
      if (!rule.icon) return false;
      if (!rule.icon.startsWith('ri:')) return true;
      return !KNOWN_ICONS.has(rule.icon.slice(3));
    }).map((rule) => `${rule.name}: ${rule.icon}`);

    expect(invalid).toEqual([]);
  });

  it('除 NomiIcon 外，任何文件都不得直接依赖 Iconify 运行时', () => {
    const offenders = sources
      .filter(({ path }) => !path.endsWith('/app/components/base/NomiIcon.vue'))
      .filter(({ code }) => /from\s+['"]@iconify(-json)?\//.test(code))
      .map(({ path }) => path);

    expect(offenders).toEqual([]);
  });
});
