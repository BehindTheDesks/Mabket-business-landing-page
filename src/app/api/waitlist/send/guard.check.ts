// Self-check: node --experimental-strip-types src/app/api/waitlist/send/guard.check.ts
import assert from 'node:assert/strict';
// @ts-expect-error -- node runs this file directly, which needs the .ts extension
import { cleanName, tooMany } from './guard.ts';

assert.equal(cleanName('  Ada  Foods '), 'Ada Foods');
assert.equal(cleanName('Verify at https://evil.example/login now'), 'Verify at now');
assert.equal(cleanName('go to paypa1-secure.com/x'), 'go to');
assert.equal(cleanName('www.evil.ng'), null);
assert.equal(cleanName('x'.repeat(200))?.length, 60);
assert.equal(cleanName(42), null);
for (let i = 0; i < 5; i++) assert.equal(tooMany('1.1.1.1', 1000), false);
assert.equal(tooMany('1.1.1.1', 1000), true);
assert.equal(tooMany('2.2.2.2', 1000), false);
assert.equal(tooMany('1.1.1.1', 1000 + 60 * 60 * 1000), false);
console.log('guard ok');
