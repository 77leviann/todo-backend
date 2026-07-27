import { getSql } from '../db/client.js';

const todoProjection = `
  id,
  user_id,
  title,
  is_completed,
  priority,
  created_at,
  updated_at
`;

export const todoRepository = {
  async list(userId, { status, q }) {
    const sql = getSql();
    const values = [userId];
    const conditions = ['user_id = $1'];

    if (status === 'active' || status === 'completed') {
      values.push(status === 'completed');
      conditions.push(`is_completed = $${values.length}`);
    }

    if (q) {
      values.push(`%${q}%`);
      conditions.push(`title ILIKE $${values.length}`);
    }

    return sql.query(
      `
        SELECT ${todoProjection}
        FROM todos
        WHERE ${conditions.join(' AND ')}
        ORDER BY created_at DESC, id DESC
      `,
      values,
    );
  },

  async findById(userId, todoId) {
    const sql = getSql();
    const rows = await sql.query(
      `
        SELECT ${todoProjection}
        FROM todos
        WHERE id = $1 AND user_id = $2
        LIMIT 1
      `,
      [todoId, userId],
    );

    return rows[0] ?? null;
  },

  async create(userId, todo) {
    const sql = getSql();
    const rows = await sql.query(
      `
        INSERT INTO todos (user_id, title, is_completed, priority)
        VALUES ($1, $2, $3, $4)
        RETURNING ${todoProjection}
      `,
      [userId, todo.title, todo.isCompleted, todo.priority],
    );

    return rows[0];
  },

  async update(userId, todoId, changes) {
    const sql = getSql();
    const values = [];
    const assignments = [];

    if (changes.title !== undefined) {
      values.push(changes.title);
      assignments.push(`title = $${values.length}`);
    }

    if (changes.isCompleted !== undefined) {
      values.push(changes.isCompleted);
      assignments.push(`is_completed = $${values.length}`);
    }

    if (changes.priority !== undefined) {
      values.push(changes.priority);
      assignments.push(`priority = $${values.length}`);
    }

    assignments.push('updated_at = NOW()');
    values.push(todoId, userId);

    const rows = await sql.query(
      `
        UPDATE todos
        SET ${assignments.join(', ')}
        WHERE id = $${values.length - 1} AND user_id = $${values.length}
        RETURNING ${todoProjection}
      `,
      values,
    );

    return rows[0] ?? null;
  },

  async delete(userId, todoId) {
    const sql = getSql();
    const rows = await sql.query(
      `
        DELETE FROM todos
        WHERE id = $1 AND user_id = $2
        RETURNING id
      `,
      [todoId, userId],
    );

    return rows[0] ?? null;
  },
};
