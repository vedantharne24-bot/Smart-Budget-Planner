const express = require('express');
const router = express.Router();

// Import the functions from our Auth Manager (Controller)
const { registerUser, loginUser } = require('../controllers/authController');

// Define the routes
// 1. When a POST request comes to '/register', trigger registerUser
router.post('/register', registerUser);

// 2. When a POST request comes to '/login', trigger loginUser
router.post('/login', loginUser);

module.exports = router;