const jwt = require('jsonwebtoken');
const User = require('../models/User');

// The 'next' parameter is the instruction to "let the request pass to the next step"
const protect = async (req, res, next) => {
    let token;

    // 1. Check if the request has an authorization header that starts with 'Bearer'
    // (Standard way to send tokens: "Bearer <token_string>")
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // 2. Extract the token from the header string
            token = req.headers.authorization.split(' ')[1];

            // 3. Verify the token using our Secret Key
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 4. Find the user in the database using the ID inside the token
            // We use .select('-password') so we don't accidentally pass the password along
            req.user = await User.findById(decoded.id).select('-password');

            // 5. Let the request proceed to the Controller!
            next();
        } catch (error) {
            console.error("Token verification failed:", error);
            res.status(401).json({ success: false, message: 'Not authorized, token failed' });
        }
    }

    // 6. If no token was found at all
    if (!token) {
        res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
    }
};

module.exports = { protect };