const { rateLimit } = require('express-rate-limit');

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});

const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `user:${req.user.id}:property:${req.body.propertyId || 'unknown'}`,
  message: { error: 'Too many inquiry attempts for this property. Please try again later.' },
});

module.exports = globalLimiter;
module.exports.inquiryLimiter = inquiryLimiter;
