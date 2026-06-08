import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../app.js';

const testContent = {
  categories: [
    {
      id: 'agent-fundamentals',
      name: 'Agent Fundamentals',
      description: 'desc a',
      questions: [
        { id: 'af-1', prompt: 'Q1?', options: ['a', 'b'], correctIndex: 1, explanation: 'because b' },
        { id: 'af-2', prompt: 'Q2?', options: ['a', 'b', 'c'], correctIndex: 0, explanation: 'because a' },
      ],
    },
    { id: 'prompt-engineering', name: 'Prompt Engineering', description: 'desc b', questions: [] },
  ],
};

const app = createApp(testContent);

test('GET /api/categories returns categories with questionCount and no questions', async () => {
  const res = await request(app).get('/api/categories');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body));
  const cat = res.body.find((c) => c.id === 'agent-fundamentals');
  assert.equal(cat.name, 'Agent Fundamentals');
  assert.equal(cat.description, 'desc a');
  assert.equal(cat.questionCount, 2);
  assert.equal(cat.questions, undefined, 'categories list must not embed questions');
});

test('GET /api/categories/:id/questions returns questions incl. correctIndex and explanation', async () => {
  const res = await request(app).get('/api/categories/agent-fundamentals/questions');
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 2);
  assert.deepEqual(res.body[0], {
    id: 'af-1',
    prompt: 'Q1?',
    options: ['a', 'b'],
    correctIndex: 1,
    explanation: 'because b',
  });
});

test('GET /api/categories/:id/questions returns 404 with error shape for unknown id', async () => {
  const res = await request(app).get('/api/categories/does-not-exist/questions');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Category not found');
  assert.equal(res.body.id, 'does-not-exist');
  assert.equal(res.body.stack, undefined, 'must not leak a stack trace');
});

test('GET /api/health returns ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('unknown route returns 404 JSON without a stack trace', async () => {
  const res = await request(app).get('/api/nope');
  assert.equal(res.status, 404);
  assert.ok(res.body.error);
  assert.equal(res.body.stack, undefined);
});
