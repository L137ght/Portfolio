import { useRef, useLayoutEffect } from 'react';

export function useOrigamiScroll(isActive) {
  const stageRef = useRef(null);

  useLayoutEffect(() => {
    stageRef.current?.style.setProperty('--progress', isActive ? '1' : '0');
  }, [isActive]);

  return { stageRef };
}
