const express = require('express');
const router = express.Router();

const { getTransactions, addTransaction, deleteTransaction } = require('../controllers/transactionController');

// NEW: Import our Security Guard
const { protect } = require('../middleware/authMiddleware');

// NEW: We place 'protect' right before the controller functions. 
// If 'protect' fails, it stops the request. If it succeeds, it moves to getTransactions/addTransaction.
router.route('/')
    .get(protect, getTransactions)
    .post(protect, addTransaction);

router.route('/:id')
    .delete(protect, deleteTransaction);

module.exports = router;