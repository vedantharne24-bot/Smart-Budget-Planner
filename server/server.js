// 1. IMPORT REQUIRED TOOLS
const express = require('express'); 
const cors = require('cors');       
const dotenv = require('dotenv');   
const mongoose = require('mongoose'); 

// Import our routes
const transactions = require('./routes/transactionRoutes');
const users = require('./routes/userRoutes'); // NEW: Import user routes

// 2. LOAD ENVIRONMENT VARIABLES
dotenv.config();

// 3. INITIALIZE THE EXPRESS APP
const app = express();

// 4. SETUP MIDDLEWARE
app.use(express.json()); 
app.use(cors());         

// 5. CONNECT TO MONGODB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log(`=================================`);
        console.log(`✅ MongoDB Connected Successfully!`);
        console.log(`=================================`);
    })
    .catch((error) => {
        console.log(`❌ MongoDB Connection Error:`, error);
    });

// 6. SETUP API ROUTES
// Connect the traffic cops to their specific URLs
app.use('/api/transactions', transactions);
app.use('/api/users', users); // NEW: Any request starting with /api/users goes to userRoutes

// Basic test route
app.get('/', (req, res) => {
    res.send('Smart Budget Planner API is running successfully!');
});

// 7. START THE SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});