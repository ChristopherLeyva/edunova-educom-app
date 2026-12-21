import assert from 'node:assert/strict';
import test from 'node:test';
import { Api, ApiError, sessionFrom } from '../services/api.service.ts';
import { client } from '../services/index.ts';

const token = (identity, signature) =>
  `fixture.${Buffer.from(JSON.stringify(identity)).toString('base64url')}.${signature}`;
const credentials = (suffix, fields = {}) => ({
  accessToken: token({ sub: 'guardian', exp: 2000000000, session_id: 'session', device_id: 'device', tenant_id: 'school', ...fields }, suffix),
  refreshToken: `refresh-${suffix}`,
});
const json = (value, status = 200) => new Response(JSON.stringify(status < 400 && !value?.service ? { success: true, data: value } : value), { status });
const gateway = 'https://qa.example.test/api';
const deferred = () => {
  let resolve;
  const promise = new Promise(next => { resolve = next; });
  return { promise, resolve };
};

test('access requests send the national number and do not retry a gateway fallback', async () => {
  const requests = [];
  const api = new Api(gateway, async () => {}, () => {}, async (url, options) => {
    requests.push({ url, options });
    return json({ service: 'gateway', status: 503, correlationId: 'reference' });
  });
  await assert.rejects(client(api).access('12345678', '912345678', 'installation', 'android'),
    error => error instanceof ApiError && error.status === 503 && error.reference === 'reference');
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, gateway + '/v1/mobile/auth/access-requests');
  assert.deepEqual(JSON.parse(requests[0].options.body), {
    'dni': '12345678', phoneNumber: '912345678', deviceId: 'installation', platform: 'android', deviceName: 'Android',
  });
  assert.equal(requests[0].options.headers.Authorization, undefined);
});

test('an unrecognised guardian is not told that a session ended', async () => {
  const api = new Api(gateway, async () => {}, () => {}, async () =>
    json({ success: false, error: { status: 401, error: 'UNAUTHORIZED', message: 'Se requiere una sesión válida' } }, 401));
  await assert.rejects(client(api).access('12345678', '912345678', 'installation', 'android'),
    error => error instanceof ApiError && error.status === 401
      && error.message.includes('DNI y celular') && !error.message.includes('sesión'));
});

test('parallel 401 responses share one refresh and retry with the rotated session', async () => {
  const old = sessionFrom(credentials('old'));
  const next = credentials('next');
  const refresh = deferred();
  let refreshes = 0;
  const api = new Api(gateway, async () => {}, () => assert.fail('unexpected expiry'), async (url, options) => {
    if (url.endsWith('/refresh')) {
      refreshes++;
      assert.deepEqual(JSON.parse(options.body), { refreshToken: old.refreshToken });
      return refresh.promise;
    }
    return options.headers.Authorization === `Bearer ${old.accessToken}` ? json({}, 401) : json([]);
  });
  await api.setSession(old);
  const requests = [api.request('/inbox'), api.request('/history')];
  await new Promise(resolve => setImmediate(resolve));
  refresh.resolve(json(next));
  assert.deepEqual(await Promise.all(requests), [[], []]);
  assert.equal(refreshes, 1);
  assert.equal(api.session.refreshToken, next.refreshToken);
});

test('a delayed refresh cannot replace or expire a newer session', async () => {
  const response = deferred();
  let expired = 0;
  const api = new Api(gateway, async () => {}, () => expired++, () => response.promise);
  await api.setSession(sessionFrom(credentials('old')));
  const attempt = api.refresh();
  await api.setSession(sessionFrom(credentials('new', { session_id: 'second' })));
  response.resolve(json({}, 401));
  await assert.rejects(attempt, { status: 401 });
  assert.equal(api.session.identity.session_id, 'second');
  assert.equal(expired, 0);
});

test('refresh rejects a response for another institution', async () => {
  const api = new Api(gateway, async () => {}, () => assert.fail('unexpected expiry'),
    async () => json(credentials('new', { tenant_id: 'different' })));
  const old = sessionFrom(credentials('old'));
  await api.setSession(old);
  await assert.rejects(api.refresh(), { status: 500 });
  assert.equal(api.session, old);
});

test('the second resource 401 preserves a successfully renewed session', async () => {
  const api = new Api(gateway, async () => {}, () => assert.fail('unexpected expiry'),
    async url => url.endsWith('/refresh') ? json(credentials('next')) : json({}, 401));
  await api.setSession(sessionFrom(credentials('old')));
  await assert.rejects(api.request('/inbox'), { status: 403 });
  assert.equal(api.session.refreshToken, 'refresh-next');
});

test('a current refresh 401 clears credentials and returns to access', async () => {
  const saved = [];
  let expired = 0;
  const api = new Api(gateway, async value => { saved.push(value); }, () => expired++, async () => json({}, 401));
  await api.setSession(sessionFrom(credentials('old')));
  await assert.rejects(api.refresh(), { status: 401 });
  assert.equal(api.session, null);
  assert.equal(saved.at(-1), null);
  assert.equal(expired, 1);
});

test('callbacks from a previous account cannot mutate a new session', async () => {
  const api = new Api(gateway, async () => {}, () => {}, () => assert.fail('stale request sent'));
  await api.setSession(sessionFrom(credentials('old')));
  const previous = client(api, 'guardian');
  await api.setSession(sessionFrom(credentials('new', { sub: 'another-guardian' })));
  await assert.rejects(previous.read('old-notice'), { status: 409 });
});


test('pre-authentication status and entry carry the request proof outside the URL', async () => {
  const calls = [];
  const api = new Api(gateway, async () => {}, () => {}, async (url, options) => {
    calls.push({ url, options });
    return json(url.endsWith('/status') ? { status: 'APPROVED' } : credentials('entry'));
  });
  await client(api).status('request', 'transient-proof');
  await client(api).enter('request', 'transient-proof');
  assert.equal(calls.length, 2);
  for (const call of calls) {
    assert.equal(call.options.headers['X-Mobile-Access-Proof'], 'transient-proof');
    assert.equal(call.options.headers.Authorization, undefined);
    assert.ok(!call.url.includes('transient-proof'));
  }
});

test('versioned responses reject an unwrapped success and retain public validation errors', async () => {
  const raw = new Api(gateway, async () => {}, () => {}, async () =>
    new Response(JSON.stringify({ status: 'PENDING' })));
  await assert.rejects(client(raw).status('request', 'proof'), { status: 502 });
  const invalid = new Api(gateway, async () => {}, () => {}, async () =>
    new Response(JSON.stringify({ success: false, error: { status: 422, fieldErrors: [{ field: 'phoneNumber', message: 'Revise el número' }] } }), { status: 422 }));
  await assert.rejects(client(invalid).status('request', 'proof'), error => error.status === 422 && error.message === 'Revise el número');
});
