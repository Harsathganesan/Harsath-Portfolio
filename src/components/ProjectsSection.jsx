import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Github, ExternalLink, ArrowUpRight } from 'lucide-react';
import Reveal from './Reveal';

const ProjectsSection = ({ projects = [] }) => {
  const navigate = useNavigate();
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

  const initialLimit = isMobile ? 2 : 3;
  const displayedProjects = showAll ? projects : projects.slice(0, initialLimit);

  const handleOpenProject = (project, idx) => {
    const projectId = encodeURIComponent(String(project.id || project._id || idx));
    navigate(`/project/${projectId}`);
  };

  return (
    <section id="projects" className="section container" style={{ paddingTop: '3rem' }}>
      <div className="projects-header-bar">
        <h2 className="section-title" style={{ margin: 0 }}>My Projects</h2>
      </div>

      <div className="projects-showcase-grid">
        {displayedProjects.length > 0 ? (
          displayedProjects.map((project, idx) => (
            <Reveal key={project.id || project._id || idx} variant="fade-up" delay={idx * 90}>
              <article
                className="project-showcase-card"
                onClick={() => handleOpenProject(project, idx)}
                style={{ height: '100%' }}
              >
                <div className="project-showcase-media">
                  <img
                    src={project.image || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600'}
                    alt={project.title}
                    className="project-showcase-img"
                  />
                  <div className="project-media-overlay" />

                  <div className="project-quick-links" onClick={(e) => e.stopPropagation()}>
                    {project.githubLink && (
                      <a
                        href={project.githubLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-quick-icon"
                        title="Source Code"
                      >
                        <Github size={16} />
                      </a>
                    )}
                    {project.liveLink && (
                      <a
                        href={project.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-quick-icon"
                        title="Live Demo"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                  </div>
                </div>

                <div className="project-showcase-body">
                  <h3 className="project-showcase-title">{project.title}</h3>
                  <p className="project-showcase-desc">{project.description}</p>

                  {project.tags && project.tags.length > 0 && (
                    <div className="project-showcase-tags">
                      {project.tags.slice(0, 4).map((tag, i) => (
                        <span key={i} className="project-showcase-tag">{tag}</span>
                      ))}
                    </div>
                  )}

                  <div className="project-showcase-footer">
                    <span className="project-explore-cta">
                      View Project <ArrowUpRight size={15} />
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))
        ) : (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '4rem', gridColumn: '1 / -1' }}>
            No projects added yet.
          </p>
        )}
      </div>

      {projects.length > initialLimit && (
        <div style={{ textAlign: 'center', marginTop: '1.4rem', marginBottom: '1.5rem' }}>
          <button
            className="btn-all-projects-outline"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? 'Show Less' : `View More (${projects.length - initialLimit}+)`}
          </button>
        </div>
      )}
    </section>
  );
};

export default ProjectsSection;
