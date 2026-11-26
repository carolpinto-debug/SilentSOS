// Idempotent seed script: fills the reference tables (hospitals,
// police_stations, first_aid, translations) if they're empty. These tables
// hold static reference data, not user data, so it's safe to (re)run this
// any time - it never touches users/profiles/contacts/alerts.

const db = require('./database');
const hospitals = require('../data/hospitals');
const policeStations = require('../data/policeStations');
const firstAid = require('../data/firstAid');
const translations = require('../data/translations');

function seedHospitals() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM hospitals').get().c;
  if (count > 0) return { table: 'hospitals', inserted: 0, skipped: true };
  const insert = db.prepare(`
    INSERT INTO hospitals (name, address, city, state, lat, lng, facility_type, tags, direct_phone)
    VALUES (@name, @address, @city, @state, @lat, @lng, @facility_type, @tags, @direct_phone)
  `);
  const insertMany = db.transaction((rows) => {
    for (const row of rows) insert.run({ direct_phone: null, tags: '', ...row });
  });
  insertMany(hospitals);
  return { table: 'hospitals', inserted: hospitals.length };
}

function seedPoliceStations() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM police_stations').get().c;
  if (count > 0) return { table: 'police_stations', inserted: 0, skipped: true };
  const insert = db.prepare(`
    INSERT INTO police_stations (name, address, city, state, lat, lng, direct_phone)
    VALUES (@name, @address, @city, @state, @lat, @lng, @direct_phone)
  `);
  const insertMany = db.transaction((rows) => {
    for (const row of rows) insert.run({ direct_phone: null, ...row });
  });
  insertMany(policeStations);
  return { table: 'police_stations', inserted: policeStations.length };
}

function seedFirstAid() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM first_aid').get().c;
  if (count > 0) return { table: 'first_aid', inserted: 0, skipped: true };
  const insert = db.prepare(`
    INSERT INTO first_aid (condition_key, label, steps, warnings, keywords)
    VALUES (@condition_key, @label, @steps, @warnings, @keywords)
  `);
  const insertMany = db.transaction((rows) => {
    for (const row of rows) {
      insert.run({
        condition_key: row.condition_key,
        label: row.label,
        steps: JSON.stringify(row.steps),
        warnings: JSON.stringify(row.warnings),
        keywords: row.keywords || '',
      });
    }
  });
  insertMany(firstAid);
  return { table: 'first_aid', inserted: firstAid.length };
}

function seedTranslations() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM translations').get().c;
  if (count > 0) return { table: 'translations', inserted: 0, skipped: true };
  const insert = db.prepare(`
    INSERT INTO translations (lang, key, value) VALUES (@lang, @key, @value)
  `);
  const insertMany = db.transaction(() => {
    let n = 0;
    for (const [lang, dict] of Object.entries(translations)) {
      for (const [key, value] of Object.entries(dict)) {
        insert.run({ lang, key, value });
        n += 1;
      }
    }
    return n;
  });
  const n = insertMany();
  return { table: 'translations', inserted: n };
}

function seedAll() {
  const results = [
    seedHospitals(),
    seedPoliceStations(),
    seedFirstAid(),
    seedTranslations(),
  ];
  return results;
}

if (require.main === module) {
  const results = seedAll();
  for (const r of results) {
    console.log(
      r.skipped
        ? `[seed] ${r.table}: already populated, skipped`
        : `[seed] ${r.table}: inserted ${r.inserted} rows`
    );
  }
  console.log('[seed] done.');
}

module.exports = { seedAll };
