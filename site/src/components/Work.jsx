import { useEffect, useRef, useState } from 'react';
import { Arrow } from './Identity.jsx';

function Preview({ work, eager }) {
  const [active, setActive] = useState(0);
  const [armed, arm] = useState(false);
  const [broken, setBroken] = useState(false);
  const cover = useRef(null);
  useEffect(() => {
    // A prerendered image can fail before React attaches the error listener.
    const image = cover.current;
    if (image?.complete && !image.naturalWidth) setBroken(true);
  }, []);
  const scrub = (event) => {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    arm(true);
    const rect = event.currentTarget.getBoundingClientRect();
    const progress = (event.clientX - rect.x) / rect.width;
    setActive(Math.min(work.frames.length - 1, Math.max(0, Math.floor(progress * work.frames.length))));
  };
  return (
    <div className="cover" onPointerMove={scrub} onPointerLeave={() => setActive(0)}>
      {broken ? (
        <span className="fallback">{work.title}</span>
      ) : (
        <img
          ref={cover}
          src={work.frames[0]}
          alt=""
          width="1280"
          height="720"
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setBroken(true)}
        />
      )}
      {armed &&
        work.frames
          .slice(1)
          .map((src, i) => (
            <img key={src} src={src} className={i + 1 === active ? 'frame current' : 'frame'} alt="" />
          ))}
      <span className="play">
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M4 1 19 10 4 19Z" />
        </svg>
      </span>
      <span className="duration">{work.duration}</span>
      {armed && work.frames.length > 1 && (
        <span className="strip">
          {work.frames.map((src, i) => (
            <i key={src} className={active === i ? 'current' : ''} />
          ))}
        </span>
      )}
    </div>
  );
}

function Screening({ works, index, select, close, ru }) {
  const dialog = useRef(null);
  const [ready, setReady] = useState(false);
  const film = works[index];
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  const step = (direction) => {
    setReady(false);
    select((index + direction + works.length) % works.length);
  };

  return (
    <dialog
      ref={dialog}
      className="screening"
      aria-labelledby="film-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <article>
        <header>
          <h2 id="film-title">{film.title}</h2>
          <button className="close" aria-label={ru ? 'Закрыть' : 'Close'} onClick={close} autoFocus>
            <svg
              width="26"
              height="26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M3 3l20 20M23 3L3 23" />
            </svg>
          </button>
        </header>
        <div className="player">
          {!ready && <span role="status">{ru ? 'Загрузка видео…' : 'Loading video…'}</span>}
          <iframe
            className={ready ? 'loaded' : ''}
            key={film.id}
            title={film.title}
            onLoad={() => setReady(true)}
            src={
              'https://www.youtube-nocookie.com/embed/' +
              film.id +
              '?autoplay=1&playsinline=1&rel=0&hl=' +
              (ru ? 'ru' : 'en') +
              (film.end ? '&end=' + film.end : '')
            }
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <div className="film-copy">
          <p>{film.note}</p>
          <a href={film.url} target="_blank" rel="noopener">
            {film.end
              ? ru
                ? 'Весь выпуск на YouTube'
                : 'Full episode on YouTube'
              : ru
                ? 'Открыть на YouTube'
                : 'Watch on YouTube'}{' '}
            <Arrow angle={-45} />
          </a>
        </div>
        {works.length > 1 && (
          <footer>
            <button onClick={() => step(-1)}>
              <Arrow angle={180} />
              {ru ? 'Предыдущая' : 'Previous'}
            </button>
            <span aria-live="polite">
              {index + 1} / {works.length}
            </span>
            <button onClick={() => step(1)}>
              {ru ? 'Следующая' : 'Next'}
              <Arrow />
            </button>
          </footer>
        )}
      </article>
    </dialog>
  );
}

export default function Work({ works, ru, onScreen }) {
  const rail = useRef(null);
  const opener = useRef(null);
  const [index, setIndex] = useState(-1);
  const [expanded, setExpanded] = useState(false);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const track = rail.current;
    if (!track) return;
    const observer = new ResizeObserver(() => setScrollable(track.scrollWidth > track.clientWidth + 2));
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const move = (direction) => {
    const track = rail.current;
    const distance = track.children[1].offsetLeft - track.children[0].offsetLeft;
    const max = track.scrollWidth - track.clientWidth;
    const current = track.scrollLeft;
    track.scrollLeft =
      direction > 0 && current >= max - 1
        ? 0
        : direction < 0 && current <= 1
          ? max
          : current + direction * distance;
  };
  if (!works.length) return null;
  return (
    <section id="work" className="wrap works" aria-labelledby="section-work">
      <div className="rail-head">
        <h2 id="section-work">
          {ru ? 'Избранные работы' : 'Selected work'}
          <sup>{String(works.length).padStart(2, '0')}</sup>
        </h2>
        <div className="rail-controls">
          {(scrollable || expanded) && (
            <button
              className="view-all"
              aria-controls="films"
              aria-label={expanded ? (ru ? 'Свернуть' : 'Collapse') : ru ? 'Все работы' : 'View all'}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              <span>{expanded ? (ru ? 'Свернуть' : 'Collapse') : ru ? 'Все работы' : 'View all'}</span>
              <svg className="layout-icon" aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
                <path
                  d={
                    expanded ? 'M1 3H19V17H1Z' : 'M1 1H9V9H1ZM11 1H19V9H11ZM1 11H9V19H1ZM11 11H19V19H11Z'
                  }
                />
              </svg>
              <Arrow angle={expanded ? -90 : 90} />
            </button>
          )}
          {!expanded &&
            scrollable &&
            [-1, 1].map((d) => (
              <button
                key={d}
                className="step"
                aria-controls="films"
                onClick={() => move(d)}
                aria-label={
                  d < 0
                    ? ru
                      ? 'Предыдущая работа'
                      : 'Previous project'
                    : ru
                      ? 'Следующая работа'
                      : 'Next project'
                }
              >
                <Arrow angle={d < 0 ? 180 : 0} />
              </button>
            ))}
        </div>
      </div>
      <ol className={'films' + (expanded ? ' expanded' : '')} ref={rail} id="films">
        {works.map((work, i) => (
          <li key={work.slug}>
            <a
              href={work.url}
              aria-haspopup="dialog"
              onClick={(event) => {
                if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
                event.preventDefault();
                opener.current = event.currentTarget;
                onScreen();
                setIndex(i);
              }}
            >
              <span className="sr-only">{ru ? 'Смотреть видео' : 'Play video'}</span>
              <Preview work={work} eager={i < 3} />
              <h3>{work.title}</h3>
              <p>{work.type}</p>
            </a>
          </li>
        ))}
      </ol>
      {index >= 0 && (
        <Screening
          works={works}
          index={index}
          select={setIndex}
          ru={ru}
          close={() => {
            setIndex(-1);
            requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
          }}
        />
      )}
    </section>
  );
}
