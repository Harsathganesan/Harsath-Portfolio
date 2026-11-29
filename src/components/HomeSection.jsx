import React, { useState, useEffect } from 'react';
import { Github, Linkedin, Mail, Download, ArrowRight, Phone } from 'lucide-react';

const HomeSection = ({ profile }) => {
  const [typedRole, setTypedRole] = useState('');
  const [roleIndex, setRoleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const defaultRoles = [
    'Software developer',
    'Mernstack Developer',
    'Database Engineer',
  ];
  const primaryRole = profile.role?.trim();
  const roles = primaryRole
    ? [primaryRole, ...defaultRoles.filter((r) => r.toLowerCase() !== primaryRole.toLowerCase())]
    : defaultRoles;

  // Typing effect loop
  useEffect(() => {
    let timer;
    const currentFullRole = roles[roleIndex];

    if (isDeleting) {
      timer = setTimeout(() => {
        setTypedRole(currentFullRole.substring(0, typedRole.length - 1));
      }, 50);
    } else {
      timer = setTimeout(() => {
        setTypedRole(currentFullRole.substring(0, typedRole.length + 1));
      }, 100);
    }

    if (!isDeleting && typedRole === currentFullRole) {
      timer = setTimeout(() => setIsDeleting(true), 1500);
    } else if (isDeleting && typedRole === '') {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }

    return () => clearTimeout(timer);
  }, [typedRole, isDeleting, roleIndex, profile.role]);

  // Download the resume PDF (supports uploaded data URLs and static paths)
  const handleDownloadResume = async () => {
    const resumeUrl =
      profile.resumeUrl && profile.resumeUrl !== '#'
        ? profile.resumeUrl
        : '/G.Harsath Resume.pdf';
    const fileName =
      profile.resumeFileName ||
      `${profile.name || 'G.Harsath'}_Resume.pdf`;

    if (resumeUrl.startsWith('data:')) {
      try {
        const res = await fetch(resumeUrl);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
        return;
      } catch {}
    }

    const link = document.createElement('a');
    link.href = resumeUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="section container" style={{ position: 'relative' }}>
      <div className="hero-wrapper" style={{ position: 'relative', zIndex: 2 }}>
        <div className="hero-info">
          <span className="hero-welcome">WELCOME TO MY PORTFOLIO</span>
          <h1 className="hero-name">Hi, I'm {profile.name}</h1>

          <div className="hero-role-wrapper">
            <span>A </span>
            <span className="hero-role typing-cursor">{typedRole}</span>
          </div>

          <p className="hero-tagline">
            {profile.tagline}
          </p>

          <div className="hero-actions">
            <button className="btn btn-primary" onClick={handleDownloadResume}>
              Resume <Download size={16} />
            </button>
            <button className="btn btn-secondary" onClick={() => scrollToSection('contact')}>
              Let's Talk <ArrowRight size={16} />
            </button>
          </div>

          <div className="hero-socials">
            {profile.socials?.github && (
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon-btn"
                title="GitHub"
              >
                <Github size={20} />
              </a>
            )}
            {profile.socials?.linkedin && (
              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon-btn"
                title="LinkedIn"
              >
                <Linkedin size={20} />
              </a>
            )}
            <a
              href={`tel:${(profile.socials?.phone || '+916382245266').replace(/\s+/g, '')}`}
              className="social-icon-btn"
              title="Call"
            >
              <Phone size={20} />
            </a>
            {profile.socials?.email && (
              <a
                href={`mailto:${profile.socials.email}`}
                className="social-icon-btn"
                title="Email"
              >
                <Mail size={20} />
              </a>
            )}
          </div>
        </div>

        <div className="hero-image-container">
          <div className="profile-hero-avatar floating-effect">
            <img
              src={profile.photo || '/harsath_photo.png'}
              alt={profile.name}
              className="profile-hero-img"
            />

            {/* Circular floating tech logos */}
            <div className="orbit-wrapper">
              <div className="tech-orbit-logo orbit-1" title="React"><img src="/react.png" alt="React" /></div>
              <div className="tech-orbit-logo orbit-2" title="Node.js"><img src="/node.png" alt="Node.js" /></div>
              <div className="tech-orbit-logo orbit-3" title="Python"><img src="/python.png" alt="Python" /></div>
              <div className="tech-orbit-logo orbit-4" title="JavaScript"><img src="/javascript.png" alt="JavaScript" /></div>
              <div className="tech-orbit-logo orbit-5" title="MySQL"><img src="/mysql.png" alt="MySQL" /></div>
              <div className="tech-orbit-logo orbit-6" title="Express.js"><img src="/express.png" alt="Express.js" /></div>
              <div className="tech-orbit-logo orbit-7" title="GitHub"><img src="/github.png" alt="GitHub" /></div>
              <div className="tech-orbit-logo orbit-8" title="MongoDB"><img src="/leaf.png" alt="MongoDB" /></div>
              <div className="tech-orbit-logo orbit-9" title="Claude AI"><img src="/claude.png" alt="Claude AI" style={{ borderRadius: '50%' }} /></div>
              <div className="tech-orbit-logo orbit-10" title="n8n Automation"><img src="/n8n.png" alt="n8n Automation" style={{ borderRadius: '50%' }} /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeSection;
