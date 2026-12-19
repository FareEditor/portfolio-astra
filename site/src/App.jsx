import { useRef, useState } from 'react';
import { Arrow, Mark, Orbit, Wordmark } from './components/Identity.jsx';
import Work from './components/Work.jsx';
import BeforeAfter from './components/BeforeAfter.jsx';
import './styles/tokens.css';
import './styles/app.css';

function Header({ ru, compare }) {
  const trigger = useRef(null);
  const [menu, setMenu] = useState(false);
  return (
    <header
      className="wrap mast"
      onKeyDown={(e) => {
        if (menu && e.key === 'Escape') {
          setMenu(false);
          trigger.current.focus();
        }
      }}
    >
      <a className="skip" href="#work">
        {ru ? 'К работам' : 'Skip to work'}
      </a>
      <a className="home" href="#top" onClick={() => setMenu(false)} aria-label="FARE">
        <Mark />
      </a>
      <button
        ref={trigger}
        className="menu"
        aria-controls="sections"
        aria-expanded={menu}
        onClick={() => setMenu(!menu)}
      >
        {menu ? (ru ? 'Закрыть' : 'Close') : ru ? 'Меню' : 'Menu'}
      </button>
      <nav id="sections" className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
        <a href="#work">{ru ? 'Работы' : 'Work'}</a>
        {compare && <a href="#edit">{ru ? 'До и после' : 'Before & after'}</a>}
        <a href="#about">{ru ? 'Обо мне' : 'About'}</a>
      </nav>
      <div className="locale">
        <a
          href={import.meta.env.BASE_URL + 'ru/'}
          lang="ru"
          hrefLang="ru"
          aria-current={ru ? 'page' : undefined}
        >
          RU
        </a>
        <span>/</span>
        <a
          href={import.meta.env.BASE_URL}
          lang="en"
          hrefLang="en"
          aria-current={ru ? undefined : 'page'}
        >
          EN
        </a>
      </div>
      <a className="contact-link" href="#contact" onClick={() => setMenu(false)}>
        {ru ? 'Обсудить проект' : 'Get in touch'} <Arrow angle={-45} />
      </a>
    </header>
  );
}

function About({ ru, stats, reviews, terms }) {
  return (
    <section id="about" className="wrap about">
      <h2>
        <span className="byline">{ru ? 'Обо мне' : 'About me'}</span>
      </h2>
      <div>
        <p className="intro">
          {ru
            ? 'Меня зовут Евгений. Монтирую видео для авторов и бизнеса. Особенно люблю темы, которые сложно показать в кадре.'
            : 'I’m Evgeny. I edit videos for creators and businesses. I’m drawn to subjects that are hard to capture on camera.'}
        </p>
        <p>
          {ru
            ? 'Работаю на русском и английском. Сначала собираю историю и показываю черновик. Когда согласуем структуру, заканчиваю графику, цвет и звук.'
            : 'I work in English and Russian. First I shape the story and share a rough cut. Once we agree on the structure, I finish the graphics, colour and sound.'}
        </p>
        {terms.length > 0 && (
          <details>
            <summary>
              {ru ? 'Стоимость, сроки и правки' : 'Rates, timing and revisions'}
              <span aria-hidden="true">+</span>
            </summary>
            {terms.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </details>
        )}
      </div>
      <dl>
        {stats.map(({ value, label }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {reviews.map((review) => (
        <figure key={review.name}>
          <figcaption>
            {review.logo && <img alt="" width="56" height="56" loading="lazy" src={review.logo} />}
            <div>
              {review.name}
              <small>{review.topic}</small>
            </div>
          </figcaption>
          <blockquote>
            {ru ? '«' : '“'}
            {review.quote}
            {ru ? '»' : '”'}
          </blockquote>
        </figure>
      ))}
    </section>
  );
}

function Contact({ contacts, ru, status }) {
  const [copied, update] = useState(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contacts.email);
      update(ru ? 'Скопировано' : 'Copied');
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(document.getElementById('email'));
      update(ru ? 'Адрес выделен' : 'Address selected');
    }
    setTimeout(() => update(null), 2400);
  };
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="contact-head">
          <h2>{ru ? 'Обсудить проект' : 'Get in touch'}</h2>
          <span>{status}</span>
        </div>
        {contacts.email && (
          <div className="email">
            <a id="email" href={'mailto:' + contacts.email}>
              {contacts.email}
            </a>
            <button onClick={copy} aria-live="polite">
              {copied ?? (ru ? 'Скопировать' : 'Copy email')}
            </button>
          </div>
        )}
        <div className="colophon">
          <Mark />
          {contacts.telegram && (
            <a href={'https://t.me/' + contacts.telegram.replace(/^@/, '')}>
              Telegram <Arrow angle={-45} />
            </a>
          )}
          {contacts.twitter && (
            <a href={'https://x.com/' + contacts.twitter.replace(/^@/, '')}>
              X <Arrow angle={-45} />
            </a>
          )}
          <a href="#top">
            {ru ? 'Наверх' : 'Back to top'} <Arrow angle={-90} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function App({ lang, data }) {
  const ru = lang === 'ru';
  const { works, clips, stats, reviews, contacts, status, terms } = data;
  const [take, setTake] = useState(0);
  return (
    <div id="top">
      <Header ru={ru} compare={!!clips} />
      <main>
        <div className="wrap title">
          <h1>
            <Wordmark />
            <span>{ru ? 'Видеомонтаж и моушн-дизайн' : 'Video editor & motion designer'}</span>
          </h1>
          <Orbit />
        </div>
        <Work works={works} ru={ru} onScreen={() => setTake((t) => t + 1)} />
        {clips && <BeforeAfter key={take} lang={lang} media={clips} />}
        <About ru={ru} stats={stats} reviews={reviews} terms={terms} />
      </main>
      <Contact ru={ru} contacts={contacts} status={status} />
    </div>
  );
}
