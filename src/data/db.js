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
  certificates: [
    {
      id: "cert-1",
      title: "Full-Stack Web Development Certification",
      date: "2025",
      issuer: "Coursera / Meta",
      image: ""
    }
  ],
  awards: [
    {
      id: "award-1",
      title: "2nd Place - Web Design Competition",
      issuer: "Hindustan College of Arts and Science",
      date: "2026",
      description: "Awarded 2nd Place in the Web Design Competition demonstrating creativity and proficiency in web design and user interface development."
    }
  ]
};

const STORAGE_KEY = "portfolio_database_v1";
const OFFLINE_MESSAGES_KEY = "portfolio_offline_messages_v1";

const normalizeItemIds = (items = []) =>
  items.map((item, idx) => ({
    ...item,
    id: item.id || item._id || `item-${idx}-${Date.now()}`
  }));

const normalizePortfolioData = (data) => {
  if (!data || !data.profile) return data;
  const about = data.about || { education: [], experience: [], bio: '' };
  return {
    ...data,
    about: {
      ...about,
      bio: about.bio || '',
      education: normalizeItemIds(about.education || []),
      experience: normalizeItemIds(about.experience || [])
    },
    skills: {
      frontend: [],
      backend: [],
      database: [],
      automation: [],
      tools: [],
      aiTools: [],
      ...(data.skills || {})
    },
    projects: normalizeItemIds(data.projects || []),
    certificates: normalizeItemIds(data.certificates || []),
    awards: normalizeItemIds(data.awards || [])
  };
};

export const getPortfolioData = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    return SEED_DATA;
  }
  try {
    const parsed = JSON.parse(data);
    if (!parsed.awards) {
      parsed.awards = [...SEED_DATA.awards];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch (e) {
    console.error("Error parsing portfolio database, resetting to default.", e);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    return SEED_DATA;
  }
};

const API_URL = import.meta.env.VITE_API_URL || '/api/portfolio';

export const checkBackendConnection = async () => {
  const API_HEALTH = `${API_URL}/health`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(API_HEALTH, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (error) {
    clearTimeout(timeoutId);
  }
  return {
    status: 'offline',
    dbState: 'Disconnected',
    responseTime: 'N/A',
    database: 'Local Storage Cache',
    cluster: 'Offline'
  };
};

export const fetchPortfolioFromDB = async (retries = 2) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
      const res = await fetch(API_URL, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const raw = await res.json();
        if (raw && raw.profile) {
          const data = normalizePortfolioData(raw);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
          return data;
        }
      }
    } catch (error) {
      clearTimeout(timeoutId);
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, 1000));
      } else {
        console.warn('MongoDB API server fetch offline/unreachable, using local database cache.');
      }
    }
  }
  return getPortfolioData();
};

export const savePortfolioToDB = async (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  try {
    const res = await fetch(API_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      const saved = await res.json();
      if (saved && saved.profile) {
        const normalized = normalizePortfolioData(saved);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        return normalized;
      }
    }
  } catch (error) {
    console.warn('Could not sync save to MongoDB API server, saved to local cache.');
  }
  return data;
};

export const savePortfolioData = async (data) => {
  return await savePortfolioToDB(data);
};

export const resetPortfolioData = async () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
  await savePortfolioToDB(SEED_DATA);
  return SEED_DATA;
};

export const sendContactMessage = async (messageData) => {
  try {
    const res = await fetch(`${API_URL}/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(messageData)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.warn('Could not send contact message to API, operating in local offline mode:', error.message);
  }
  const offlineMsg = {
    id: `offline-msg-${Date.now()}`,
    ...messageData,
    status: 'unread',
    createdAt: new Date().toISOString()
  };
  try {
    const existing = JSON.parse(localStorage.getItem(OFFLINE_MESSAGES_KEY) || '[]');
    existing.unshift(offlineMsg);
    localStorage.setItem(OFFLINE_MESSAGES_KEY, JSON.stringify(existing));
  } catch (e) {}
  return { success: true, offline: true, message: 'Message recorded locally.', data: offlineMsg };
};

export const fetchContactMessages = async () => {
  let apiMessages = [];
  try {
    const res = await fetch(`${API_URL}/messages`);
    if (res.ok) {
      apiMessages = await res.json();
    }
  } catch (error) {
    console.warn('Could not fetch contact messages from API server:', error.message);
  }
  let offlineMessages = [];
  try {
    offlineMessages = JSON.parse(localStorage.getItem(OFFLINE_MESSAGES_KEY) || '[]');
  } catch (e) {}
  return [...offlineMessages, ...apiMessages];
};

export const deleteContactMessage = async (id) => {
  try {
    const existing = JSON.parse(localStorage.getItem(OFFLINE_MESSAGES_KEY) || '[]');
    const filtered = existing.filter(m => m.id !== id && m._id !== id);
    localStorage.setItem(OFFLINE_MESSAGES_KEY, JSON.stringify(filtered));
  } catch (e) {}

  try {
    const res = await fetch(`${API_URL}/messages/${id}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.warn('Could not delete message from API server:', error.message);
  }
  return { success: true };
};

export const markMessageRead = async (id, status = 'read') => {
  try {
    const res = await fetch(`${API_URL}/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.warn('Could not update message status:', error.message);
  }
  return { success: false };
};

