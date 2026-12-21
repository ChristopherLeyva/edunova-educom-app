import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('production EAS builds use the production API and omit internal APK profiles', () => {
  const profiles=JSON.parse(readFileSync(new URL('../eas.json',import.meta.url),'utf8')).build;
  assert.deepEqual(Object.keys(profiles), ['production']);
  for(const name of Object.keys(profiles)) {
    const url=new URL(profiles[name].env.EXPO_PUBLIC_API_BASE_URL);
    assert.equal(url.protocol,'https:');
    assert.equal(url.hostname,'api.edunova.example.com');
    assert.equal(url.pathname,'/api');
    assert.equal(url.username,'');assert.equal(url.password,'');
  }
  assert.equal(profiles.production.distribution,'store');
  assert.equal(profiles.production.env.EXPO_PUBLIC_APP_ENV,'production');
  assert.equal(profiles.production.android.buildType,'app-bundle');
});
