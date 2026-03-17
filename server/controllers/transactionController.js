const Transaction = require('../models/Transaction');

// ==========================================
// 1. GET ALL TRANSACTIONS (For logged-in user only)
// ==========================================
exports.getTransactions = async (req, res) => {
    try {
        // NEW: Only find transactions where the 'user' matches the logged-in user's ID!
        const transactions = await Transaction.find({ user: req.user.id });
        
        return res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });
    } catch (error) {
        console.error("Error getting transactions:", error);
        return res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// ==========================================
// 2. ADD A NEW TRANSACTION
// ==========================================
exports.addTransaction = async (req, res) => {
    try {
        const { title, amount, type, category } = req.body;

        const transaction = await Transaction.create({
            user: req.user.id, // NEW: Stamp the transaction with the user's ID
            title,
            amount,
            type,
            category
        });

        return res.status(201).json({
            success: true,
            data: transaction
        });
    } catch (error) {
        console.error("Error adding transaction:", error);
        return res.status(500).json({ success: false, error: 'Server Error. Check your data.' });
    }
};

// ==========================================
// 3. DELETE A TRANSACTION
// ==========================================
exports.deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ success: false, error: 'No transaction found' });
        }

        // NEW: SECURITY CHECK! Make sure the logged-in user actually owns this transaction
        if (transaction.user.toString() !== req.user.id) {
            return res.status(401).json({ success: false, error: 'User not authorized to delete this transaction' });
        }

        await transaction.deleteOne();

        return res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        console.error("Error deleting transaction:", error);
        return res.status(500).json({ success: false, error: 'Server Error' });
    }
};