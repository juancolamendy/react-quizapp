import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { validateContent } from './validateContent.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_PATH = join(__dirname, '..', 'content.json');

// Reads and validates content.json once. Throws loudly on malformed JSON or
// schema violations so the server refuses to start with bad content.
export function loadContent(path = DEFAULT_PATH) {
  let raw;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (err) {
    throw new Error(`Unable to read content file at ${path}: ${err.message}`);
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    throw new Error(`content.json is not valid JSON: ${err.message}`);
  }
  return validateContent(data);
}
