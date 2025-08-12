  const jwt = require('jsonwebtoken');
  const pool = require('../config/db');
  require('dotenv').config();

  module.exports = async function authenticate(req, res, next) {
    const auth = req.headers.authorization || '';
    const token = auth.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.userId = payload.sub;
      // Fetch user from DB and attach to req.user
      const { rows } = await pool.query('SELECT * FROM users WHERE id=$1', [payload.sub]);
      if (!rows[0]) return res.status(401).json({ message: 'User not found' });
      req.user = rows[0];
       req.userRole = rows[0].user_type; 
      next();
    } catch {
      res.status(401).json({ message: 'Invalid token' });
    }
  };
  