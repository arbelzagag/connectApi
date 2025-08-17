import Database from 'better-sqlite3';
// import dotenv from 'dotenv';
// dotenv.config();

const db = new Database(process.env.DB_PATH, { verbose: console.log });
db.pragma('foreign_keys = ON')
export default db;