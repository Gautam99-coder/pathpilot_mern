import User from '../models/User.js';
import OTP from '../models/OTP.js';
import Contact from '../models/Contact.js';
import Notification from '../models/Notification.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import otpGenerator from 'otp-generator';
import { invalidateUserCache } from '../middleware/authMiddleware.js';

const OTP_TTL_MS = 5 * 60 * 1000;
let transporter;
const normalizeEmail = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const findValidOtp = (email, otp, purpose) => OTP.findOne({ email, otp, purpose, createdAt: { $gt: new Date(Date.now() - OTP_TTL_MS) } });

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const sendEmail = async (email, subject, text) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('Gmail SMTP is not configured. Set EMAIL_USER and EMAIL_PASS on the backend service.');
  }

  const port = Number(process.env.SMTP_PORT || 465);
  transporter ||= nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port,
    secure: port === 465,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject,
    text,
  });
};

const issueOtp = async (email, purpose, subject, message) => {
  const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false });
  await OTP.deleteMany({ email, purpose });
  const record = await OTP.create({ email, otp, purpose });
  try {
    await sendEmail(email, subject, message(otp));
  } catch (error) {
    await OTP.deleteOne({ _id: record._id });
    throw error;
  }
};

export const registerUser = async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = normalizeEmail(req.body.email);
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
      return res.status(400).json({ message: 'Name, valid email, and a password of at least 6 characters are required.' });
    }

    const userExists = await User.findOne({ email });
    if (userExists?.isEmailVerified) {
      return res.status(400).json({ message: 'This email is already registered and verified. Please log in.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    if (userExists) {
      userExists.name = name;
      userExists.password = hashedPassword;
      await userExists.save();
    } else {
      await User.create({ name, email, password: hashedPassword });
    }

    await issueOtp(email, 'email-verification', 'PathPilot Verification OTP', otp => `Your PathPilot verification code is ${otp}. It expires in 5 minutes.`);

    res.status(userExists ? 200 : 201).json({ message: 'Verification code sent. Please check your email.' });
  } catch (error) {
    console.error('Registration failed:', error.code || error.name, error.message);
    if (error.code === 'EAUTH') {
      return res.status(503).json({ message: 'Gmail rejected the credentials. Set EMAIL_USER to the Gmail address and EMAIL_PASS to its 16-character Google app password in the backend service settings.' });
    }
    if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT' || error.name === 'TimeoutError' || error.name === 'AbortError') {
      return res.status(503).json({ message: 'Gmail SMTP connection timed out. Render Free blocks SMTP; use a paid Render service for Nodemailer SMTP, then set SMTP_PORT to 465 or 587 in the backend environment.' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';
    const otpRecord = await findValidOtp(email, otp, 'email-verification');

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email });
    if (user) {
      user.isEmailVerified = true;
      await user.save();
      await OTP.deleteOne({ _id: otpRecord._id });
      
      const token = generateToken(user._id);
      res.status(200).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isEmailVerified && user.role !== 'admin') {
      return res.status(401).json({ message: 'Please verify your email first' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (user && isMatch) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await issueOtp(email, 'password-reset', 'PathPilot Password Reset OTP', otp => `Your PathPilot password reset code is ${otp}. It expires in 5 minutes.`);

    res.status(200).json({ message: 'OTP sent to email' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';
    const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    const otpRecord = await findValidOtp(email, otp, 'password-reset');

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    
    await OTP.deleteOne({ _id: otpRecord._id });

    res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProfile = async (req, res) => {
  // req.user is already loaded by authMiddleware — no extra DB query needed
  res.json(req.user);
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      const name = typeof req.body.name === 'string' ? req.body.name.trim() : user.name;
      const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : user.email;

      if (!name) {
        return res.status(400).json({ message: 'Full name is required' });
      }

      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }

      const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,}$/i;
      if (!emailPattern.test(email)) {
        return res.status(400).json({ message: 'Enter a valid email address' });
      }

      if (email !== user.email) {
        const existingUser = await User.findOne({ email, _id: { $ne: user._id } });
        if (existingUser) {
          return res.status(400).json({ message: 'Email already exists' });
        }
      }

      user.name = name;
      user.email = email;

      if (typeof req.body.bio === 'string') user.bio = req.body.bio;
      if (typeof req.body.location === 'string') user.location = req.body.location;
      if (typeof req.body.website === 'string') user.website = req.body.website;
      if (typeof req.body.phone === 'string') user.phone = req.body.phone;
      
      // Ensure status is always valid before saving
      if (!user.status || !['active', 'banned'].includes(user.status)) {
        user.status = 'active';
      }
      
      if (req.body.avatar) {
        user.avatar = req.body.avatar;
      }

      const updatedUser = await user.save();
      invalidateUserCache(updatedUser._id);

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        bio: updatedUser.bio,
        location: updatedUser.location,
        website: updatedUser.website,
        phone: updatedUser.phone,
        avatar: updatedUser.avatar,
        token: generateToken(updatedUser._id)
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const seedAdmin = async (req, res) => {
  try {
    const adminExists = await User.findOne({ email: 'admin@pathpilot.com' });
    if (adminExists) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('123abc', salt);

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@pathpilot.com',
      password: hashedPassword,
      role: 'admin',
      isEmailVerified: true
    });

    res.status(201).json({ message: 'Admin seeded successfully', admin });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitContactMessage = async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const subject = typeof req.body.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    const source = req.body.source === 'user' ? 'user' : 'guest';

    if (!name) {
      return res.status(400).json({ message: 'Full name is required' });
    }

    const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,}$/i;
    if (!email || !emailPattern.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email address' });
    }

    if (!subject) {
      return res.status(400).json({ message: 'Subject is required' });
    }

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const contact = await Contact.create({
      name,
      email,
      subject,
      message,
      source
    });

    await Notification.create({
      title: `New contact from ${name}`,
      message: subject,
      type: 'contact',
      audience: 'admins'
    });

    res.status(201).json({
      message: 'Your message has been sent successfully',
      contactId: contact._id
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
