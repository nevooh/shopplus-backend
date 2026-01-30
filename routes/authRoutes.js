const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController'); // or wherever your controller is

// 1. Check user
router.get('/check/:phone', authController.checkUser);

// 2. Request OTP
router.post('/register-request', authController.requestOtp);

// 3. Register (FIX THIS LINE)
// Change 'verifyAndRegister' to 'register' to match the new controller name
router.post('/verify-register', authController.register); 

// 4. Login
router.post('/login', authController.login);

module.exports = router;