import pg from 'pg';

// Direct Postgres pool for plain SQL queries that the Supabase REST client can't express (joins with GROUP BY).
// Only use it for shared reference data, and keep every query parameterised.
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
