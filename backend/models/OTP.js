import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  otp: { type: String, required: true },
  purpose: { type: String, enum: ['email-verification', 'password-reset'], default: 'email-verification', required: true },
  createdAt: { type: Date, default: Date.now, expires: 300 } // TTL cleanup; handlers enforce expiry immediately.
});

export default mongoose.model('OTP', otpSchema);
