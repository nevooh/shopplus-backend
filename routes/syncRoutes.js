const express = require('express');
const router = express.Router();
const syncController = require('../controllers/syncController');

// Debugging: This will print in your terminal when you start the server
console.log("Checking SyncController Handlers:");
console.log("- handleSync:", typeof syncController.handleSync);
console.log("- getStock:", typeof syncController.getStock);
console.log("- getSales:", typeof syncController.getSales);

// 1. Upload
router.post('/', syncController.handleSync); 

// 2. Download Stock
router.get('/stock', syncController.getStock);

// 3. Download Sales
router.get('/today', syncController.getSales);

// 4. Sales History
router.get('/sales-history', syncController.getSales);

module.exports = router;