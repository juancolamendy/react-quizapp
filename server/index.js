import { loadContent } from './lib/loadContent.js';
import { createApp } from './app.js';

const PORT = process.env.PORT || 3001;

// Validate content at boot (throws loudly on bad content), then start the API.
const content = loadContent();
const app = createApp(content, { logging: true });

app.listen(PORT, () => {
  const total = content.categories.reduce((n, c) => n + c.questions.length, 0);
  console.log(`Quiz API listening on http://localhost:${PORT}`);
  console.log(`Loaded ${content.categories.length} categories, ${total} questions`);
});
