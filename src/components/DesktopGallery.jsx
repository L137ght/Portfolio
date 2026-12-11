import React, { useEffect, useRef, useState } from 'react';

const motionPreference = '(prefers-reduced-motion: reduce)';

function scrollGallery(viewport, direction) {
  if (!viewport) return;
  const [first, next] = viewport.querySelectorAll('.screen-tile:nth-child(4n + 1)');
  if (!next) return;

  const rowHeight = next.offsetTop - first.offsetTop;
  const bottom = viewport.scrollHeight - viewport.clientHeight;
  const right = viewport.scrollWidth - viewport.clientWidth;
  const atEdge = direction > 0 ? viewport.scrollTop >= bottom - 1 : viewport.scrollTop <= 1;
  let left = viewport.scrollLeft;
  let top = viewport.scrollTop + direction * rowHeight;

  if (atEdge) {
    top = direction > 0 ? 0 : bottom;
    if (right > 1) {
      const lastColumn = direction > 0 ? left >= right - 1 : left <= 1;
      left = lastColumn ? (direction > 0 ? 0 : right) : left + direction * viewport.clientWidth;
    }
  }
  viewport.scrollTo({ left, top, behavior: window.matchMedia(motionPreference).matches ? 'instant' : 'smooth' });
}

export default function DesktopGallery({ project, isActive }) {
  const viewportRef = useRef(null);
  const dialogRef = useRef(null);
  const [playing, setPlaying] = useState(() => !window.matchMedia(motionPreference).matches);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const selected = project.assets[selectedIndex];
  const galleryId = `${project.key}-screens`;

  useEffect(() => {
    const preference = window.matchMedia(motionPreference);
    const update = () => setPlaying(!preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isActive && dialogRef.current.open) dialogRef.current.close();
    if (!isActive || !playing || selectedIndex !== null) return;
    const timer = window.setInterval(() => {
      const viewport = viewportRef.current;
      if (!viewport.matches(':hover') && !viewport.contains(document.activeElement)) {
        scrollGallery(viewport, 1);
      }
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isActive, playing, selectedIndex]);

  function openScreen(index, trigger) {
    trigger.focus({ preventScroll: true });
    setSelectedIndex(index);
    dialogRef.current.showModal();
  }

  function stepPreview(direction) {
    setSelectedIndex(index => (index + direction + project.assets.length) % project.assets.length);
  }

  function stepGallery(direction) {
    setPlaying(false);
    scrollGallery(viewportRef.current, direction);
  }

  return (
    <div className="desktop-gallery" data-gallery-input="">
      <div className="gallery-toolbar">
        <span>{project.assets.length} screens</span>
        <div className="gallery-controls">
          <button type="button" aria-controls={galleryId} aria-label="Scroll gallery backward" title="Scroll backward" onClick={() => stepGallery(-1)}>↑</button>
          <button type="button" aria-controls={galleryId} aria-label={playing ? 'Pause gallery' : 'Play gallery'} title={playing ? 'Pause gallery' : 'Play gallery'} onClick={() => setPlaying(value => !value)}>
            <span aria-hidden="true" className={playing ? 'gallery-pause' : 'gallery-play'} />
          </button>
          <button type="button" aria-controls={galleryId} aria-label="Scroll gallery forward" title="Scroll forward" onClick={() => stepGallery(1)}>↓</button>
        </div>
      </div>
      <div id={galleryId} className="gallery-viewport" ref={viewportRef} role="region" tabIndex={0}
        aria-label={`${project.eyebrow} screen gallery`}
        onWheel={() => setPlaying(false)} onTouchStart={() => setPlaying(false)}
        onKeyDown={() => setPlaying(false)}>
        <div className="desktop-screen-grid">
          {project.assets.map((asset, index) => (
            <button key={asset.image} type="button" className="screen-tile"
              aria-label={`Open ${asset.title}`} aria-haspopup="dialog"
              onClick={event => openScreen(index, event.currentTarget)}>
              <img src={asset.thumbnail} width="480" height="300" loading="lazy" decoding="async" alt="" />
              <span>{asset.title}</span>
            </button>
          ))}
        </div>
      </div>
      <dialog ref={dialogRef} className="screen-preview" aria-label={`${project.eyebrow} screen preview`}
        onClose={() => setSelectedIndex(null)}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            stepPreview(event.key === 'ArrowRight' ? 1 : -1);
          }
        }}>
        <div className="preview-toolbar">
          <span aria-live="polite">{selected?.title}</span>
          <div className="gallery-controls">
            <button type="button" aria-label="Previous screen" title="Previous screen" onClick={() => stepPreview(-1)}>←</button>
            <button type="button" aria-label="Next screen" title="Next screen" onClick={() => stepPreview(1)}>→</button>
            <button type="button" autoFocus aria-label="Close preview" title="Close preview" onClick={() => dialogRef.current.close()}>×</button>
          </div>
        </div>
        {selected && <img src={selected.image} width="2240" height="1400" alt={`${project.eyebrow} — ${selected.title}`} />}
      </dialog>
    </div>
  );
}
