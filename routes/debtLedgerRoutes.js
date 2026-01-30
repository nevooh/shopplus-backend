const express = require('express');
const router = express.Router();
const debtController = require('../controllers/debtLedgerController');

// Match the paths in your Flutter DebtService
router.post('/record-debt', debtController.recordDebt);
router.post('/update-balance', debtController.updateBalance);
router.get('/customer/:name', debtController.getCustomer);
// ... existing imports
router.get('/all', debtController.getAllDebtors); // Points to: /ledger/all

module.exports = router;
module.exports = router;