//Neon Database for PostgreSQL
import { neon } from '@neondatabase/serverless';

//Drizzle Import for connection with PostgreSQL
import { drizzle } from 'drizzle-orm/neon-http';

//Database i.e. Table Import
import * as schema from './schema';

const sql = neon(process.env.REACT_APP_DATABASE_URL);
export const db = drizzle(sql, {schema});