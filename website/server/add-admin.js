// Adds you as an admin of this store. Run by "Add me as admin.bat", or: npm run add-admin
// Shows the people in admins.json to pick from, or asks for another email and name. Then asks for the password. The password stays hidden and only its bcrypt hash is stored.
import { readFileSync } from 'node:fs';
import readline from 'node:readline';
import { Writable } from 'node:stream';
import bcrypt from 'bcryptjs';
import { pool, query, transaction, describeDbError } from './db.js';
import { emailError, cleanEmail, nameError, cleanName, passwordError } from '../shared/rules.js';

let muted = false;
const out = new Writable({ write(chunk, enc, done) { if (!muted) process.stdout.write(chunk, enc); done(); } });
const rl = readline.createInterface({ input: process.stdin, output: out, terminal: !!process.stdin.isTTY });
rl.on('SIGINT', () => { console.log('\nStopped. Nothing was changed.'); process.exit(1); });
const lines = rl[Symbol.asyncIterator]();

async function ask(text, { hidden = false } = {}) {
  if (rl.closed) process.stdout.write(text); // the input has ended, answers may still be waiting
  else { rl.setPrompt(text); rl.prompt(); }
  muted = hidden;
  const { value, done } = await lines.next();
  muted = false;
  if (hidden) process.stdout.write('\n');
  if (done) throw new Error('No answer. Nothing was changed.');
  return value;
}
/** Ask again until the answer passes the same check the website uses. */
async function askValid(text, problem, clean) {
  while (true) {
    const value = await ask(text);
    const error = problem(value);
    if (!error) return clean(value);
    console.log('  ' + error);
  }
}
async function askPassword(email) {
  while (true) {
    const pw = await ask('Password (nothing shows while you type): ', { hidden: true });
    const error = passwordError(pw, email);
    if (error) { console.log('  ' + error); continue; }
    if (await ask('The same password again: ', { hidden: true }) === pw) return pw;
    console.log('  The two passwords are different. Try again.');
  }
}

/** Names and emails only: passwords are never kept in a file. */
function savedPeople() {
  try { return JSON.parse(readFileSync(new URL('./admins.json', import.meta.url), 'utf8')); } catch { return []; }
}

async function addAdmin(person) {
  const email = person?.email ?? await askValid('Email: ', v => emailError(v, { customer: false }), cleanEmail);
  const [old] = await query('SELECT account_id, role FROM account WHERE email = ?', [email]);

  if (old?.role === 'admin') {
    console.log(`${email} is already an admin. You can type a new password, or close this window to keep the old one.`);
    const hash = await bcrypt.hash(await askPassword(email), 10);
    await query('UPDATE account SET password_hash = ? WHERE account_id = ?', [hash, old.account_id]);
    console.log(`\nDone. The password of ${email} is changed.`);
    return;
  }
  let moved = null;
  if (old) { // an account never changes its role, so the customer account gives up the email instead
    const [user, domain] = email.split('@');
    moved = `${user}+customer@${domain}`;
    console.log("This email is already a customer account, and a customer can't become an admin.");
    console.log(`The customer account can move to ${moved}; its orders and password stay.`);
    if (!/^y/i.test((await ask('Move it and continue? (y/n) ')).trim())) { console.log('Nothing was changed.'); return; }
  }
  const first = person?.first_name ?? await askValid('First name: ', v => nameError(v, 'First name'), cleanName);
  const last = person?.last_name ?? await askValid('Last name: ', v => nameError(v, 'Last name'), cleanName);
  const hash = await bcrypt.hash(await askPassword(email), 10);
  await transaction(async conn => {
    if (moved) await conn.query('UPDATE account SET email = ? WHERE account_id = ?', [moved, old.account_id]);
    await conn.query("INSERT INTO account (email, password_hash, role, first_name, last_name) VALUES (?, ?, 'admin', ?, ?)", [email, hash, first, last]);
  });
  console.log(`\nDone. Log in on the website as ${email} and the dashboard opens.`);
}

let code = 0;
try {
  await query('SELECT 1 FROM account LIMIT 1'); // is the database there? Ask nothing if it is not
  console.log('\nAdd an admin to this store');
  const people = savedPeople();
  if (!people.length) await addAdmin();
  while (people.length) {
    const admins = new Set((await query("SELECT email FROM account WHERE role = 'admin'")).map(r => r.email));
    console.log('');
    people.forEach((p, i) => console.log(`  ${i + 1}. ${p.first_name} ${p.last_name} (${p.email})${admins.has(p.email) ? '  - already an admin' : ''}`));
    console.log(`  ${people.length + 1}. Someone else\n`);
    const pick = (await ask('Type a number and press Enter (just Enter to finish): ')).trim();
    if (!pick) break;
    const n = Number(pick);
    if (!Number.isInteger(n) || n < 1 || n > people.length + 1) { console.log(`  Type a number from 1 to ${people.length + 1}.`); continue; }
    console.log('');
    await addAdmin(people[n - 1]);
  }
} catch (err) {
  code = 1;
  const text = {
    ECONNREFUSED: 'MySQL is not running on this computer. Start it and try again.',
    ER_ACCESS_DENIED_ERROR: 'MySQL refused the login saved in website/.env. Check DB_USER and DB_PASSWORD there.',
    ER_BAD_DB_ERROR: 'The database does not exist yet. Set up the website first, then run this again.',
    ER_NO_SUCH_TABLE: 'The database is empty. Set up the website first, then run this again.',
  }[err.code];
  console.error('\n' + (text || describeDbError(err)?.message || err.message));
}
rl.close();
await pool.end();
process.exit(code);
