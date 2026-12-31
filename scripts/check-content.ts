/** Fails while any copy still needs Prem. Runs before every production build. */
import { copy, type Copy } from '../src/content/copy.ts';

const isCopy = (value: object): value is Copy => 'status' in value && 'text' in value;

function* walk(node: unknown, path: string[] = []): Generator<[string, Copy]> {
  if (typeof node !== 'object' || node === null) return;
  if (isCopy(node)) yield [path.join('.'), node];
  else for (const [key, value] of Object.entries(node)) yield* walk(value, [...path, key]);
}

const items = [...walk(copy)];
const toCheck = items.filter(([, item]) => item.status === 'check');
const required = items.filter(([, item]) => item.status === 'missing' && !item.optional);

if (toCheck.length || required.length) {
  if (toCheck.length) console.error(`\n${toCheck.length} items to check:`);
  for (const [path, item] of toCheck) console.error(`  ${path}: ${item.text}`);
  if (required.length) console.error(`\n${required.length} required items missing:`);
  for (const [path, item] of required) console.error(`  ${path}: ${item.question}`);
  process.exit(1);
}
console.log('All required copy is confirmed.');
