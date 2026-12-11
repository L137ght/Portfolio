import React from 'react';
import { useOrigamiScroll } from '../hooks/useOrigamiScroll';
import ProjectGallery from './ProjectGallery';

export default function ProjectSection({ project, isActive }) {
  const { stageRef } = useOrigamiScroll(isActive);

  return (
    <section className={`project-section theme-${project.theme}`} data-project={project.key} data-screen-format={project.screenFormat}>
      <div className="sticky-stage" ref={stageRef}>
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

            <ProjectGallery project={project} isActive={isActive} />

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
