import { useEffect, useRef, useState } from 'react';
import '../styles/comparison.css';

const copy = {
  ru: {
    name: 'Слева исходная съёмка, справа тот же фрагмент после монтажа. Оба видео без звука.',
    before: 'До',
    after: 'После',
    split: 'Граница сравнения',
    seek: 'Позиция видео',
    play: 'Смотреть сравнение',
    pause: 'Пауза',
    loading: 'Загрузка…',
    error: 'Видео недоступно',
    retry: 'Повторить',
  },
  en: {
    name: 'Raw footage on the left, the same scene after editing on the right. Both clips are silent.',
    before: 'Before',
    after: 'After',
    split: 'Comparison divider',
    seek: 'Video position',
    play: 'Play comparison',
    pause: 'Pause',
    loading: 'Loading…',
    error: 'Video unavailable',
    retry: 'Try again',
  },
};

function clock(seconds) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

// These stills are from 00:30.36 of this specific edit. Don't reuse them
// if the CMS publishes another pair of clips under different content hashes.
function hasComparisonPosters(media) {
  return (
    media?.before.url.endsWith('/before.bc4d19414197.mp4') &&
    media.after.url.endsWith('/after.b188f10afe9e.mp4')
  );
}

export default function BeforeAfter({ lang, media }) {
  const t = copy[lang];
  const posters = hasComparisonPosters(media);
  // Use smaller, same-origin encodes only for the matching public footage.
  const sourceUrl = (side) =>
    posters ? import.meta.env.BASE_URL + 'media/' + side + '-540.mp4' : media[side].url;
  const frame = useRef(null);
  const before = useRef(null);
  const after = useRef(null);
  const active = useRef(false);
  const [phase, setPhase] = useState('idle');
  const [time, setTime] = useState(0);
  // Keep the speaker's face visible in the opening still.
  const [split, setSplit] = useState(posters ? 60 : 50);
  const duration = Math.min(media.before.duration_ms, media.after.duration_ms) / 1000;
  const running = phase === 'playing' || phase === 'loading';
  const failed = phase === 'error';

  function stop(next = 'paused') {
    active.current = false;
    for (const clip of [before.current, after.current]) {
      clip.pause();
      if (next === 'error') {
        // Restore the two matching posters and cancel any outstanding transfer.
        clip.removeAttribute('src');
        clip.load();
      }
    }
    if (next === 'paused') setTime(before.current.currentTime);
    setPhase(next);
  }

  useEffect(() => {
    const hide = () => {
      if (document.hidden && active.current) stop();
    };
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && active.current) stop();
      });
    observer?.observe(frame.current);
    document.addEventListener('visibilitychange', hide);
    return () => {
      active.current = false;
      observer?.disconnect();
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);

  function play(clip) {
    clip.play().catch((error) => {
      // Pausing to wait for the other track can abort a pending play().
      if (active.current && error.name !== 'AbortError') stop('error');
    });
  }

  function start(position) {
    active.current = true;
    setPhase('loading');
    for (const [clip, source] of [
      [before.current, 'before'],
      [after.current, 'after'],
    ]) {
      // Leave both sources unset until the first explicit playback gesture.
      if (!clip.src) {
        clip.preload = 'auto';
        clip.src = sourceUrl(source);
        clip.currentTime = position;
      } else if (Math.abs(clip.currentTime - position) > 0.05) {
        clip.currentTime = position;
      }
      play(clip);
    }
  }

  function toggle() {
    if (active.current) stop();
    else start(time >= duration ? 0 : time);
  }

  function sync() {
    if (!active.current) return;
    const a = before.current;
    const b = after.current;
    if (a.ended || b.ended) {
      stop();
      setTime(duration);
      return;
    }
    // Hold the ready side during buffering, then resume both on canplay.
    if (a.readyState < 3 || b.readyState < 3) {
      if (a.readyState >= 3) a.pause();
      if (b.readyState >= 3) b.pause();
      setPhase('loading');
      return;
    }
    if (Math.abs(a.currentTime - b.currentTime) > 0.1) b.currentTime = a.currentTime;
    if (a.paused) play(a);
    if (b.paused) play(b);
    setPhase('playing');
    setTime(a.currentTime);
  }

  function seek(value) {
    const target = Math.max(0, Math.min(value, duration));
    setTime(target);
    for (const clip of [before.current, after.current]) {
      if (clip.src && !clip.error) clip.currentTime = target;
    }
  }

  const videoProps = {
    muted: true,
    playsInline: true,
    preload: 'none',
    disablePictureInPicture: true,
    'aria-hidden': true,
    tabIndex: -1,
    onPlaying: sync,
    onCanPlay: sync,
    onWaiting: sync,
    onEnded: sync,
    onError: () => stop('error'),
  };

  const ru = lang === 'ru';
  const chapters = [
    [3, ru ? 'Переход в лабиринт' : 'Into the maze'],
    [17, ru ? 'Траектории погони' : 'Drawing the chase paths'],
    [44, ru ? 'Графика поверх съёмки' : 'Graphics over live footage'],
  ];
  return (
    <section id="edit">
      <div className="wrap editing">
        <div className="edit-copy">
          <h2>{ru ? 'До и после' : 'Before & after'}</h2>
          {posters && (
            <p>
              {ru
                ? 'Как объяснить поведение призраков в Pac‑Man? Пока ведущий рассказывает о правилах, я показываю их прямо в лабиринте.'
                : 'How do the ghosts in Pac‑Man decide where to go? As the presenter explains the rules, I show them in action inside the maze.'}
            </p>
          )}
          {posters && (
            <div className="chapters">
              {chapters.map(([at, label], index) => (
                <button
                  key={at}
                  aria-current={
                    time >= at && time < (chapters[index + 1]?.[0] ?? duration) ? 'true' : undefined
                  }
                  onClick={() => {
                    setTime(at);
                    start(at);
                  }}
                >
                  <span>{clock(at)}</span>
                  {label}
                </button>
              ))}
            </div>
          )}
          <p className="hint">
            {ru
              ? 'Двигайте разделитель, чтобы сравнить кадры. Оба видео без звука.'
              : 'Drag the divider to compare frames. Both clips are silent.'}
          </p>
        </div>
        <div className="comparison" role="group" aria-label={t.name}>
          <div className="comparison__frame" ref={frame} style={{ '--split': split + '%' }}>
            <div className="comparison__after" aria-hidden="true">
              <video
                ref={after}
                {...videoProps}
                poster={posters ? import.meta.env.BASE_URL + 'media/after.webp' : undefined}
              />
              <span>{t.after}</span>
            </div>
            <div className="comparison__before" aria-hidden="true">
              <video
                ref={before}
                {...videoProps}
                poster={posters ? import.meta.env.BASE_URL + 'media/before.webp' : undefined}
                onTimeUpdate={sync}
              />
              <span>{t.before}</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              aria-label={t.split}
              value={split}
              aria-valuetext={t.before + ' ' + split + '%, ' + t.after + ' ' + (100 - split) + '%'}
              onChange={(event) => setSplit(event.target.valueAsNumber)}
            />
            <span className="comparison__handle" aria-hidden="true">
              <svg
                width="26"
                height="16"
                viewBox="0 0 26 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M9 3 4 8l5 5m8-10 5 5-5 5" />
              </svg>
            </span>
          </div>
          <div className="comparison__controls">
            <button
              type="button"
              onClick={toggle}
              aria-label={failed ? t.retry : running ? t.pause : t.play}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={running ? 'M5 4h5v16H5zm9 0h5v16h-5z' : 'M5 3l16 9-16 9z'} />
              </svg>
              {failed && t.retry}
            </button>
            {failed ? (
              <span role="alert">{t.error}</span>
            ) : (
              <>
                <input
                  type="range"
                  aria-label={t.seek}
                  min="0"
                  max={duration}
                  value={time}
                  step="0.01"
                  aria-valuetext={clock(time)}
                  style={{ '--played': (time / duration) * 100 + '%' }}
                  onChange={(event) => seek(event.target.valueAsNumber)}
                  onKeyDown={(event) => {
                    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1 }[event.key];
                    if (step) {
                      event.preventDefault();
                      seek(time + step);
                    }
                  }}
                />
                {phase === 'loading' ? (
                  <span role="status">{t.loading}</span>
                ) : (
                  <span>
                    {clock(time)} <span className="comparison__total">/ {clock(duration)}</span>
                  </span>
                )}
              </>
            )}
          </div>
          <div className="comparison__links">
            <a href={sourceUrl('before')}>{t.before}</a>
            <a href={sourceUrl('after')}>{t.after}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
