// Boot-time validation for content.json (SDD §4.1, §9 Always).
// Throws a descriptive Error on the first problem so malformed content fails
// loudly at startup rather than surfacing as broken quizzes later.

const SLUG = /^[a-z0-9-]+$/;

function isNonEmptyString(v) {
  return typeof v === 'string' && v.length > 0;
}

function validateQuestion(q, categoryId) {
  const where = `category "${categoryId}" question "${q?.id ?? '?'}"`;
  if (!isNonEmptyString(q.prompt)) throw new Error(`${where}: prompt must be a non-empty string`);
  if (!Array.isArray(q.options) || q.options.length < 2) {
    throw new Error(`${where}: options must have at least 2 entries`);
  }
  if (
    !Number.isInteger(q.correctIndex) ||
    q.correctIndex < 0 ||
    q.correctIndex >= q.options.length
  ) {
    throw new Error(`${where}: correctIndex must be an integer within options range`);
  }
  if (!isNonEmptyString(q.explanation)) throw new Error(`${where}: explanation must be a non-empty string`);
}

function validateCategory(c) {
  if (!SLUG.test(c.id ?? '')) throw new Error(`category id "${c.id}" must be a lowercase URL-safe slug`);
  if (!isNonEmptyString(c.name)) throw new Error(`category "${c.id}": name is required`);
  if (!isNonEmptyString(c.description)) throw new Error(`category "${c.id}": description is required`);
  if (!Array.isArray(c.questions) || c.questions.length < 5) {
    throw new Error(`category "${c.id}" must have at least 5 questions`);
  }
  const ids = c.questions.map((q) => q.id);
  if (new Set(ids).size !== ids.length) throw new Error(`category "${c.id}" has duplicate question ids`);
  c.questions.forEach((q) => validateQuestion(q, c.id));
}

export function validateContent(data) {
  if (!data || !Array.isArray(data.categories)) {
    throw new Error('content must have a "categories" array');
  }
  if (data.categories.length < 3) throw new Error('content must have at least 3 categories');
  const ids = data.categories.map((c) => c.id);
  if (new Set(ids).size !== ids.length) throw new Error('content has duplicate category ids');
  data.categories.forEach(validateCategory);
  return data;
}
