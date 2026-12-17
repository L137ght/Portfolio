import React from 'react';

// Only request the larger backup if the preferred format fails to load.
export default function PortfolioImage({ src, fallback, alt, ...props }) {
  function useFallback(event) {
    const image = event.currentTarget;
    if (fallback && image.getAttribute('src') !== fallback) image.src = fallback;
  }

  return <img {...props} src={src} alt={alt} onError={useFallback} />;
}
