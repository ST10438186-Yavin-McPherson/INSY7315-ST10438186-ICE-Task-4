const mongoose = require('mongoose');

// Define the structure of our User data
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true, // No two users can have the same email
        lowercase: true // Automatically converts email to lowercase to ignore uppercase/lowercase differences
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'], // Role must be one of these two words
        default: 'user' // Every new account starts as a normal user
    }
}, { 
    timestamps: true // Automatically creates 'createdAt' and 'updatedAt' fields
});

module.exports = mongoose.model('User', userSchema);