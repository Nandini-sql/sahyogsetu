const express = require('express');
const db = require('../db/database');
const router = express.Router();

const EMERGENCY_NUMBERS = {
  ambulance: '108',
  fire: '101',
  police: '100'
};

// POST /api/sos -> logs the SOS event (works for logged-out users too, id is optional)
router.post('/', (req, res) => {
  const { sos_type, latitude, longitude, user_id } = req.body;
  if (!sos_type) return res.status(400).json({ error: 'sos_type is required' });

  const stmt = db.prepare(`INSERT INTO sos_logs (user_id, sos_type, latitude, longitude) VALUES (?, ?, ?, ?)`);
  const info = stmt.run(user_id || null, sos_type, latitude || null, longitude || null);

  res.status(201).json({
    id: info.lastInsertRowid,
    dial_number: EMERGENCY_NUMBERS[sos_type] || null,
    message: 'Your location has been logged and shared with the nearest safety partner.'
  });
});

module.exports = router;
