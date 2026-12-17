import React from 'react';
import ProjectGallery from './ProjectGallery';

function ProjectSection({ project, isActive, showGallery }) {
  return (
    <section className={`project-section theme-${project.theme}`} data-project={project.key} data-screen-format={project.screenFormat}>
      <div className="sticky-stage">
        <div className="stage-shell">
          {/* Left copy panel */}
          <div className="project-copy">
            <div>
              <p className="eyebrow">{project.eyebrow} · {project.tagline}</p>
              <h2>{project.headline}</h2>
            </div>
            <p>{project.description}</p>

            <div className="meta-grid">
              {project.cards.map((card, i) => (
                <article className="meta-card" key={i}>
                  <span className="meta-label">{card.label}</span>
                  <span className="meta-value">{card.value}</span>
                </article>
              ))}
            </div>
          </div>

          {/* Right scene panel */}
          <div className="scene">
            <div className="ambient-ring"></div>

            {showGallery && <ProjectGallery project={project} isActive={isActive} />}

            <div className="callout">
              <span className="screen-label">What this project shows</span>
              <p>{project.callout}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default React.memo(ProjectSection);
