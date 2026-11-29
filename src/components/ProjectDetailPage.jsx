import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Github, ExternalLink, Layers } from 'lucide-react';

const ProjectDetailPage = ({ projects = [] }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const project = projects.find(
    (p, idx) => String(p.id || p._id || idx) === String(id)
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  const handleBack = () => {
    navigate('/', { state: { scrollTo: 'projects' } });
  };

  if (!project) {
    return (
      <section className="section container project-page-section">
        <div className="project-page-card glass-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Project Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            The project you are looking for does not exist or was removed.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleBack}>
            <ArrowLeft size={16} /> Back to Projects
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="section container project-page-section">
      <div className="project-page-topbar">
        <button type="button" className="btn btn-secondary project-back-btn" onClick={handleBack}>
          <ArrowLeft size={16} /> Back to Projects
        </button>
      </div>

      <article className="project-page-card">
        <div className="project-page-header">
          <span className="project-feature-badge">
            <Layers size={14} /> FEATURED PROJECT
          </span>
          <h1 className="project-page-title">{project.title}</h1>
        </div>

        <div className="project-page-grid">
          <div className="project-page-media">
            <img
              src={project.image || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600'}
              alt={project.title}
              className="project-page-img"
            />
          </div>

          <div className="project-page-info">
            <h3 className="project-page-subtitle">Overview</h3>
            <p className="project-page-desc">{project.description}</p>

            {project.tags && project.tags.length > 0 && (
              <div className="project-page-tags-block">
                <h4 className="project-page-subtitle">Tech Stack</h4>
                <div className="project-feature-tags">
                  {project.tags.map((tag, i) => (
                    <span key={i} className="project-feature-tag">{tag}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="project-page-actions">
              {project.githubLink && (
                <a
                  href={project.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <Github size={18} /> Code Repository
                </a>
              )}
              {project.liveLink && (
                <a
                  href={project.liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <ExternalLink size={18} /> Live Demo
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </section>
  );
};

export default ProjectDetailPage;

