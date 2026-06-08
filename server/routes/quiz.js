import { Router } from 'express';

// Read-only quiz routes over in-memory content (SDD §5). Content is injected so
// the API has no file-I/O coupling and is trivially testable.
export function createQuizRouter(content) {
  const router = Router();

  // GET /api/categories — list for Home cards; questions omitted to keep it light.
  router.get('/categories', (req, res) => {
    const categories = content.categories.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      questionCount: c.questions.length,
    }));
    res.json(categories);
  });

  // GET /api/categories/:id/questions — full question set for one category.
  router.get('/categories/:id/questions', (req, res) => {
    const category = content.categories.find((c) => c.id === req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found', id: req.params.id });
    }
    res.json(category.questions);
  });

  router.get('/health', (req, res) => res.json({ status: 'ok' }));

  return router;
}
