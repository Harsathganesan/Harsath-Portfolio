import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Github, Linkedin, Mail, Phone } from 'lucide-react';
import Navbar from './components/Navbar';
import HomeSection from './components/HomeSection';
import AboutSection from './components/AboutSection';
import SkillsSection from './components/SkillsSection';
import ProjectsSection from './components/ProjectsSection';
import ProjectDetailPage from './components/ProjectDetailPage';
import CertificatesSection from './components/CertificatesSection';
import AwardsSection from './components/AwardsSection';
import ContactSection from './components/ContactSection';
import AdminPanel from './components/AdminPanel';
import InteractiveTechBg from './components/InteractiveTechBg';
import Reveal from './components/Reveal';
import Preloader from './components/Preloader';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { getPortfolioData, fetchPortfolioFromDB } from './data/db';

// Scroll coordinator component for landing section targets
const PortfolioLanding = ({ data, theme, onToggleTheme, onRefresh }) => {
  const location = useLocation();

  useEffect(() => {
    if (onRefresh) {
      onRefresh();
    }
  }, [onRefresh]);

  useEffect(() => {
    if (location.state?.scrollTo) {
      const sectionId = location.state.scrollTo;
      // Clear location state after scrolling to prevent re-scrolls on refresh
      window.history.replaceState({}, document.title);
      
      const el = document.getElementById(sectionId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location]);

  return (
    <>
      <Navbar isAdmin={false} theme={theme} onToggleTheme={onToggleTheme} profileName={data.profile?.name} />
      <main style={{ paddingBottom: '2rem' }}>
        <Reveal variant="fade-up">
          <HomeSection profile={data.profile} />
        </Reveal>
        <Reveal variant="fade-up" delay={60}>
          <AboutSection about={data.about} />
        </Reveal>
        <Reveal variant="fade-up" delay={80}>
          <SkillsSection skills={data.skills} />
        </Reveal>
        <Reveal variant="fade-up" delay={80}>
          <ProjectsSection projects={data.projects} />
        </Reveal>
        <Reveal variant="fade-up" delay={80}>
          <CertificatesSection certificates={data.certificates} />
        </Reveal>
        <Reveal variant="fade-up" delay={80}>
          <AwardsSection awards={data.awards} />
        </Reveal>
        <Reveal variant="fade-up" delay={80}>
          <ContactSection profile={data.profile} />
        </Reveal>
      </main>
      <footer className="site-footer">
        <div className="container site-footer-inner">
          <div className="footer-brand-col">
            <div className="footer-brand-row">
              <span className="dock-brand-badge">{(data.profile.name || 'H').charAt(0).toUpperCase()}</span>
              <span className="footer-brand-name">{data.profile.name || 'Harsath'}G</span>
            </div>
          </div>

          <div className="footer-links-row">
            {['home', 'about', 'skills', 'projects', 'certificates', 'awards', 'contact'].map((sec) => (
              <a
                key={sec}
                href={`#${sec}`}
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.getElementById(sec);
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="footer-nav-link"
              >
                {sec.charAt(0).toUpperCase() + sec.slice(1)}
              </a>
            ))}
          </div>

          <div className="footer-bottom-row">
            <p className="footer-copyright">
              &copy; {new Date().getFullYear()} {data.profile.name}. All Rights Reserved.
            </p>

            <div className="footer-socials">
              {data.profile.socials?.github && (
                <a href={data.profile.socials.github} target="_blank" rel="noopener noreferrer" className="footer-social-btn" title="GitHub">
                  <Github size={17} />
                </a>
              )}
              {data.profile.socials?.linkedin && (
                <a href={data.profile.socials.linkedin} target="_blank" rel="noopener noreferrer" className="footer-social-btn" title="LinkedIn">
                  <Linkedin size={17} />
                </a>
              )}
              <a
                href={`tel:${(data.profile.socials?.phone || '+916382245266').replace(/\s+/g, '')}`}
                className="footer-social-btn"
                title="Call"
              >
                <Phone size={17} />
              </a>
              {data.profile.socials?.email && (
                <a href={`mailto:${data.profile.socials.email}`} className="footer-social-btn" title="Email">
                  <Mail size={17} />
                </a>
              )}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

function AppContent() {
  const [data, setData] = useState(() => getPortfolioData());
  const isInitialAdmin = window.location.pathname.startsWith('/admin');
  const [showPreloader, setShowPreloader] = useState(!isInitialAdmin);
  const [appEntered, setAppEntered] = useState(isInitialAdmin);
  const { theme, toggleTheme } = useTheme();

  const loadData = React.useCallback(async () => {
    const dbData = await fetchPortfolioFromDB();
    setData(dbData);
  }, []);

  // Initialize DB from MongoDB / LocalStorage
  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpdate = (newData) => {
    setData(newData);
  };

  if (!data) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontFamily: 'var(--font-title)',
        fontSize: '1.5rem',
        color: 'var(--accent-primary)',
        backgroundColor: 'var(--bg-primary)'
      }}>
        Initializing Portfolio...
      </div>
    );
  }

  return (
    <>
      {showPreloader && (
        <Preloader
          onStartExit={() => setAppEntered(true)}
          onFinish={() => setShowPreloader(false)}
        />
      )}
      <InteractiveTechBg />
      <div className={`app-entrance-shell ${appEntered ? 'is-entered' : 'is-waiting'}`}>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route 
            path="/" 
            element={
              <PortfolioLanding 
                data={data} 
                theme={theme} 
                onToggleTheme={toggleTheme} 
                onRefresh={loadData}
              />
            } 
          />
          <Route 
            path="/project/:id" 
            element={
              <>
                <Navbar 
                  isAdmin={false} 
                  theme={theme} 
                  onToggleTheme={toggleTheme} 
                  profileName={data.profile?.name}
                />
                <ProjectDetailPage projects={data.projects} />
              </>
            } 
          />
          <Route 
            path="/admin/*" 
            element={
              <>
                <Navbar 
                  isAdmin={true} 
                  theme={theme} 
                  onToggleTheme={toggleTheme} 
                  profileName={data.profile?.name}
                  onSignOut={() => window.location.href = '/'} 
                />
                <AdminPanel data={data} onUpdate={handleUpdate} />
              </>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <>
                <Navbar 
                  isAdmin={true} 
                  theme={theme} 
                  onToggleTheme={toggleTheme} 
                  profileName={data.profile?.name}
                  onSignOut={() => window.location.href = '/'} 
                />
                <AdminPanel data={data} onUpdate={handleUpdate} />
              </>
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Router>
      </div>
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
