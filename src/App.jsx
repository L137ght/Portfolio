import React, { useState, useEffect, useRef, useCallback } from 'react';
import Intro from './components/Intro';
import ProjectSection from './components/ProjectSection';
import Outro from './components/Outro';
import { projects } from './data/projects';

const SLIDE_TRANSITION_MS = 520;
const projectSlides = Object.values(projects).filter(project => !project.hidden);
const slideLabels = ['Introduction', ...projectSlides.map((project) => project.eyebrow), 'Contact'];
const lastSlideIndex = slideLabels.length - 1;

function isGalleryInput(event) {
  return Boolean(event.target?.closest?.('[data-gallery-input]'));
}

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const transitionTimer = useRef(null);
  const queuedIndexRef = useRef(null);

  const goToSlide = useCallback(function navigate(index) {
    if (index < 0 || index > lastSlideIndex) return;
    if (transitionTimer.current !== null) {
      queuedIndexRef.current = index;
      return;
    }
    if (index === activeIndexRef.current) return;

    activeIndexRef.current = index;
    setActiveIndex(index);

    transitionTimer.current = window.setTimeout(() => {
      transitionTimer.current = null;
      const nextIndex = queuedIndexRef.current;
      queuedIndexRef.current = null;
      if (nextIndex !== null) navigate(nextIndex);
    }, SLIDE_TRANSITION_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(transitionTimer.current), []);

  const handleWheel = useCallback((e) => {
    if (isGalleryInput(e)) return;
    e.preventDefault();
    if (transitionTimer.current !== null) return;

    if (e.deltaY > 15) {
      goToSlide(activeIndexRef.current + 1);
    } else if (e.deltaY < -15) {
      goToSlide(activeIndexRef.current - 1);
    }
  }, [goToSlide]);

  const touchStartRef = useRef(null);

  const handleTouchStart = useCallback((e) => {
    touchStartRef.current = isGalleryInput(e) ? null : e.touches[0].clientY;
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (touchStartRef.current === null || transitionTimer.current !== null || isGalleryInput(e)) return;
    const deltaY = touchStartRef.current - e.touches[0].clientY;
    if (Math.abs(deltaY) > 50) { // Threshold for a swipe gesture
      touchStartRef.current = null;
      if (deltaY > 0) {
        goToSlide(activeIndexRef.current + 1);
      } else {
        goToSlide(activeIndexRef.current - 1);
      }
    }
  }, [goToSlide]);

  const handleKeyDown = useCallback((e) => {
    if (isGalleryInput(e)) return;
    const tagName = e.target?.tagName;
    const isFormField =
      tagName === 'INPUT' ||
      tagName === 'SELECT' ||
      tagName === 'TEXTAREA' ||
      e.target?.isContentEditable;

    if (isFormField) return;
    if (transitionTimer.current !== null) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
      e.preventDefault();
      goToSlide(activeIndexRef.current + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      e.preventDefault();
      goToSlide(activeIndexRef.current - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSlide(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSlide(lastSlideIndex);
    }
  }, [goToSlide]);

  // Auto-advance from splash to first project after 3 seconds
  useEffect(() => {
    if (activeIndex !== 0) return;
    const timer = setTimeout(() => goToSlide(1), 3000);
    return () => clearTimeout(timer);
  }, [activeIndex, goToSlide]);

  useEffect(() => {
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleWheel, handleTouchStart, handleTouchMove, handleKeyDown]);

  const activeTheme = projectSlides[activeIndex - 1]?.theme || 'default';

  return (
    <div className={`portfolio-slider-viewport theme-${activeTheme}`}>
      <div
        className="portfolio-slider"
        style={{
          transform: `translate3d(0, -${activeIndex * 100}vh, 0)`,
          '--slide-transition-ms': `${SLIDE_TRANSITION_MS}ms`,
        }}
      >
        <div className="slide-container" inert={activeIndex === 0 ? undefined : ''}>
          <Intro />
        </div>
        {projectSlides.map((project, index) => (
          <div className="slide-container" key={project.key} inert={activeIndex === index + 1 ? undefined : ''}>
            <ProjectSection project={project} isActive={activeIndex === index + 1} />
          </div>
        ))}
        <div className="slide-container" inert={activeIndex === lastSlideIndex ? undefined : ''}>
          <Outro />
        </div>
      </div>

      {/* Floating Dot Indicators */}
      <nav className="slider-nav" aria-label="Portfolio slides">
        {slideLabels.map((label, i) => (
          <button
            key={label}
            className={`nav-dot ${activeIndex === i ? 'is-active' : ''}`}
            onClick={() => goToSlide(i)}
            aria-label={`Go to ${label}`}
            aria-current={activeIndex === i ? 'step' : undefined}
            title={label}
          />
        ))}
      </nav>
    </div>
  );
}
