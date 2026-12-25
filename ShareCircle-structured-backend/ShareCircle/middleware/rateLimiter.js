const { rateLimit } = require('express-rate-limit');

module.exports = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again after 5 minutes.' }
});
