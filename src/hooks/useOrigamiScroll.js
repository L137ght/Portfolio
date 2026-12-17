import { useCallback, useLayoutEffect, useRef, useState } from 'react';

const SLIDE_MS = 440;

function onResize(element, handler) {
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(handler);
    observer.observe(element);
    return () => observer.disconnect();
  }
  window.addEventListener('resize', handler);
  return () => window.removeEventListener('resize', handler);
}

export function useOrigamiScroll(lastSlideIndex) {
  const sliderRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [settledIndex, setSettledIndex] = useState(0);
  const queuedIndex = useRef(null);
  const isMoving = useRef(false);

  const goToSlide = useCallback((index, queue = false) => {
    if (index < 0 || index > lastSlideIndex) return;
    if (isMoving.current) {
      if (queue) queuedIndex.current = index;
      return;
    }
    if (index === activeIndex) return;
    isMoving.current = true;
    setActiveIndex(index);
  }, [activeIndex, lastSlideIndex]);

  useLayoutEffect(() => {
    const slider = sliderRef.current;
    const destination = slider.children[activeIndex];
    if (activeIndex === settledIndex) {
      // Use actual offsets so fractional viewport heights don't accumulate rounding errors.
      const align = () => { slider.scrollTop = destination.offsetTop; };
      align();
      return onResize(slider, align);
    }

    // Intermediate slides are hidden during jumps, so even Home/End moves one page.
    let from, to;
    function measure() {
      from = slider.children[settledIndex].offsetTop;
      to = destination.offsetTop;
    }
    measure();
    const stopMeasuring = onResize(slider, measure);
    slider.scrollTop = from;

    const start = performance.now();
    let frame;
    function step(now) {
      // One scroll write per frame. Layout and React stay out of the animation.
      const t = Math.min(1, Math.max(0, (now - start) / SLIDE_MS));
      slider.scrollTop = from + (to - from) * (1 - (1 - t) ** 3);
      if (t < 1) {
        frame = requestAnimationFrame(step);
        return;
      }

      setSettledIndex(activeIndex);
      const nextIndex = queuedIndex.current ?? activeIndex;
      queuedIndex.current = null;
      isMoving.current = nextIndex !== activeIndex;
      setActiveIndex(nextIndex);
    }
    frame = requestAnimationFrame(step);
    return () => {
      stopMeasuring();
      cancelAnimationFrame(frame);
    };
  }, [activeIndex, settledIndex]);

  function slideProps(index) {
    return {
      className: 'slide-container',
      inert: activeIndex === index ? undefined : '',
      'aria-hidden': activeIndex === index ? undefined : true,
      hidden: index > Math.min(activeIndex, settledIndex) && index < Math.max(activeIndex, settledIndex),
    };
  }

  return { activeIndex, settledIndex, sliderRef, goToSlide, slideProps };
}
