const jwt = require('jsonwebtoken');

// Middleware to check if a user is logged in or has a valid token
const verifyToken = (req, res, next) => {

    // Look for the token in the headers
    const authHeader = req.headers.authorization;
    
    // If there's no token or it doesn't start with "Bearer ", access is denied
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    // Extract the token by splitting the string
    const token = authHeader.split(' ')[1];

    try {
        // Verify the token using our secret key
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

        // Attach the user's data, like their ID and role, to the request object
        req.user = decodedToken; 
        
        next(); // Move on to the actual route handler
        
    } catch (error) {
        // If the token is invalid or expired, access is denied
        res.status(403).json({ message: "Invalid or expired token." });
    }
};

// Middleware to check if the logged-in user is an administrator
const isAdmin = (req, res, next) => {
    
    // Check the role we attached in verifyToken
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied. Administrator rights required." });
    }
    next(); // Move on to the route handler
};

module.exports = { verifyToken, isAdmin };