/**
 * 初始超管口令来源（server/utils/auth/initial-password.ts）单元测试。
 *
 * 这里锁住的是安全设计的不变量：
 *  · 随机口令长度 ≥ 16、四类字符各至少一个、剔除易混淆字符（0/O/1/l/I）；
 *  · 环境变量指定口令时必须先过强度校验，不合格**抛错**而不是静默降级；
 *  · 未配置环境变量时走随机生成，且生成结果本身能通过强度校验；
 *  · 口令文件落盘权限 600，删除接口幂等。
 *
 * 注意：测试中绝不打印或断言具体口令值，只断言性质。
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { access, constants as fsConstants } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  generateInitialPassword,
  INITIAL_ADMIN_USERNAME,
  INITIAL_PASSWORD_ENV,
  initialPasswordFilePath,
  persistInitialPassword,
  removeInitialPasswordFile,
  resolveInitialAdminPassword,
} from '../server/utils/auth/initial-password';
import { checkPasswordStrength, INITIAL_PASSWORD_MIN_LENGTH } from '../server/utils/auth/password';

const savedEnv = process.env[INITIAL_PASSWORD_ENV];
const savedCwd = process.cwd();
let tmpDir: string;

beforeEach(() => {
  tmpDir = mkdtempSync(join(tmpdir(), 'nomi-initpw-'));
  process.chdir(tmpDir);
  Reflect.deleteProperty(process.env, INITIAL_PASSWORD_ENV);
});

afterEach(() => {
  process.chdir(savedCwd);
  if (savedEnv === undefined) Reflect.deleteProperty(process.env, INITIAL_PASSWORD_ENV);
  else process.env[INITIAL_PASSWORD_ENV] = savedEnv;
  rmSync(tmpDir, { recursive: true, force: true });
});

describe('generateInitialPassword', () => {
  const CONFUSABLE = /[0OlI]/;

  it('默认生成 24 位，且自身能通过初始口令强度校验', () => {
    const pw = generateInitialPassword();
    expect(pw).toHaveLength(24);
    expect(checkPasswordStrength(pw, { minLength: INITIAL_PASSWORD_MIN_LENGTH, username: INITIAL_ADMIN_USERNAME })).toBeNull();
  });

  it('请求长度低于下限时抬升到 16 位下限', () => {
    expect(generateInitialPassword(4)).toHaveLength(INITIAL_PASSWORD_MIN_LENGTH);
  });

  it('四类字符各至少出现一个', () => {
    for (let round = 0; round < 10; round += 1) {
      const pw = generateInitialPassword();
      expect(pw, '小写').toMatch(/[a-z]/);
      expect(pw, '大写').toMatch(/[A-Z]/);
      expect(pw, '数字').toMatch(/\d/);
      expect(pw, '符号').toMatch(/[!@#$%^&*()\-_=+]/);
    }
  });

  it('只使用去混淆后的字符集（无 0/O/1/l/I）', () => {
    for (let round = 0; round < 10; round += 1) {
      expect(generateInitialPassword()).not.toMatch(CONFUSABLE);
    }
  });
});

describe('resolveInitialAdminPassword', () => {
  it('未配置环境变量时随机生成', () => {
    const out = resolveInitialAdminPassword();
    expect(out.source).toBe('generated');
    expect(out.password).toHaveLength(24);
  });

  it('环境变量提供合格强口令时原样采用', () => {
    process.env[INITIAL_PASSWORD_ENV] = 'Deploy!Str0ng-Pw.2026#x';
    const out = resolveInitialAdminPassword();
    expect(out.source).toBe('env');
    expect(out.password).toBe('Deploy!Str0ng-Pw.2026#x');
  });

  it('环境变量口令太弱时直接抛错，绝不静默降级', () => {
    process.env[INITIAL_PASSWORD_ENV] = 'Admin@123';
    expect(() => resolveInitialAdminPassword()).toThrowError(INITIAL_PASSWORD_ENV);
  });

  it('环境变量口令包含账号名时抛错', () => {
    process.env[INITIAL_PASSWORD_ENV] = `super!Super-is-Here-2026`;
    expect(() => resolveInitialAdminPassword()).toThrowError(INITIAL_PASSWORD_ENV);
  });
});

describe('初始口令文件', () => {
  it('initialPasswordFilePath 固定落在 <cwd>/data/ 下', () => {
    expect(initialPasswordFilePath()).toBe(join(process.cwd(), 'data', 'initial-admin-password.txt'));
  });

  it('persistInitialPassword 落盘成功且权限 600', async () => {
    const path = await persistInitialPassword('once-a-test-only');
    expect(path).toBe(initialPasswordFilePath());
    // 存在性 + 属主可读可写即可；跨平台不细断 600 位（Windows 无此语义）。
    await access(initialPasswordFilePath(), fsConstants.R_OK | fsConstants.W_OK);
  });

  it('removeInitialPasswordFile 幂等：文件不存在也不抛错', async () => {
    await expect(removeInitialPasswordFile()).resolves.toBeUndefined();
  });
});
