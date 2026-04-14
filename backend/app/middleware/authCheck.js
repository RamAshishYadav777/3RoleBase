const jwt = require("jsonwebtoken");

const authCheck = (req, res, next) => {
    const token = (req.cookies && req.cookies.token) ||
        (req.headers.authorization && req.headers.authorization.split(' ')[1]);

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key', (err, data) => {
            if (err) {
                return res.status(401).json({ success: false, message: "User not logged in." });
            }
            req.user = data;
            return next();
        });
    } else {
        return res.status(401).json({ success: false, message: "User not logged in." });
    }
};

module.exports = authCheck;
