const express = require('express');
const router = express.Router();
const { loginAdmin, getMe, forgotPassword, resetPassword } = require('../controllers/authController');
const { protectAdmin } = require('../middleware/authMiddleware');

router.post('/login', loginAdmin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', protectAdmin, getMe);

module.exports = router;
