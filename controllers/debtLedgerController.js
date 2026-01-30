const DebtLedger = require('../models/DebtLedger');

/**
 * 1. Detailed Debt Record (The "Sync" logic)
 */
exports.recordDebt = async (req, res) => {
  try {
    const { debtId, customerName, itemsTaken, newTotalBalance, date } = req.body;
    const userPhone = req.headers['x-user-phone']; // Get the shop owner's phone

    if (!debtId || !customerName || !userPhone) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    // --- Duplicate Check ---
    // Mongoose: findOne({ filter })
    const existing = await DebtLedger.findOne({ customerName, lastDebtId: debtId, userPhone });

    if (existing) {
      return res.status(200).json({ success: true, message: "Duplicate debt ignored" });
    }

    // --- UPSERT Record ---
    // findOneAndUpdate with { upsert: true } is the MongoDB way of doing upsert
    const record = await DebtLedger.findOneAndUpdate(
      { customerName, userPhone }, // Look for this customer in THIS shop
      {
        currentBalance: newTotalBalance,
        lastItemsTaken: itemsTaken || "",
        lastDebtId: debtId,
        lastUpdated: date ? new Date(date) : new Date()
      },
      { upsert: true, new: true } // Create if doesn't exist, return the new record
    );

    res.status(200).json({ success: true, message: "Debt recorded successfully", data: record });

  } catch (err) {
    console.error("❌ DATABASE ERROR:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * 2. Simple Balance Update
 */
exports.updateBalance = async (req, res) => {
  try {
    const { customerName, balance, lastUpdated } = req.body;
    const userPhone = req.headers['x-user-phone'];

    // Mongoose: updateOne({ filter }, { data })
    const result = await DebtLedger.updateOne(
      { customerName, userPhone },
      { 
        currentBalance: balance, 
        lastUpdated: lastUpdated ? new Date(lastUpdated) : new Date() 
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ success: false, message: "Customer not found in your shop" });
    }

    res.status(200).json({ success: true, message: "Balance updated" });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * 3. Fetch Single Customer
 */
exports.getCustomer = async (req, res) => {
  try {
    const customerName = req.params.name.trim();
    const userPhone = req.headers['x-user-phone'];

    const record = await DebtLedger.findOne({ customerName, userPhone });

    if (!record) {
      return res.status(200).json({ 
        customerName, 
        currentBalance: 0, 
        lastItemsTaken: "", 
        lastDebtId: null 
      });
    }

    res.status(200).json(record);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * 4. Fetch All Debtors (For the Debt Book Page)
 */
exports.getAllDebtors = async (req, res) => {
  try {
    const userPhone = req.headers['x-user-phone'];
    
    // Mongoose: find().sort()
    const debtors = await DebtLedger.find({ userPhone })
      .sort({ lastUpdated: -1 }); // -1 means DESC (Newest first)

    res.status(200).json(debtors);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};