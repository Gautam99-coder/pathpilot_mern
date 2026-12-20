import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'node:dns';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

dns.setServers(['1.1.1.1', '8.8.8.8']);

const adminEmail = (process.argv[2] || 'admin@pathpilot.io').trim().toLowerCase();
const adminPassword = process.argv[3] || 'admatuaG123';
const adminName = process.argv[4] || 'PathPilot Admin';

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    const admin = await User.findOneAndUpdate(
      { email: adminEmail },
      {
        $set: {
          name: adminName,
          email: adminEmail,
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          isEmailVerified: true
        }
      },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );

    console.log(`Admin ready: ${admin.email} (role: ${admin.role}, verified: ${admin.isEmailVerified})`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed admin:', err);
    process.exit(1);
  }
};

seedAdmin();
