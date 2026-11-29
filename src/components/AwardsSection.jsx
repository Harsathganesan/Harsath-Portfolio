import React, { useState, useEffect } from 'react';
import { Trophy, Calendar } from 'lucide-react';
import Reveal from './Reveal';

const AwardsSection = ({ awards = [] }) => {
  const [showAll, setShowAll] = useState(false);
  const [expandedIds, setExpandedIds] = useState({});
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const initialLimit = isMobile ? 2 : 3;
  const displayedAwards = showAll ? awards : awards.slice(0, initialLimit);

  const toggleExpand = (key) => {
    setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="awards" className="section container awards-section-spaced">
      <h2 className="section-title">Awards &amp; Achievements</h2>

      <div className="awards-grid">
        {displayedAwards.length > 0 ? (
          displayedAwards.map((award, idx) => {
            const itemKey = String(award.id || award._id || idx);
            const isExpanded = Boolean(expandedIds[itemKey]);
            const hasDesc = Boolean(award.description);

            return (
              <Reveal key={itemKey} variant="fade-up" delay={idx * 90}>
                <div
                  className="glass-card award-card"
                  onClick={() => {
                    if (isMobile && hasDesc) toggleExpand(itemKey);
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                    padding: isMobile ? '1.1rem' : '1.6rem 1.8rem',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: isMobile && hasDesc ? 'pointer' : 'default',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: '-20px',
                      right: '-20px',
                      width: '100px',
                      height: '100px',
                      background: 'radial-gradient(circle, rgba(245, 158, 11, 0.16) 0%, transparent 70%)',
                      pointerEvents: 'none',
                    }}
                  />

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: isMobile ? '0.7rem' : '1.25rem', width: '100%' }}>
                    <div
                      style={{
                        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.14), rgba(249, 115, 22, 0.12))',
                        border: '1px solid var(--border-glass-active)',
                        borderRadius: isMobile ? '9px' : '12px',
                        padding: isMobile ? '0.45rem' : '0.75rem',
                        width: isMobile ? '34px' : 'auto',
                        height: isMobile ? '34px' : 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent-primary)',
                        boxShadow: 'var(--shadow-sm)',
                        flexShrink: 0,
                      }}
                    >
                      <Trophy size={isMobile ? 17 : 28} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                        <h3
                          style={{
                            fontSize: isMobile ? '1.02rem' : '1.2rem',
                            fontWeight: '700',
                            margin: 0,
                            fontFamily: 'var(--font-title)',
                            lineHeight: 1.3,
                            minWidth: 0,
                          }}
                        >
                          {award.title}
                        </h3>

                        {(award.date || award.year) && (
                          <span
                            style={{
                              fontSize: isMobile ? '0.74rem' : '0.8rem',
                              color: 'var(--text-muted)',
                              background: 'var(--timeline-period-bg)',
                              padding: isMobile ? '0.18rem 0.48rem' : '0.2rem 0.55rem',
                              borderRadius: '6px',
                              border: '1px solid var(--border-glass)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontWeight: 500,
                              whiteSpace: 'nowrap',
                              flexShrink: 0,
                            }}
                          >
                            <Calendar size={11} />
                            {award.date || award.year}
                          </span>
                        )}
                      </div>

                      {award.issuer && (
                        <span
                          style={{
                            fontSize: isMobile ? '0.86rem' : '0.95rem',
                            color: 'var(--accent-secondary)',
                            fontWeight: 500,
                            lineHeight: 1.4,
                          }}
                        >
                          {award.issuer}
                        </span>
                      )}

                      {hasDesc && !isMobile && (
                        <p
                          style={{
                            fontSize: '0.9rem',
                            color: 'var(--text-secondary)',
                            lineHeight: 1.55,
                            marginTop: '0.3rem',
                          }}
                        >
                          {award.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {hasDesc && isMobile && isExpanded && (
                    <p
                      className="award-description-text"
                      style={{
                        fontSize: '0.86rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.55,
                        paddingTop: '0.65rem',
                        marginTop: '0.15rem',
                        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      }}
                    >
                      {award.description}
                    </p>
                  )}
                </div>
              </Reveal>
            );
          })
        ) : (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', gridColumn: '1 / -1', padding: '3rem' }}>
            No awards added yet. Add awards using the Admin Panel!
          </p>
        )}
      </div>

      {awards.length > initialLimit && (
        <div style={{ textAlign: 'center', marginTop: '1.4rem', marginBottom: '1.5rem' }}>
          <button
            className="btn-all-projects-outline"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? 'Show Less' : `View More (${awards.length - initialLimit}+)`}
          </button>
        </div>
      )}
    </section>
  );
};

export default AwardsSection;
