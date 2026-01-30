const Archive = require('./models/Archive'); // Check your path to models

async function seedYesterday() {
    try {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = yesterday.toISOString().split('T')[0];

        await Archive.create({
            userPhone: "789876713", // Put the phone number you use for testing
            date: yesterdayKey,
            totalSales: 9000,
            totalProfit: 2500,
            data: JSON.stringify({
                date: yesterdayKey,
                totalSales: 9000,
                totalProfit: 2500,
                cashAtHand: 8000,
                debtGiven: 1000,
                debtPaid: 400,
                transactions: 15 // To test your "0 transactions" UI fix
            })
        });

        console.log("✅ Fake archive inserted for:", yesterdayKey);
        process.exit();
    } catch (error) {
        console.error("❌ Insertion failed:", error);
    }
}

seedYesterday();