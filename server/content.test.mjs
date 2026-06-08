import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const content = JSON.parse(readFileSync(join(__dirname, 'content.json'), 'utf8'));

// Phase 1 fixture-shape test (SDD §4.1, NFR7): content.json must satisfy the
// content contract every downstream layer trusts.

test('content has at least 3 categories', () => {
  assert.ok(Array.isArray(content.categories), 'categories must be an array');
  assert.ok(content.categories.length >= 3, 'expected >= 3 categories');
});

test('required categories are present', () => {
  const names = content.categories.map((c) => c.name);
  for (const expected of ['Agent Fundamentals', 'Prompt Engineering', 'Model Selection']) {
    assert.ok(names.includes(expected), `missing category: ${expected}`);
  }
});

test('category ids are unique, URL-safe slugs with name + description', () => {
  const ids = content.categories.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length, 'category ids must be unique');
  for (const c of content.categories) {
    assert.match(c.id, /^[a-z0-9-]+$/, `category id not a slug: ${c.id}`);
    assert.ok(c.name && c.description, `category ${c.id} needs name + description`);
  }
});

test('each category has >= 5 well-formed questions', () => {
  for (const c of content.categories) {
    assert.ok(c.questions.length >= 5, `${c.id} needs >= 5 questions`);
    const qIds = c.questions.map((q) => q.id);
    assert.equal(new Set(qIds).size, qIds.length, `${c.id} has duplicate question ids`);
    for (const q of c.questions) {
      assert.ok(typeof q.prompt === 'string' && q.prompt.length > 0, `${q.id} needs a prompt`);
      assert.ok(Array.isArray(q.options) && q.options.length >= 2, `${q.id} needs >= 2 options`);
      assert.ok(
        Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < q.options.length,
        `${q.id} correctIndex out of range`,
      );
      assert.ok(typeof q.explanation === 'string' && q.explanation.length > 0, `${q.id} needs an explanation`);
    }
  }
});
