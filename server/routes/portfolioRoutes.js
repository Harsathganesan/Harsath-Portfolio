import express from 'express';
import mongoose from 'mongoose';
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
