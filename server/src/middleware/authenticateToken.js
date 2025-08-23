const { verifyAccessToken } = require("../utils/jwt.js");

const authenticateToken = async (req, res, next) => {
    try {
        console.log('=== AUTH MIDDLEWARE START ===');
        console.log('Headers:', req.headers.authorization);
        
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            console.log('No auth header or wrong format');
            return res.status(401).json({
                success: false,
                message: "Access token required",
                statusCode: 401
            });
        }
        
        const token = authHeader.split(' ')[1];
        console.log('Token extracted:', token ? 'Token exists' : 'No token');
        
        const decoded = verifyAccessToken(token);
        console.log('Decoded token:', decoded);
        
        if (!decoded) {
            console.log('Token verification failed');
            return res.status(403).json({
                success: false,
                message: "Invalid or expired token",
                statusCode: 403
            });
        }
        
        req.user = decoded;
        console.log('Auth successful, user:', decoded);
        next();
    } catch (error) {
        console.error('=== AUTH MIDDLEWARE ERROR ===');
        console.error('Authentication error:', error);
        res.status(401).json({
            success: false,
            message: "Authentication failed",
            statusCode: 401
        });
    }
};

module.exports = authenticateToken;