import mysql from 'mysql2/promise';
import 'dotenv/config';

// Stop right away with a clear message if .env is missing a setting.
const missing = ['DB_USER', 'DB_PASSWORD', 'DB_NAME'].filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(`Missing ${missing.join(', ')} in backend/.env (copy .env.example to start).`);
}

// Where to find MySQL. If DB_SOCKET is set (Mac/Linux), connect through that local
// socket file; otherwise connect over TCP to DB_HOST:DB_PORT.
export const connectionSettings = process.env.DB_SOCKET
  ? { socketPath: process.env.DB_SOCKET }
  : { host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 3306 };

// A connection pool keeps a few MySQL connections open and reuses them,
// which is faster than connecting again for every request.
const pool = mysql.createPool({
  ...connectionSettings,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  decimalNumbers: true, // return DECIMAL columns (prices) as numbers, not strings
});

export default pool;
