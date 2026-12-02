import React, { useState, useEffect } from 'react';

const Preloader = ({ onStartExit, onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 3800;
    let rafId;

    const tick = (now) => {
      const elapsed = Math.max(0, now - start);
      const pct = Math.max(0, Math.min(100, Math.round((elapsed / duration) * 100)));
      setProgress(pct);

      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        setFading(true);
        onStartExit?.();
        setTimeout(() => {
          onFinish?.();
        }, 650);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onStartExit, onFinish]);

  return (
    <div className={`site-preloader ${fading ? 'is-fading' : ''}`} aria-label="Loading portfolio">
      <div className="preloader-bg-glow" />

      <div className="preloader-content">
        <div className="preloader-photo-frame">
          <div className="preloader-orbit-ring" />
          <img
            src="/harsath_loader.jpg"
            alt="Harsath G"
            className="preloader-photo"
          />
        </div>

        <div className="preloader-text-block">
          <span className="preloader-kicker">PORTFOLIO</span>
          <h1 className="preloader-name">Harsath G</h1>
          <p className="preloader-role">Software Developer</p>
        </div>

        <div className="preloader-progress-wrap">
          <div className="preloader-progress-track">
            <div
              className="preloader-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="preloader-percent">{progress}%</span>
        </div>
      </div>
    </div>
  );
};

export default Preloader;

