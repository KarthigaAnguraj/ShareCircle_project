const express = require('express');
const router = express.Router();
const { Register, Login, Profile } = require('../controllers/userController');
const { middleware } = require('../middleware/AuthMiddleware');
const rateLimit = require('../middleware/rateLimiter');

router.post('/register', rateLimit, Register);
router.post('/login', rateLimit, Login);
router.get('/profile', middleware, Profile);

module.exports = router;
