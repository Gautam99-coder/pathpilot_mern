import CareerPath from '../models/CareerPath.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import Contact from '../models/Contact.js';
import Enrollment from '../models/Enrollment.js';
import Donation from '../models/Donation.js';
import { invalidateUserCache } from '../middleware/authMiddleware.js';
import nodemailer from 'nodemailer';
import { validateImportedCourse } from '../utils/courseImportValidation.js';
import { getGroqModel } from '../utils/groqClient.js';

export const importCareerPaths = async (req, res) => {
  const courses = req.body?.courses;
  if (!Array.isArray(courses) || courses.length === 0 || courses.length > 100) {
    return res.status(400).json({ message: 'Provide between 1 and 100 selected courses.' });
  }

  const results = await Promise.all(courses.map(async (course) => {
    const label = typeof course?.title === 'string' ? course.title : '(untitled course)';
    const validationErrors = validateImportedCourse(course);
    if (validationErrors.length) return { title: label, status: 'failed', errors: validationErrors };

    try {
      const title = course.title.trim();
      const titleKey = title.toLocaleLowerCase('en-US');
      const duplicate = await CareerPath.findOne({ titleKey }).select('_id').lean();
      if (duplicate) return { title, status: 'skipped', reason: 'A course with this title already exists.' };

      const document = {
        title,
        titleKey,
        description: course.description.trim(),
        image: course.image,
        category: course.category.trim(),
        phases: course.phases.map(phase => ({
          title: phase.title.trim(),
          description: phase.description || '',
          content: phase.content,
          ...(phase.videoUrl ? { links: [{ title: 'Learning resource', url: phase.videoUrl }] } : {}),
          ...(phase.files ? { files: phase.files } : {}),
          ...(phase.links ? { links: [...(phase.videoUrl ? [{ title: 'Learning resource', url: phase.videoUrl }] : []), ...phase.links] } : {}),
          quizzes: phase.quizzes.map(quiz => ({ question: quiz.question.trim(), options: quiz.options, correctAnswer: Number.isInteger(quiz.correctAnswer) ? quiz.options[quiz.correctAnswer] : quiz.correctAnswer }))
        })),
        ...(course.metadata ? { metadata: course.metadata } : {})
      };

      const created = await CareerPath.create(document);
      return { title, status: 'imported', id: created._id };
    } catch (error) {
      if (error.code === 11000) return { title: label, status: 'skipped', reason: 'A course with this title already exists.' };
      console.error(`Bulk course import failed for "${label}":`, error.message);
      return { title: label, status: 'failed', errors: [error.message] };
    }
  }));

  res.status(200).json({ summary: { imported: results.filter(item => item.status === 'imported').length, skipped: results.filter(item => item.status === 'skipped').length, failed: results.filter(item => item.status === 'failed').length }, results });
};

const sendAdminReplyEmail = async ({ to, subject, message }) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    text: message
  });
};

// --- Dashboard Stats ---
export const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalPaths, totalEnrollments, recentUsers, donationTotals, recentDonations, unreadContacts, unreadAdminNotifications] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      CareerPath.countDocuments(),
      Enrollment.countDocuments(),
      User.find({}).sort({ createdAt: -1 }).limit(5).select('name email createdAt'),
      Donation.aggregate([
        { $match: { status: 'paid' } },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$amount' },
            totalCount: { $sum: 1 }
          }
        }
      ]),
      Donation.find({ status: 'paid' })
        .sort({ paidAt: -1, createdAt: -1 })
        .limit(5)
        .populate('user', 'name email')
        .populate('careerPath', 'title')
        .lean(),
      Contact.countDocuments({ status: 'new' }),
      Notification.countDocuments({ audience: 'admins', isRead: false })
    ]);

    res.json({
      totalUsers,
      totalPaths,
      totalEnrollments,
      totalDonations: donationTotals[0]?.totalCount || 0,
      totalDonationAmount: donationTotals[0]?.totalAmount || 0,
      unreadContacts,
      unreadAdminNotifications,
      recentActivity: recentUsers.map(u => ({
        text: `New user registered - ${u.name}`,
        time: new Date(u.createdAt).toLocaleDateString()
      })),
      recentDonations: recentDonations.map(donation => ({
        donor: donation.user?.name || 'Unknown donor',
        email: donation.user?.email || '',
        careerPath: donation.careerPath?.title || 'Career Path',
        amount: donation.amount,
        time: new Date(donation.paidAt || donation.createdAt).toLocaleDateString()
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Career Paths ---

export const createCareerPath = async (req, res) => {
  try {
    const newPath = new CareerPath(req.body);
    const createdPath = await newPath.save();
    res.status(201).json(createdPath);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCareerPath = async (req, res) => {
  try {
    const updatedPath = await CareerPath.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedPath) return res.status(404).json({ message: 'Path not found' });
    res.json(updatedPath);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCareerPath = async (req, res) => {
  try {
    const path = await CareerPath.findByIdAndDelete(req.params.id);
    if (!path) return res.status(404).json({ message: 'Path not found' });
    res.json({ message: 'Path deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Users ---

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');

    // Ensure all users have valid status field
    const usersWithValidStatus = users.map(user => {
      const userObj = user.toObject();
      if (!userObj.status || !['active', 'banned'].includes(userObj.status)) {
        userObj.status = 'active';
      }
      return userObj;
    });

    res.json(usersWithValidStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const { name, email, password = 'password123', role = 'user', status = 'active', phone, location, bio, website } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const bcrypt = await import('bcryptjs');
    const hashed = await bcrypt.default.hash(password, 10);

    // Ensure status is always lowercase and valid
    const validStatus = status ? status.toLowerCase() : 'active';

    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
      status: validStatus,
      phone: phone || '',
      location: location || '',
      bio: bio || '',
      website: website || '',
      isEmailVerified: true
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      phone: user.phone,
      location: user.location,
      bio: user.bio,
      website: user.website
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.role = req.body.role || user.role;
      // Ensure status is always lowercase and valid
      user.status = req.body.status ? req.body.status.toLowerCase() : (user.status || 'active');

      const updatedUser = await user.save();
      invalidateUserCache(updatedUser._id);
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
        isEmailVerified: updatedUser.isEmailVerified,
        avatar: updatedUser.avatar
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    invalidateUserCache(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Notifications ---

export const sendNotification = async (req, res) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    const type = typeof req.body.type === 'string' ? req.body.type : 'update';
    const audience = typeof req.body.audience === 'string' ? req.body.audience : 'all';

    if (!title) return res.status(400).json({ message: 'Title is required' });
    if (!message) return res.status(400).json({ message: 'Message is required' });

    const notification = await Notification.create({ title, message, type, audience });
    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getContacts = async (req, res) => {
  try {
    const messages = await Contact.find({}).sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateContactStatus = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ message: 'Contact message not found' });

    if (typeof req.body.status === 'string') {
      contact.status = req.body.status;
    }

    if (typeof req.body.adminNotes === 'string') {
      contact.adminNotes = req.body.adminNotes;
    }

    const updatedContact = await contact.save();
    res.json(updatedContact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const replyToContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ message: 'Contact message not found' });

    const reply = typeof req.body.reply === 'string' ? req.body.reply.trim() : '';
    if (!reply) return res.status(400).json({ message: 'Reply message is required' });

    await sendAdminReplyEmail({
      to: contact.email,
      subject: `Re: ${contact.subject || 'Your message to PathPilot'}`,
      message: reply
    });

    contact.adminReply = reply;
    contact.repliedAt = new Date();
    if (contact.status === 'new') {
      contact.status = 'reviewed';
    }

    const updatedContact = await contact.save();

    await Notification.create({
      title: `Reply sent to ${contact.name}`,
      message: contact.subject || 'Contact form reply sent',
      type: 'feedback',
      audience: 'admins',
      isRead: false
    });

    res.json(updatedContact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({})
      .sort({ createdAt: -1, date: -1 })
      .limit(50)
      .lean();

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!notification) return res.status(404).json({ message: 'Notification not found' });

    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user enrollments for admin view
export const getUserEnrollments = async (req, res) => {
  try {
    const { userId } = req.params;
    const enrollments = await Enrollment.find({ user: userId })
      .populate('careerPath', 'title description image category phases')
      .lean();

    // Add calculated fields for each enrollment
    const enrichedEnrollments = enrollments.map(enrollment => {
      const averageQuizScore = enrollment.quizScores?.length > 0
        ? enrollment.quizScores.reduce((sum, quiz) => sum + quiz.score, 0) / enrollment.quizScores.length
        : 0;

      return {
        ...enrollment,
        averageQuizScore: Math.round(averageQuizScore),
        certificateEligible: averageQuizScore >= 60
      };
    });

    res.json(enrichedEnrollments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Generate SWAYAM/NPTEL-style course & quizzes via Groq API
export const generateCareerPathWithGroq = async (req, res) => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      message: 'GROQ_API_KEY is not configured in backend/.env. Add your Groq API key and restart the backend server to enable AI course generation.'
    });
  }

  const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
  const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'CS';
  const weeksCount = Math.min(Math.max(Number(req.body?.weeksCount) || 4, 2), 8);
  const youtubeLinks = Array.isArray(req.body?.youtubeLinks)
    ? req.body.youtubeLinks.map(u => String(u || '').trim()).filter(Boolean)
    : [];

  if (!topic) {
    return res.status(400).json({ message: 'Please provide a course topic.' });
  }

  const model = getGroqModel();
  const systemPrompt = [
    'You are an expert SWAYAM/NPTEL curriculum designer for computer science and technology.',
    'Return ONLY valid JSON with keys: title (string), description (string), category (string), phases (array).',
    `Create exactly ${weeksCount} sequential weekly phases (Week 1, Week 2, ...).`,
    'Each phase object must have: title (string, starting with "Week N: "), content (string, 2-3 clear sentences), suggestedVideoQuery (string, concise YouTube search query for the best educational lecture on this week\'s topic, e.g. "freeCodeCamp Docker tutorial for beginners"), videoUrl (string), and quizzes (array of exactly 5 MCQ objects).',
    'Each quiz object must have: question (string), options (array of exactly 4 distinct strings), and correctAnswer (string matching one of the 4 options exactly).'
  ].join(' ');

  const userPrompt = [
    `Topic: ${topic}`,
    `Category: ${category}`,
    youtubeLinks.length
      ? `Map these YouTube video URLs in order to the weeks (leave empty string for extra weeks): ${JSON.stringify(youtubeLinks)}`
      : 'Leave videoUrl as an empty string "" if no URL was provided.'
  ].join('\n');

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        ...(model.startsWith('openai/gpt-oss-')
          ? { reasoning_effort: 'low', include_reasoning: false }
          : {}),
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        message: data?.error?.message || 'Groq API request failed.'
      });
    }

    const rawContent = data?.choices?.[0]?.message?.content;
    const parsed = JSON.parse(rawContent);
    if (!parsed || !Array.isArray(parsed.phases)) {
      return res.status(502).json({ message: 'Groq returned an unexpected response structure.' });
    }

    // Attach user-provided YouTube links cleanly if Groq omitted them
    parsed.phases = parsed.phases.map((phase, idx) => ({
      ...phase,
      videoUrl: phase.videoUrl || youtubeLinks[idx] || ''
    }));

    res.json(parsed);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to generate course with Groq.' });
  }
};
