const IntaSend = require('intasend-node');
const Subscription = require('../models/Subscription');
const User = require('../models/User');

// Initialize IntaSend
const intasend = new IntaSend(
    process.env.INTASEND_PUBLISHABLE_KEY,
    process.env.INTASEND_SECRET_KEY,
    false 
);

/**
 * 1. TRIGGER STK PUSH (Logic stays the same)
 */
exports.initiateSTK = async (req, res) => {
    try {
        const { mpesaPhone, amount } = req.body;
        const userPhone = req.headers['x-user-phone'];

        let collection = intasend.collection();
        const response = await collection.mpesaStkPush({
            first_name: 'ShopPlus',
            last_name: 'Customer',
            email: 'customer@shopplus.com',
            amount: amount,
            phone_number: mpesaPhone,
            api_ref: userPhone, 
        });

        res.status(200).json({ success: true, tracking_id: response.id });
    } catch (err) {
        console.error("STK Push Error:", err);
        res.status(500).json({ success: false, error: err.message });
    }
};

/**
 * 2. WEBHOOK HANDLER (Updated for MongoDB)
 */
exports.handleWebhook = async (req, res) => {
    try {
        const { state, api_ref, value, invoice_id } = req.body;
        const amount = value; 

        console.log(`Incoming Webhook: State is ${state} for Ref: ${api_ref}`);

        if (state === 'COMPLETE') {
            const userPhone = api_ref; 

            const daysToAdd = Math.floor(Number(amount) / 20) || 1;
            let expiry = new Date();
            expiry.setDate(expiry.getDate() + daysToAdd);

            // ✅ MONGODB UPDATE: Using findOneAndUpdate (Upsert)
            await Subscription.findOneAndUpdate(
                { userPhone: userPhone },
                {
                    status: "PREMIUM",
                    isPremium: true,
                    expiryDate: expiry,
                    lastAmountPaid: amount,
                    lastTransactionId: invoice_id
                },
                { upsert: true, new: true }
            );

            // ✅ MONGODB UPDATE: Update User flag
            await User.updateOne(
                { phone: userPhone },
                { isPremium: true, expiryDate: expiry }
            );

            console.log(`✅ DATABASE UPDATED: ${userPhone} is now PREMIUM until ${expiry.toISOString()}`);
        }

        res.sendStatus(200);
    } catch (err) {
        console.error("❌ Webhook Error:", err.message);
        res.sendStatus(500);
    }
};

/**
 * 3. CHECK STATUS (Updated for MongoDB)
 */
exports.checkSubscription = async (req, res) => {
    try {
        const userPhone = req.headers['x-user-phone'];
        
        if (!userPhone) {
            return res.json({ isPremium: false, message: "No phone provided" });
        }

        // ✅ MONGODB QUERY: findOne replaces findByPk
        const subData = await Subscription.findOne({ userPhone });

        if (!subData) {
            return res.json({ isPremium: false, message: "No subscription found" });
        }

        const now = new Date();
        const isActive = subData.expiryDate > now;

        res.status(200).json({
            isPremium: isActive,
            expiryDate: subData.expiryDate,
            status: isActive ? "PREMIUM" : "EXPIRED"
        });
    } catch (err) {
        console.error("Check Status Error:", err);
        res.status(500).json({ isPremium: false, error: err.message });
    }
};