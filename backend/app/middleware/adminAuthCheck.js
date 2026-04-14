const jwt = require("jsonwebtoken");

const adminAuthCheck = (req, res, next) => {
    const token = (req.cookies && req.cookies.admintoken) ||
        (req.headers.authorization && req.headers.authorization.split(' ')[1]);

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key', (err, data) => {
            if (err) {
                return res.status(401).json({ success: false, message: "Invalid or expired admin token" });
            }
            if (data.role !== 'admin') {
                return res.status(403).json({ success: false, message: "Forbidden: Admin privileges required" });
            }
            req.admin = data;
            return next();
        });
    } else {
        return res.status(401).json({ success: false, message: "Admin authorization required" });
    }
};

module.exports = adminAuthCheck;
