const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const accessTokenExpiry = () => process.env.TOKEN_EXPIRY || '15m';
const refreshTokenExpiry = () => process.env.REFRESH_TOKEN_EXPIRY || '7d';

const createToken = (user, secret, expiresIn) =>
  jwt.sign({ userId: user.id || user.userId, email: user.email }, secret, { expiresIn });

exports.register = async (req, res, next) => {
  const { name, email, password } = req.body;
  try {
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email, hashedPassword]
    );

    const user = result.rows[0];
    const accessToken = createToken(user, process.env.JWT_SECRET, accessTokenExpiry());
    const refreshToken = createToken(user, process.env.REFRESH_TOKEN_SECRET, refreshTokenExpiry());

    await db.query('INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', [user.id, refreshToken]);

    res.json({ user, accessToken, refreshToken });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const result = await db.query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [email]);
    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const accessToken = createToken(user, process.env.JWT_SECRET, accessTokenExpiry());
    const refreshToken = createToken(user, process.env.REFRESH_TOKEN_SECRET, refreshTokenExpiry());
    await db.query('INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', [user.id, refreshToken]);

    res.json({ user: { id: user.id, name: user.name, email: user.email }, accessToken, refreshToken });
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: 'Refresh token required' });
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const saved = await db.query('SELECT id FROM refresh_tokens WHERE token = $1', [refreshToken]);
    if (saved.rowCount === 0) {
      return res.status(401).json({ error: 'Refresh token not recognized' });
    }

    const accessToken = createToken(payload, process.env.JWT_SECRET, accessTokenExpiry());
    res.json({ accessToken });
  } catch (error) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
};

exports.logout = async (req, res, next) => {
  const { refreshToken } = req.body;
  try {
    if (refreshToken) {
      await db.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
    }
    res.json({ message: 'Logged out' });
  } catch (error) {
    next(error);
  }
};

exports.me = async (req, res, next) => {
  try {
    const result = await db.query('SELECT id, name, email, created_at FROM users WHERE id = $1', [req.user.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};
