import 'dotenv/config';

import bcrypt from 'bcryptjs';

import { getSql } from '../src/db/client.js';

const demoUser = {
  name: 'Demo User',
  npm: 'DEMO-001',
  email: 'demo@example.com',
  password: 'DemoPass123!',
};

const passwordHash = await bcrypt.hash(demoUser.password, 10);
const sql = getSql();

const inserted = await sql.query(
  `
    INSERT INTO users (name, npm, email, password_hash)
    VALUES ($1, $2, LOWER($3), $4)
    ON CONFLICT DO NOTHING
    RETURNING id
  `,
  [demoUser.name, demoUser.npm, demoUser.email, passwordHash],
);

const userRows = inserted.length
  ? inserted
  : await sql.query(
      'SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [demoUser.email],
    );

if (!userRows.length) {
  throw new Error(
    'Could not create or find the demo user. Check whether DEMO-001 is already used.',
  );
}

await sql.query(
  `
    INSERT INTO profiles (user_id)
    VALUES ($1)
    ON CONFLICT (user_id) DO NOTHING
  `,
  [userRows[0].id],
);

console.log('Demo account is ready for Swagger:');
console.log(`  email: ${demoUser.email}`);
console.log(`  password: ${demoUser.password}`);
