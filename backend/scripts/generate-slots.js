const { Pool } = require('pg');
require('dotenv').config({ path: __dirname + '/../.env' });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'royal_strike_x',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234'
});

async function run() {
  const turfsRes = await pool.query('SELECT id, open_time, close_time, price_per_hour FROM turfs ORDER BY id');
  const turfs = turfsRes.rows;
  console.log('Found turfs:', turfs.length);

  const today = new Date();
  const dates = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${y}-${m}-${day}`);
  }

  console.log(`Generating slots from ${dates[0]} to ${dates[dates.length - 1]}`);
  let totalInserted = 0;

  for (const turf of turfs) {
    const startHour = parseInt(turf.open_time.slice(0, 2), 10) || 6;
    const endHour = parseInt(turf.close_time.slice(0, 2), 10) || 22;
    const price = parseFloat(turf.price_per_hour) || 800;

    for (const date of dates) {
      for (let h = startHour; h < endHour; h++) {
        const start = `${String(h).padStart(2, '0')}:00:00`;
        const end = `${String(h + 1).padStart(2, '0')}:00:00`;
        const res = await pool.query(
          `INSERT INTO turf_slots (turf_id, slot_date, start_time, end_time, price, is_available)
           VALUES ($1, $2, $3, $4, $5, TRUE)
           ON CONFLICT (turf_id, slot_date, start_time) DO NOTHING
           RETURNING id`,
          [turf.id, date, start, end, price]
        );
        if (res.rowCount) totalInserted++;
      }
    }
  }

  console.log('Successfully inserted slots:', totalInserted);
  const count = await pool.query('SELECT count(*) FROM turf_slots');
  console.log('Total slots in DB:', count.rows[0].count);
  await pool.end();
}

run().catch((err) => {
  console.error(err);
  pool.end();
});
