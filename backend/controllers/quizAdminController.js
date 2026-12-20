import QuizGenerationJob from '../models/QuizGenerationJob.js';
import CareerPath from '../models/CareerPath.js';
import CareerCategory from '../models/CareerCategory.js';
import Resource from '../models/Resource.js';
import AiUsage from '../models/AiUsage.js';
import Subscription from '../models/Subscription.js';
import { callGroqJson } from '../utils/groqClient.js';
import {
  normalizeDifficulty,
  validateAndDeduplicateQuizQuestions,
  validateGeneratedQuizQuestion
} from '../utils/quizValidation.js';

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// --- AI Quiz Generation ---

export const generateQuizDraft = async (req, res) => {
  try {
    const topic = String(req.body.topic || '').trim();
    const category = String(req.body.category || '').trim();
    const careerPathId = req.body.careerPathId || null;
    const phaseIndex = Math.max(Number(req.body.phaseIndex) || 0, 0);
    const difficulty = normalizeDifficulty(req.body.difficulty, 'Medium');
    const requestedCount = Math.min(Math.max(Number(req.body.count) || 5, 1), 20);

    if (!topic) {
      return res.status(400).json({ message: 'Please specify a topic for quiz generation.' });
    }

    let careerPath = null;
    let phaseTitle = String(req.body.phaseTitle || '').trim();
    let existingQuestions = [];

    if (careerPathId) {
      careerPath = await CareerPath.findById(careerPathId).lean();
      if (!careerPath) return res.status(404).json({ message: 'Selected career path not found.' });
      const targetPhase = careerPath.phases?.[phaseIndex];
      if (targetPhase) {
        phaseTitle = targetPhase.title || phaseTitle;
        existingQuestions = targetPhase.quizzes || [];
      }
    }

    const systemPrompt = [
      'You are an expert assessment designer creating accurate, unambiguous multiple-choice questions for students across all educational streams.',
      'Return ONLY valid JSON with key "questions" (an array of objects).',
      `Generate exactly ${requestedCount} unique MCQ questions at "${difficulty}" difficulty.`,
      'Each question object MUST have:',
      '- question (string, clear and unambiguous)',
      '- options (array of exactly 4 distinct, plausible strings)',
      '- correctAnswer (string matching ONE of the 4 options EXACTLY character-for-character)',
      '- explanation (string, 1-2 concise sentences explaining why the answer is correct)',
      `- difficulty ("${difficulty}")`,
      '- topicTags (array of 1-3 short strings).'
    ].join(' ');

    const userPrompt = [
      `Topic: ${topic}`,
      category ? `Category: ${category}` : '',
      careerPath ? `Career Path: ${careerPath.title}` : '',
      phaseTitle ? `Phase/Module: ${phaseTitle}` : '',
      existingQuestions.length
        ? `Avoid duplicating these existing questions: ${JSON.stringify(existingQuestions.slice(0, 15).map((q) => q.question))}`
        : ''
    ].filter(Boolean).join('\n');

    const { data, model } = await callGroqJson({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.4,
      maxTokens: 3200
    });

    const validation = validateAndDeduplicateQuizQuestions(data?.questions, {
      existingQuestions,
      fallbackDifficulty: difficulty
    });

    if (validation.valid.length === 0) {
      return res.status(502).json({
        message: 'AI did not produce any valid unique questions. Please refine the topic and retry.',
        details: validation.errors.slice(0, 5)
      });
    }

    // Track admin AI usage
    await AiUsage.findOneAndUpdate(
      { user: req.user._id, feature: 'admin-quiz', dateKey: new Date().toISOString().slice(0, 10) },
      { $inc: { count: 1 } },
      { upsert: true }
    );

    // ALWAYS save as draft — never auto-publish
    const job = await QuizGenerationJob.create({
      createdBy: req.user._id,
      category: category || careerPath?.category || '',
      careerPath: careerPath?._id || null,
      careerPathTitle: careerPath?.title || '',
      phaseIndex,
      phaseTitle,
      topic,
      difficulty,
      questionType: 'mcq',
      requestedCount,
      status: 'draft',
      questions: validation.valid,
      generationMeta: {
        provider: 'groq',
        model,
        duplicatesRemoved: validation.duplicateCount,
        invalidRemoved: validation.invalidCount,
        generatedAt: new Date()
      }
    });

    res.status(201).json({
      job,
      validationSummary: {
        accepted: validation.valid.length,
        duplicatesRemoved: validation.duplicateCount,
        invalidRemoved: validation.invalidCount
      }
    });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

export const listQuizJobs = async (req, res) => {
  try {
    const { status = '', category = '', difficulty = '', search = '', page = 1, limit = 15 } = req.query;
    const filter = {};
    if (['draft', 'published', 'archived'].includes(status)) filter.status = status;
    if (category) filter.category = category;
    if (['Easy', 'Medium', 'Hard'].includes(difficulty)) filter.difficulty = difficulty;
    if (search.trim()) {
      filter.$or = [
        { topic: { $regex: search.trim(), $options: 'i' } },
        { careerPathTitle: { $regex: search.trim(), $options: 'i' } }
      ];
    }

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 15, 1), 50);

    const [items, total] = await Promise.all([
      QuizGenerationJob.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      QuizGenerationJob.countDocuments(filter)
    ]);

    res.json({
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(Math.ceil(total / limitNum), 1)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getQuizJobById = async (req, res) => {
  try {
    const job = await QuizGenerationJob.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ message: 'Quiz job not found.' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateQuizJob = async (req, res) => {
  try {
    const job = await QuizGenerationJob.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Quiz job not found.' });

    if (Array.isArray(req.body.questions)) {
      const validation = validateAndDeduplicateQuizQuestions(req.body.questions, {
        fallbackDifficulty: job.difficulty
      });
      if (validation.invalidCount > 0) {
        return res.status(400).json({
          message: 'One or more edited questions are invalid.',
          errors: validation.errors
        });
      }
      job.questions = validation.valid;
    }

    if (req.body.careerPathId !== undefined) {
      if (req.body.careerPathId) {
        const path = await CareerPath.findById(req.body.careerPathId).select('title phases').lean();
        if (!path) return res.status(404).json({ message: 'Selected career path not found.' });
        job.careerPath = path._id;
        job.careerPathTitle = path.title;
        if (typeof req.body.phaseIndex === 'number') {
          job.phaseIndex = Math.max(req.body.phaseIndex, 0);
          job.phaseTitle = path.phases?.[job.phaseIndex]?.title || '';
        }
      } else {
        job.careerPath = null;
        job.careerPathTitle = '';
      }
    }

    if (typeof req.body.status === 'string' && ['draft', 'archived'].includes(req.body.status)) {
      job.status = req.body.status;
    }

    await job.save();
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const regenerateSingleQuestion = async (req, res) => {
  try {
    const job = await QuizGenerationJob.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Quiz job not found.' });

    const questionIndex = Number(req.body.questionIndex);
    if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex >= job.questions.length) {
      return res.status(400).json({ message: 'Valid questionIndex is required.' });
    }

    const otherQuestions = job.questions.filter((_, idx) => idx !== questionIndex).map((q) => q.question);
    const { data } = await callGroqJson({
      messages: [
        {
          role: 'system',
          content: 'Return ONLY valid JSON with key "question" (a single MCQ object containing: question, options [4 distinct strings], correctAnswer [exact option match], explanation, difficulty, topicTags [array]).'
        },
        {
          role: 'user',
          content: `Create 1 fresh ${job.difficulty} MCQ about "${job.topic}". Avoid duplicating: ${JSON.stringify(otherQuestions)}`
        }
      ],
      temperature: 0.55,
      maxTokens: 700
    });

    const result = validateGeneratedQuizQuestion(data?.question || data, job.difficulty);
    if (!result.valid) {
      return res.status(502).json({ message: 'AI returned an invalid replacement question.', errors: result.errors });
    }

    job.questions[questionIndex] = result.question;
    await job.save();
    res.json({ question: job.questions[questionIndex], job });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

export const publishQuizJob = async (req, res) => {
  try {
    const job = await QuizGenerationJob.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Quiz job not found.' });

    const targetPathId = req.body.careerPathId || job.careerPath;
    const targetPhaseIndex = req.body.phaseIndex !== undefined ? Number(req.body.phaseIndex) : job.phaseIndex;

    if (!targetPathId) {
      return res.status(400).json({ message: 'Select a target Career Path before publishing.' });
    }

    const careerPath = await CareerPath.findById(targetPathId);
    if (!careerPath) return res.status(404).json({ message: 'Target Career Path not found.' });
    if (!careerPath.phases?.[targetPhaseIndex]) {
      return res.status(400).json({ message: 'Selected phase index does not exist on this Career Path.' });
    }

    const approvedQuestions = job.questions.filter((q) => q.status !== 'rejected');
    if (approvedQuestions.length === 0) {
      return res.status(400).json({ message: 'No approved/draft questions remaining to publish.' });
    }

    const existing = careerPath.phases[targetPhaseIndex].quizzes || [];
    const { valid, duplicateCount } = validateAndDeduplicateQuizQuestions(approvedQuestions, {
      existingQuestions: existing,
      fallbackDifficulty: job.difficulty
    });

    if (valid.length === 0) {
      return res.status(400).json({ message: 'All questions already exist in the selected phase.' });
    }

    valid.forEach((q) => {
      careerPath.phases[targetPhaseIndex].quizzes.push({
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty,
        topicTags: q.topicTags
      });
    });

    await careerPath.save();

    job.careerPath = careerPath._id;
    job.careerPathTitle = careerPath.title;
    job.phaseIndex = targetPhaseIndex;
    job.phaseTitle = careerPath.phases[targetPhaseIndex].title || '';
    job.status = 'published';
    job.publishedAt = new Date();
    job.publishedBy = req.user._id;
    job.questions.forEach((q) => {
      if (q.status !== 'rejected') q.status = 'approved';
    });
    await job.save();

    res.json({
      message: `Published ${valid.length} question(s) to "${careerPath.title}" (${job.phaseTitle || `Phase ${targetPhaseIndex + 1}`}).`,
      publishedCount: valid.length,
      duplicatesSkipped: duplicateCount,
      job
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteQuizJob = async (req, res) => {
  try {
    const deleted = await QuizGenerationJob.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Quiz job not found.' });
    res.json({ message: 'Quiz generation job deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getQuestionBank = async (req, res) => {
  try {
    const { category = '', difficulty = '', search = '', status = 'published' } = req.query;
    const filter = {};
    if (['draft', 'published', 'archived'].includes(status)) filter.status = status;
    if (category) filter.category = category;
    if (['Easy', 'Medium', 'Hard'].includes(difficulty)) filter.difficulty = difficulty;

    const jobs = await QuizGenerationJob.find(filter).sort({ updatedAt: -1 }).limit(100).lean();
    const qLower = search.trim().toLowerCase();

    const bank = [];
    jobs.forEach((job) => {
      (job.questions || []).forEach((q) => {
        if (qLower && !q.question.toLowerCase().includes(qLower) && !job.topic.toLowerCase().includes(qLower)) {
          return;
        }
        bank.push({
          ...q,
          jobId: job._id,
          topic: job.topic,
          category: job.category,
          careerPathTitle: job.careerPathTitle,
          phaseTitle: job.phaseTitle,
          jobStatus: job.status
        });
      });
    });

    res.json({ total: bank.length, items: bank.slice(0, 200) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Career Categories ---

export const adminCreateCategory = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Category name is required.' });
    const slug = slugify(req.body.slug || name);
    const created = await CareerCategory.create({
      name,
      slug,
      description: String(req.body.description || '').trim(),
      icon: String(req.body.icon || 'school').trim(),
      sortOrder: Number(req.body.sortOrder) || 0,
      isActive: req.body.isActive !== false
    });
    res.status(201).json(created);
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Category already exists.' });
    res.status(500).json({ message: error.message });
  }
};

export const adminUpdateCategory = async (req, res) => {
  try {
    const updated = await CareerCategory.findByIdAndUpdate(
      req.params.id,
      {
        ...(req.body.name ? { name: String(req.body.name).trim(), slug: slugify(req.body.slug || req.body.name) } : {}),
        ...(typeof req.body.description === 'string' ? { description: req.body.description.trim() } : {}),
        ...(typeof req.body.icon === 'string' ? { icon: req.body.icon.trim() } : {}),
        ...(typeof req.body.isActive === 'boolean' ? { isActive: req.body.isActive } : {}),
        ...(req.body.sortOrder !== undefined ? { sortOrder: Number(req.body.sortOrder) || 0 } : {})
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Category not found.' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const adminDeleteCategory = async (req, res) => {
  try {
    const deleted = await CareerCategory.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Admin AI & Payment Analytics Overview ---

export const getAdminAnalyticsOverview = async (req, res) => {
  try {
    const todayKey = new Date().toISOString().slice(0, 10);
    const [
      aiUsageAgg,
      aiUsageTodayAgg,
      draftQuizJobs,
      publishedQuizJobs,
      pendingResources,
      verifiedResources,
      proTestSubs,
      proTestRevenue
    ] = await Promise.all([
      AiUsage.aggregate([{ $group: { _id: '$feature', total: { $sum: '$count' } } }]),
      AiUsage.aggregate([{ $match: { dateKey: todayKey } }, { $group: { _id: '$feature', total: { $sum: '$count' } } }]),
      QuizGenerationJob.countDocuments({ status: 'draft' }),
      QuizGenerationJob.countDocuments({ status: 'published' }),
      Resource.countDocuments({ verificationStatus: 'pending' }),
      Resource.countDocuments({ verificationStatus: 'verified' }),
      Subscription.countDocuments({ plan: 'pro', status: 'active' }),
      Subscription.aggregate([
        { $match: { plan: 'pro', status: 'active', paymentMode: 'test' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    res.json({
      paymentMode: process.env.PAYMENT_MODE || 'test',
      aiUsageTotal: aiUsageAgg.reduce((acc, r) => ({ ...acc, [r._id]: r.total }), {}),
      aiUsageToday: aiUsageTodayAgg.reduce((acc, r) => ({ ...acc, [r._id]: r.total }), {}),
      quizzes: { draftJobs: draftQuizJobs, publishedJobs: publishedQuizJobs },
      resources: { pending: pendingResources, verified: verifiedResources },
      subscriptions: {
        activePro: proTestSubs,
        testModeRevenueInr: proTestRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
