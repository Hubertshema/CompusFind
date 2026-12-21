import { useEffect, useRef, useState } from 'react';

/**
 * Facebook-style hide-on-scroll.
 * Returns `true` when bars should be hidden (user scrolling down past `threshold`),
 * `false` when scrolling up or at the top of the page.
 *
 * - Listens to window scroll (passive) and batches work in requestAnimationFrame.
 * - Ignores tiny deltas (`tolerance`) and iOS rubber-band overscroll to avoid jitter.
 * - Only calls setState when the hidden state actually changes.
 */
export default function useHideOnScroll({ threshold = 50, tolerance = 4, disabled = false } = {}) {
  const [hidden, setHidden] = useState(false);
  const hiddenRef = useRef(false);
  const lastY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const apply = (next) => {
      if (hiddenRef.current !== next) {
        hiddenRef.current = next;
        setHidden(next);
      }
    };

    if (disabled) {
      apply(false);
      return undefined;
    }

    lastY.current = Math.max(window.scrollY, 0);

    const update = () => {
      ticking.current = false;
      const y = window.scrollY;

      // Top of page (incl. negative overscroll bounce): always visible
      if (y <= 0) {
        apply(false);
        lastY.current = 0;
        return;
      }

      // Ignore bottom overscroll bounce (would register as a fake "scroll up")
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      if (y > maxY) return;

      const delta = y - lastY.current;
      if (Math.abs(delta) < tolerance) return;

      if (delta > 0 && y > threshold) apply(true); // scrolling down
      else if (delta < 0) apply(false); // scrolling up

      lastY.current = y;
    };

    const onScroll = () => {
      if (!ticking.current) {
        ticking.current = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold, tolerance, disabled]);

  return hidden;
}
