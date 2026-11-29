import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ArrowLeft, LogOut, Sparkles } from 'lucide-react';

const Navbar = ({ isAdmin, onSignOut, profileName }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);
  const progressRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const brandName = profileName ? `${profileName.trim()}G` : 'HarsathG';
  const brandInitial = brandName.charAt(0).toUpperCase();

  // Close mobile nav menu when clicking/tapping anywhere outside the navbar
  useEffect(() => {
    if (!mobileOpen) return;

    const handleOutsideClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (location.pathname !== '/') return;

    const handleScroll = () => {
      const sections = ['home', 'about', 'skills', 'projects', 'certificates', 'awards', 'contact'];
      const scrollPosition = window.scrollY + 120;
      setScrolled(window.scrollY > 24);

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    let rafId = null;

    const updateProgress = () => {
      rafId = null;
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = totalScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / totalScroll)) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const handleScrollProgress = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScrollProgress, { passive: true });
    window.addEventListener('resize', handleScrollProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScrollProgress);
      window.removeEventListener('resize', handleScrollProgress);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleNavClick = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: sectionId } });
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const navItems = [
    { label: 'Home', id: 'home' },
    { label: 'About', id: 'about' },
    { label: 'Skills', id: 'skills' },
    { label: 'Projects', id: 'projects' },
    { label: 'Certificates', id: 'certificates' },
    { label: 'Awards', id: 'awards' },
    { label: 'Contact', id: 'contact' },
  ];

  return (
    <header ref={headerRef} className={`navbar-dock-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="navbar-dock-pill">
        {/* Brand */}
        <div
          className="logo-text dock-brand"
          onClick={() => handleNavClick('home')}
          style={{ cursor: 'pointer' }}
          title="Home"
        >
          <span className="dock-brand-badge">{brandInitial}</span>
          <span className="logo-full-text">{brandName}</span>
        </div>

        {isAdmin ? (
          <div className="admin-nav-right">
            <button className="btn btn-secondary btn-signout" onClick={() => navigate('/')}>
              <ArrowLeft size={16} /> <span className="nav-btn-text">Back to Site</span>
            </button>
            <button className="btn btn-primary btn-signout" onClick={onSignOut}>
              <LogOut size={16} /> <span className="nav-btn-text">Sign Out</span>
            </button>
          </div>
        ) : (
          <>
            {/* Center Pill Nav (Desktop) */}
            <nav className="navbar-nav-center">
              <ul className="dock-nav-list">
                {navItems.map((item) => {
                  const isActive = activeSection === item.id && location.pathname === '/';
                  return (
                    <li key={item.id}>
                      <span
                        className={`dock-nav-link ${isActive ? 'active' : ''}`}
                        onClick={() => handleNavClick(item.id)}
                      >
                        {item.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Right CTA & Mobile Toggle */}
            <div className="navbar-actions-right">
              <button
                type="button"
                className="dock-cta-btn"
                onClick={() => handleNavClick('contact')}
              >
                <Sparkles size={14} />
                <span>Hire Me</span>
              </button>
              <button
                className="nav-toggle"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </>
        )}

        {/* Scroll Progress Line clipped cleanly inside pill */}
        <div
          ref={progressRef}
          className="dock-scroll-progress"
        />
      </div>

      {/* Mobile Dropdown Drawer outside pill so pill keeps overflow: hidden */}
      {!isAdmin && mobileOpen && (
        <ul className="dock-nav-list mobile-open">
          {navItems.map((item) => {
            const isActive = activeSection === item.id && location.pathname === '/';
            return (
              <li key={item.id}>
                <span
                  className={`dock-nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  {item.label}
                </span>
              </li>
            );
          })}
          <li className="dock-mobile-cta-item">
            <button
              type="button"
              className="dock-cta-btn mobile-drawer-cta"
              onClick={() => handleNavClick('contact')}
            >
              <Sparkles size={14} />
              <span>Hire Me</span>
            </button>
          </li>
        </ul>
      )}
    </header>
  );
};

export default Navbar;
