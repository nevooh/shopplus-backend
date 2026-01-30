const User = require('../models/User');
const Subscription = require('../models/Subscription');
const bcrypt = require('bcrypt');

// Africa's Talking Config (Stays the same)
const AfricasTalking = require('africastalking')({
    apiKey: process.env.AT_API_KEY || 'atsk_5525d82fbe4664b26babbeca26567ad26e88617fddec5912832433dc33da4e42b1d8d822', 
    username: process.env.AT_USERNAME || 'ongaga' 
});
const sms = AfricasTalking.SMS;

exports.tempOtps = {};

/**
 * 1. Check if user exists
 */
exports.checkUser = async (req, res) => {
    try {
        const { phone } = req.params;
        // CHANGE: findByPk(phone) -> findOne({ phone })
        const user = await User.findOne({ phone }); 
        res.json({ exists: !!user });
    } catch (error) {
        res.status(500).json({ error: "Database error" });
    }
};

/**
 * 2. Request OTP (Stays the same)
 */
exports.requestOtp = async (req, res) => {
    const { phone } = req.body;
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    
    let formattedPhone = phone.trim();
    if (!formattedPhone.startsWith('+')) {
        formattedPhone = `+254${formattedPhone.replace(/^0/, '')}`;
    }

    try {
        await sms.send({
            to: [formattedPhone],
            message: `Your SHOPPLUS code is: ${otp}. Valid for 2 mins.`
        });

        exports.tempOtps[phone] = {
            code: otp,
            expiresAt: Date.now() + (2 * 60 * 1000) 
        };

        res.json({ success: true, message: "OTP sent" });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to send SMS" });
    }
};

/**
 * 3. Verify OTP and Register
 */
exports.register = async (req, res) => {
    try {
        const { phone, pin, shopName, otp } = req.body;
        
        // CHANGE: count() works the same in Mongoose
        const userCount = await User.countDocuments(); 
        const isMasterOtp = (otp === '0000' && userCount < 500);

        if (!isMasterOtp) {
            const otpData = exports.tempOtps[phone];
            if (!otpData || otpData.code !== otp || Date.now() > otpData.expiresAt) {
                return res.status(400).json({ success: false, error: "Invalid or expired OTP." });
            }
        }

        const hashedPin = await bcrypt.hash(pin, 10);
        
        // CHANGE: create() works similarly
        const newUser = await User.create({ 
            phone, 
            pin: hashedPin, 
            shopName,
            isPremium: true, 
            expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) 
        });

        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 3);

        await Subscription.create({
            userPhone: phone,
            status: 'PREMIUM',
            isPremium: true,
            expiryDate: expiry,
            lastAmountPaid: 0,
            lastTransactionId: null
        });

        if (exports.tempOtps[phone]) delete exports.tempOtps[phone];

        res.status(201).json({ 
            success: true, 
            shopName: newUser.shopName, 
            message: isMasterOtp ? "V1 Bypass Active!" : "Registered successfully!" 
        });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ success: false, error: "Registration failed. Number might exist." });
    }
};

/**
 * 4. Standard Login
 */
exports.login = async (req, res) => {
    const { phone, pin } = req.body;
    try {
        // CHANGE: findByPk(phone) -> findOne({ phone })
        const user = await User.findOne({ phone });

        if (user && await bcrypt.compare(pin, user.pin)) {
            res.json({ success: true, shopName: user.shopName });
        } else {
            res.status(401).json({ success: false, error: "Invalid phone or PIN" });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: "Login error" });
    }
};