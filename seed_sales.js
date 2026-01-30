const Sale = require('./models/Sale'); // Check your path

async function seedYesterdaySales() {
    try {
        const phone = "789876713"; // Use your test phone number
        
        // 1. Generate Yesterday's Date
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(14, 30, 0); // Set to 2:30 PM yesterday
        const yesterdayStr = yesterday.toISOString();

        const testSales = [
            {
                userPhone: phone,
                name: "Test Item (Cash)",
                quantity: 2,
                unitPrice: 500,
                totalSale: 1000,
                profit: 300,
                paymentMode: 'CASH',
                amountPaid: 1000,
                customerName: 'Walk-in',
                date: yesterdayStr
            },
            {
                userPhone: phone,
                name: "Test Item (Debt)",
                quantity: 1,
                unitPrice: 2000,
                totalSale: 2000,
                profit: 500,
                paymentMode: 'DEBT',
                amountPaid: 500, // They paid 500, owe 1500
                customerName: 'John Doe',
                date: yesterdayStr
            },
            {
                userPhone: phone,
                name: "Debt Payment",
                quantity: 0,
                unitPrice: 0,
                totalSale: 0,
                profit: 0,
                paymentMode: 'DEBT_PAYMENT',
                amountPaid: 800,
                customerName: 'Jane Smith',
                date: yesterdayStr
            }
        ];

        // 2. Insert into MySQL
        for (const sale of testSales) {
            await Sale.create(sale);
        }

        console.log("✅ 3 Yesterday Sales injected into MySQL!");
        process.exit();
    } catch (error) {
        console.error("❌ Failed to seed sales:", error);
    }
}

seedYesterdaySales();