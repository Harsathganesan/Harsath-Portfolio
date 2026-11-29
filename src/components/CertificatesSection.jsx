import React, { useState, useEffect } from 'react';
import { Calendar, ShieldCheck } from 'lucide-react';
import Reveal from './Reveal';

const CertificatesSection = ({ certificates = [] }) => {
  const [showAll, setShowAll] = useState(false);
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

  const initialLimit = isMobile ? 3 : 6;
  const displayedCertificates = showAll ? certificates : certificates.slice(0, initialLimit);

  return (
    <section id="certificates" className="section container">
      <h2 className="section-title">Certificates</h2>

      <div className="certificates-grid">
        {displayedCertificates.length > 0 ? (
          displayedCertificates.map((cert, idx) => (
            <Reveal key={cert.id || cert._id || idx} variant="fade-up" delay={idx * 90}>
              <article className="certificate-card" style={{ height: '100%' }}>
                {cert.image && (
                  <div className="certificate-media">
                    <img src={cert.image} alt={cert.title} className="certificate-img" />
                    <div className="certificate-media-overlay" />
                  </div>
                )}

                <div className="certificate-body">
                  {/* Top Meta Row: Certified pill + Year pill only */}
                  <div className="certificate-meta-row">
                    <span className="certificate-verified-pill static">
                      <ShieldCheck size={13} /> Certified
                    </span>
                    {cert.date && (
                      <span className="certificate-date-pill">
                        <Calendar size={12} />
                        {cert.date}
                      </span>
                    )}
                  </div>

                  <h3 className="certificate-title">{cert.title}</h3>

                  {cert.issuer && (
                    <span className="certificate-issuer">Issued by {cert.issuer}</span>
                  )}
                </div>
              </article>
            </Reveal>
          ))
        ) : (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', gridColumn: '1 / -1', padding: '3rem' }}>
            No certificates added yet. Add certificates using the Admin Console!
          </p>
        )}
      </div>

      {certificates.length > initialLimit && (
        <div style={{ textAlign: 'center', marginTop: '1.4rem', marginBottom: '2rem' }}>
          <button
            className="btn-all-projects-outline"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? 'Show Less' : `View More (${certificates.length - initialLimit}+)`}
          </button>
        </div>
      )}
    </section>
  );
};

export default CertificatesSection;
