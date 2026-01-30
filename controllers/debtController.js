const DebtModel = require('../models/Debt'); 

const processSyncPayment = async (phone, debtData) => {
    try {
        const { customer, remainingBalance, status, amount, dueDate } = debtData;

        // 1. If debt is paid off, delete the record
        if (status === "COMPLETED" || parseFloat(remainingBalance) <= 0.1) {
            // Mongoose: deleteOne({ filter })
            await DebtModel.deleteOne({ 
                customerName: customer, 
                userPhone: phone 
            });
            console.log(`[Debt] 🗑️ DELETED: ${customer}`);
        } 
        else {
            // 2. Mongoose: findOneAndUpdate with { upsert: true }
            // This replaces Sequelize's upsert
            await DebtModel.findOneAndUpdate(
                { customerName: customer, userPhone: phone }, // Find by these
                { 
                    amount: amount,
                    remainingBalance: remainingBalance,
                    dueDate: dueDate,
                    status: status || "PENDING"
                }, 
                { upsert: true, new: true } // If not found, create it!
            );
            console.log(`[Debt] 📝 UPDATED: ${customer}`);
        }
    } catch (error) {
        console.error("❌ processSyncPayment Error:", error);
    }
};

const getAllDebts = async (req, res) => {
    const phone = req.headers['x-user-phone'];
    if (!phone) return res.status(401).json([]);

    try {
        // 3. Mongoose: find({ filter }) replaces findAll({ where })
        const debts = await DebtModel.find({ userPhone: phone });
        res.json(debts);
    } catch (e) {
        console.error("❌ getAllDebts Error:", e);
        res.status(500).json([]);
    }
};

module.exports = { processSyncPayment, getAllDebts };