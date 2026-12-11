const express = require('express');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// POST /api/bookings -> logged-in user books a worker; stored permanently in DB
router.post('/', requireAuth, (req, res) => {
  const { worker_id, service_id, scheduled_at, address, latitude, longitude, notes } = req.body;
  if (!worker_id || !service_id || !address) {
    return res.status(400).json({ error: 'worker_id, service_id and address are required' });
  }
  const stmt = db.prepare(`INSERT INTO bookings (user_id, worker_id, service_id, scheduled_at, address, latitude, longitude, notes)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
  const info = stmt.run(req.user.id, worker_id, service_id, scheduled_at || null, address, latitude || null, longitude || null, notes || null);
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ booking });
});

// GET /api/bookings/mine -> all bookings for the logged-in user
router.get('/mine', requireAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT b.*, w.full_name AS worker_name, s.name AS service_name
    FROM bookings b
    LEFT JOIN workers w ON b.worker_id = w.id
    LEFT JOIN services s ON b.service_id = s.id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `).all(req.user.id);
  res.json({ bookings: rows });
});

module.exports = router;
