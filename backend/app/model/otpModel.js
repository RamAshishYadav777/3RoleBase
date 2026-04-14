const mongoose = require("mongoose");

const OTPMSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  otp: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: '5m' }
});

const OTPModel = mongoose.model("EmailVerification", OTPMSchema);

module.exports = OTPModel;
