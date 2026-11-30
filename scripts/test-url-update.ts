// Run: npx tsx scripts/test-url-update.ts
import assert from 'node:assert/strict';
import { updateUrls } from './cms-url-update-2026-11';

assert.equal(updateUrls('{"href":"/categories/hinge-cups"}'), '{"href":"/hinge-cups"}');
assert.equal(updateUrls('{"href":"/categories/hinge-cups/25ml-hinge-cup"}'), '{"href":"/hinge-cups/25ml-hinge-cup"}');
assert.equal(updateUrls('{"href":"/categories"}'), '{"href":"/categories"}', 'listing page stays');
assert.equal(updateUrls('{"img":"/images/categories/x.webp"}'), '{"img":"/images/categories/x.webp"}', 'image paths untouched');
assert.equal(updateUrls('{"a":"/about","b":"/aboutus","c":"/contact#form","d":"/contactus?x=1"}'), '{"a":"/about-us","b":"/about-us","c":"/contact-us#form","d":"/contact-us?x=1"}');
assert.equal(updateUrls('{"a":"/about-us","b":"/contact-us","c":"/about/team"}'), '{"a":"/about-us","b":"/contact-us","c":"/about/team"}', 'already new or other paths unchanged');
assert.equal(updateUrls(updateUrls('"/categories/re-series"')), '"/re-series"', 'idempotent');
console.log('updateUrls checks passed');
