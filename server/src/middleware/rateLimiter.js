const rateLimit = require('express-rate-limit');

// Strict limiter for auth routes — 10 attempts per IP per 15 min
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many attempts from this IP. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
  // Key by email+IP so a single attacker targeting one account gets blocked faster
  keyGenerator: (req) => `${req.body?.email || ''}:${req.ip}`
});

// Loose limiter for all other API routes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests from this IP.' },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = { authLimiter, generalLimiter };
