import dotenv from 'dotenv';
import path from 'path';
import dns from 'node:dns';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

import CareerCategory from '../models/CareerCategory.js';
import CareerPath from '../models/CareerPath.js';
import Resource from '../models/Resource.js';
import Story from '../models/Story.js';
import { DEFAULT_CAREER_CATEGORIES } from '../utils/defaultCategories.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

dns.setServers(['1.1.1.1', '8.8.8.8']);

const MULTI_STREAM_PATHS = [
  {
    title: 'Medical & Healthcare Foundation',
    description: 'Explore core healthcare career routes including MBBS, Nursing, Pharmacy, Physiotherapy, and Public Health with structured preparation stages.',
    category: 'Medical & Healthcare',
    stream: 'Medical & Healthcare',
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
    status: 'published',
    phases: [
      {
        title: 'Understanding Healthcare Pathways',
        description: 'Compare clinical and allied health careers, roles, and work environments.',
        content: 'Healthcare encompasses doctors (MBBS/BDS), nurses, pharmacists, physiotherapists, and public health specialists. Verify current eligibility on official NTA/NMC portals.',
        links: [
          { title: 'Crash Course Biology — Carbon & Life Foundations', url: 'https://www.youtube.com/watch?v=QnQe0xW_JY4' },
          { title: 'National Medical Commission', url: 'https://www.nmc.org.in/' },
          { title: 'Khan Academy Biology', url: 'https://www.khanacademy.org/science/biology' }
        ],
        quizzes: [
          {
            question: 'Which organization regulates medical education in India?',
            options: ['National Medical Commission', 'AICTE', 'RBI', 'SEBI'],
            correctAnswer: 'National Medical Commission',
            explanation: 'The National Medical Commission (NMC) oversees medical education and standards in India.',
            difficulty: 'Easy',
            topicTags: ['Medical', 'Regulation']
          }
        ]
      },
      {
        title: 'Core Sciences: Biology & Human Anatomy',
        description: 'Strengthen foundational concepts in cell biology, genetics, and human systems.',
        content: 'Focus on NCERT Class 11–12 Biology fundamentals including physiology, biomolecules, and immunity to build a strong medical science base.',
        links: [
          { title: 'NCERT Textbooks Official', url: 'https://ncert.nic.in/textbook.php' },
          { title: 'CrashCourse Anatomy & Physiology (YouTube)', url: 'https://www.youtube.com/playlist?list=PL8dPuuaLjXtOAKed_MxxWBNaPno5h3Zs8' }
        ],
        quizzes: [
          {
            question: 'Which organ is primarily responsible for producing insulin?',
            options: ['Pancreas', 'Heart', 'Kidney', 'Lungs'],
            correctAnswer: 'Pancreas',
            explanation: 'Beta cells in the pancreas secrete insulin to regulate blood glucose.',
            difficulty: 'Easy',
            topicTags: ['Biology', 'Physiology']
          }
        ]
      }
    ]
  },
  {
    title: 'Commerce, Accounting & Finance Track',
    description: 'Build strong fundamentals in financial accounting, taxation, banking, economics, and Chartered Accountancy preparation.',
    category: 'Commerce & Finance',
    stream: 'Commerce & Finance',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
    status: 'published',
    phases: [
      {
        title: 'Accounting & Financial Statements',
        description: 'Learn balance sheets, income statements, and double-entry bookkeeping.',
        content: 'Every finance role—from CA and auditor to investment analyst—begins with reading and preparing accurate financial statements.',
        links: [
          { title: 'Basics of Stock Market & Investing — CA Rachana Ranade', url: 'https://www.youtube.com/watch?v=Xn7KWR9EOGQ' },
          { title: 'ICAI Official Student Portal', url: 'https://www.icai.org/' },
          { title: 'Khan Academy Finance & Capital Markets', url: 'https://www.khanacademy.org/economics-finance-domain/core-finance' }
        ],
        quizzes: [
          {
            question: 'Which equation represents the fundamental accounting identity?',
            options: ['Assets = Liabilities + Equity', 'Revenue = Assets - Cash', 'Profit = Assets + Equity', 'Debt = Cash + Revenue'],
            correctAnswer: 'Assets = Liabilities + Equity',
            explanation: 'The balance sheet always balances total assets against liabilities plus equity.',
            difficulty: 'Easy',
            topicTags: ['Accounting', 'Finance']
          }
        ]
      },
      {
        title: 'Economics & Personal Taxation Basics',
        description: 'Understand microeconomics, inflation, budgeting, and direct/indirect taxes.',
        content: 'Practice reading real annual reports and learn the difference between direct taxes like income tax and indirect taxes like GST.',
        links: [
          { title: 'Income Tax India Portal', url: 'https://www.incometax.gov.in/' }
        ],
        quizzes: [
          {
            question: 'Which of the following is an example of a direct tax?',
            options: ['Income Tax', 'GST', 'Sales Tax', 'Customs Duty'],
            correctAnswer: 'Income Tax',
            explanation: 'Income tax is paid directly to the government by the individual or entity.',
            difficulty: 'Easy',
            topicTags: ['Taxation', 'Commerce']
          }
        ]
      }
    ]
  },
  {
    title: 'Law, Public Policy & Humanities',
    description: 'Explore careers in corporate law, litigation, psychology, journalism, and policy research with structured reading milestones.',
    category: 'Arts & Humanities',
    stream: 'Arts & Humanities',
    image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80',
    status: 'published',
    phases: [
      {
        title: 'Legal Foundations & Critical Reading',
        description: 'Build strong comprehension, constitutional awareness, and structured argumentation.',
        content: 'Law and humanities careers rely heavily on clear writing, logical reasoning, and primary-source reading. Always verify CLAT and university eligibility on official sites.',
        links: [
          { title: 'Introduction to Government & Politics — Crash Course', url: 'https://www.youtube.com/watch?v=lrk4oY7UxpQ' },
          { title: 'Consortium of NLUs (CLAT Official)', url: 'https://consortiumofnlus.ac.in/' },
          { title: 'Constitution of India — Official', url: 'https://legislative.gov.in/constitution-of-india/' }
        ],
        quizzes: [
          {
            question: 'Which branch of government interprets laws and resolves constitutional disputes?',
            options: ['Judiciary', 'Legislature', 'Executive', 'Electoral Board'],
            correctAnswer: 'Judiciary',
            explanation: 'The judiciary interprets laws and ensures they align with the constitution.',
            difficulty: 'Easy',
            topicTags: ['Law', 'Civics']
          }
        ]
      }
    ]
  },
  {
    title: 'Government Examinations Roadmap (UPSC & SSC)',
    description: 'Organize your civil services, SSC, banking, and state PSC preparation into calm, manageable reading and practice stages.',
    category: 'Government Examinations',
    stream: 'Government Examinations',
    image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80',
    status: 'published',
    phases: [
      {
        title: 'NCERT Foundation & Exam Structure',
        description: 'Build conceptual clarity in Polity, History, Geography, and Economy.',
        content: 'Start with NCERT Class 6–12 books before moving to advanced reference texts. Always verify exam notifications, age limits, and syllabus on official UPSC/SSC portals.',
        links: [
          { title: 'World History & Civilizations — Crash Course', url: 'https://www.youtube.com/watch?v=Yocja_N5s1I' },
          { title: 'UPSC Official Website', url: 'https://upsc.gov.in/' },
          { title: 'SSC Official Portal', url: 'https://ssc.gov.in/' },
          { title: 'NCERT Free Textbooks', url: 'https://ncert.nic.in/textbook.php' }
        ],
        quizzes: [
          {
            question: 'Which constitutional body conducts the Civil Services Examination in India?',
            options: ['UPSC', 'SSC', 'RBI', 'CBSE'],
            correctAnswer: 'UPSC',
            explanation: 'The Union Public Service Commission (UPSC) conducts the Civil Services Examination.',
            difficulty: 'Easy',
            topicTags: ['Polity', 'Exams']
          }
        ]
      }
    ]
  },
  {
    title: 'UI/UX Design & Creative Direction',
    description: 'Learn user research, wireframing, typography, visual hierarchy, and portfolio storytelling from scratch.',
    category: 'Design & Creative',
    stream: 'Design & Creative',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=900&q=80',
    status: 'published',
    phases: [
      {
        title: 'Design Thinking & Visual Fundamentals',
        description: 'Master spacing, contrast, typography, and user-centered problem framing.',
        content: 'Great design starts with understanding user needs, sketching flows on paper, and refining clarity before jumping into high-fidelity tools.',
        links: [
          { title: 'UI / UX Design Tutorial — Wireframe, Mockup & Design in Figma', url: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU' },
          { title: 'Figma Learn (Official)', url: 'https://help.figma.com/hc/en-us/categories/360002051613-Get-started' },
          { title: 'Google Material Design 3', url: 'https://m3.material.io/' }
        ],
        quizzes: [
          {
            question: 'What is the primary goal of a low-fidelity wireframe?',
            options: ['Test layout and user flow quickly', 'Choose final brand photography', 'Minify production CSS', 'Write database schemas'],
            correctAnswer: 'Test layout and user flow quickly',
            explanation: 'Low-fidelity wireframes validate information architecture and flows before visual polish.',
            difficulty: 'Easy',
            topicTags: ['UX', 'Wireframing']
          }
        ]
      }
    ]
  },
  {
    title: 'Business, Marketing & Product Strategy',
    description: 'Understand customer discovery, brand positioning, analytics, operations, and foundational management skills.',
    category: 'Business & Management',
    stream: 'Business & Management',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
    status: 'published',
    phases: [
      {
        title: 'Strategy, Markets & Customer Research',
        description: 'Learn how organizations identify problems, price products, and measure growth.',
        content: 'Practice defining a target audience, mapping competitors, and communicating decisions concisely with data.',
        links: [
          { title: 'Intro to Economics & Markets — Crash Course', url: 'https://www.youtube.com/watch?v=3ez10ADR_gM' },
          { title: 'SWAYAM Free Management Courses', url: 'https://swayam.gov.in/' },
          { title: 'Google Skillshop', url: 'https://skillshop.withgoogle.com/' }
        ],
        quizzes: [
          {
            question: 'What does a value proposition clearly explain?',
            options: ['Why a customer should choose your product', 'Internal server architecture', 'Employee payroll rules', 'Office lease terms'],
            correctAnswer: 'Why a customer should choose your product',
            explanation: 'A value proposition articulates the core benefit a product delivers to its users.',
            difficulty: 'Easy',
            topicTags: ['Business', 'Marketing']
          }
        ]
      }
    ]
  },
  {
    title: 'Science & Research Foundations',
    description: 'Prepare for careers in physics, chemistry, biotechnology, environmental science, and academic research.',
    category: 'Science & Research',
    stream: 'Science & Research',
    image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=900&q=80',
    status: 'published',
    phases: [
      {
        title: 'Scientific Method & Research Literacy',
        description: 'Formulate hypotheses, read peer-reviewed literature, and interpret basic statistics.',
        content: 'Develop habits of careful documentation, reproducible analysis, and critical evaluation of published studies.',
        links: [
          { title: 'Physics & Scientific Foundations — Basic Introduction', url: 'https://www.youtube.com/watch?v=b1t41Q3xRM8' },
          { title: 'NPTEL Science & Engineering Lectures', url: 'https://nptel.ac.in/' },
          { title: 'Khan Academy Science', url: 'https://www.khanacademy.org/science' }
        ],
        quizzes: [
          {
            question: 'What makes a scientific hypothesis testable?',
            options: ['It can be supported or refuted by evidence', 'It uses complex jargon', 'It is universally agreed upon', 'It avoids measurement'],
            correctAnswer: 'It can be supported or refuted by evidence',
            explanation: 'Testability requires making predictions that experiments or observations can verify or falsify.',
            difficulty: 'Easy',
            topicTags: ['Research', 'Science']
          }
        ]
      }
    ]
  }
];

const VERIFIED_RESOURCES = [
  {
    title: 'SWAYAM — Free Govt. Courses (All Streams)',
    description: 'Free university-level courses across engineering, commerce, humanities, law, management, and sciences.',
    category: 'General',
    stream: 'Business & Management',
    type: 'course',
    url: 'https://swayam.gov.in/',
    source: 'Ministry of Education, India',
    tags: ['free', 'certificate', 'multi-stream'],
    verificationStatus: 'verified',
    isPublished: true
  },
  {
    title: 'NCERT Official Free Textbooks',
    description: 'Foundational textbooks essential for school boards, medical, science, humanities, and competitive exam prep.',
    category: 'Exams',
    stream: 'Government Examinations',
    type: 'book',
    url: 'https://ncert.nic.in/textbook.php',
    source: 'NCERT',
    tags: ['upsc', 'neet', 'foundation'],
    verificationStatus: 'verified',
    isPublished: true
  },
  {
    title: 'Khan Academy — Free Math, Science & Finance',
    description: 'Self-paced video lessons and practice exercises across biology, economics, physics, and computer science.',
    category: 'Science',
    stream: 'Science & Research',
    type: 'video',
    url: 'https://www.khanacademy.org/',
    source: 'Khan Academy',
    tags: ['videos', 'beginner', 'science'],
    verificationStatus: 'verified',
    isPublished: true
  },
  {
    title: 'National Medical Commission (Official)',
    description: 'Official regulatory notices, recognized colleges, and curriculum guidelines for medical education.',
    category: 'Medical',
    stream: 'Medical & Healthcare',
    type: 'official-site',
    url: 'https://www.nmc.org.in/',
    source: 'NMC India',
    tags: ['mbbs', 'official', 'eligibility'],
    verificationStatus: 'verified',
    isPublished: true
  },
  {
    title: 'ICAI — Chartered Accountancy Portal',
    description: 'Official syllabus, study material, and registration details for CA Foundation, Intermediate, and Final.',
    category: 'Finance',
    stream: 'Commerce & Finance',
    type: 'exam-resource',
    url: 'https://www.icai.org/',
    source: 'ICAI',
    tags: ['ca', 'commerce', 'accounting'],
    verificationStatus: 'verified',
    isPublished: true
  },
  {
    title: 'UPSC Official Portal & Notifications',
    description: 'Official notifications, syllabus PDFs, and previous year question papers for Civil Services and NDA.',
    category: 'Exams',
    stream: 'Government Examinations',
    type: 'exam-resource',
    url: 'https://upsc.gov.in/',
    source: 'UPSC',
    tags: ['upsc', 'official', 'papers'],
    verificationStatus: 'verified',
    isPublished: true
  },
  {
    title: 'Figma Official Learning Hub',
    description: 'Hands-on tutorials for wireframing, auto-layout, components, and interactive prototyping.',
    category: 'Design',
    stream: 'Design & Creative',
    type: 'documentation',
    url: 'https://help.figma.com/hc/en-us/categories/360002051613-Get-started',
    source: 'Figma',
    tags: ['ui', 'ux', 'prototyping'],
    verificationStatus: 'verified',
    isPublished: true
  },
  {
    title: 'MDN Web Docs',
    description: 'Authoritative, open web documentation for HTML, CSS, JavaScript, and web APIs.',
    category: 'Engineering',
    stream: 'Technology & Engineering',
    type: 'documentation',
    url: 'https://developer.mozilla.org/',
    source: 'Mozilla',
    tags: ['web', 'html', 'javascript'],
    verificationStatus: 'verified',
    isPublished: true
  }
];

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is missing in backend/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB.');

  let catAdded = 0;
  for (const cat of DEFAULT_CAREER_CATEGORIES) {
    const res = await CareerCategory.updateOne(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true }
    );
    if (res.upsertedCount > 0) catAdded += 1;
  }

  let pathAdded = 0;
  let pathUpdated = 0;
  let pathSkipped = 0;
  const shouldUpdate = process.argv.includes('--update');
  for (const p of MULTI_STREAM_PATHS) {
    const titleKey = p.title.trim().toLocaleLowerCase('en-US');
    const exists = await CareerPath.findOne({ titleKey }).select('_id').lean();
    if (exists) {
      if (shouldUpdate) {
        await CareerPath.findByIdAndUpdate(exists._id, { $set: { ...p, titleKey } }, { runValidators: true });
        pathUpdated += 1;
      } else {
        pathSkipped += 1;
      }
      continue;
    }
    await CareerPath.create({ ...p, titleKey });
    pathAdded += 1;
  }

  let resAdded = 0;
  let resSkipped = 0;
  for (const r of VERIFIED_RESOURCES) {
    const exists = await Resource.findOne({ url: r.url }).select('_id').lean();
    if (exists) {
      resSkipped += 1;
      continue;
    }
    await Resource.create(r);
    resAdded += 1;
  }

  const DEFAULT_STORIES = [
    {
      name: 'Aarav Sharma',
      role: 'B.Tech CSE · Self-Taught Full-Stack Learner',
      stream: 'Technology & Engineering',
      quote: 'Instead of jumping between 20 random tutorials, PathPilot organized verified YouTube lectures, MDN docs, and weekly quizzes into one calm roadmap. My notes stayed synced the whole semester.',
      outcome: 'Built 3 MERN projects',
      sortOrder: 1
    },
    {
      name: 'Priya Nair',
      role: 'Pre-Med Aspirant · Biology & Healthcare Track',
      stream: 'Medical & Healthcare',
      quote: 'Having NCERT references, NMC links, and Biology video lessons side by side saved me hours every week. The Study Notes studio made revising human physiology much easier.',
      outcome: 'Completed 100% Foundation',
      sortOrder: 2
    },
    {
      name: 'Rohan Kulkarni',
      role: 'B.Com Student · Finance & Markets',
      stream: 'Commerce & Finance',
      quote: 'PathPilot connected ICAI portals with beginner-friendly stock market and accounting playlists—with full credit to the original educators. No fluff, just structured progress.',
      outcome: 'Earned Finance Certificate',
      sortOrder: 3
    },
    {
      name: 'Ananya Verma',
      role: 'Product Design Learner · UI/UX Track',
      stream: 'Design & Creative',
      quote: 'The Path Finder pointed me toward UI/UX when I wasn’t sure where to start. Between the Figma tutorials and AI Pilot Chat, I built my first portfolio case study in 4 weeks.',
      outcome: 'Launched First Portfolio',
      sortOrder: 4
    }
  ];

  let storyAdded = 0;
  for (const s of DEFAULT_STORIES) {
    const res = await Story.updateOne(
      { name: s.name, role: s.role },
      { $setOnInsert: s },
      { upsert: true }
    );
    if (res.upsertedCount > 0) storyAdded += 1;
  }

  console.log(`Seed complete: categories +${catAdded}, paths +${pathAdded} (updated ${pathUpdated}, skipped ${pathSkipped}), resources +${resAdded} (skipped ${resSkipped}), stories +${storyAdded}.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
