import { useEffect, useCallback } from 'react';

export function useInfiniteScroll(
  targetRef: React.RefObject<HTMLElement | null>,
  callback: () => void,
  options: IntersectionObserverInit = { threshold: 1.0 }
) {
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (target.isIntersecting) {
        callback();
      }
    },
    [callback]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, options);
    const currentTarget = targetRef.current;

    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [targetRef, handleObserver, options]);
}
