import CareerProfile from '../models/CareerProfile.js';
import CareerCategory from '../models/CareerCategory.js';
import CareerPath from '../models/CareerPath.js';
import LearningPlan from '../models/LearningPlan.js';
import Enrollment from '../models/Enrollment.js';
import Resource from '../models/Resource.js';
import AiUsage from '../models/AiUsage.js';
import { callGroqJson, callGroqChat } from '../utils/groqClient.js';
import { DEFAULT_CAREER_CATEGORIES } from '../utils/defaultCategories.js';
import {
  checkAndIncrementAiUsage,
  AI_DAILY_LIMITS,
  getUserPlan,
  getUtcDateKey
} from '../middleware/rateLimitMiddleware.js';

const toStringList = (value, maxItems = 15) => {
  if (Array.isArray(value)) {
    return [...new Set(value.map((item) => String(item || '').trim()).filter(Boolean))].slice(0, maxItems);
  }
  if (typeof value === 'string') {
    return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))].slice(0, maxItems);
  }
  return [];
};

export const getCareerCategories = async (req, res) => {
  try {
    let categories = await CareerCategory.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean();
    if (categories.length === 0) {
      // Non-destructive lazy seed on first read so all streams are always available
      await CareerCategory.insertMany(DEFAULT_CAREER_CATEGORIES, { ordered: false }).catch(() => {});
      categories = await CareerCategory.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean();
    }
    res.json(categories.length ? categories : DEFAULT_CAREER_CATEGORIES);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyCareerProfile = async (req, res) => {
  try {
    const profile = await CareerProfile.findOne({ user: req.user._id })
      .populate('savedResources', 'title description category stream type url source verificationStatus')
      .lean();
    res.json(profile || null);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveMyCareerProfile = async (req, res) => {
  try {
    const update = {
      user: req.user._id,
      educationLevel: typeof req.body.educationLevel === 'string' ? req.body.educationLevel.trim() : '',
      currentQualification: typeof req.body.currentQualification === 'string' ? req.body.currentQualification.trim() : '',
      stream: typeof req.body.stream === 'string' ? req.body.stream.trim() : '',
      subjects: toStringList(req.body.subjects),
      interests: toStringList(req.body.interests),
      skills: toStringList(req.body.skills),
      experienceLevel: ['beginner', 'intermediate', 'advanced'].includes(req.body.experienceLevel)
        ? req.body.experienceLevel
        : 'beginner',
      careerGoal: typeof req.body.careerGoal === 'string' ? req.body.careerGoal.trim() : '',
      preferredLearningTime: typeof req.body.preferredLearningTime === 'string' ? req.body.preferredLearningTime.trim() : '',
      targetTimeline: typeof req.body.targetTimeline === 'string' ? req.body.targetTimeline.trim() : ''
    };

    const isComplete = Boolean(update.educationLevel && update.stream && (update.interests.length || update.careerGoal));
    update.onboardingCompleted = req.body.onboardingCompleted !== undefined ? Boolean(req.body.onboardingCompleted) : isComplete;

    const profile = await CareerProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: update },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const discoverCareersWithAi = async (req, res) => {
  try {
    const usage = await checkAndIncrementAiUsage(req.user._id, req.user.role, 'career-discovery');
    if (!usage.allowed) {
      return res.status(429).json({
        message: `Daily AI Career Discovery limit reached (${usage.used}/${usage.limit} on ${usage.plan} plan). Upgrade or try again tomorrow.`,
        usage
      });
    }

    const profile = await CareerProfile.findOne({ user: req.user._id }).lean();
    const interests = toStringList(req.body.interests?.length ? req.body.interests : profile?.interests);
    const stream = typeof req.body.stream === 'string' && req.body.stream.trim()
      ? req.body.stream.trim()
      : profile?.stream || 'Any stream';
    const educationLevel = typeof req.body.educationLevel === 'string' && req.body.educationLevel.trim()
      ? req.body.educationLevel.trim()
      : profile?.educationLevel || 'Student';
    const careerGoal = typeof req.body.careerGoal === 'string' && req.body.careerGoal.trim()
      ? req.body.careerGoal.trim()
      : profile?.careerGoal || '';
    const promptNote = typeof req.body.query === 'string' ? req.body.query.trim().slice(0, 500) : '';

    if (!interests.length && !careerGoal && !promptNote) {
      return res.status(400).json({
        message: 'Provide at least one interest, career goal, or question to discover matching careers.'
      });
    }

    const existingPaths = await CareerPath.find({ status: { $ne: 'draft' } })
      .select('_id title category stream description')
      .limit(40)
      .lean();

    const catalogSummary = existingPaths.map((p) => ({
      id: String(p._id),
      title: p.title,
      category: p.category || p.stream || 'General'
    }));

    const systemPrompt = [
      'You are PathPilot, an objective multi-stream career guidance advisor covering Technology, Medical & Healthcare, Commerce & Finance, Science & Research, Arts & Humanities, Design & Creative, Business & Management, Government Examinations, and vocational careers.',
      'Never invent official eligibility cutoffs, government exam dates, or guaranteed admission/salary rules. When mentioning official exams or qualifications, tell students to verify current eligibility on the official conducting authority website.',
      'Return ONLY valid JSON with key "recommendations" (array of 4 to 5 objects).',
      'Each recommendation must have: title (string), stream (string), overview (string, 2 sentences), requiredQualifications (array of strings), importantSkills (array of strings), careerProgression (array of strings), entranceExams (array of strings, empty if none applicable), learningRequirements (string), nextSteps (array of 3 concise action strings), matchedPathId (string matching an id from the provided PathPilot catalog if closely relevant, otherwise empty string).'
    ].join(' ');

    const userPrompt = JSON.stringify({
      educationLevel,
      stream,
      interests,
      careerGoal,
      additionalContext: promptNote,
      availablePathPilotCatalog: catalogSummary
    });

    const { data, model } = await callGroqJson({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.35,
      maxTokens: 2400
    });

    const rawRecs = Array.isArray(data?.recommendations) ? data.recommendations : [];
    const catalogIds = new Set(catalogSummary.map((c) => c.id));
    const recommendations = rawRecs.slice(0, 6).map((rec) => ({
      title: String(rec?.title || 'Career Option').trim(),
      stream: String(rec?.stream || stream).trim(),
      overview: String(rec?.overview || '').trim(),
      requiredQualifications: toStringList(rec?.requiredQualifications, 6),
      importantSkills: toStringList(rec?.importantSkills, 8),
      careerProgression: toStringList(rec?.careerProgression, 6),
      entranceExams: toStringList(rec?.entranceExams, 6),
      learningRequirements: String(rec?.learningRequirements || '').trim(),
      nextSteps: toStringList(rec?.nextSteps, 5),
      matchedPathId: catalogIds.has(String(rec?.matchedPathId || '')) ? String(rec.matchedPathId) : ''
    }));

    res.json({
      recommendations,
      disclaimer: 'Verify official exam dates, eligibility criteria, and qualification rules on the respective official authority websites.',
      meta: { model, usage }
    });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

export const generatePersonalizedRoadmap = async (req, res) => {
  try {
    const usage = await checkAndIncrementAiUsage(req.user._id, req.user.role, 'roadmap');
    if (!usage.allowed) {
      return res.status(429).json({
        message: `Daily AI Roadmap limit reached (${usage.used}/${usage.limit} on ${usage.plan} plan). Upgrade or try again tomorrow.`,
        usage
      });
    }

    const profile = await CareerProfile.findOne({ user: req.user._id }).lean();
    const careerGoal = String(req.body.careerGoal || profile?.careerGoal || '').trim();
    const stream = String(req.body.stream || profile?.stream || 'General').trim();
    const targetTimeline = String(req.body.targetTimeline || profile?.targetTimeline || '3 months').trim();
    const careerPathId = req.body.careerPathId || null;

    if (!careerGoal && !careerPathId) {
      return res.status(400).json({ message: 'Please provide a career goal or select an existing career path template.' });
    }

    let templatePath = null;
    if (careerPathId) {
      templatePath = await CareerPath.findById(careerPathId).lean();
      if (!templatePath) return res.status(404).json({ message: 'Selected career path template not found.' });
    }

    const approvedResources = await Resource.find({
      isPublished: true,
      verificationStatus: 'verified',
      ...(stream && stream !== 'General' ? { $or: [{ stream }, { stream: 'General' }] } : {})
    })
      .select('title url type source category stream')
      .limit(15)
      .lean();

    const templateContext = templatePath
      ? {
          title: templatePath.title,
          category: templatePath.category,
          description: templatePath.description,
          phases: (templatePath.phases || []).map((p) => ({
            title: p.title,
            description: p.description || '',
            links: (p.links || []).slice(0, 3)
          }))
        }
      : null;

    const systemPrompt = [
      'You are PathPilot, a curriculum planner creating realistic, structured learning roadmaps across all educational streams.',
      'Anchor your roadmap to the provided PathPilot template and verified resources whenever supplied. Do not invent fake URLs or copyrighted book PDFs.',
      'Return ONLY valid JSON with keys: title (string), summary (string), phases (array of 4 to 6 phase objects).',
      'Each phase must have: title (string), description (string), topics (array of 3-5 strings), activities (array of 2-3 practical strings), milestones (array of 1-2 strings), estimatedHours (number 2-40), completionCriteria (string).'
    ].join(' ');

    const userPrompt = JSON.stringify({
      careerGoal: careerGoal || templatePath?.title,
      stream,
      educationLevel: profile?.educationLevel || 'Student',
      experienceLevel: profile?.experienceLevel || 'beginner',
      preferredLearningTime: profile?.preferredLearningTime || '1 hour/day',
      targetTimeline,
      template: templateContext,
      verifiedResources: approvedResources.map((r) => ({ title: r.title, url: r.url, type: r.type, source: r.source }))
    });

    const { data, model } = await callGroqJson({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.35,
      maxTokens: 2500
    });

    const rawPhases = Array.isArray(data?.phases) ? data.phases : [];
    if (rawPhases.length === 0) {
      return res.status(502).json({ message: 'AI returned an empty roadmap. Please try again.' });
    }

    // Attach verified / template links safely (no fabricated URLs)
    const phases = rawPhases.slice(0, 8).map((phase, idx) => {
      const templateLinks = templatePath?.phases?.[idx]?.links || [];
      const fallbackResources = approvedResources.slice(idx * 2, idx * 2 + 2);
      const mergedResources = [
        ...templateLinks.map((l) => ({ title: l.title, url: l.url, type: 'link', source: 'PathPilot Template' })),
        ...fallbackResources.map((r) => ({ title: r.title, url: r.url, type: r.type, source: r.source }))
      ].slice(0, 4);

      return {
        title: String(phase?.title || `Phase ${idx + 1}`).trim(),
        description: String(phase?.description || '').trim(),
        topics: toStringList(phase?.topics, 8),
        resources: mergedResources,
        activities: toStringList(phase?.activities, 5),
        milestones: toStringList(phase?.milestones, 4),
        estimatedHours: Math.min(Math.max(Number(phase?.estimatedHours) || 6, 1), 80),
        completionCriteria: String(phase?.completionCriteria || 'Complete all topics and practical activities.').trim(),
        completed: false
      };
    });

    // Deactivate previous active plans only if explicitly requested
    if (req.body.setAsActive !== false) {
      await LearningPlan.updateMany({ user: req.user._id, isActive: true }, { $set: { isActive: false } });
    }

    const plan = await LearningPlan.create({
      user: req.user._id,
      careerPath: templatePath?._id || null,
      title: String(data?.title || `${careerGoal || templatePath?.title} Roadmap`).trim(),
      careerGoal: careerGoal || templatePath?.title || 'Career Goal',
      stream,
      summary: String(data?.summary || '').trim(),
      targetTimeline,
      sourceType: templatePath ? 'template-ai' : 'custom',
      phases,
      progress: 0,
      isActive: req.body.setAsActive !== false,
      generationMeta: {
        model,
        templateId: templatePath ? String(templatePath._id) : '',
        generatedAt: new Date()
      }
    });

    res.status(201).json({ plan, usage });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

export const getMyLearningPlans = async (req, res) => {
  try {
    const plans = await LearningPlan.find({ user: req.user._id })
      .sort({ isActive: -1, updatedAt: -1 })
      .populate('careerPath', 'title category stream image')
      .lean();
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyLearningPlanById = async (req, res) => {
  try {
    const plan = await LearningPlan.findOne({ _id: req.params.id, user: req.user._id })
      .populate('careerPath', 'title category stream image')
      .lean();
    if (!plan) return res.status(404).json({ message: 'Learning plan not found.' });
    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleLearningPlanPhase = async (req, res) => {
  try {
    const { phaseId, completed } = req.body;
    const plan = await LearningPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) return res.status(404).json({ message: 'Learning plan not found.' });

    const phase = plan.phases.id(phaseId);
    if (!phase) return res.status(404).json({ message: 'Phase not found in this learning plan.' });

    phase.completed = typeof completed === 'boolean' ? completed : !phase.completed;
    phase.completedAt = phase.completed ? new Date() : null;
    plan.recalculateProgress();
    await plan.save();

    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteMyLearningPlan = async (req, res) => {
  try {
    const deleted = await LearningPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Learning plan not found.' });
    res.json({ message: 'Learning plan deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const askAiCareerAssistant = async (req, res) => {
  try {
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!message || message.length > 1500) {
      return res.status(400).json({ message: 'Provide a question between 1 and 1500 characters.' });
    }

    const usage = await checkAndIncrementAiUsage(req.user._id, req.user.role, 'assistant');
    if (!usage.allowed) {
      return res.status(429).json({
        message: `Daily AI Assistant limit reached (${usage.used}/${usage.limit} on ${usage.plan} plan).`,
        usage
      });
    }

    const [profile, activePlan] = await Promise.all([
      CareerProfile.findOne({ user: req.user._id }).lean(),
      LearningPlan.findOne({ user: req.user._id, isActive: true }).lean()
    ]);

    const contextSummary = {
      educationLevel: profile?.educationLevel || 'Not provided',
      stream: profile?.stream || 'Not provided',
      interests: profile?.interests || [],
      skills: profile?.skills || [],
      careerGoal: profile?.careerGoal || activePlan?.careerGoal || 'Not set',
      targetTimeline: profile?.targetTimeline || activePlan?.targetTimeline || 'Not set',
      activeRoadmap: activePlan
        ? {
            title: activePlan.title,
            progress: activePlan.progress,
            nextIncompletePhase: activePlan.phases.find((p) => !p.completed)?.title || 'All phases complete'
          }
        : null
    };

    const rawHistory = Array.isArray(req.body.history) ? req.body.history.slice(-6) : [];
    const safeHistory = rawHistory
      .filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
      .map((item) => ({ role: item.role, content: item.content.slice(0, 800) }));

    const systemPrompt = [
      'You are the PathPilot AI Career Assistant. You help students from ALL educational streams (Technology, Medical, Commerce, Science, Arts, Design, Business, Government Exams, and more).',
      'Be concise, practical, encouraging, and structured. Never invent official exam eligibility rules, cutoff scores, or fake URLs. Remind learners to verify official exam criteria on official websites.',
      `Student context: ${JSON.stringify(contextSummary)}`
    ].join('\n');

    const { content, model } = await callGroqChat({
      messages: [
        { role: 'system', content: systemPrompt },
        ...safeHistory,
        { role: 'user', content: message }
      ],
      temperature: 0.45,
      maxTokens: 900
    });

    res.json({ reply: content.trim(), model, usage });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

export const saveResourceToProfile = async (req, res) => {
  try {
    const resourceId = req.body.resourceId;
    const resource = await Resource.findById(resourceId).select('_id').lean();
    if (!resource) return res.status(404).json({ message: 'Resource not found.' });

    const profile = await CareerProfile.findOneAndUpdate(
      { user: req.user._id },
      { $addToSet: { savedResources: resource._id } },
      { upsert: true, new: true }
    ).populate('savedResources', 'title description category stream type url source verificationStatus');

    res.json(profile.savedResources);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removeSavedResource = async (req, res) => {
  try {
    const profile = await CareerProfile.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { savedResources: req.params.resourceId } },
      { new: true }
    ).populate('savedResources', 'title description category stream type url source verificationStatus');

    res.json(profile?.savedResources || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentOverviewDashboard = async (req, res) => {
  try {
    const dateKey = getUtcDateKey();
    const [profile, activePlan, enrollments, usageRecords, plan] = await Promise.all([
      CareerProfile.findOne({ user: req.user._id })
        .populate('savedResources', 'title category stream type url source verificationStatus')
        .lean(),
      LearningPlan.findOne({ user: req.user._id, isActive: true }).lean(),
      Enrollment.find({ user: req.user._id }).populate('careerPath', 'title category stream image phases').lean(),
      AiUsage.find({ user: req.user._id, dateKey }).lean(),
      getUserPlan(req.user._id)
    ]);

    const upcomingTasks = [];
    if (activePlan?.phases?.length) {
      activePlan.phases
        .filter((p) => !p.completed)
        .slice(0, 3)
        .forEach((p) => {
          upcomingTasks.push({
            title: p.title,
            source: activePlan.title,
            estimatedHours: p.estimatedHours,
            type: 'roadmap-phase'
          });
        });
    }

    const completedMilestones = activePlan?.phases
      ? activePlan.phases.filter((p) => p.completed).flatMap((p) => p.milestones?.length ? p.milestones : [p.title])
      : [];

    const aiUsageToday = usageRecords.reduce((acc, row) => {
      acc[row.feature] = row.count;
      return acc;
    }, {});

    res.json({
      profile,
      activePlan,
      enrollmentsCount: enrollments.length,
      upcomingTasks,
      completedMilestones: completedMilestones.slice(0, 6),
      savedResources: profile?.savedResources || [],
      subscriptionPlan: plan,
      aiUsageToday,
      aiLimits: AI_DAILY_LIMITS[plan] || AI_DAILY_LIMITS.free
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
