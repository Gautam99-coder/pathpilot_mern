import mongoose from 'mongoose';

const subscriptionHistorySchema = new mongoose.Schema(
  {
    event: { type: String, required: true },
    status: { type: String, default: '' },
    orderId: { type: String, default: '' },
    paymentId: { type: String, default: '' },
    amount: { type: Number, default: 0 },
    paymentMode: { type: String, enum: ['test', 'live'], default: 'test' },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now }
  },
  { _id: false }
);

const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    plan: { type: String, enum: ['free', 'pro'], default: 'free' },
    status: {
      type: String,
      enum: ['active', 'pending', 'failed', 'expired'],
      default: 'active'
    },
    paymentMode: { type: String, enum: ['test', 'live'], default: 'test' },
    amount: { type: Number, default: 0 },
    amountPaise: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    receipt: { type: String, default: '' },
    orderId: { type: String, default: '', index: true },
    paymentId: { type: String, default: '' },
    signature: { type: String, default: '' },
    activatedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    isDevGrant: { type: Boolean, default: false },
    history: [subscriptionHistorySchema]
  },
  { timestamps: true }
);

subscriptionSchema.index({ plan: 1, status: 1, paymentMode: 1 });

export default mongoose.model('Subscription', subscriptionSchema);
