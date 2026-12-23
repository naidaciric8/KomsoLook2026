import './setup.js';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { server } from '../src/index.js';

let api;

before(async () => {
  if (!server.listening) await once(server, 'listening');
  api = `http://localhost:${server.address().port}/api`;
});

after(() => server.close());

function post(path, body, token) {
  return fetch(api + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` },
    body: JSON.stringify(body ?? {}),
  });
}

test('citizens cannot reset the demo data', async () => {
  assert.equal((await post('/reset')).status, 401);
});

test('a wrong password does not log in', async () => {
  assert.equal((await post('/auth/official', { password: 'wrong' })).status, 401);
});

test('a logged-in official can reset the demo data', async () => {
  const login = await post('/auth/official', { password: 'test-password' });
  const { token } = await login.json();
  assert.equal((await post('/reset', {}, token)).status, 200);
});

test('invalid JSON returns 400', async () => {
  const response = await fetch(`${api}/issues`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ broken',
  });
  assert.equal(response.status, 400);
});

test('supporting is limited to 30 requests per minute', async () => {
  for (let i = 0; i < 30; i++) {
    const response = await post('/issues/issue-8/support', { neighborId: 'neighbor' });
    assert.equal(response.status, 200);
  }
  const blocked = await post('/issues/issue-8/support', { neighborId: 'neighbor' });
  assert.equal(blocked.status, 429);
});