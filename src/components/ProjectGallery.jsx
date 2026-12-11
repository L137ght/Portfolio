import React, { useEffect, useMemo, useRef, useState } from 'react';

const MOTION_PREFERENCE = '(prefers-reduced-motion: reduce)';

export default function ProjectGallery({ project, isActive }) {
  const [frontIndex, setFrontIndex] = useState(0);
  const [backIndex, setBackIndex] = useState(1);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia(MOTION_PREFERENCE).matches,
  );
  const dialogRef = useRef(null);
  const selected = project.assets[selectedIndex];

  useEffect(() => {
    const preference = window.matchMedia(MOTION_PREFERENCE);
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isActive) {
      setIsFlipped(false);
      setFrontIndex(0);
      setBackIndex(1);
      return;
    }
    if (reducedMotion || selectedIndex !== null || project.assets.length < 2) return;

    const interval = window.setInterval(() => setIsFlipped(value => !value), 4500);
    return () => window.clearInterval(interval);
  }, [isActive, reducedMotion, selectedIndex, project.assets.length]);

  // Update the hidden face only after the flip has finished.
  useEffect(() => {
    if (!isActive || project.assets.length < 2) return;

    const timeout = window.setTimeout(() => {
      if (isFlipped) {
        setFrontIndex((backIndex + 1) % project.assets.length);
      } else {
        setBackIndex((frontIndex + 1) % project.assets.length);
      }
    }, 1500);
    return () => window.clearTimeout(timeout);
  }, [isFlipped, isActive, project.assets.length, frontIndex, backIndex]);

  useEffect(() => {
    if (!isActive && dialogRef.current?.open) dialogRef.current.close();
  }, [isActive]);

  const { row1Items, row2Items } = useMemo(() => {
    const rows = [[], []];
    project.assets.forEach((asset, index) => rows[index % 2].push(asset));
    const repeat = (row, name) => Array.from({ length: 4 }, (_, repetition) =>
      row.map((asset, index) => ({ asset, key: `${name}-${repetition}-${index}` })),
    ).flat();
    return { row1Items: repeat(rows[0], 'row1'), row2Items: repeat(rows[1], 'row2') };
  }, [project.assets]);

  const activeIndex = isFlipped ? backIndex : frontIndex;
  const activeScreen = project.assets[activeIndex];

  function openScreen() {
    if (!activeScreen) return;
    setSelectedIndex(activeIndex);
    dialogRef.current.showModal();
  }

  function stepPreview(direction) {
    setSelectedIndex(index => (index + direction + project.assets.length) % project.assets.length);
  }

  return (
    <>
      <div className="grid-carousel" aria-hidden="true">
        {[row1Items, row2Items].map((row, index) => (
          <div className={`grid-carousel-track track-${index + 1}`} key={index}>
            {row.map(({ asset, key }) => (
              <div className="grid-carousel-item" key={key}>
                {asset.image ? (
                  <img src={asset.thumbnail || asset.image} alt="" loading="lazy" decoding="async" />
                ) : (
                  <div className="grid-carousel-placeholder">{asset.title}</div>
                )}
                <div className="grid-carousel-item-sheen" />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="showcase-stage">
        <div className={`showcase-card ${isFlipped ? 'is-flipped' : ''}`}>
          {[frontIndex, backIndex].map((index, face) => {
            const asset = project.assets[index];
            return (
              <div className={`showcase-face ${face === 0 ? 'front' : 'back'}`} key={face} aria-hidden="true">
                {asset?.image ? <img src={asset.image} alt="" /> : (
                  <div className="grid-carousel-placeholder">{asset?.title}</div>
                )}
              </div>
            );
          })}
        </div>
        <button
          type="button"
          className="showcase-open"
          aria-label={`Open ${activeScreen?.title || project.eyebrow} screen`}
          aria-haspopup="dialog"
          onClick={openScreen}
          onKeyDown={event => {
            if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
          }}
        />
      </div>

      <dialog
        ref={dialogRef}
        className="screen-preview"
        data-gallery-input=""
        aria-label={`${project.eyebrow} screen preview`}
        onClose={() => setSelectedIndex(null)}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onKeyDown={event => {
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
            <button type="button" autoFocus aria-label="Close preview" title="Close preview" onClick={() => dialogRef.current.close()}>×</button>
          </div>
        </div>
        {selected && <img src={selected.image} alt={`${project.eyebrow} — ${selected.title}`} />}
      </dialog>
    </>
  );
}
