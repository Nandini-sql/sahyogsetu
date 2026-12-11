require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const serviceRoutes = require('./routes/services');
const coopRoutes = require('./routes/cooperatives');
const bookingRoutes = require('./routes/bookings');
const sosRoutes = require('./routes/sos');

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'SahyogSetu API' }));

app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/cooperatives', coopRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/sos', sosRoutes);

// Also expose the Maps key to the frontend without hardcoding it in HTML
app.get('/api/config', (req, res) => {
  res.json({ googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '' });
});

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`SahyogSetu API running on http://localhost:${PORT}`));
