/**
 * 统一响应外壳（server/utils/http.ts）单元测试。
 *
 * 业务码协议是前后端的契约：HTTP 永远 200，`code` 才是结论。
 * 这里锁住的是「协议本身」：常量值、外壳结构、便捷工厂与 ApiError 行为。
 * 这些值一旦变动，前端 app/utils 的续期 / 重登录 / 提示分流会全部错位。
 */
import { describe, expect, it } from 'vitest';
import {
  ApiError,
  assertBusiness,
  BusinessCode,
  envelope,
  fail,
  ok,
} from '../server/utils/http';

describe('BusinessCode 常量', () => {
  it('关键业务码与文档口径一致', () => {
    expect(BusinessCode.SUCCESS).toBe(200);
    expect(BusinessCode.FAIL).toBe(0);
    expect(BusinessCode.NEED_LOGIN).toBe(303);
    expect(BusinessCode.TOKEN_EXPIRED).toBe(409);
    expect(BusinessCode.NO_PERMISSION).toBe(401);
    expect(BusinessCode.NEED_PASSWORD_CHANGE).toBe(428);
  });
});

describe('envelope / ok / fail', () => {
  it('envelope 产出完整外壳并带服务端时间戳', () => {
    const before = Date.now();
    const out = envelope(123, 'msg-x', { a: 1 });
    expect(out).toEqual({ code: 123, msg: 'msg-x', data: { a: 1 }, time: out.time });
    expect(out.time).toBeGreaterThanOrEqual(before);
    expect(out.time).toBeLessThanOrEqual(Date.now());
  });

  it('ok 默认 code=200、msg=ok，data 默认 null', () => {
    expect(ok({ v: 1 })).toEqual(expect.objectContaining({ code: 200, msg: 'ok', data: { v: 1 } }));
    expect(ok().data).toBeNull();
    expect(ok().code).toBe(200);
  });

  it('ok 允许自定义 msg', () => {
    expect(ok(null, '已保存').msg).toBe('已保存');
  });

  it('fail 默认 code=0，可指定业务码', () => {
    expect(fail('参数错误')).toEqual(expect.objectContaining({ code: 0, msg: '参数错误', data: null }));
    expect(fail('无权限', BusinessCode.NO_PERMISSION).code).toBe(401);
    expect(fail('改密', BusinessCode.NEED_PASSWORD_CHANGE).code).toBe(428);
  });
});

describe('ApiError', () => {
  it('携带业务码与固定 name，便于 handler 统一转 fail 包', () => {
    const err = new ApiError('越权', BusinessCode.NO_PERMISSION);
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('ApiError');
    expect(err.code).toBe(401);
    expect(err.message).toBe('越权');
  });

  it('未指定业务码时默认 FAIL(0)', () => {
    expect(new ApiError('boom').code).toBe(0);
  });
});

describe('assertBusiness', () => {
  it('条件为真时不抛出', () => {
    expect(() => assertBusiness(1 === 1, '不该抛')).not.toThrow();
  });

  it('条件为假时抛出携带业务码的 ApiError', () => {
    expect(() => assertBusiness(false, '禁止', BusinessCode.NEED_PASSWORD_CHANGE)).toThrowError(ApiError);
    try {
      assertBusiness(false, '禁止', BusinessCode.NEED_PASSWORD_CHANGE);
    } catch (error) {
      expect((error as ApiError).code).toBe(428);
      expect((error as ApiError).message).toBe('禁止');
    }
  });

  it('条件为假且未指定业务码时默认 FAIL(0)', () => {
    try {
      assertBusiness(null, '必失败');
    } catch (error) {
      expect((error as ApiError).code).toBe(0);
    }
  });
});
