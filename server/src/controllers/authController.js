const bcrypt = require('bcryptjs');
const db = require('../db/database');
const { signToken } = require('../utils/jwt');
const { HttpError } = require('../middleware/errorHandler');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(row) {
  return { id: row.id, email: row.email };
}

async function register(req, res) {
  const { email, password, fullName } = req.body || {};

  if (!email || !EMAIL_RE.test(email)) {
    throw new HttpError(400, 'Please provide a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new HttpError(400, 'Password must be at least 6 characters.');
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) {
    throw new HttpError(409, 'An account with that email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const createUser = db.transaction(() => {
    const info = db
      .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
      .run(email.toLowerCase(), passwordHash);
    const userId = info.lastInsertRowid;
    db.prepare(
      `INSERT INTO profiles (user_id, full_name, siren_enabled, notify_hospital, notify_police)
       VALUES (?, ?, 0, 1, 1)`
    ).run(userId, fullName ? String(fullName).trim() : '');
    return userId;
  });

  const userId = createUser();
  const user = db.prepare('SELECT id, email FROM users WHERE id = ?').get(userId);
  const token = signToken({ sub: user.id });

  res.status(201).json({ token, user: publicUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    throw new HttpError(400, 'Email and password are required.');
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase());
  if (!user) {
    throw new HttpError(401, 'Incorrect email or password.');
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new HttpError(401, 'Incorrect email or password.');
  }

  const token = signToken({ sub: user.id });
  res.json({ token, user: publicUser(user) });
}

async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, me };
