import React, { useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { useOrigamiScroll } from './hooks/useOrigamiScroll';
import Intro from './components/Intro';
import ProjectSection from './components/ProjectSection';
import Outro from './components/Outro';
import { projects } from './data/projects';

const projectSlides = Object.values(projects).filter(project => !project.hidden);
const slideLabels = ['Introduction', ...projectSlides.map((project) => project.eyebrow), 'Contact'];
const lastSlideIndex = slideLabels.length - 1;
const WHEEL_IDLE_MS = 160;
const WHEEL_THRESHOLD = 16;

function isGalleryInput(event) {
  return Boolean(event.target?.closest?.('[data-gallery-input]'));
}

function canScrollWithin(element, dy) {
  const panel = element?.closest?.('.outro');
  if (!panel) return false;
  return dy < 0 ? panel.scrollTop > 0 : panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1;
}

export default function App() {
  const { activeIndex, settledIndex, sliderRef, goToSlide, slideProps } =
    useOrigamiScroll(lastSlideIndex);
  const isScrolling = activeIndex !== settledIndex;
  const wheelGesture = useRef({ lastTime: 0, delta: 0, consumed: false });

  const handleWheel = useCallback((e) => {
    if (e.ctrlKey || e.metaKey || isGalleryInput(e)) return;
    // Read the unit before the deltas. Wheels can report pixels, lines or pages.
    const unit = e.deltaMode;
    if (!e.deltaY) return;

    // Track the entire gesture, including momentum during and after the animation.
    const gesture = wheelGesture.current;
    if (e.timeStamp - gesture.lastTime >= WHEEL_IDLE_MS) {
      gesture.delta = 0;
      gesture.consumed = false;
    }
    gesture.lastTime = e.timeStamp;

    if (!isScrolling && canScrollWithin(e.target, e.deltaY)) {
      // Keep a scroll that starts inside Contact there when it reaches the edge.
      gesture.consumed = true;
      return;
    }
    if (e.cancelable) e.preventDefault();
    if (isScrolling) gesture.consumed = true;
    if (gesture.consumed || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

    const delta = unit === 2 ? Math.sign(e.deltaY) * WHEEL_THRESHOLD : e.deltaY * (unit === 1 ? 16 : 1);
    if (gesture.delta * delta < 0) gesture.delta = 0;
    gesture.delta += delta;
    if (Math.abs(gesture.delta) >= WHEEL_THRESHOLD) {
      gesture.consumed = true;
      goToSlide(activeIndex + Math.sign(delta));
    }
  }, [activeIndex, goToSlide, isScrolling]);

  useLayoutEffect(() => {
    if (isScrolling) return;
    // Choose one input stream so a device emitting both never advances twice.
    const pointers = !!window.PointerEvent && window.CSS?.supports('touch-action', 'pinch-zoom');
    const events = pointers
      ? ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']
      : ['touchstart', 'touchmove', 'touchend', 'touchcancel'];
    let start = null;

    function cancel() { start = null; }
    function begin(e) {
      if (isGalleryInput(e) || (pointers ? !e.isPrimary || e.pointerType === 'mouse' : e.touches.length !== 1)) {
        cancel();
        return;
      }
      const point = pointers ? e : e.touches[0];
      start = { x: point.clientX, y: point.clientY, id: e.pointerId, element: e.target };
    }
    function move(e) {
      if (!start || e.pointerId !== start.id || (!pointers && e.touches.length !== 1)) return;
      const point = pointers ? e : e.touches[0];
      const dy = start.y - point.clientY;
      if (Math.abs(dy) <= Math.abs(start.x - point.clientX)) return;
      if (canScrollWithin(start.element, dy)) {
        cancel();
        return;
      }
      if (!pointers && e.cancelable) e.preventDefault();
      if (Math.abs(dy) > 50) {
        cancel();
        goToSlide(activeIndex + Math.sign(dy));
      }
    }
    const handlers = [begin, move, cancel, cancel];
    events.forEach((name, i) => window.addEventListener(name, handlers[i], { passive: pointers || i !== 1 }));
    return () => events.forEach((name, i) => window.removeEventListener(name, handlers[i]));
  }, [activeIndex, goToSlide, isScrolling]);

  const handleKeyDown = useCallback((e) => {
    if (isGalleryInput(e)) return;
    const tagName = e.target?.tagName;
    const isFormField =
      tagName === 'INPUT' ||
      tagName === 'SELECT' ||
      tagName === 'TEXTAREA' ||
      e.target?.isContentEditable;

    if (isFormField || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    if (e.key === ' ' && tagName === 'BUTTON') return;

    let destination;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
      destination = activeIndex + 1;
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      destination = activeIndex - 1;
    } else if (e.key === 'Home') {
      destination = 0;
    } else if (e.key === 'End') {
      destination = lastSlideIndex;
    } else {
      return;
    }

    e.preventDefault();
    goToSlide(destination);
  }, [activeIndex, goToSlide]);

  // Auto-advance from splash to first project after 3 seconds
  useEffect(() => {
    if (activeIndex !== 0) return;
    const timer = setTimeout(() => goToSlide(1), 3000);
    return () => clearTimeout(timer);
  }, [activeIndex, goToSlide]);

  useLayoutEffect(() => {
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleWheel, handleKeyDown]);

  const activeTheme = projectSlides[activeIndex - 1]?.theme || 'default';

  return (
    <div className="portfolio-slider-viewport">
      <div className="portfolio-slider" ref={sliderRef} data-scrolling={isScrolling || undefined}>
        <div {...slideProps(0)}>
          <Intro />
        </div>
        {projectSlides.map((project, index) => (
          <div key={project.key} {...slideProps(index + 1)}>
            <ProjectSection
              project={project}
              isActive={activeIndex === index + 1}
              showGallery={Math.abs(index + 1 - settledIndex) <= 1 || activeIndex === index + 1}
            />
          </div>
        ))}
        <div {...slideProps(lastSlideIndex)}>
          <Outro />
        </div>
      </div>

      {/* Floating Dot Indicators */}
      <nav className={`slider-nav theme-${activeTheme}`} aria-label="Portfolio slides">
        {slideLabels.map((label, i) => (
          <button
            key={label}
            className={`nav-dot ${activeIndex === i ? 'is-active' : ''}`}
            onClick={() => goToSlide(i, true)}
            aria-label={`Go to ${label}`}
            aria-current={activeIndex === i ? 'step' : undefined}
            title={label}
          />
        ))}
      </nav>
    </div>
  );
}
