import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import { pool, describeDbError } from './db.js';
import { ensureDatabase } from './setup-db.js';
import authRoutes from './routes/auth.js';
import shopRoutes from './routes/shop.js';
import adminRoutes from './routes/admin.js';

const app = express();
// API_PORT (local .env) wins over PORT, which hosts such as Railway set for the live site.
const PORT = Number(process.env.API_PORT || process.env.PORT || 3000);
const DIST = fileURLToPath(new URL('../dist', import.meta.url));

// On a host such as Railway the app sits behind an HTTPS proxy: trust it, and only send the login cookie over HTTPS there.
const LIVE = process.env.NODE_ENV === 'production';
if (LIVE) app.set('trust proxy', 1);

app.use(express.json({ limit: '100kb' }));
app.use(session({
  name: 'crumbcream.sid',
  secret: process.env.SESSION_SECRET || 'crumbcream-dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: LIVE, maxAge: 1000 * 60 * 60 * 8 },
}));

app.use('/api', authRoutes, shopRoutes, adminRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'No such API route.' }));

// The built React app (npm run build) is served from /dist.
if (existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get('*', (req, res) => res.sendFile(`${DIST}/index.html`));
}

// One place turns errors into JSON: our own HttpErrors, database rule
// violations (constraints, triggers) and anything unexpected.
app.use((err, req, res, next) => {
  const db = describeDbError(err);
  const status = err.status || db?.status || 500;
  const message = err.status ? err.message : db?.message || 'Something went wrong on our side. Please try again.';
  if (status >= 500) console.error(err);
  res.status(status).json({ error: message });
});

// First run on a new computer or host: create the database from the SQL files (existing data is left alone).
ensureDatabase({ tries: 20 })
  .then(() => pool.query('SELECT 1'))
  .then(() => {
    app.listen(PORT, () => console.log(`Crumb & Cream is running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('\nCould not connect to MySQL:', err.message);
    console.error('Check that MySQL is running and that DB_USER / DB_PASSWORD in website/.env are right.\n');
    process.exit(1);
  });
