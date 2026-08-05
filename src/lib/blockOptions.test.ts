// Minimal assert-based self-check, run with: npx tsx src/lib/blockOptions.test.ts
import assert from 'node:assert';
import { filterSlashOptions, stripSlashQuery, SLASH_OPTIONS, MD_SHORTCUTS } from './blockOptions';

// filterSlashOptions
assert.strictEqual(filterSlashOptions('').length, SLASH_OPTIONS.length, 'empty query returns all options');
assert.ok(filterSlashOptions('head').every((o) => o.label.toLowerCase().includes('head')), 'query matches label');
assert.ok(filterSlashOptions('todo').some((o) => o.type === 'todo'), 'keyword match finds todo');
assert.strictEqual(filterSlashOptions('zzz-no-match').length, 0, 'no match returns empty');

// stripSlashQuery
assert.strictEqual(stripSlashQuery('/code'), '', 'strips leading slash query');
assert.strictEqual(stripSlashQuery('hello/code'), 'hello', 'strips slash and everything after');
assert.strictEqual(stripSlashQuery('no slash here'), 'no slash here', 'no-op without a slash');

// MD_SHORTCUTS
assert.strictEqual(MD_SHORTCUTS['#'], 'heading1');
assert.strictEqual(MD_SHORTCUTS['[]'], 'todo');

console.log('blockOptions.test.ts: all assertions passed');
