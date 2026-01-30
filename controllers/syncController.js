const Sale = require('../models/Sale');
const Stock = require('../models/Stock');

const Debt = require('../models/Debt');

// --- 1. Handle Sync (The "Boom" Uploads) ---
exports.handleSync = async (req, res) => {
    const { batch } = req.body;
    const phone = req.headers['x-user-phone'];

    if (!phone) return res.status(401).json({ success: false, error: "Identification missing" });

    try {
        // We use Promise.all to handle the batch in parallel - much faster!
        await Promise.all(batch.map(async (item) => {
            const s = item.data;

            switch (item.type) {
                case 'SALE_RECORD': {
                    await Sale.findOneAndUpdate(
                        { saleId: s.saleId, userPhone: phone },
                        {
                            userPhone: phone,
                            saleId: s.saleId,
                            name: s.name,
                            quantity: s.quantity,
                            unitPrice: s.unitPrice,
                            totalSale: s.totalSale,
                            profit: s.profit,
                            paymentMode: s.paymentMode,
                            amountPaid: s.amountPaid,
                            customerName: s.customerName,
                            date: s.date
                        },
                        { upsert: true }
                    );

                    if (s.paymentMode === 'DEBT') {
                        const remaining = Number(s.totalSale) - Number(s.amountPaid);
                        if (remaining > 0) {
                            await Debt.findOneAndUpdate(
                                { customerName: s.customerName, userPhone: phone },
                                {
                                    amount: s.totalSale,
                                    remainingBalance: remaining,
                                    status: 'UNPAID',
                                    date: s.date
                                },
                                { upsert: true }
                            );
                        }
                    }
                    break;
                }

                case 'STOCK_UPDATE': {
                    if (!s.id || !s.action) break;
                    if (s.action === 'DELETE') {
                        await Stock.deleteOne({ id: s.id, userPhone: phone });
                    } else {
                        await Stock.findOneAndUpdate(
                            { id: s.id, userPhone: phone },
                            {
                                name: s.name || "Unnamed Item",
                                buyingPrice: Number(s.buying ?? 0),
                                sellingPrice: Number(s.selling ?? 0),
                                quantity: Number(s.quantity ?? 0),
                                updatedAt: s.updatedAt ? new Date(s.updatedAt) : new Date(),
                            },
                            { upsert: true }
                        );
                    }
                    break;
                }

                case 'DAY_ARCHIVE': {
                    await Archive.findOneAndUpdate(
                        { userPhone: phone, date: s.date },
                        {
                            $inc: { 
                                totalSales: Number(s.totalSales || 0), 
                                totalProfit: Number(s.totalProfit || 0) 
                            },
                            $set: { data: JSON.stringify(s) }
                        },
                        { upsert: true }
                    );
                    break;
                }

                case 'DEBT_PAYMENT': {
                    if (parseFloat(s.remainingBalance) <= 0.1) {
                        await Debt.deleteOne({ customerName: s.customer, userPhone: phone });
                    } else {
                        await Debt.findOneAndUpdate(
                            { customerName: s.customer, userPhone: phone },
                            {
                                amount: s.amount,
                                remainingBalance: s.remainingBalance,
                                status: s.status
                            },
                            { upsert: true }
                        );
                    }
                    break;
                }
            }
        }));

        res.status(200).json({ success: true });
    } catch (e) {
        console.error("❌ Sync Error:", e);
        res.status(500).json({ success: false });
    }
};

// --- 2. Download Stock ---
exports.getStock = async (req, res) => {
    try {
        const phone = req.headers['x-user-phone'];
        const stock = await Stock.find({ userPhone: phone });
        // Map to match your Flutter's expected field names
        const formattedStock = stock.map(item => ({
            id: item.id,
            name: item.name,
            buying: item.buyingPrice,
            selling: item.sellingPrice,
            quantity: item.quantity,
            category: item.category
        }));
        res.json(formattedStock);
    } catch (error) {
        res.status(500).json([]);
    }
};

// --- 3. Download Sales (Last 30 Days) ---
exports.getSales = async (req, res) => {
    try {
        const phone = req.headers['x-user-phone'];
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 30);

        const sales = await Sale.find({ 
            userPhone: phone,
            createdAt: { $gte: cutoff } 
        }).sort({ date: -1 });

        res.json(sales);
    } catch (error) {
        res.status(500).json([]);
    }
};