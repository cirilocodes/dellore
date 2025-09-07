import { useEffect, useRef } from 'react';

export function useScrollReveal() {
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      },
      { 
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
      }
    );

    const element = elementRef.current;
    if (element) {
      // Find all scroll-reveal elements within this container
      const revealElements = element.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale');
      revealElements.forEach(el => observer.observe(el));
    }

    return () => {
      if (element) {
        const revealElements = element.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale');
        revealElements.forEach(el => observer.unobserve(el));
      }
    };
  }, []);

  return elementRef;
}