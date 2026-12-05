/**
 * 站点图片资产规则（server/utils/site-assets.ts）单元测试。
 *
 * `isSafeImageName` 是上传落盘的最后一道闸：文件名白名单不含斜杠与点，
 * 天然挡住路径穿越。这里锁住「安全的不变量」—— 任何带分隔符、带扩展名
 * 伪装、带大写绕过企图的名字都必须被拒绝。
 */
import { afterEach, describe, expect, it } from 'vitest';
import {
  getUploadDir,
  IMAGE_MIME,
  isSafeImageName,
  MAX_IMAGE_BYTES,
  SITE_ASSET_PREFIX,
} from '../server/utils/site-assets';

const ENV_KEY = 'NOMI_UPLOAD_DIR';
const savedEnv = process.env[ENV_KEY];

afterEach(() => {
  if (savedEnv === undefined) Reflect.deleteProperty(process.env, ENV_KEY);
  else process.env[ENV_KEY] = savedEnv;
});

describe('isSafeImageName', () => {
  it.each(['logo.png', 'banner-2026.jpg', 'icon_2.jpeg', 'favicon.ico', 'a.webp'])(
    '放行常规白名单名字：%s',
    (name) => {
      expect(isSafeImageName(name)).toBe(true);
    },
  );

  it.each([
    '../etc/passwd.png',
    'a/b.png',
    'a\\b.png',
    '.hidden.png',
    'logo.png.png.bak.png',
    'logo.PNG',
    'logo.svg',
    'logo.gif.exe',
    'logo',
    '',
    'logo .png',
    'logo;.png',
  ])('拒绝危险或越界名字：%s', (name) => {
    expect(isSafeImageName(name)).toBe(false);
  });
});

describe('MIME 与常量', () => {
  it('常见图片扩展名映射齐全，不含会执行的类型', () => {
    expect(IMAGE_MIME.png).toBe('image/png');
    expect(IMAGE_MIME.jpg).toBe('image/jpeg');
    expect(IMAGE_MIME.jpeg).toBe('image/jpeg');
    expect(IMAGE_MIME.gif).toBe('image/gif');
    expect(IMAGE_MIME.webp).toBe('image/webp');
    expect(IMAGE_MIME.ico).toBe('image/x-icon');
    // 名单里不该出现 svg（可携带脚本）与 html。
    for (const mime of Object.values(IMAGE_MIME)) {
      expect(mime).not.toMatch(/svg|html/i);
    }
  });

  it('上传体积上限为 2MB，接口前缀固定', () => {
    expect(MAX_IMAGE_BYTES).toBe(2 * 1024 * 1024);
    expect(SITE_ASSET_PREFIX).toBe('/api/site-assets/');
  });
});

describe('getUploadDir', () => {
  it('未配置环境变量时落在 <cwd>/data/uploads', () => {
    Reflect.deleteProperty(process.env, ENV_KEY);
    expect(getUploadDir()).toContain('data/uploads');
  });

  it('配置 NOMI_UPLOAD_DIR 时使用指定目录', () => {
    process.env[ENV_KEY] = '/tmp/nomi-uploads-test';
    expect(getUploadDir()).toBe('/tmp/nomi-uploads-test');
  });
});
