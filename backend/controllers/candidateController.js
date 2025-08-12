const pool = require('../config/db');

// Submit new candidate
exports.submitCandidate = async (req, res) => {
  console.log('Received submitCandidate request');
  console.log('Body:', req.body);
  console.log('File:', req.file);

  const { name, email, phone, role } = req.body;
  const cv = req.file?.filename;

  if (!name || !email || !role || !cv) {
    console.log('Missing required fields');
    return res.status(400).json({ error: 'Missing required fields or CV' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO candidates (name, email, phone, role, cv_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, email, phone, role, cv]
    );
    console.log('Insert result:', result.rows[0]);
    res.status(201).json({ message: 'Application submitted', data: result.rows[0] });
  } catch (err) {
    console.error('Database error:', err);
    res.status(500).json({ error: 'Database error' });
  }
};


// Get all candidates (Admin side)
exports.getAllCandidates = async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM candidates ORDER BY created_at DESC`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
};

// Update candidate status
exports.updateCandidateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    await pool.query(`UPDATE candidates SET status=$1 WHERE id=$2`, [status, id]);
    res.json({ message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
};

// Check if candidate has already applied
exports.checkCandidateStatus = async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'Email required' });

  try {
    const { rows } = await pool.query(`SELECT status FROM candidates WHERE email=$1 ORDER BY created_at DESC LIMIT 1`, [email]);
    if (rows.length === 0) return res.json({ status: 'not_applied' });
    res.json({ status: rows[0].status });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check status' });
  }
};
