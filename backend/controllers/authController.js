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

const buildOtpEmailHtml = (otp, purpose) => {
  const isReset = purpose === 'password-reset';
  const heading = isReset ? 'Reset your password' : 'Verify your email';
  const subtitle = isReset
    ? 'Use this one-time verification code to reset your PathPilot account password.'
    : 'Welcome to PathPilot! Enter this one-time verification code to activate your account.';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#F4F1EA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0E1220;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F1EA;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#FFFFFF;border:1px solid #D9D4C6;border-radius:20px;overflow:hidden;box-shadow:0 12px 32px rgba(14,18,32,0.08);">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#FF6A2B 0%,#5B3DF0 55%,#D7F36B 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="background-color:#0E1220;padding:24px 28px;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="width:36px;height:36px;border-radius:10px;background-color:#FF6A2B;text-align:center;vertical-align:middle;font-weight:800;font-size:18px;color:#FFFFFF;">
                    P
                  </td>
                  <td style="padding-left:12px;">
                    <div style="font-size:18px;font-weight:800;color:#FFFFFF;letter-spacing:-0.02em;line-height:1.1;">PathPilot</div>
                    <div style="font-size:10px;font-weight:700;color:#D7F36B;letter-spacing:0.12em;text-transform:uppercase;margin-top:2px;">Cerebral Learning Studio</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 28px;">
              <h1 style="margin:0;font-size:24px;font-weight:800;color:#0E1220;letter-spacing:-0.02em;">${heading}</h1>
              <p style="margin:12px 0 0;font-size:14px;line-height:1.6;color:#5B6070;">${subtitle}</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;">
                <tr>
                  <td align="center" style="background-color:#F4F1EA;border:1.5px dashed #FF6A2B;border-radius:14px;padding:20px 16px;">
                    <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#5B3DF0;margin-bottom:8px;">ONE-TIME PASSCODE (OTP)</div>
                    <div style="font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:800;letter-spacing:10px;color:#0E1220;">${otp}</div>
                  </td>
                </tr>
              </table>
              <p style="margin:0;font-size:13px;line-height:1.6;color:#5B6070;">
                This code expires in <strong style="color:#0E1220;">5 minutes</strong>. If you didn&apos;t request this, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F4F1EA;border-top:1px solid #D9D4C6;padding:16px 28px;font-size:11px;color:#5B6070;text-align:center;">
              Sent by <strong style="color:#0E1220;">PathPilot</strong> · Free Curated Career &amp; Learning Platform
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const sendWithGmailApi = async (email, subject, text, html) => {
  const GMAIL_CLIENT_ID = process.env.GMAIL_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
  const GMAIL_CLIENT_SECRET = process.env.GMAIL_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
  const { GMAIL_REFRESH_TOKEN, EMAIL_USER } = process.env;
  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN || !EMAIL_USER) {
    const error = new Error('Gmail API requires GMAIL_CLIENT_ID (or GOOGLE_CLIENT_ID), GMAIL_CLIENT_SECRET (or GOOGLE_CLIENT_SECRET), GMAIL_REFRESH_TOKEN, and EMAIL_USER.');
    error.code = 'EMAIL_CONFIG';
    throw error;
  }

  const request = async (url, options) => {
    try {
      return await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
    } catch (cause) {
      const error = new Error('Could not connect to Google email services.');
      error.code = cause.name === 'TimeoutError' ? 'EMAIL_TIMEOUT' : 'EMAIL_CONNECTION';
      throw error;
    }
  };

  const tokenResponse = await request('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: GMAIL_CLIENT_ID,
      client_secret: GMAIL_CLIENT_SECRET,
      refresh_token: GMAIL_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  const tokenData = await tokenResponse.json().catch(() => ({}));
  if (!tokenResponse.ok || !tokenData.access_token) {
    const error = new Error(tokenData.error_description || 'Google could not authorize the Gmail API request.');
    error.code = 'EMAIL_AUTH';
    throw error;
  }

  const boundary = `pathpilot_${Date.now()}`;
  const mimeMessage = html
    ? [
        `From: ${EMAIL_USER}`,
        `To: ${email}`,
        `Subject: ${subject}`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/plain; charset="UTF-8"',
        'Content-Transfer-Encoding: 8bit',
        '',
        text,
        `--${boundary}`,
        'Content-Type: text/html; charset="UTF-8"',
        'Content-Transfer-Encoding: 8bit',
        '',
        html,
        `--${boundary}--`,
      ].join('\r\n')
    : [
        `From: ${EMAIL_USER}`,
        `To: ${email}`,
        `Subject: ${subject}`,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        '',
        text,
      ].join('\r\n');
  const raw = Buffer.from(mimeMessage, 'utf8').toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  const sendResponse = await request('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });
  if (!sendResponse.ok) {
    const details = await sendResponse.json().catch(() => ({}));
    const error = new Error(details.error?.message || `Gmail API returned HTTP ${sendResponse.status}.`);
    error.code = sendResponse.status === 401 || sendResponse.status === 403 ? 'EMAIL_AUTH' : 'EMAIL_API';
    throw error;
  }
};

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const sendEmail = async (email, subject, text, html) => {
  const gmailClientId = process.env.GMAIL_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
  const gmailClientSecret = process.env.GMAIL_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
  const hasGmailApiConfig = Boolean(
    gmailClientId &&
    gmailClientSecret &&
    process.env.GMAIL_REFRESH_TOKEN &&
    process.env.EMAIL_USER
  );
  if (hasGmailApiConfig) {
    return sendWithGmailApi(email, subject, text, html);
  }

  // Use HTTPS on Render Free, where outbound SMTP is blocked.
  if (process.env.RESEND_API_KEY) {
    const rawFrom = (process.env.EMAIL_FROM || '').replace(/["'\r\n]+/g, '').trim();
    const isValidFrom = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(rawFrom) || /^[^<>]+<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>$/.test(rawFrom);
    const fromAddress = isValidFrom ? rawFrom : 'PathPilot <onboarding@resend.dev>';
    if (!isValidFrom) {
      console.warn(`Invalid EMAIL_FROM ("${process.env.EMAIL_FROM || ''}"); falling back to "${fromAddress}".`);
    }

    let response;
    try {
      response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from: fromAddress, to: [email], subject, text, ...(html ? { html } : {}) }),
        signal: AbortSignal.timeout(15000),
      });
    } catch (cause) {
      const error = new Error('Could not connect to the email API.');
      error.code = cause.name === 'TimeoutError' ? 'EMAIL_TIMEOUT' : 'EMAIL_CONNECTION';
      throw error;
    }

    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      const error = new Error(details.message || `Email API returned HTTP ${response.status}.`);
      error.code = response.status === 401 ? 'EMAIL_AUTH' : 'EMAIL_API';
      throw error;
    }
    return;
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('Email is not configured. Set RESEND_API_KEY and EMAIL_FROM for Render Free.');
  }

  const primaryPort = Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 465);
  const smtpHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
  const sendViaSmtp = (port) => {
    const smtpTransporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure: port === 465,
      connectionTimeout: 12000,
      greetingTimeout: 12000,
      socketTimeout: 15000,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    return smtpTransporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject,
      text,
      ...(html ? { html } : {}),
    });
  };

  try {
    await sendViaSmtp(primaryPort);
  } catch (smtpError) {
    const isConnErr =
      ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET'].includes(smtpError.code) ||
      /ECONNREFUSED|ETIMEDOUT|ECONNECTION/i.test(smtpError.message || '');
    if (primaryPort === 465 && isConnErr) {
      await sendViaSmtp(587);
      return;
    }
    throw smtpError;
  }
};

const issueOtp = async (email, purpose, subject, message) => {
  const otp = otpGenerator.generate(6, {
    digits: true,
    lowerCaseAlphabets: false,
    upperCaseAlphabets: false,
    specialChars: false,
  });
  await OTP.deleteMany({ email, purpose });
  const record = await OTP.create({ email, otp, purpose });
  try {
    await sendEmail(email, subject, message(otp), buildOtpEmailHtml(otp, purpose));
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
    if (error.code === 'EMAIL_CONFIG') {
      return res.status(503).json({ message: 'Gmail API setup is incomplete. Check the Gmail OAuth variables in the backend service environment.' });
    }
    if (error.code === 'EAUTH' || error.code === 'EMAIL_AUTH') {
      return res.status(503).json({ message: 'Google did not authorize Gmail sending. Check the OAuth credentials and refresh token in the backend service environment.' });
    }
    if (error.code === 'EMAIL_API') {
      return res.status(503).json({ message: `Email provider rejected the request: ${error.message}` });
    }
    if (error.code === 'EMAIL_TIMEOUT' || error.code === 'EMAIL_CONNECTION' || error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT' || error.name === 'TimeoutError' || error.name === 'AbortError') {
      return res.status(503).json({ message: 'Could not connect to the email provider. Check the provider status and backend environment settings, then try again.' });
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
    const isConnErr =
      ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EMAIL_CONNECTION', 'EMAIL_TIMEOUT'].includes(error.code) ||
      /ECONNREFUSED|ETIMEDOUT|ECONNECTION/i.test(error.message || '');
    if (isConnErr) {
      return res.status(503).json({
        message: 'Could not reach the email server (SMTP ports 465/587 blocked on this network). Set RESEND_API_KEY or Gmail API OAuth in backend/.env.'
      });
    }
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
    const isConnErr =
      ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EMAIL_CONNECTION', 'EMAIL_TIMEOUT'].includes(error.code) ||
      /ECONNREFUSED|ETIMEDOUT|ECONNECTION/i.test(error.message || '');
    if (isConnErr) {
      return res.status(503).json({
        message: 'Could not reach the email server (SMTP ports 465/587 blocked on this network). Set RESEND_API_KEY or Gmail API OAuth in backend/.env.'
      });
    }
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
    const isConnErr =
      ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EMAIL_CONNECTION', 'EMAIL_TIMEOUT'].includes(error.code) ||
      /ECONNREFUSED|ETIMEDOUT|ECONNECTION/i.test(error.message || '');
    if (isConnErr) {
      return res.status(503).json({
        message: 'Could not reach the email server (SMTP ports 465/587 blocked on this network). Set RESEND_API_KEY or Gmail API OAuth in backend/.env.'
      });
    }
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
    const isConnErr =
      ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EMAIL_CONNECTION', 'EMAIL_TIMEOUT'].includes(error.code) ||
      /ECONNREFUSED|ETIMEDOUT|ECONNECTION/i.test(error.message || '');
    if (isConnErr) {
      return res.status(503).json({
        message: 'Could not reach the email server (SMTP ports 465/587 blocked on this network). Set RESEND_API_KEY or Gmail API OAuth in backend/.env.'
      });
    }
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
    const isConnErr =
      ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EMAIL_CONNECTION', 'EMAIL_TIMEOUT'].includes(error.code) ||
      /ECONNREFUSED|ETIMEDOUT|ECONNECTION/i.test(error.message || '');
    if (isConnErr) {
      return res.status(503).json({
        message: 'Could not reach the email server (SMTP ports 465/587 blocked on this network). Set RESEND_API_KEY or Gmail API OAuth in backend/.env.'
      });
    }
    res.status(500).json({ message: error.message });
  }
};

export const seedAdmin = async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_ADMIN_SEED !== 'true') {
      return res.status(403).json({ message: 'Admin seeding is disabled in production.' });
    }
    const configuredSecret = process.env.ADMIN_SEED_SECRET;
    if (configuredSecret && req.headers['x-seed-secret'] !== configuredSecret) {
      return res.status(403).json({ message: 'Invalid admin seed secret.' });
    }
    const adminPassword = process.env.ADMIN_SEED_PASSWORD;
    if (!adminPassword || adminPassword.length < 8) {
      return res.status(400).json({ message: 'Set ADMIN_SEED_PASSWORD (min 8 chars) in backend/.env before seeding an admin.' });
    }

    const adminEmail = normalizeEmail(process.env.ADMIN_SEED_EMAIL || 'admin@pathpilot.com');
    const adminExists = await User.findOne({ email: adminEmail });
    if (adminExists) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    const adminUser = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      isEmailVerified: true
    });

    res.status(201).json({
      message: 'Admin seeded successfully',
      admin: { _id: adminUser._id, name: adminUser.name, email: adminUser.email, role: adminUser.role }
    });
  } catch (error) {
    const isConnErr =
      ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EMAIL_CONNECTION', 'EMAIL_TIMEOUT'].includes(error.code) ||
      /ECONNREFUSED|ETIMEDOUT|ECONNECTION/i.test(error.message || '');
    if (isConnErr) {
      return res.status(503).json({
        message: 'Could not reach the email server (SMTP ports 465/587 blocked on this network). Set RESEND_API_KEY or Gmail API OAuth in backend/.env.'
      });
    }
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
    const isConnErr =
      ['ECONNREFUSED', 'ETIMEDOUT', 'ECONNECTION', 'ESOCKET', 'EMAIL_CONNECTION', 'EMAIL_TIMEOUT'].includes(error.code) ||
      /ECONNREFUSED|ETIMEDOUT|ECONNECTION/i.test(error.message || '');
    if (isConnErr) {
      return res.status(503).json({
        message: 'Could not reach the email server (SMTP ports 465/587 blocked on this network). Set RESEND_API_KEY or Gmail API OAuth in backend/.env.'
      });
    }
    res.status(500).json({ message: error.message });
  }
};
