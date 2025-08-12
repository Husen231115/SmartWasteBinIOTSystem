// backend/routes/binRoutes.js
const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authenticate');
const pool = require('../config/db');


// GET /bins/assigned - get bins assigned to logged-in supervisor with latest data
router.get('/assigned', authenticate, async (req, res) => {
  try {
    const userId = req.userId; // set by authenticate middleware

    const { rows } = await pool.query(`
      SELECT b.id, b.location, b.assigned_employee_id, u.email AS supervisor_email,
       bd.fill_level
      FROM bins b
      LEFT JOIN (
        SELECT DISTINCT ON (bin_id) *
        FROM bin_data
        ORDER BY bin_id, updated_at DESC
      ) bd ON b.id = bd.bin_id
      LEFT JOIN users u ON b.assigned_employee_id = u.id
      WHERE b.assigned_employee_id = $1
    `, [userId]);

    res.json(rows);
  } catch (err) {
    console.error('Error fetching bins:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /bins/update - receive and store Arduino data
router.post('/update', async (req, res, next) => {
  const { bin_id, latitude = null, longitude = null, fill_level } = req.body;

  // Input validation
  if (!bin_id || fill_level == null) {
    return res.status(400).json({ error: 'bin_id and fill_level are required' });
  }

  try {
    console.log('🟦 Bin update received:', req.body);

    await pool.query(
      'INSERT INTO bin_data (bin_id, fill_level, updated_at) VALUES ($1, $2, NOW())',
      [bin_id, fill_level]
    );

    return res.status(200).json({ message: 'Bin data updated successfully' });
  } catch (err) {
    console.error('❌ Error updating bin data:', err);
    return next(err);
  }
});

// GET /bins/history/:binId - get fill level history for a bin (last 24 hours)
router.get('/history/:binId', authenticate, async (req, res) => {
  const { binId } = req.params;
  try {
    const { rows } = await pool.query(`
      SELECT fill_level, updated_at
      FROM bin_data
      WHERE bin_id = $1 AND updated_at >= NOW() - INTERVAL '24 hours'
      ORDER BY updated_at ASC
    `, [binId]);

    res.json(rows);
  } catch (err) {
    console.error('Error fetching bin history:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;
