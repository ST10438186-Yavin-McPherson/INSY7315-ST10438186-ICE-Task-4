const mongoose = require('mongoose');

// Define the structure of our Photo data
const photoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: false // Description is optional
    },
    imageUrl: {
        type: String,
        required: true // The secure URL from Cloudinary
    },
    cloudinaryPublicId: {
        type: String,
        required: true // We need this ID to delete the image from Cloudinary, if required
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Links this photo to a specific User document
        required: true
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Photo', photoSchema);