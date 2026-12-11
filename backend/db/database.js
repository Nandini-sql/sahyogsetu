// db/database.js
// Real persistent SQLite database (file-based). No dummy in-memory mock data —
// everything written here survives server restarts inside sahyogsetu.db

const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'sahyogsetu.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  user_id TEXT UNIQUE NOT NULL,       -- login handle, e.g. ramesh_v123
  email TEXT UNIQUE,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer',   -- customer | worker | cooperative_admin | admin
  preferred_language TEXT DEFAULT 'en',    -- en | hi | mr
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cooperatives (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  registration_no TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  latitude REAL,
  longitude REAL,
  member_count INTEGER DEFAULT 0,
  description TEXT,
  contact_phone TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,                 -- Electrician, Plumber, Carpenter...
  icon TEXT,
  base_price_min INTEGER,
  base_price_max INTEGER,
  unit TEXT DEFAULT 'per visit'
);

CREATE TABLE IF NOT EXISTS workers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  cooperative_id INTEGER REFERENCES cooperatives(id),
  service_id INTEGER REFERENCES services(id),
  phone TEXT,
  years_experience INTEGER,
  rating REAL DEFAULT 4.5,
  is_verified INTEGER DEFAULT 1,
  is_available INTEGER DEFAULT 1,
  city TEXT,
  latitude REAL,
  longitude REAL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  worker_id INTEGER REFERENCES workers(id),
  service_id INTEGER REFERENCES services(id),
  status TEXT DEFAULT 'pending',       -- pending | accepted | completed | cancelled
  scheduled_at TEXT,
  address TEXT,
  latitude REAL,
  longitude REAL,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sos_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  sos_type TEXT NOT NULL,             -- ambulance | fire | police | cooperative_help | urgent_plumber | urgent_electrician
  latitude REAL,
  longitude REAL,
  status TEXT DEFAULT 'open',
  created_at TEXT DEFAULT (datetime('now'))
);
`);

module.exports = db;
