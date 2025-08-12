const pool = require('../config/db');
const bcrypt = require('bcrypt');

// List all employees
exports.listEmployees = async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, email, role, location FROM users WHERE user_type = 'employee'"
  );
  res.json(rows);
};
exports.listSupervisors = async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, email, user_type , location FROM users WHERE role = 'supervisor'"
  );
  res.json(rows);
};

// Add a new employee
exports.addEmployee = async (req, res) => {
  const { email, password, role, location } = req.body;
  const hash = await bcrypt.hash(password, 10);
  try {
    await pool.query(
      'INSERT INTO users (email, password_hash, verified, user_type, role, location) VALUES ($1, $2, TRUE, $3, $4, $5)',
      [email, hash, 'employee', role, location]
    );
    res.status(201).json({ message: 'Employee added' });
  } catch (err) {
    res.status(400).json({ error: err.detail || err.message });
  }
};

// Edit an employee
exports.editEmployee = async (req, res) => {
  const { role, location } = req.body;
  await pool.query(
    'UPDATE users SET role=$1, location=$2 WHERE id=$3 AND user_type=$4',
    [role, location, req.params.id, 'employee']
  );
  res.json({ message: 'Employee updated' });
};

// Delete an employee
exports.deleteEmployee = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE bins SET assigned_employee_id = NULL WHERE assigned_employee_id = $1', [req.params.id]);
    const result = await client.query(
      'DELETE FROM users WHERE id=$1 AND user_type=$2 RETURNING *',
      [req.params.id, 'employee']
    );
    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Employee not found' });
    }
    await client.query('COMMIT');
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};
// Assign a bin to an employee
exports.assignBin = async (req, res) => {
  const { employeeId } = req.body;
  await pool.query(
    'UPDATE bins SET assigned_employee_id=$1 WHERE id=$2',
    [employeeId, req.params.binId]
  );
  res.json({ message: 'Bin assigned' });
};

// List all bins (optional)
exports.listBins = async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM bins'
  );
  res.json(rows);
};
exports.addBin = async (req, res) => {
  const { location, assigned_employee_id } = req.body;
  if (!location) return res.status(400).json({ error: 'Location is required' });
  const result = await pool.query(
    'INSERT INTO bins (location, assigned_employee_id) VALUES ($1, $2) RETURNING *',
    [location, assigned_employee_id || null]
  );
  res.json(result.rows[0]);
};

exports.editBin = async (req, res) => {
  const { assigned_employee_id } = req.body;
  const { id } = req.params;
  const result = await pool.query(
    'UPDATE bins SET assigned_employee_id=$1 WHERE id=$2 RETURNING *',
    [assigned_employee_id || null, id]
  );
  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Bin not found' });
  }
  res.json(result.rows[0]);
};

// Delete a bin
exports.deleteBin = async (req, res) => {
  const { id } = req.params;

  try {
    // First delete bin_data
    await pool.query('DELETE FROM bin_data WHERE bin_id = $1', [id]);

    // Then delete the bin
    const result = await pool.query('DELETE FROM bins WHERE id=$1 RETURNING *', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Bin not found' });
    }

    res.json({ message: 'Bin deleted' });
  } catch (err) {
    console.error('Delete bin error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
