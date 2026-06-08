// Thin fetch wrapper — the only module that knows API endpoint URLs (SDD §2.2).
// Throws a typed ApiError so callers can render error states uniformly.

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 == network/transport failure
  }
}

async function request(path) {
  let res;
  try {
    res = await fetch(path);
  } catch (err) {
    throw new ApiError(`Network error: ${err.message}`, 0);
  }
  if (!res.ok) {
    throw new ApiError(`Request to ${path} failed (${res.status})`, res.status);
  }
  return res.json();
}

export const getCategories = () => request('/api/categories');

export const getQuestions = (categoryId) =>
  request(`/api/categories/${encodeURIComponent(categoryId)}/questions`);
