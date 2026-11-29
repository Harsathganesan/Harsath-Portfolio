import React from 'react';
import { Code, Server, Database, Workflow, Wrench, Sparkles } from 'lucide-react';

const SkillsSection = ({ skills = {} }) => {
  const {
    frontend = [],
    backend = [],
    database = [],
    automation = [],
    tools = [],
    aiTools = [],
  } = skills;

  const categories = [
    { key: 'frontend', title: 'Front End', icon: Code, items: frontend, empty: 'No front end skills added yet.' },
    { key: 'backend', title: 'Back End', icon: Server, items: backend, empty: 'No back end skills added yet.' },
    { key: 'database', title: 'Database', icon: Database, items: database, empty: 'No database skills added yet.' },
    { key: 'automation', title: 'Automation', icon: Workflow, items: automation, empty: 'No automation skills added yet.' },
    { key: 'tools', title: 'Tools', icon: Wrench, items: tools, empty: 'No tools added yet.' },
    { key: 'aiTools', title: 'AI Tools', icon: Sparkles, items: aiTools, empty: 'No AI tools added yet.' },
  ];

  return (
    <section id="skills" className="section container">
      <h2 className="section-title">My Skills</h2>

      <div className="skills-bento-wrapper">
        <div className="skills-bento-grid">
          {categories.map((cat) => {
            const IconComp = cat.icon;
            return (
              <div key={cat.key} className="skill-bento-card">
                <div className="skill-bento-top">
                  <div className="skill-bento-icon">
                    <IconComp size={20} />
                  </div>
                  <h3 className="skill-bento-title">{cat.title}</h3>
                  <span className="skill-count-pill">
                    {String(cat.items.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="skill-chips-wrap">
                  {cat.items.length > 0 ? (
                    cat.items.map((skill, index) => (
                      <span key={index} className="skill-chip">
                        <span className="skill-chip-dot" />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="skill-empty-text">{cat.empty}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
