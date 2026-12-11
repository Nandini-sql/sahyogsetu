const express = require('express');
const db = require('../db/database');
const router = express.Router();

// GET /api/services -> all service categories with live price ranges
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM services ORDER BY name').all();
  res.json({ services: rows });
});

// GET /api/services/:id/workers -> real workers for that service, optional lat/lng for distance sort
router.get('/:id/workers', (req, res) => {
  const { id } = req.params;
  const { lat, lng } = req.query;

  const workers = db.prepare(`
    SELECT w.*, c.name AS cooperative_name, s.name AS service_name
    FROM workers w
    LEFT JOIN cooperatives c ON w.cooperative_id = c.id
    LEFT JOIN services s ON w.service_id = s.id
    WHERE w.service_id = ? AND w.is_available = 1
  `).all(id);

  if (lat && lng) {
    const toRad = (v) => (v * Math.PI) / 180;
    const dist = (aLat, aLng, bLat, bLng) => {
      const R = 6371;
      const dLat = toRad(bLat - aLat);
      const dLng = toRad(bLng - aLng);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };
    workers.forEach(w => { w.distance_km = w.latitude && w.longitude ? +dist(+lat, +lng, w.latitude, w.longitude).toFixed(2) : null; });
    workers.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999));
  }

  res.json({ workers });
});

module.exports = router;
