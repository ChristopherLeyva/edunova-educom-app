import test from 'node:test';
import assert from 'node:assert/strict';
import { accessState, requiredText, secureEvidenceUrl, validateAccess, validateEvidence, validatePin } from '../utils/validators.ts';
test('form validators reject malformed access, PIN, text and evidence', () => {
  assert.throws(() => validateAccess('123', '912345678'));
  assert.throws(() => validateAccess('12345678', '812345678'));
  assert.doesNotThrow(() => validateAccess('12345678', '912345678'));
  assert.throws(() => validatePin('1234', '1235'));
  assert.throws(() => validatePin('123'));
  assert.throws(() => requiredText('    ', 20, 'Texto'));
  assert.throws(() => requiredText('long', 3, 'Texto'));
  assert.equal(requiredText(' ok ', 3, 'Texto'), 'ok');
  assert.throws(() => accessState({ requestId: 'request', status: 'UNKNOWN' }));
  assert.equal(accessState({ requestId: 'request', status: 'approved' }).status, 'APPROVED');
  assert.throws(() => validateEvidence({ uri: 'file:///bad.exe', name: 'bad.exe', type: 'application/octet-stream' }));
  for (const url of ['javascript:alert(1)', 'http://example.test', 'https://user:password@example.test', 'invalid']) assert.equal(secureEvidenceUrl(url), false);
  assert.equal(secureEvidenceUrl('https://example.test/evidence.pdf'), true);
});
