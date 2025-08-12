// server.js
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const passport = require('./config/passport');
const binRoutes = require('./routes/binRoutes');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const candidateRoutes = require('./routes/candidateRoutes');

const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());
app.use(passport.initialize());

// 📈 Limit traffic: 60 requests per minute per IP
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { error: 'Too many requests, please wait a minute.' },
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

app.get('/', (req, res) => res.send('Server is up and running!'));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/bins', binRoutes);
app.use('/api/candidates', candidateRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on http://0.0.0.0:${PORT}`));
