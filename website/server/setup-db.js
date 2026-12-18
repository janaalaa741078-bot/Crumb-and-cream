// Creates the database from database_DDL.sql and database_DML.sql, with no need for the mysql command.
//
//   node server/setup-db.js          create the database only if it is missing (never touches existing data)
//   node server/setup-db.js --reset  drop it and load the sample data again
//   node server/setup-db.js --check  only test the MySQL login in .env
//
// The server calls ensureDatabase() itself when it starts, so a new computer or a new
// online host gets its tables, triggers and sample data the first time the site runs.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { connectionOptions } from './db.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const DB_NAME = process.env.DB_NAME || 'cafe_store';
const login = () => ({ ...connectionOptions(), charset: 'utf8mb4_0900_ai_ci' });

// The SQL files sit next to the website folder (the submission) or inside website/database (the online copy).
function sqlFile(name) {
  for (const dir of ['../../', '../database/']) {
    const f = fileURLToPath(new URL(dir + name, import.meta.url));
    if (existsSync(f)) return readFileSync(f, 'utf8');
  }
  throw new Error(`${name} was not found next to the website folder or in website/database.`);
}

/** Split a .sql script into statements, the way the mysql client does: quotes, comments and DELIMITER respected. */
export function splitSql(text) {
  const out = []; let cur = ''; let delim = ';'; let i = 0; let atLineStart = true;
  while (i < text.length) {
    if (atLineStart) {
      const m = /^[ \t]*DELIMITER[ \t]+(\S+)[ \t]*\r?(\n|$)/i.exec(text.slice(i));
      if (m) { delim = m[1]; i += m[0].length; continue; }
    }
    const c = text[i];
    atLineStart = false;
    if (c === '\n') { cur += c; i++; atLineStart = true; continue; }
    if (c === '-' && text[i + 1] === '-' && /\s/.test(text[i + 2] || ' ')) { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '#') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '/' && text[i + 1] === '*') { const e = text.indexOf('*/', i + 2); i = e < 0 ? text.length : e + 2; cur += ' '; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < text.length) {
        if (text[j] === '\\' && c !== '`') { j += 2; continue; }
        if (text[j] === c) { if (text[j + 1] === c) { j += 2; continue; } break; }
        j++;
      }
      cur += text.slice(i, j + 1); i = j + 1; continue;
    }
    if (text.startsWith(delim, i)) { if (cur.trim()) out.push(cur.trim()); cur = ''; i += delim.length; continue; }
    cur += c; i++;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

async function connect(tries = 1) {
  for (let n = 1; ; n++) {
    try { return await mysql.createConnection(login()); }
    catch (err) {
      if (n >= tries || err.code === 'ER_ACCESS_DENIED_ERROR') throw err;
      console.log(`Waiting for MySQL (${err.code || err.message})…`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

async function load(conn) {
  const rename = s => s.replace(/\bcafe_store\b/g, DB_NAME);
  for (const name of ['database_DDL.sql', 'database_DML.sql']) {
    const statements = splitSql(rename(sqlFile(name)));
    process.stdout.write(`Running ${name} (${statements.length} statements)… `);
    for (const s of statements) await conn.query(s);
    console.log('done');
  }
}

/** Create the database if it does not exist yet. Existing data is never changed. */
export async function ensureDatabase({ tries = 1 } = {}) {
  const conn = await connect(tries);
  try {
    const [rows] = await conn.query(
      `SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = ? AND table_name IN ('product', 'customer_order')`, [DB_NAME]);
    if (rows[0].n === 2) return false;
    console.log(`The database ${DB_NAME} is not there yet: creating it with the sample data.`);
    await load(conn);
    return true;
  } finally { await conn.end(); }
}

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  const arg = process.argv[2];
  try {
    if (arg === '--check') { const c = await connect(); await c.end(); console.log('MySQL login OK'); }
    else if (arg === '--reset') { const c = await connect(); try { await load(c); } finally { await c.end(); } console.log(`${DB_NAME} now holds the sample data.`); }
    else { console.log((await ensureDatabase()) ? `${DB_NAME} was created.` : `${DB_NAME} already exists; nothing was changed.`); }
  } catch (err) {
    console.error('MySQL said:', err.message);
    process.exit(1);
  }
}
