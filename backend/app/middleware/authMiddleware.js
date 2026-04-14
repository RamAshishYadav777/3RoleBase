const jwt = require('jsonwebtoken');
const User = require('../model/UserModel');

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies?.token || req.cookies?.admintoken || req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'User not logged in.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
        const userId = decoded.id || decoded._id;

        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'User not logged in.' });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: 'User not logged in.' });
    }
};

module.exports = authMiddleware;
