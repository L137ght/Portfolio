import React, { memo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PortfolioImage from './PortfolioImage';

const supportsModal = typeof HTMLDialogElement !== 'undefined' &&
  typeof HTMLDialogElement.prototype.showModal === 'function';

async function loadImage(src) {
  const image = new Image();
  const loaded = new Promise(resolve => {
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
  });
  image.src = src;
  if (typeof image.decode === 'function') {
    try {
      await image.decode();
      return true;
    } catch {
      // Some decoders reject even when the image can still be displayed.
    }
  }
  return loaded;
}

function showcaseImage(project, asset) {
  return project.screenFormat === 'landscape' ? asset.image : asset.thumbnail || asset.image;
}

function ScreenImage({ asset, src = asset.image, alt = '', loading = 'lazy' }) {
  if (!src) return <div className="grid-carousel-placeholder">{asset.title}</div>;
  return (
    <PortfolioImage src={src} fallback={asset.fallback || asset.image} alt={alt} loading={loading} decoding="async" />
  );
}

// Duplicate a full loop so each track wraps without a gap, even at tablet widths.
const CarouselTracks = memo(function CarouselTracks({ assets }) {
  return [0, 1].map(rowIndex => {
    const row = assets.filter((_, index) => index % 2 === rowIndex);
    if (!row.length) return null;
    const copies = 2 * Math.ceil(8 / row.length);
    return (
      <div className={`grid-carousel-track track-${rowIndex + 1}`} key={rowIndex}>
        {Array.from({ length: copies * row.length }, (_, index) => {
          const asset = row[index % row.length];
          return (
            <div key={index} className="grid-carousel-item">
              <ScreenImage asset={asset} src={asset.thumbnail} />
            </div>
          );
        })}
      </div>
    );
  });
});

export default function ProjectGallery({ project, isActive }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const selected = project.assets[selectedIndex];

  useEffect(() => {
    if (!isActive) {
      if (dialogRef.current?.open && supportsModal) dialogRef.current.close();
      setSelectedIndex(null);
      setPreviousIndex(null);
      return;
    }
    if (selectedIndex !== null || project.assets.length < 2) return;

    // Keep the current screen visible while a new image loads on slower connections.
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      // Skip unavailable screens instead of stopping the rotation permanently.
      for (let step = 1; step < project.assets.length; step++) {
        const nextIndex = (activeIndex + step) % project.assets.length;
        const asset = project.assets[nextIndex];
        const src = showcaseImage(project, asset);
        const ready = !src || await loadImage(src) || (!cancelled && await loadImage(asset.fallback || asset.image));
        if (cancelled) return;
        if (!ready) continue;
        setPreviousIndex(activeIndex);
        setActiveIndex(nextIndex);
        break;
      }
    }, 4500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeIndex, isActive, selectedIndex, project]);

  const activeScreen = project.assets[activeIndex];

  function openScreen() {
    if (!activeScreen) return;
    setSelectedIndex(activeIndex);
    if (supportsModal) dialogRef.current.showModal();
  }

  function closePreview() {
    if (supportsModal) {
      dialogRef.current.close();
    } else {
      setSelectedIndex(null);
      openerRef.current?.focus();
    }
  }

  function stepPreview(direction) {
    setSelectedIndex(index => (index + direction + project.assets.length) % project.assets.length);
  }

  const preview = (
    <dialog
      ref={dialogRef}
      open={supportsModal ? undefined : true}
      role="dialog"
      aria-modal="true"
      className="screen-preview"
      data-gallery-input=""
      aria-label={`${project.eyebrow} screen preview`}
      onClose={() => setSelectedIndex(null)}
      onClick={event => { if (event.target === event.currentTarget) closePreview(); }}
      onKeyDown={event => {
        if (!supportsModal && event.key === 'Escape') closePreview();
        if (!supportsModal && event.key === 'Tab') {
          const buttons = event.currentTarget.querySelectorAll('button');
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.target === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          stepPreview(event.key === 'ArrowRight' ? 1 : -1);
        }
      }}
    >
      <div className="preview-toolbar">
        <span aria-live="polite">{selected?.title}</span>
        <div className="gallery-controls">
          <button type="button" aria-label="Previous screen" title="Previous screen" onClick={() => stepPreview(-1)}>←</button>
          <button type="button" aria-label="Next screen" title="Next screen" onClick={() => stepPreview(1)}>→</button>
          <button type="button" autoFocus aria-label="Close preview" title="Close preview" onClick={closePreview}>×</button>
        </div>
      </div>
      {selected && <ScreenImage asset={selected} loading="eager" alt={`${project.eyebrow} — ${selected.title}`} />}
    </dialog>
  );

  return (
    <>
      <div className={`grid-carousel ${isActive && selectedIndex === null ? 'is-active' : ''}`} aria-hidden="true">
        <CarouselTracks assets={project.assets} />
      </div>

      <div className="showcase-stage">
        <div className="showcase-card" aria-hidden="true">
          {[previousIndex, activeIndex].map(index => {
            if (index === null) return null;
            const asset = project.assets[index];
            const motion = previousIndex === null ? '' : index === activeIndex ? 'turn-in' : 'turn-out';
            const src = showcaseImage(project, asset);
            return (
              <div
                className={`showcase-face ${motion}`}
                key={index}
                onAnimationEnd={() => setPreviousIndex(null)}
              >
                <ScreenImage asset={asset} src={src} />
              </div>
            );
          })}
        </div>
        <button
          type="button"
          ref={openerRef}
          tabIndex={isActive ? 0 : -1}
          className="showcase-open"
          aria-label={`Open ${activeScreen?.title || project.eyebrow} screen`}
          aria-haspopup="dialog"
          onClick={openScreen}
          onKeyDown={event => {
            if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
          }}
        />
      </div>

      {supportsModal ? preview : selected && createPortal(
        <div
          className={`preview-overlay theme-${project.theme}`}
          data-gallery-input=""
          onClick={event => { if (event.target === event.currentTarget) closePreview(); }}
        >
          {preview}
        </div>,
        document.body,
      )}
    </>
  );
}
