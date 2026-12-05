import express from 'express';
import mongoose from 'mongoose';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import Portfolio from '../models/Portfolio.js';
import Contact from '../models/Contact.js';

const router = express.Router();
const localDataPath = path.resolve('server/local_db.json');
const messagesBackupPath = path.resolve('server/messages_backup.json');

// GET /api/portfolio/health - Backend & MongoDB Atlas Connection Health Check
router.get('/health', async (req, res) => {
  const startTime = Date.now();
  const dbState = mongoose.connection.readyState;
  const stateMap = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting'
  };

  try {
    if (dbState === 1) {
      await Portfolio.findOne().select('_id').lean();
    }
    const responseTime = Date.now() - startTime;
    res.json({
      status: dbState === 1 ? 'online' : 'local',
      dbState: stateMap[dbState] || 'Disconnected',
      responseTime: `${responseTime}ms`,
      database: dbState === 1 ? 'MongoDB Atlas' : 'Local JSON Backup',
      cluster: dbState === 1 ? 'cluster0.hw2qv5l.mongodb.net/portfolio_db' : 'server/local_db.json',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      dbState: 'Error',
      error: error.message
    });
  }
});

const SEED_DATA = {
  profile: {
    name: "Harsath",
    role: "Software developer",
    tagline: "I build modern, responsive, and high-performance web applications with clean code and intuitive user experiences. Passionate about creating innovative software solutions that solve real-world problems.",
    photo: "/harsath_photo.png",
    resumeUrl: "/G.Harsath Resume.pdf",
    socials: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      email: "harsath137@gmail.com",
      phone: "+91 6382245266",
      location: "Pudukkottai, Tamil Nadu, India"
    }
  },
  about: {
    bio: "I am a passionate software developer specializing in building modern web applications. With a strong foundation in both front-end aesthetics and back-end logic, I enjoy turning complex problems into elegant, user-friendly digital experiences.",
    education: [
      {
        id: "edu-1",
        degree: "Bachelor of Technology in Information Technology",
        institution: "Anna University",
        period: "2022 - 2026",
        grade: "CGPA: 8.9 / 10"
      },
      {
        id: "edu-2",
        degree: "Higher Secondary Certificate (HSC)",
        institution: "St. Joseph Academy",
        period: "2020 - 2022",
        grade: "Score: 95%"
      }
    ],
    experience: [
      {
        id: "exp-1",
        role: "Full-Stack Web Intern",
        company: "NextGen Software Tech",
        period: "June 2025 - Present",
        description: "Developing scalable React apps and integrating PostgreSQL database endpoints. Improved frontend search latency by 30%."
      },
      {
        id: "exp-2",
        role: "Frontend Development Assistant",
        company: "Freelance / Open Source",
        period: "Jan 2024 - May 2025",
        description: "Designed glassmorphic components, managed global React contexts, and built landing pages for startup clients."
      }
    ]
  },
  skills: {
    frontend: ["HTML5", "CSS3", "JavaScript", "React.js"],
    backend: ["Node.js", "Express.js", "Python", "REST API"],
    database: ["MongoDB", "Firebase"],
    automation: ["n8n", "Workflow Automation", "Webhooks", "API Integration"],
    tools: ["Git", "GitHub", "Vercel", "Postman"],
    aiTools: ["Antigravity", "Claude", "Codex"]
  },
  projects: [
    {
      id: "proj-1",
      title: "Nova E-Commerce Suite",
      description: "A dark-themed glassmorphism e-commerce client featuring cart systems, checkout mockups, and smooth layout transitions.",
      image: "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80&w=600",
      tags: ["React", "Context API", "CSS Modules"],
      githubLink: "https://github.com",
      liveLink: "https://example.com"
    },
    {
      id: "proj-2",
      title: "Apex Analytics Dashboard",
      description: "Real-time analytics engine tracking user sessions, custom page flows, and live server logs using high-performance SVG chart lines.",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600",
      tags: ["React", "Charts.js", "WebSockets"],
      githubLink: "https://github.com",
      liveLink: "https://example.com"
    },
    {
      id: "proj-3",
      title: "Nebula Crypt Chat",
      description: "Secure workspace messaging service styled with gradient bubbles, drag-and-drop file inputs, and fully responsive layouts.",
      image: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&q=80&w=600",
      tags: ["React", "Express.js", "Socket.io"],
      githubLink: "https://github.com",
      liveLink: "https://example.com"
    },
    {
      id: "proj-4",
      title: "Clarity Task Planner",
      description: "Minimalist Kanban task manager with smooth drag-drop list animations, labels, and local database recovery options.",
      image: "https://images.unsplash.com/photo-1540350394557-8d14678e7f9c?auto=format&fit=crop&q=80&w=600",
      tags: ["React", "Drag-and-Drop", "Local Storage"],
      githubLink: "https://github.com",
      liveLink: "https://example.com"
    }
  ],
  awards: [
    {
      id: "award-1",
      title: "Full Stack Web Development Certification",
      issuer: "Coursera / Meta",
      year: "2025",
      description: "Completed professional certification covering React, Node.js, Express, databases, and deployment pipelines.",
      credentialUrl: "https://coursera.org",
      badges: ["React", "Node.js", "REST API", "Database"]
    },
    {
      id: "award-2",
      title: "Hackathon Winner - 2nd Place",
      issuer: "TechFest 2026",
      year: "2026",
      description: "Awarded 2nd Place in the Web Design Competition demonstrating creativity and proficiency in web design and user interface development.",
      credentialUrl: "https://example.com",
      badges: ["Frontend", "UI Design", "Innovation"]
    }
  ]
};

// GET portfolio data from MongoDB or local backup
router.get('/', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      let portfolio = await Portfolio.findOne();
      if (!portfolio) {
        portfolio = new Portfolio(SEED_DATA);
        await portfolio.save();
      }
      return res.status(200).json(portfolio);
    }
  } catch (error) {
    console.warn('MongoDB query warning, using local file backup:', error.message);
  }

  // Fallback to local JSON file
  if (fs.existsSync(localDataPath)) {
    try {
      const fileData = JSON.parse(fs.readFileSync(localDataPath, 'utf8'));
      return res.status(200).json(fileData);
    } catch (e) {}
  }

  // Auto-initialize local backup file if it doesn't exist
  try {
    fs.writeFileSync(localDataPath, JSON.stringify(SEED_DATA, null, 2));
  } catch (e) {}

  res.status(200).json(SEED_DATA);
});

// PUT update portfolio data in MongoDB and local backup
router.put('/', async (req, res) => {
  const updatedData = req.body;
  
  // Save to local backup file if filesystem is writable
  try {
    fs.writeFileSync(localDataPath, JSON.stringify(updatedData, null, 2));
  } catch (e) {
    console.warn('Local file backup save skipped (Read-only environment):', e.message);
  }

  // Save to MongoDB Atlas if connected
  try {
    if (mongoose.connection.readyState === 1) {
      let portfolio = await Portfolio.findOne();
      if (!portfolio) {
        portfolio = new Portfolio(updatedData);
      } else {
        if (updatedData.profile) portfolio.profile = updatedData.profile;
        if (updatedData.about) portfolio.about = updatedData.about;
        if (updatedData.skills) portfolio.skills = updatedData.skills;
        if (updatedData.projects) portfolio.projects = updatedData.projects;
        if (updatedData.certificates) portfolio.certificates = updatedData.certificates;
        if (updatedData.awards) portfolio.awards = updatedData.awards;

        portfolio.markModified('profile');
        portfolio.markModified('about');
        portfolio.markModified('skills');
        portfolio.markModified('projects');
        portfolio.markModified('certificates');
        portfolio.markModified('awards');
      }
      const savedDoc = await portfolio.save();
      return res.json(savedDoc);
    }
  } catch (error) {
    console.warn('Could not sync to MongoDB Atlas, saved to local server file:', error.message);
  }

  res.json(updatedData);
});

// ============================================================================
// Secure Telegram + n8n Approval-Based Update Helpers & Endpoint
// ============================================================================

const ALLOWED_OPERATIONS = new Set(['ADD', 'UPDATE', 'DELETE']);
const ALLOWED_SECTIONS = new Set([
  'projects',
  'certificates',
  'awards',
  'education',
  'experience',
  'skills',
  'profile',
  'about'
]);
const SKILL_CATEGORIES = new Set([
  'frontend',
  'backend',
  'database',
  'automation',
  'tools',
  'aiTools'
]);
const PROTOTYPE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const ARRAY_SECTION_CONFIG = {
  projects: {
    prefix: 'proj',
    allowedFields: ['id', 'title', 'description', 'tags', 'image', 'githubLink', 'liveLink'],
    arrayFields: ['tags'],
    requiredOnAdd: ['title']
  },
  certificates: {
    prefix: 'cert',
    allowedFields: ['id', 'title', 'issuer', 'date', 'credentialId', 'credentialUrl', 'image', 'description'],
    arrayFields: [],
    requiredOnAdd: ['title']
  },
  awards: {
    prefix: 'award',
    allowedFields: ['id', 'title', 'issuer', 'date', 'year', 'description', 'credentialUrl', 'badges'],
    arrayFields: ['badges'],
    requiredOnAdd: ['title']
  },
  education: {
    prefix: 'edu',
    allowedFields: ['id', 'institution', 'degree', 'period', 'year', 'grade', 'score'],
    arrayFields: [],
    requiredOnAdd: ['degree', 'institution']
  },
  experience: {
    prefix: 'exp',
    allowedFields: ['id', 'role', 'company', 'period', 'description', 'highlights'],
    arrayFields: ['highlights'],
    requiredOnAdd: ['role', 'company']
  }
};

const hasUnsafeKeys = (value) => {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasUnsafeKeys);
  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.') || PROTOTYPE_KEYS.has(key)) {
      return true;
    }
    if (hasUnsafeKeys(value[key])) return true;
  }
  return false;
};

const timingSafeTokenMatch = (providedToken, expectedSecret) => {
  if (typeof providedToken !== 'string' || typeof expectedSecret !== 'string') return false;
  const a = Buffer.from(providedToken, 'utf8');
  const b = Buffer.from(expectedSecret, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const requireApprovalAuth = (req, res, next) => {
  const secret = process.env.N8N_APPROVAL_SECRET;
  if (!secret || !secret.trim()) {
    return res.status(503).json({
      success: false,
      error: 'Approval endpoint is not configured on the server (missing N8N_APPROVAL_SECRET).'
    });
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Missing or malformed Bearer token.'
    });
  }

  const token = authHeader.slice(7).trim();
  if (!timingSafeTokenMatch(token, secret.trim())) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid approval token.'
    });
  }

  next();
};

const normalizeString = (val) => (typeof val === 'string' ? val.trim() : '');

const sanitizeStringArray = (val) => {
  if (!Array.isArray(val)) return null;
  return val
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
};

const buildWhitelistedItem = (rawData, config) => {
  const clean = {};
  for (const field of config.allowedFields) {
    if (!Object.prototype.hasOwnProperty.call(rawData, field)) continue;
    const val = rawData[field];
    if (config.arrayFields.includes(field)) {
      const arr = sanitizeStringArray(val);
      if (arr === null) {
        return { error: `Field "${field}" must be an array of strings.` };
      }
      clean[field] = arr;
    } else if (val !== undefined && val !== null) {
      if (typeof val !== 'string') {
        return { error: `Field "${field}" must be a string.` };
      }
      clean[field] = val.trim();
    }
  }
  return { item: clean };
};

const isDuplicateArrayItem = (section, existingList, candidate) => {
  const norm = (v) => normalizeString(v).toLowerCase();
  return existingList.some((existing) => {
    if (candidate.id && existing.id && existing.id === candidate.id) return true;
    if (section === 'projects' || section === 'certificates' || section === 'awards') {
      return norm(existing.title) && norm(existing.title) === norm(candidate.title);
    }
    if (section === 'education') {
      return (
        norm(existing.degree) &&
        norm(existing.institution) &&
        norm(existing.degree) === norm(candidate.degree) &&
        norm(existing.institution) === norm(candidate.institution)
      );
    }
    if (section === 'experience') {
      return (
        norm(existing.role) &&
        norm(existing.company) &&
        norm(existing.role) === norm(candidate.role) &&
        norm(existing.company) === norm(candidate.company) &&
        norm(existing.period) === norm(candidate.period)
      );
    }
    return false;
  });
};

// Ensure an active MongoDB connection (reusing cached connection/promise for serverless & local)
const ensureMongoConnection = async () => {
  if (mongoose.connection.readyState === 1) {
    return { connected: true };
  }

  if (mongoose.connection.readyState === 2) {
    try {
      await mongoose.connection.asPromise();
      if (mongoose.connection.readyState === 1) {
        return { connected: true };
      }
    } catch (err) {
      console.error('MongoDB pending connection failed:', err.message);
      return { connected: false, error: err.message };
    }
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri || mongoUri.includes('<username>')) {
    const msg = 'MONGODB_URI is not configured on the server.';
    console.error('Approval route DB check failed:', msg);
    return { connected: false, error: msg };
  }

  try {
    if (!globalThis.__portfolioMongoPromise) {
      globalThis.__portfolioMongoPromise = mongoose
        .connect(mongoUri, {
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
        })
        .finally(() => {
          globalThis.__portfolioMongoPromise = null;
        });
    }
    await globalThis.__portfolioMongoPromise;
    return { connected: mongoose.connection.readyState === 1 };
  } catch (err) {
    console.error('MongoDB connection error in /approve:', err.message);
    return { connected: false, error: err.message };
  }
};

// POST /api/portfolio/approve - Secure Telegram + n8n approval-gated portfolio updates
router.post('/approve', requireApprovalAuth, async (req, res) => {
  try {
    const dbCheck = await ensureMongoConnection();
    if (!dbCheck.connected || mongoose.connection.readyState !== 1) {
      console.error('POST /api/portfolio/approve aborted: MongoDB unavailable.', dbCheck.error || '');
      return res.status(503).json({
        success: false,
        error: 'Database connection unavailable. Update aborted; no changes were saved.',
        details: dbCheck.error || 'MongoDB is not connected.'
      });
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        error: 'Request body must be a JSON object.'
      });
    }

    if (hasUnsafeKeys(body)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid payload: MongoDB operators ($...) and dotted/prototype keys are not allowed.'
      });
    }

    const operation = typeof body.operation === 'string' ? body.operation.trim().toUpperCase() : '';
    const section = typeof body.section === 'string' ? body.section.trim() : '';
    const rawData = body.data;

    if (!ALLOWED_OPERATIONS.has(operation)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid operation. Allowed operations: ADD, UPDATE, DELETE.'
      });
    }

    if (!ALLOWED_SECTIONS.has(section)) {
      return res.status(400).json({
        success: false,
        error: `Invalid section "${section}". Allowed sections: ${Array.from(ALLOWED_SECTIONS).join(', ')}.`
      });
    }

    if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
      return res.status(400).json({
        success: false,
        error: 'Field "data" must be a non-null JSON object.'
      });
    }

    const portfolio = await Portfolio.findOne();
    if (!portfolio) {
      return res.status(404).json({
        success: false,
        error: 'Portfolio document not found in MongoDB.'
      });
    }

    let responseData = null;
    let markPath = section;

    // 1. Array-based sections: projects, certificates, awards, education, experience
    if (Object.prototype.hasOwnProperty.call(ARRAY_SECTION_CONFIG, section)) {
      const config = ARRAY_SECTION_CONFIG[section];
      let targetList;

      if (section === 'education' || section === 'experience') {
        if (!portfolio.about) portfolio.about = { bio: '', education: [], experience: [] };
        if (!Array.isArray(portfolio.about[section])) portfolio.about[section] = [];
        targetList = portfolio.about[section];
        markPath = 'about';
      } else {
        if (!Array.isArray(portfolio[section])) portfolio[section] = [];
        targetList = portfolio[section];
      }

      if (operation === 'ADD') {
        const { item, error } = buildWhitelistedItem(rawData, config);
        if (error) return res.status(400).json({ success: false, error });

        for (const reqField of config.requiredOnAdd) {
          if (!item[reqField]) {
            return res.status(400).json({
              success: false,
              error: `Missing required field "${reqField}" for ${section} ADD.`
            });
          }
        }

        if (!item.id) {
          item.id = `${config.prefix}-${crypto.randomUUID().slice(0, 8)}`;
        }

        if (isDuplicateArrayItem(section, targetList, item)) {
          return res.status(409).json({
            success: false,
            error: `Duplicate entry detected in ${section}. Item already exists.`
          });
        }

        targetList.push(item);
        responseData = item;
      } else if (operation === 'UPDATE') {
        const itemId = normalizeString(rawData.id || body.id);
        if (!itemId) {
          return res.status(400).json({
            success: false,
            error: `Item "id" is required to UPDATE in ${section}.`
          });
        }

        const idx = targetList.findIndex((entry) => entry && entry.id === itemId);
        if (idx === -1) {
          return res.status(404).json({
            success: false,
            error: `Item with id "${itemId}" not found in ${section}.`
          });
        }

        const { item: patch, error } = buildWhitelistedItem(rawData, config);
        if (error) return res.status(400).json({ success: false, error });
        delete patch.id;

        if (Object.keys(patch).length === 0) {
          return res.status(400).json({
            success: false,
            error: 'No valid updatable fields provided for UPDATE.'
          });
        }

        const existingObj = typeof targetList[idx].toObject === 'function'
          ? targetList[idx].toObject()
          : { ...targetList[idx] };
        const updatedItem = { ...existingObj, ...patch, id: itemId };
        targetList[idx] = updatedItem;
        responseData = updatedItem;
      } else if (operation === 'DELETE') {
        const itemId = normalizeString(rawData.id || body.id);
        if (!itemId) {
          return res.status(400).json({
            success: false,
            error: `Item "id" is required to DELETE from ${section}.`
          });
        }

        const idx = targetList.findIndex((entry) => entry && entry.id === itemId);
        if (idx === -1) {
          return res.status(404).json({
            success: false,
            error: `Item with id "${itemId}" not found in ${section}.`
          });
        }

        const [removed] = targetList.splice(idx, 1);
        responseData = removed;
      }
    }

    // 2. Skills section: category-scoped ADD / UPDATE / DELETE
    else if (section === 'skills') {
      const category = normalizeString(rawData.category);
      if (!SKILL_CATEGORIES.has(category)) {
        return res.status(400).json({
          success: false,
          error: `Invalid skill category "${category}". Allowed: ${Array.from(SKILL_CATEGORIES).join(', ')}.`
        });
      }

      if (!portfolio.skills) {
        portfolio.skills = { frontend: [], backend: [], database: [], automation: [], tools: [], aiTools: [] };
      }
      if (!Array.isArray(portfolio.skills[category])) {
        portfolio.skills[category] = [];
      }

      const list = portfolio.skills[category];

      if (operation === 'ADD') {
        const rawList = Array.isArray(rawData.skills)
          ? rawData.skills
          : Array.isArray(rawData.values)
            ? rawData.values
            : rawData.skill || rawData.value
              ? [rawData.skill || rawData.value]
              : [];

        const toAdd = sanitizeStringArray(rawList) || [];
        if (toAdd.length === 0) {
          return res.status(400).json({
            success: false,
            error: 'Provide "skill" (string) or "skills" (non-empty string array) to ADD.'
          });
        }

        const existingLower = new Set(list.map((s) => s.toLowerCase()));
        const added = [];
        for (const s of toAdd) {
          if (!existingLower.has(s.toLowerCase())) {
            list.push(s);
            existingLower.add(s.toLowerCase());
            added.push(s);
          }
        }

        if (added.length === 0) {
          return res.status(409).json({
            success: false,
            error: `Skill(s) already exist in "${category}".`
          });
        }

        responseData = { category, added, skills: list };
      } else if (operation === 'UPDATE') {
        const oldSkill = normalizeString(rawData.oldSkill || rawData.from);
        const newSkill = normalizeString(rawData.newSkill || rawData.to);
        if (!oldSkill || !newSkill) {
          return res.status(400).json({
            success: false,
            error: 'Fields "oldSkill" and "newSkill" are required to UPDATE a skill.'
          });
        }

        const idx = list.findIndex((s) => s.toLowerCase() === oldSkill.toLowerCase());
        if (idx === -1) {
          return res.status(404).json({
            success: false,
            error: `Skill "${oldSkill}" not found in "${category}".`
          });
        }

        list[idx] = newSkill;
        responseData = { category, updated: { from: oldSkill, to: newSkill }, skills: list };
      } else if (operation === 'DELETE') {
        const rawList = Array.isArray(rawData.skills)
          ? rawData.skills
          : Array.isArray(rawData.values)
            ? rawData.values
            : rawData.skill || rawData.value
              ? [rawData.skill || rawData.value]
              : [];

        const toRemove = (sanitizeStringArray(rawList) || []).map((s) => s.toLowerCase());
        if (toRemove.length === 0) {
          return res.status(400).json({
            success: false,
            error: 'Provide "skill" (string) or "skills" (non-empty string array) to DELETE.'
          });
        }

        const removeSet = new Set(toRemove);
        const beforeLen = list.length;
        const filtered = list.filter((s) => !removeSet.has(s.toLowerCase()));

        if (filtered.length === beforeLen) {
          return res.status(404).json({
            success: false,
            error: `Matching skill(s) not found in "${category}".`
          });
        }

        portfolio.skills[category] = filtered;
        responseData = { category, removed: toRemove, skills: filtered };
      }
    }

    // 3. Profile section: partial UPDATE of explicitly supplied fields only
    else if (section === 'profile') {
      if (operation !== 'UPDATE') {
        return res.status(400).json({
          success: false,
          error: 'Section "profile" only supports operation UPDATE.'
        });
      }

      if (!portfolio.profile) portfolio.profile = {};
      const allowedProfileFields = ['name', 'role', 'tagline', 'photo', 'resumeUrl', 'resumeFileName'];
      const allowedSocialFields = ['github', 'linkedin', 'email', 'phone', 'location'];
      let changed = false;

      for (const field of allowedProfileFields) {
        if (Object.prototype.hasOwnProperty.call(rawData, field)) {
          if (typeof rawData[field] !== 'string') {
            return res.status(400).json({ success: false, error: `Profile field "${field}" must be a string.` });
          }
          portfolio.profile[field] = rawData[field].trim();
          changed = true;
        }
      }

      if (Object.prototype.hasOwnProperty.call(rawData, 'socials')) {
        if (!rawData.socials || typeof rawData.socials !== 'object' || Array.isArray(rawData.socials)) {
          return res.status(400).json({ success: false, error: 'Profile "socials" must be an object.' });
        }
        if (!portfolio.profile.socials) portfolio.profile.socials = {};
        for (const sField of allowedSocialFields) {
          if (Object.prototype.hasOwnProperty.call(rawData.socials, sField)) {
            if (typeof rawData.socials[sField] !== 'string') {
              return res.status(400).json({ success: false, error: `Social field "${sField}" must be a string.` });
            }
            portfolio.profile.socials[sField] = rawData.socials[sField].trim();
            changed = true;
          }
        }
      }

      if (!changed) {
        return res.status(400).json({
          success: false,
          error: 'No valid profile fields supplied for UPDATE.'
        });
      }

      responseData = portfolio.profile;
    }

    // 4. About section: partial UPDATE of explicitly supplied fields (bio)
    else if (section === 'about') {
      if (operation !== 'UPDATE') {
        return res.status(400).json({
          success: false,
          error: 'Section "about" only supports operation UPDATE (use section "education" or "experience" for timeline items).'
        });
      }

      if (!Object.prototype.hasOwnProperty.call(rawData, 'bio') || typeof rawData.bio !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Field "data.bio" (string) is required to UPDATE about.'
        });
      }

      if (!portfolio.about) portfolio.about = { bio: '', education: [], experience: [] };
      portfolio.about.bio = rawData.bio.trim();
      responseData = { bio: portfolio.about.bio };
    }

    portfolio.markModified(markPath);
    await portfolio.validate();
    const savedDoc = await portfolio.save();

    // Sync local backup JSON after MongoDB succeeds (non-fatal on read-only FS)
    try {
      fs.writeFileSync(localDataPath, JSON.stringify(savedDoc, null, 2));
    } catch (e) {
      console.warn('Local file backup sync skipped:', e.message);
    }

    return res.status(operation === 'ADD' ? 201 : 200).json({
      success: true,
      operation,
      section,
      message: `${section} ${operation} applied and saved to MongoDB.`,
      data: responseData
    });
  } catch (error) {
    console.error('Error in POST /api/portfolio/approve:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Server error applying approved portfolio update.'
    });
  }
});

// POST submit contact message to MongoDB Atlas & backup file
router.post('/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields (name, email, subject, message) are required.' });
  }

  const messageDoc = {
    id: `msg-${Date.now()}`,
    name,
    email,
    subject,
    message,
    status: 'unread',
    createdAt: new Date().toISOString()
  };

  // Save to MongoDB Atlas if connected
  try {
    if (mongoose.connection.readyState === 1) {
      const newContact = new Contact({ name, email, subject, message });
      const savedContact = await newContact.save();
      console.log('Saved contact message to MongoDB Atlas:', savedContact._id);
    }
  } catch (error) {
    console.warn('MongoDB Atlas contact save error, storing in local file backup:', error.message);
  }

  // Save to local backup file
  try {
    let currentMsgs = [];
    if (fs.existsSync(messagesBackupPath)) {
      currentMsgs = JSON.parse(fs.readFileSync(messagesBackupPath, 'utf8'));
    }
    currentMsgs.unshift(messageDoc);
    fs.writeFileSync(messagesBackupPath, JSON.stringify(currentMsgs, null, 2));
  } catch (e) {
    console.warn('Local messages backup write skipped:', e.message);
  }

  res.status(201).json({ success: true, message: 'Contact message received successfully!', data: messageDoc });
});

// GET fetch all contact messages for Admin Console
router.get('/messages', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const dbMessages = await Contact.find().sort({ createdAt: -1 });
      return res.status(200).json(dbMessages);
    }
  } catch (error) {
    console.warn('MongoDB fetch messages error, falling back to local file backup:', error.message);
  }

  if (fs.existsSync(messagesBackupPath)) {
    try {
      const fileData = JSON.parse(fs.readFileSync(messagesBackupPath, 'utf8'));
      return res.status(200).json(fileData);
    } catch (e) {}
  }

  res.status(200).json([]);
});

// DELETE a contact message by ID
router.delete('/messages/:id', async (req, res) => {
  const { id } = req.params;

  try {
    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(id)) {
      await Contact.findByIdAndDelete(id);
    }
  } catch (error) {
    console.warn('MongoDB delete message error:', error.message);
  }

  if (fs.existsSync(messagesBackupPath)) {
    try {
      let fileData = JSON.parse(fs.readFileSync(messagesBackupPath, 'utf8'));
      fileData = fileData.filter(m => m._id !== id && m.id !== id);
      fs.writeFileSync(messagesBackupPath, JSON.stringify(fileData, null, 2));
    } catch (e) {}
  }

  res.status(200).json({ success: true, message: 'Message deleted successfully.' });
});

// PATCH update contact message status (read/unread)
router.patch('/messages/:id', async (req, res) => {
  const { id } = req.params;
  const { status = 'read' } = req.body || {};

  try {
    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(id)) {
      await Contact.findByIdAndUpdate(id, { status });
    }
  } catch (error) {
    console.warn('MongoDB update message error:', error.message);
  }

  if (fs.existsSync(messagesBackupPath)) {
    try {
      let fileData = JSON.parse(fs.readFileSync(messagesBackupPath, 'utf8'));
      fileData = fileData.map(m => (m._id === id || m.id === id ? { ...m, status } : m));
      fs.writeFileSync(messagesBackupPath, JSON.stringify(fileData, null, 2));
    } catch (e) {}
  }

  res.status(200).json({ success: true, status });
});

// POST seed initial portfolio data into MongoDB and local backup
router.post('/seed', async (req, res) => {
  try {
    const seedData = req.body && Object.keys(req.body).length > 0 ? req.body : SEED_DATA;
    try {
      fs.writeFileSync(localDataPath, JSON.stringify(seedData, null, 2));
    } catch (e) {}

    if (mongoose.connection.readyState === 1) {
      await Portfolio.deleteMany({});
      const portfolio = new Portfolio(seedData);
      await portfolio.save();
      return res.json({ message: 'Portfolio database seeded successfully!', portfolio });
    }
    return res.json({ message: 'Local portfolio backup seeded successfully!', portfolio: seedData });
  } catch (error) {
    console.error('Error seeding portfolio in MongoDB:', error);
    res.status(500).json({ error: 'Server error seeding portfolio data' });
  }
});

export default router;
