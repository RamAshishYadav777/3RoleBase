const User = require("../model/UserModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

class AdminAuthController {

    async loginPost(req, res) {
        try {
            const { email, password } = req.body;
            if (!(email && password)) {
                return res.status(400).json({ success: false, message: "All inputs are required" });
            }

            const user = await User.findOne({ email });

            if (!user) {
                return res.status(401).json({ success: false, message: "User not found" });
            }

            if (user.is_admin !== "admin") {
                return res.status(403).json({ success: false, message: "Unauthorized access: You are not an admin" });
            }

            if (!user.isActive) {
                return res.status(403).json({ success: false, message: "Account is deactivated. Contact support." });
            }

            if (!user.is_verified) {
                return res.status(403).json({ success: false, message: "Email not verified. Please verify your OTP first." });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ success: false, message: "Password does not match" });
            }

            const payload = {
                _id: user._id,
                name: user.name || "Admin User",
                email: user.email,
                role: user.role
            };

            const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback_secret_key', { expiresIn: "2h" });

            res.cookie("admintoken", token, { httpOnly: true, maxAge: 2 * 60 * 60 * 1000 }); // setting cookie for 2 hrs

            console.log(`[LOG]: Admin Login - ${user.name}`);

            return res.status(200).json({
                success: true,
                message: "Admin login successful",
                data: payload,
                token: token
            });

        } catch (error) {
            console.error("Admin Login Error:", error);
            return res.status(500).json({ success: false, message: "Login failed", error: error.message });
        }
    }

    async dashboard(req, res) {
        return res.status(200).json({
            success: true,
            message: "Welcome to Admin Dashboard",
            data: req.admin
        });
    }

    async logout(req, res) {
        res.clearCookie("admintoken");
        return res.status(200).json({ success: true, message: "Admin logged out successfully" });
    }
}

module.exports = new AdminAuthController();
