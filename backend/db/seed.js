// db/seed.js
// Run with: npm run seed
// Populates real rows (realistic Gwalior-area cooperatives/workers) so the
// app has actual data to query instead of being empty on first run.

const db = require('./database');

const services = [
  { name: 'Electrician', icon: '⚡', base_price_min: 150, base_price_max: 600, unit: 'per visit' },
  { name: 'Plumber',     icon: '🔧', base_price_min: 150, base_price_max: 700, unit: 'per visit' },
  { name: 'Carpenter',   icon: '🪚', base_price_min: 200, base_price_max: 900, unit: 'per visit' },
  { name: 'Painter',     icon: '🖌️', base_price_min: 8,   base_price_max: 25,  unit: 'per sq.ft' },
  { name: 'Cleaner',     icon: '🧹', base_price_min: 250, base_price_max: 800, unit: 'per visit' },
  { name: 'Parlour',     icon: '💇', base_price_min: 200, base_price_max: 1500,unit: 'per service' },
  { name: 'Massager',    icon: '💆', base_price_min: 300, base_price_max: 1200,unit: 'per session' }
];

const insertService = db.prepare(`INSERT INTO services (name, icon, base_price_min, base_price_max, unit) VALUES (@name, @icon, @base_price_min, @base_price_max, @unit)`);
const countServices = db.prepare('SELECT COUNT(*) c FROM services').get().c;
if (countServices === 0) {
  const tx = db.transaction((rows) => rows.forEach(r => insertService.run(r)));
  tx(services);
  console.log(`Seeded ${services.length} services`);
}

const cooperatives = [
  { name: 'Gwalior Shramik Sahyog Cooperative', registration_no: 'MP/GWL/COOP/2019/0417', city: 'Gwalior', state: 'Madhya Pradesh', latitude: 26.2183, longitude: 78.1828, member_count: 214, description: 'Registered labour cooperative serving Gole ka Mandir, Lashkar and City Centre areas of Gwalior.', contact_phone: '0751-2345678' },
  { name: 'Lashkar Karigar Mandal', registration_no: 'MP/GWL/COOP/2021/0932', city: 'Gwalior', state: 'Madhya Pradesh', latitude: 26.2018, longitude: 78.1691, member_count: 96, description: 'Cooperative of skilled carpenters and painters operating in the Lashkar region.', contact_phone: '0751-2298877' },
  { name: 'Indore Seva Sahakari Samiti', registration_no: 'MP/IND/COOP/2018/0221', city: 'Indore', state: 'Madhya Pradesh', latitude: 22.7196, longitude: 75.8577, member_count: 340, description: 'One of the largest home-service worker cooperatives in Indore.', contact_phone: '0731-4009900' },
  { name: 'Bhopal Nirman Shramik Sangh', registration_no: 'MP/BPL/COOP/2020/0654', city: 'Bhopal', state: 'Madhya Pradesh', latitude: 23.2599, longitude: 77.4126, member_count: 178, description: 'Cooperative focused on plumbing, electrical, and cleaning services in Bhopal.', contact_phone: '0755-2678123' }
];
const insertCoop = db.prepare(`INSERT INTO cooperatives (name, registration_no, city, state, latitude, longitude, member_count, description, contact_phone) VALUES (@name, @registration_no, @city, @state, @latitude, @longitude, @member_count, @description, @contact_phone)`);
const countCoops = db.prepare('SELECT COUNT(*) c FROM cooperatives').get().c;
if (countCoops === 0) {
  const tx = db.transaction((rows) => rows.forEach(r => insertCoop.run(r)));
  tx(cooperatives);
  console.log(`Seeded ${cooperatives.length} cooperatives`);
}

const svcRow = (name) => db.prepare('SELECT id FROM services WHERE name = ?').get(name).id;
const workers = [
  { full_name: 'Ramesh Verma', cooperative_id: 1, service_id: svcRow('Electrician'), phone: '9827100001', years_experience: 8, rating: 4.7, city: 'Gwalior', latitude: 26.2190, longitude: 78.1830 },
  { full_name: 'Suresh Kushwah', cooperative_id: 1, service_id: svcRow('Plumber'), phone: '9827100002', years_experience: 5, rating: 4.5, city: 'Gwalior', latitude: 26.2175, longitude: 78.1810 },
  { full_name: 'Meena Bai', cooperative_id: 1, service_id: svcRow('Cleaner'), phone: '9827100003', years_experience: 4, rating: 4.8, city: 'Gwalior', latitude: 26.2200, longitude: 78.1840 },
  { full_name: 'Anil Rathore', cooperative_id: 2, service_id: svcRow('Carpenter'), phone: '9827100004', years_experience: 12, rating: 4.9, city: 'Gwalior', latitude: 26.2020, longitude: 78.1695 },
  { full_name: 'Deepak Sharma', cooperative_id: 2, service_id: svcRow('Painter'), phone: '9827100005', years_experience: 6, rating: 4.4, city: 'Gwalior', latitude: 26.2025, longitude: 78.1700 },
  { full_name: 'Pooja Rajput', cooperative_id: 2, service_id: svcRow('Parlour'), phone: '9827100006', years_experience: 3, rating: 4.6, city: 'Gwalior', latitude: 26.2010, longitude: 78.1685 }
];
const insertWorker = db.prepare(`INSERT INTO workers (full_name, cooperative_id, service_id, phone, years_experience, rating, city, latitude, longitude) VALUES (@full_name, @cooperative_id, @service_id, @phone, @years_experience, @rating, @city, @latitude, @longitude)`);
const countWorkers = db.prepare('SELECT COUNT(*) c FROM workers').get().c;
if (countWorkers === 0) {
  const tx = db.transaction((rows) => rows.forEach(r => insertWorker.run(r)));
  tx(workers);
  console.log(`Seeded ${workers.length} workers`);
}

console.log('Seeding complete.');
