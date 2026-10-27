import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    careerPath: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerPath', required: true },
    enrollment: { type: mongoose.Schema.Types.ObjectId, ref: 'Enrollment', default: null },
    amount: { type: Number, required: true, min: 1 },
    amountPaise: { type: Number, required: true, min: 100 },
    currency: { type: String, default: 'INR' },
    receipt: { type: String, required: true, unique: true },
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String, default: '' },
    signature: { type: String, default: '' },
    status: {
      type: String,
      enum: ['created', 'paid', 'failed'],
      default: 'created'
    },
    paidAt: { type: Date, default: null },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

donationSchema.index({ user: 1, careerPath: 1, createdAt: -1 });
donationSchema.index({ status: 1, paidAt: -1 });

const Donation = mongoose.model('Donation', donationSchema);

export default Donation;
