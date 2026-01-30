const express = require('express');
const router = express.Router();
const mpesaController = require('../controllers/mpesaController');

// http://localhost:3000/api/mpesa/stk
router.post('/stk', mpesaController.initiateSTK);

// http://localhost:3000/api/mpesa/callback
router.post('/callback', mpesaController.handleWebhook);

// ✅ ADD THIS LINE: To check subscription status
router.get('/check-status', mpesaController.checkSubscription);

module.exports = router;