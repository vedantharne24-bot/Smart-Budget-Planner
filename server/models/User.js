const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // The password scrambler

// 1. Define the User Blueprint
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true // SECURITY: No two users can have the same email
    },
    password: {
        type: String,
        required: [true, 'Please add a password']
    }
}, {
    timestamps: true
});

// 2. MAGIC: Automatically hash the password before saving to MongoDB
userSchema.pre('save', async function() {
    // If the password hasn't been changed, move on
    if (!this.isModified('password')) {
        return;
    }

    // Scramble the password 10 times (called a "salt")
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});
// 3. Export the Model
module.exports = mongoose.model('User', userSchema);