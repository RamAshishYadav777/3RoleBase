const User = require('../model/UserModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const StatusCode = require('../utils/statusCode');
const sendEmail = require('../utils/sendMail');
const OTPModel = require('../model/otpModel');

class AuthController {
    async register(req, res) {
        try {
            const { name, email, password, role } = req.body
            if (!name || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "all fields are required"
                })
            }

            const salt = await bcrypt.genSalt(10);
            const hasgPassword = await bcrypt.hash(password, salt);
            const userRole = (role || 'employee').toLowerCase();

            const existUser = await User.findOne({ email })
            if (existUser) {
                if (existUser.is_verified) {
                    return res.status(400).json({
                        success: false,
                        message: "user already exist"
                    })
                }
                existUser.name = name;
                existUser.password = hasgPassword;
                existUser.role = userRole;
                existUser.is_admin = userRole === 'admin' ? 'admin' : 'user';
                await existUser.save();
                await sendEmail(req, existUser);
                return res.status(200).json({
                    success: true,
                    message: "User was already registered but unverified. New OTP sent! ✅",
                    data: { id: existUser._id, name: existUser.name, email: existUser.email, role: existUser.role }
                });
            }
            const userdata = new User({
                name,
                email,
                password: hasgPassword,
                role: userRole,
                is_admin: userRole === 'admin' ? 'admin' : 'user'
            })
            const user = await userdata.save()
            await sendEmail(req, user)
            return res.status(201).json({
                success: true,
                message: "user Register successfully and otp send to your email please verify your email",
                data: { id: user._id, name: user.name, email: user.email, role: user.role }
            })

        } catch (err) {
            console.log(err);
            res.status(500).json({ success: false, message: "Registration failed", error: err.message });
        }
    }

    async verify(req, res) {
        try {
            const { email, otp } = req.body;
            if (!email || !otp) {
                return res.status(400).json({ success: false, message: "All fields are required" });
            }
            const existingUser = await User.findOne({ email });

            if (!existingUser) {
                return res.status(404).json({ success: false, message: "Email doesn't exists" });
            }

            if (existingUser.is_verified) {
                return res.status(400).json({ success: false, message: "Email is already verified" });
            }
            const emailVerification = await OTPModel.findOne({ userId: existingUser._id, otp });
            if (!emailVerification) {
                if (!existingUser.is_verified) {
                    await sendEmail(req, existingUser);
                    return res.status(400).json({ success: false, message: "Invalid OTP, new OTP sent to your email" });
                }
                return res.status(400).json({ success: false, message: "Invalid OTP" });
            }
            const currentTime = new Date();
            const expirationTime = new Date(emailVerification.createdAt.getTime() + 5 * 60 * 1000);
            if (currentTime > expirationTime) {
                await sendEmail(req, existingUser);
                return res.status(400).json({ success: false, message: "OTP expired, new OTP sent to your email" });
            }
            existingUser.is_verified = true;
            await existingUser.save();

            await OTPModel.deleteMany({ userId: existingUser._id });
            return res.status(200).json({ success: true, message: "Email verified successfully" });


        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, message: "Unable to verify email, please try again later" });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "all fields are required"
                })
            }
            const user = await User.findOne({ email })
            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: "user not found"
                })
            }
            const isMatch = await bcrypt.compare(password, user.password)
            if (!isMatch) {
                return res.status(400).json({
                    success: false,
                    message: "password does not match"
                })
            }
            if (!user.is_verified) {
                return res.status(401).json({ 
                    success: false, 
                    message: "Email not verified. Please verify your OTP first." 
                });
            }

            if (user && user.is_admin == "user") {

                const token = jwt.sign({
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }, process.env.JWT_SECRET || 'fallback_secret_key', { expiresIn: "1h" })

                res.cookie("token", token, { httpOnly: true, maxAge: 3600000 });

                return res.status(200).json({
                    success: true,
                    message: "user login successfully",
                    data: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    },
                    token: token
                })
            } else {
                return res.status(400).json({
                    success: false,
                    message: "login failed"
                })
            }

        } catch (error) {
            console.error("Login Error:", error);
            return res.status(StatusCode.SERVER_ERROR).json({
                success: false,
                message: "login failed",
                error: error.message
            })
        }
    }

    async dashboard(req, res) {
        try {
            return res.status(200).json({
                success: true,
                message: "welcome to user dashboard",
                data: req.user
            })

        } catch (error) {
            console.log(error);
        }
    }

    async profile(req, res) {
        try {
            return res.status(200).json({
                success: true,
                message: "welcome to user dashboard",
                data: req.user
            })

        } catch (error) {
            console.log(error);
        }
    }

    async logout(req, res) {
        res.clearCookie("token");
        return res.status(200).json({ success: true, message: "User logged out successfully" });
    }

    async getAllUsers(req, res) {
        try {
            const users = await User.find({}, '-password');
            return res.status(200).json({ success: true, data: users });
        } catch (error) {
            console.error("Get Users Error:", error);
            return res.status(500).json({ success: false, message: "Failed to fetch users" });
        }
    }

    async updateUser(req, res) {
        try {
            const { id } = req.params;
            const updates = req.body;
            delete updates.password;

            const user = await User.findByIdAndUpdate(id, updates, { new: true });
            if (!user) return res.status(404).json({ success: false, message: "User not found" });

            return res.status(200).json({ success: true, message: "User updated successfully", data: user });
        } catch (error) {
            console.error("Update User Error:", error);
            return res.status(500).json({ success: false, message: "Failed to update user" });
        }
    }

    async toggleUserStatus(req, res) {
        try {
            const { id } = req.params;
            const user = await User.findById(id);
            if (!user) return res.status(404).json({ success: false, message: "User not found" });

            user.isActive = !user.isActive;
            await user.save();

            return res.status(200).json({ 
                success: true, 
                message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
                data: user 
            });
        } catch (error) {
            console.error("Toggle Status Error:", error);
            return res.status(500).json({ success: false, message: "Failed to toggle status" });
        }
    }
}

module.exports = new AuthController();
