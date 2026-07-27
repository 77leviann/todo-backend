import 'dotenv/config';

import { readFile } from 'node:fs/promises';

import { getSql } from '../src/db/client.js';

const schemaUrl = new URL('../database/schema.sql', import.meta.url);
const schema = await readFile(schemaUrl, 'utf8');
const statements = schema
  .split('-- statement-breakpoint')
  .map((statement) => statement.trim())
  .filter(Boolean);

const sql = getSql();

for (const statement of statements) {
  await sql.query(statement);
}

console.log(`Database migration complete (${statements.length} statements).`);
