import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.NODE_ENV = 'test';

const { createApp } = await import('../src/app.js');

async function withServer(fn) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET /api/v1/health returns service status payload', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.status, 'ok');
  });
});

test('GET /api/v1/payments/config exposes safe test-mode flags', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/payments/config`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.provider, 'stripe');
    assert.equal(json.data.mode, 'test');
  });
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  await withServer(async (baseUrl) => {
    const meRes = await fetch(`${baseUrl}/api/v1/auth/me`);
    assert.equal(meRes.status, 401);

    const wishRes = await fetch(`${baseUrl}/api/v1/wishlist`);
    assert.equal(wishRes.status, 401);

    const bookRes = await fetch(`${baseUrl}/api/v1/bookings/me`);
    assert.equal(bookRes.status, 401);
  });
});

test('Validation rejects malformed auth and property payloads with 400', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' }),
    });
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.equal(json.success, false);
  });
});

test('Unknown API routes return structured 404 response', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(res.status, 404);
    const json = await res.json();
    assert.equal(json.success, false);
    assert.match(json.message, /Route not found/);
  });
});
