const express = require('express');
const db = require('../db/database');
const router = express.Router();

// GET /api/cooperatives -> list all registered cooperatives (used to render map markers)
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM cooperatives ORDER BY member_count DESC').all();
  res.json({ cooperatives: rows });
});

// GET /api/cooperatives/:id -> single cooperative + its worker roster
router.get('/:id', (req, res) => {
  const coop = db.prepare('SELECT * FROM cooperatives WHERE id = ?').get(req.params.id);
  if (!coop) return res.status(404).json({ error: 'Cooperative not found' });
  const workers = db.prepare(`
    SELECT w.*, s.name AS service_name FROM workers w
    LEFT JOIN services s ON w.service_id = s.id
    WHERE w.cooperative_id = ?
  `).all(req.params.id);
  res.json({ cooperative: coop, workers });
});

module.exports = router;
