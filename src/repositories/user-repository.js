import { getSql } from '../db/client.js';

const userProjection = `
  u.id,
  u.name,
  u.npm,
  u.email,
  u.password_hash,
  u.badge AS user_badge,
  p.campus,
  p.status,
  p.badge AS profile_badge,
  p.points,
  p.idr_equivalent,
  p.tier,
  p.co2_saved_kg,
  p.total_waste_kg,
  p.deposit_count
`;

export const userRepository = {
  async findConflict(email, npm) {
    const sql = getSql();
    const rows = await sql.query(
      `
        SELECT email, npm
        FROM users
        WHERE LOWER(email) = LOWER($1) OR npm = $2
        LIMIT 1
      `,
      [email, npm],
    );

    return rows[0] ?? null;
  },

  async create({ name, npm, email, passwordHash }) {
    const sql = getSql();
    const rows = await sql.query(
      `
        WITH new_user AS (
          INSERT INTO users (name, npm, email, password_hash)
          VALUES ($1, $2, LOWER($3), $4)
          RETURNING id, name, npm, email, password_hash, badge
        ),
        new_profile AS (
          INSERT INTO profiles (user_id)
          SELECT id FROM new_user
          RETURNING
            user_id,
            campus,
            status,
            badge,
            points,
            idr_equivalent,
            tier,
            co2_saved_kg,
            total_waste_kg,
            deposit_count
        )
        SELECT
          u.id,
          u.name,
          u.npm,
          u.email,
          u.password_hash,
          u.badge AS user_badge,
          p.campus,
          p.status,
          p.badge AS profile_badge,
          p.points,
          p.idr_equivalent,
          p.tier,
          p.co2_saved_kg,
          p.total_waste_kg,
          p.deposit_count
        FROM new_user u
        JOIN new_profile p ON p.user_id = u.id
      `,
      [name, npm, email, passwordHash],
    );

    return rows[0];
  },

  async findByEmail(email) {
    const sql = getSql();
    const rows = await sql.query(
      `
        SELECT ${userProjection}
        FROM users u
        LEFT JOIN profiles p ON p.user_id = u.id
        WHERE LOWER(u.email) = LOWER($1)
        LIMIT 1
      `,
      [email],
    );

    return rows[0] ?? null;
  },

  async findById(id) {
    const sql = getSql();
    const rows = await sql.query(
      `
        SELECT ${userProjection}
        FROM users u
        LEFT JOIN profiles p ON p.user_id = u.id
        WHERE u.id = $1
        LIMIT 1
      `,
      [id],
    );

    return rows[0] ?? null;
  },
};
