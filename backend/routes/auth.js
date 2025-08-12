const express = require('express');
const passport = require('passport');
const router = express.Router();

const auth = require('../controllers/authController');
const { adminLogin } = require('../controllers/authController');

const authenticate = require('../middleware/authenticate');

// Local login (supervisor-only)
router.post('/login', auth.login);

// Admin login
router.post('/admin/login', adminLogin);

// Protected route
router.get('/profile', authenticate, auth.profile);


module.exports = router;

// OPTIONAL: Google OAuth (uncomment if needed)
// router.get('/google', passport.authenticate('google', { scope: ['profile','email'], prompt: 'select_account' }));
// router.get('/google/callback',
//   passport.authenticate('google', { session: false, failureRedirect: process.env.FRONTEND_URL + '/login' }),
//   auth.googleCallback
// );