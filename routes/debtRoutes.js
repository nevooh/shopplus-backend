const express = require('express');
const router = express.Router();
const debtController = require('../controllers/debtController');

// This makes the URL: http://localhost:3000/debt
router.get('/', debtController.getAllDebts);

module.exports = router;