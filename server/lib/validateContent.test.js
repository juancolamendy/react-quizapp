import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContent } from './validateContent.js';

// A minimal valid content object factory; tests mutate clones to trigger each failure.
function validContent() {
  const question = (id) => ({
    id,
    prompt: 'A prompt?',
    options: ['a', 'b', 'c'],
    correctIndex: 1,
    explanation: 'Because b.',
  });
  const category = (id, name) => ({
    id,
    name,
    description: 'desc',
    questions: [question(`${id}-1`), question(`${id}-2`), question(`${id}-3`), question(`${id}-4`), question(`${id}-5`)],
  });
  return {
    categories: [
      category('cat-a', 'Cat A'),
      category('cat-b', 'Cat B'),
      category('cat-c', 'Cat C'),
    ],
  };
}

const clone = (o) => JSON.parse(JSON.stringify(o));

test('validateContent returns the data when valid (happy path)', () => {
  const data = validContent();
  assert.equal(validateContent(data), data);
});

test('throws when categories is missing or not an array', () => {
  assert.throws(() => validateContent({}), /categories/);
  assert.throws(() => validateContent({ categories: 'nope' }), /categories/);
});

test('throws when fewer than 3 categories', () => {
  const data = clone(validContent());
  data.categories = data.categories.slice(0, 2);
  assert.throws(() => validateContent(data), /at least 3 categories/);
});

test('throws on duplicate category ids', () => {
  const data = clone(validContent());
  data.categories[1].id = data.categories[0].id;
  assert.throws(() => validateContent(data), /duplicate category id/i);
});

test('throws on non-slug category id', () => {
  const data = clone(validContent());
  data.categories[0].id = 'Not A Slug';
  assert.throws(() => validateContent(data), /slug/i);
});

test('throws when a category is missing name or description', () => {
  const data = clone(validContent());
  delete data.categories[0].name;
  assert.throws(() => validateContent(data), /name/i);
});

test('throws when a category has fewer than 5 questions', () => {
  const data = clone(validContent());
  data.categories[0].questions = data.categories[0].questions.slice(0, 4);
  assert.throws(() => validateContent(data), /at least 5 questions/);
});

test('throws on duplicate question ids within a category', () => {
  const data = clone(validContent());
  data.categories[0].questions[1].id = data.categories[0].questions[0].id;
  assert.throws(() => validateContent(data), /duplicate question id/i);
});

test('throws when a question has an empty prompt', () => {
  const data = clone(validContent());
  data.categories[0].questions[0].prompt = '';
  assert.throws(() => validateContent(data), /prompt/i);
});

test('throws when options has fewer than 2 entries', () => {
  const data = clone(validContent());
  data.categories[0].questions[0].options = ['only one'];
  assert.throws(() => validateContent(data), /options/i);
});

test('throws when correctIndex is out of range', () => {
  const data = clone(validContent());
  data.categories[0].questions[0].correctIndex = 5;
  assert.throws(() => validateContent(data), /correctIndex/);
});

test('throws when correctIndex is negative or non-integer', () => {
  const data = clone(validContent());
  data.categories[0].questions[0].correctIndex = -1;
  assert.throws(() => validateContent(data), /correctIndex/);
  const data2 = clone(validContent());
  data2.categories[0].questions[0].correctIndex = 1.5;
  assert.throws(() => validateContent(data2), /correctIndex/);
});

test('throws when explanation is empty', () => {
  const data = clone(validContent());
  data.categories[0].questions[0].explanation = '';
  assert.throws(() => validateContent(data), /explanation/i);
});
