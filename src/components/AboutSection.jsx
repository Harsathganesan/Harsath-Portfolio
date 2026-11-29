import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Briefcase, GraduationCap, Award, MapPin } from 'lucide-react';

const AboutSection = ({ about }) => {
  const { bio = '', education = [], experience = [] } = about;
  const timelineRef = useRef(null);
  const itemRefs = useRef([]);
  const [visibleItems, setVisibleItems] = useState({});
  const [lineProgress, setLineProgress] = useState(0);

  // Per-item IntersectionObserver so each education card animates as you scroll to it
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      const all = {};
      education.forEach((_, idx) => { all[idx] = true; });
      setVisibleItems(all);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute('data-edu-idx'));
          setVisibleItems((prev) =>
            prev[idx] === entry.isIntersecting ? prev : { ...prev, [idx]: entry.isIntersecting }
          );
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -25px 0px' }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [education.length]);

  // Scroll-driven side timeline line that travels down as you scroll
  useEffect(() => {
    const updateLineProgress = () => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const windowH = window.innerHeight;
      const start = windowH * 0.78;
      const traveled = start - rect.top;
      const ratio = Math.max(0, Math.min(1, traveled / Math.max(1, rect.height)));
      setLineProgress(ratio);
    };

    updateLineProgress();
    window.addEventListener('scroll', updateLineProgress, { passive: true });
    window.addEventListener('resize', updateLineProgress);
    return () => {
      window.removeEventListener('scroll', updateLineProgress);
      window.removeEventListener('resize', updateLineProgress);
    };
  }, [education.length]);

  return (
    <section id="about" className="section container">
      <h2 className="section-title">About Me</h2>

      {bio && (
        <div className="about-bio-banner">
          <div className="about-bio-accent" />
          <p className="about-bio-text">{bio}</p>
        </div>
      )}

      <div className="about-sections-wrapper">
        {/* Education Timeline (Scroll-Driven Traveling Side Line + Per-Item Reveal) */}
        <div className="about-section-group">
          <h3 className="about-section-heading education-heading">
            <span className="heading-icon-box">
              <GraduationCap size={22} />
            </span>
            Education Journey
          </h3>

          <div ref={timelineRef} className="edu-timeline">
            <div className="edu-timeline-track" aria-hidden="true">
              <div
                className="edu-timeline-progress-line"
                style={{ transform: `scaleY(${lineProgress})` }}
              />
            </div>

            {education.length > 0 ? (
              education.map((edu, index) => {
                const isItemVisible = Boolean(visibleItems[index]);
                return (
                  <div
                    key={edu.id || edu._id || index}
                    ref={(el) => { itemRefs.current[index] = el; }}
                    data-edu-idx={index}
                    className={`edu-timeline-item ${isItemVisible ? 'is-visible' : ''}`}
                  >
                    <div className="edu-timeline-node" />
                    <div className="edu-timeline-card">
                      <div className="edu-card-header-row">
                        <h4 className="edu-degree-title">{edu.degree}</h4>
                        {edu.period && (
                          <span className="edu-period-pill">
                            <Calendar size={12} />
                            {edu.period}
                          </span>
                        )}
                      </div>
                      <div className="edu-org-row">
                        <MapPin size={14} />
                        <span>{edu.institution}</span>
                      </div>
                      {(edu.grade || edu.score) && (
                        <div className="edu-grade-chip">
                          <Award size={13} />
                          <span>{edu.grade || edu.score}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="about-no-records">No education records added yet.</p>
            )}
          </div>
        </div>

        {/* Experience Bento Cards */}
        <div className="about-section-group">
          <h3 className="about-section-heading experience-heading">
            <span className="heading-icon-box">
              <Briefcase size={20} />
            </span>
            Work Experience
          </h3>

          <div className="exp-bento-grid">
            {experience.length > 0 ? (
              experience.map((exp, index) => (
                <div key={exp.id || exp._id || index} className="exp-bento-card">
                  <div className="exp-left-bar" />
                  <div className="exp-bento-content">
                    <div className="exp-bento-header">
                      <div>
                        <h4 className="exp-role-title">{exp.role}</h4>
                        <span className="exp-company-name">{exp.company}</span>
                      </div>
                      {exp.period && (
                        <span className="exp-period-badge">
                          <Calendar size={12} />
                          {exp.period}
                        </span>
                      )}
                    </div>
                    {exp.description && (
                      <p className="exp-bento-desc">{exp.description}</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="about-no-records">No experience records added yet.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
