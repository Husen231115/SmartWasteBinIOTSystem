const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const pool = require('./db');
const bcrypt = require('bcrypt'); // Add bcrypt for hashing
require('dotenv').config();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
 async (accessToken, refreshToken, profile, done) => {
    const email = profile.emails[0].value;
    const client = await pool.connect();
    try {
      // Look up user
      let { rows } = await client.query(
        'SELECT * FROM users WHERE email=$1',
        [email]
      );
      let user = rows[0];

     // ...existing code...
      // If not found, create with verified = TRUE, user_type and role as 'employee'
      if (!user) {
        ({ rows } = await client.query(
          'INSERT INTO users (email, verified, user_type, role) VALUES ($1, TRUE, $2, $3) RETURNING *',
          [email, 'employee', 'employee']
        ));
        user = rows[0];
        user.isNew = true;    // mark for welcome email
      } else {
        user.isNew = false;
      }
// ...existing code...

      return done(null, user);
    } catch (err) {
      return done(err, null);
    } finally {
      client.release();
    }
  }
  )
);

module.exports = passport;