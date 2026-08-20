// Import required packages
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

// Load environment variables from the .env file
dotenv.config();

// Initialize the Express application
const app = express();

// Middleware setup
app.use(cors()); 
app.use(express.json()); 

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Successfully connected to MongoDB!"))
    .catch((error) => console.error("Database connection failed:", error));

// Import the files from the routes folder
const authRoutes = require('./routes/rauth');
const userRoutes = require('./routes/ruser');
const photoRoutes = require('./routes/rphotos');

// Connect the imported routes to the specific URL paths the assignment asks for
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/photos', photoRoutes);

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});