import { useEffect, useRef } from 'react';

export function Mark() {
  return (
    <svg viewBox="0 0 68 48" className="mark" aria-hidden="true">
      <g transform="rotate(-23 34 24)" fill="currentColor">
        <path d="M14 21a20.3 20.3 0 0 1 40 0Q34 25 14 21ZM15 30a20.3 20.3 0 0 0 38 0q-19 4-38 0Z" />
        <path d="M15 17C-10 20-10 31 34 31S78 20 53 17v2C69 21 65 25 34 25S-1 21 15 19Z" />
      </g>
    </svg>
  );
}

export function Wordmark() {
  return (
    <svg className="wordmark" viewBox="0 0 474 124" aria-label="FARE" role="img">
      <g transform="translate(22) skewX(-10)" fill="currentColor" fillRule="evenodd">
        <path d="M0 0H107L94 30H39V48H86L74 76H39V124H0Z" />
        <path d="M115 0H166L214 124H172L166 105H115L108 124H65ZM124 77H157L141 29Z" />
        <path d="M216 0H286C317 0 334 16 334 41Q334 69 307 79L337 124H291L267 85H255V124H216ZM255 30V56H281C299 56 299 30 281 30Z" />
        <path d="M340 0H451V30H379V47H443V76H379V94H451V124H340Z" />
      </g>
    </svg>
  );
}

export function Arrow({ angle = 0 }) {
  return (
    <svg
      className="arrow"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
    >
      <path d="M2 12H22M13 3L22 12L13 21" />
    </svg>
  );
}

export function Orbit() {
  const stage = useRef(null);
  useEffect(() => {
    const node = stage.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const onMove = (e) => {
      if (reduce.matches || e.pointerType !== 'mouse') return;
      const rect = node.getBoundingClientRect();
      node.style.setProperty('--shift', ((e.clientX - rect.left) / rect.width - 0.5) * 2 + 'deg');
      node.style.setProperty('--tilt', ((e.clientY - rect.top) / rect.height - 0.5) * 10 + 'deg');
    };
    // The dot follows the drawn path. Scrolling carries it through the next arc.
    let frame;
    const trace = () => {
      frame = 0;
      const progress = Math.min(1, window.scrollY / (node.offsetTop + node.offsetHeight));
      node.style.setProperty('--arc', reduce.matches ? '0' : String(progress * 410));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(trace);
    };
    trace();
    node.addEventListener('pointermove', onMove);
    window.addEventListener('scroll', onScroll, { passive: true });
    reduce.addEventListener('change', trace);
    return () => {
      node.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      reduce.removeEventListener('change', trace);
      cancelAnimationFrame(frame);
    };
  }, []);
  const path = import.meta.env.BASE_URL + 'media/disk-';
  return (
    <div ref={stage} className="orbit" aria-hidden="true">
      <img
        alt=""
        src={path + '1800.webp'}
        srcSet={path + '960.webp 960w, ' + path + '1800.webp 1800w'}
        sizes="(max-width: 720px) 110vw, 62vw"
        fetchPriority="high"
        width="1800"
        height="1013"
      />
      <svg viewBox="0 0 960 540" fill="none">
        <g className="route">
          <ellipse cx="480" cy="270" rx="386" ry="134" stroke="currentColor" strokeWidth=".8" />
          <ellipse
            className="satellite"
            cx="480"
            cy="270"
            rx="386"
            ry="134"
            pathLength="1000"
            stroke="var(--accent)"
            strokeDasharray="0 1000"
            strokeLinecap="round"
            strokeWidth="26"
          />
        </g>
        <path
          d="M194 104h14m-7-7v14M760 427h14m-7-7v14M858 327h8m-4-4v8"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>
    </div>
  );
}
