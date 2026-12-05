import test from 'node:test';
import assert from 'node:assert/strict';
import { signToken, verifyToken } from '../src/utils/jwt.js';
import { authorize } from '../src/middleware/auth.js';
import { stripMongoOperators } from '../src/middleware/sanitize.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { ApiError } from '../src/utils/ApiError.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('signToken and verifyToken preserve user id and role', () => {
  const token = signToken({ _id: '507f1f77bcf86cd799439011', role: 'host' });
  const decoded = verifyToken(token);
  assert.equal(decoded.sub, '507f1f77bcf86cd799439011');
  assert.equal(decoded.role, 'host');
});

test('authorize restricts guest users from host-only routes with 403', () => {
  const guard = authorize('host');
  let capturedErr = null;
  guard({ user: { role: 'guest' } }, {}, (err) => {
    capturedErr = err;
  });
  assert.ok(capturedErr);
  assert.equal(capturedErr.statusCode, 403);
});

test('stripMongoOperators removes $ and dotted keys recursively', () => {
  const malicious = {
    email: { $gt: '' },
    nested: { 'user.role': 'host', safe: 'ok' },
    arr: [{ $where: '1==1', title: 'Villa' }],
  };
  const cleaned = stripMongoOperators(malicious);
  assert.deepEqual(cleaned, {
    email: {},
    nested: { safe: 'ok' },
    arr: [{ title: 'Villa' }],
  });
});

test('errorHandler formats ApiError, CastError, and duplicate key 11000', () => {
  const res1 = createMockRes();
  errorHandler(new ApiError(404, 'Property not found'), {}, res1, () => {});
  assert.equal(res1.statusCode, 404);
  assert.equal(res1.body.success, false);
  assert.equal(res1.body.message, 'Property not found');

  const res2 = createMockRes();
  errorHandler(
    { name: 'CastError', path: 'id', value: 'bad-id' },
    {},
    res2,
    () => {}
  );
  assert.equal(res2.statusCode, 400);

  const res3 = createMockRes();
  errorHandler({ code: 11000, keyValue: { email: 'a@b.com' } }, {}, res3, () => {});
  assert.equal(res3.statusCode, 409);
});
