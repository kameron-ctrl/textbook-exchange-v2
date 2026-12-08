// Creates the tables and loads the sample data.
// Run with: npm run db:setup   (this deletes and recreates all the data)
import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';
import 'dotenv/config';
import { connectionSettings } from '../db.js';

const files = ['schema.sql', 'seed.sql'];

// multipleStatements lets one query() call run a whole .sql file.
// It's only turned on here, never in the server, because it makes SQL injection worse.
const connection = await mysql.createConnection({
  ...connectionSettings,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  multipleStatements: true,
});

try {
  for (const file of files) {
    const sql = await fs.readFile(new URL(`../db/${file}`, import.meta.url), 'utf8');
    await connection.query(sql);
    console.log(`Ran db/${file}`);
  }
  console.log('Database is ready.');
} catch (err) {
  console.error('Database setup failed:', err.message);
  process.exitCode = 1;
} finally {
  await connection.end();
}
