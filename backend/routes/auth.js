const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, user_id: user.user_id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// POST /api/auth/signup  -> creates a REAL row in users table
router.post('/signup',
  body('full_name').trim().notEmpty(),
  body('user_id').trim().isLength({ min: 4 }),
  body('password').isLength({ min: 6 }),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { full_name, user_id, email, phone, password, preferred_language } = req.body;

    const existing = db.prepare('SELECT id FROM users WHERE user_id = ?').get(user_id);
    if (existing) return res.status(409).json({ error: 'User ID already taken' });

    const password_hash = bcrypt.hashSync(password, 10);
    const stmt = db.prepare(`INSERT INTO users (full_name, user_id, email, phone, password_hash, preferred_language)
                              VALUES (?, ?, ?, ?, ?, ?)`);
    const info = stmt.run(full_name, user_id, email || null, phone || null, password_hash, preferred_language || 'en');

    const user = db.prepare('SELECT id, full_name, user_id, email, role, preferred_language FROM users WHERE id = ?').get(info.lastInsertRowid);
    const token = signToken(user);
    res.status(201).json({ user, token });
  }
);

// POST /api/auth/login -> validates against real bcrypt hash stored in DB
router.post('/login',
  body('user_id').trim().notEmpty(),
  body('password').notEmpty(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { user_id, password } = req.body;
    const row = db.prepare('SELECT * FROM users WHERE user_id = ?').get(user_id);
    if (!row) return res.status(401).json({ error: 'Invalid User ID or password' });

    const ok = bcrypt.compareSync(password, row.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid User ID or password' });

    const user = { id: row.id, full_name: row.full_name, user_id: row.user_id, email: row.email, role: row.role, preferred_language: row.preferred_language };
    const token = signToken(user);
    res.json({ user, token });
  }
);

// GET /api/auth/me -> returns current logged-in user from token
router.get('/me', requireAuth, (req, res) => {
  const row = db.prepare('SELECT id, full_name, user_id, email, phone, role, preferred_language, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!row) return res.status(404).json({ error: 'User not found' });
  res.json({ user: row });
});

module.exports = router;
