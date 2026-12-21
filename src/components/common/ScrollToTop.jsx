import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Restores scroll position on route transitions:
 * - Hash links scroll to the matching element after render.
 * - PUSH / REPLACE navigation scrolls to the top of the page.
 * - POP navigation (browser Back / Forward) preserves native scroll restoration.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'auto' });
        }
      }, 0);
      return () => clearTimeout(timer);
    }

    if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    return undefined;
  }, [pathname, hash, navigationType]);

  return null;
}
