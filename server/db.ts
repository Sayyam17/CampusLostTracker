import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg"; // Import 'pg' as default
import * as schema from "../shared/schema.ts";

// Use Pool from the default export of 'pg'
const pool = new pg.Pool({
  connectionString: 'postgres://postgres:sayyam123@localhost:5432/postgres',
});

export const db = drizzle(pool, { schema });

export { pool };