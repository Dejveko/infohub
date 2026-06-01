const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post(
  '/register',
  authLimiter,
  [
    body('username').trim().isLength({ min: 3, max: 50 }).escape()
      .withMessage('Username must be 3–50 characters.'),
    body('email').isEmail().normalizeEmail()
      .withMessage('A valid email is required.'),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
      .matches(/^(?=.*[a-z])/).withMessage('Password must contain a lowercase letter.')
      .matches(/^(?=.*[A-Z])/).withMessage('Password must contain an uppercase letter.')
      .matches(/^(?=.*\d)/).withMessage('Password must contain a number.')
  ],
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],
  login
);

router.get('/me', authenticate, getMe);

module.exports = router;
