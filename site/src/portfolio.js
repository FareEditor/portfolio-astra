// Display titles, verified running times and edit notes for these specific cuts.
// New CMS entries work without art direction. A replaced video sheds the old notes.
const cuts = {
  'ganzha-flowwow': {
    id: 'D0MLJPan-OI',
    order: 1,
    ru: [
      'Flowwow',
      'Бизнес-разбор',
      'Как устроен цветочный маркетплейс и что для него значит конкуренция с Яндексом? В выпуске Глеба Ганжи я собрал рассказ из речи ведущего, тематических вставок и моушн-графики. Сохранил знакомый зрителям визуальный язык канала.',
    ],
    en: [
      'Flowwow',
      'Business analysis',
      'How does a flower marketplace work, and what happens when Yandex enters the picture? I cut Gleb Ganzha’s narration together with supporting footage and motion graphics, keeping the visual language familiar to his audience.',
    ],
  },
  'ganzha-pre-roll': {
    id: 'MV98o7WQR8s',
    order: 2,
    end: 40,
    ru: [
      'Т-Бизнес',
      'Преролл',
      'Первые 40 секунд выпуска Глеба Ганжи — приглашение на мероприятие Т-Банка. Я адаптировал графику канала под стиль банка и собрал анимационный преролл.',
    ],
    en: [
      'T-Business',
      'Pre-roll',
      'The first 40 seconds of Gleb Ganzha’s episode are an invitation to a T-Bank event. I adapted the channel’s graphics to the bank’s visual identity and animated the pre-roll.',
    ],
  },
  'hitok-investigation': {
    id: 'QU5TJkF0YRQ',
    order: 3,
    duration: '0:23',
    ru: [
      'HitOK',
      'Моушн-дизайн',
      'Вместо видеоматериала у меня был текст расследования. Для каждого поворота сюжета я построил сцену с нуля, используя скриншоты, трекинг и 3D-графику. Здесь показан фрагмент.',
    ],
    en: [
      'HitOK',
      'Motion design',
      'The investigation came to me as a script without any footage. I built a scene for each turn of the story using tracked screenshots, custom graphics and 3D elements. This is an excerpt.',
    ],
  },
  'sushnev-money': {
    id: 'kli9SjiCXG4',
    order: 4,
    duration: '9:31',
    ru: [
      'Настройки YouTube',
      'Инфографика',
      'В выпуске Валентина Сушнева я привязал появление цифр к речи ведущего. Разработал для канала стиль инфографики и подчеркнул ключевые моменты звуком.',
    ],
    en: [
      'YouTube settings',
      'Infographics',
      'I designed an infographic system for Valentin Sushnev’s channel. Each figure lands on the beat of the presenter’s voice, with sound design drawing attention to key numbers.',
    ],
  },
  'bazis-development': {
    id: 'kquBMQTlAqA',
    order: 5,
    duration: '9:42',
    ru: [
      'Базис Недвижимость',
      'Корпоративное видео',
      'Выпуск о цифровизации строительства. Я перестроил ритм рассказа и добавил анимацию интерфейсов. Ключевые тезисы вынес в кадр, чтобы за мыслью спикера можно было следить даже без звука.',
    ],
    en: [
      'Bazis Real Estate',
      'Corporate video',
      'For a film about digital tools in construction, I reshaped the pacing and animated the interfaces. I brought the speaker’s main points on screen so viewers could follow along even with the sound off.',
    ],
  },
};

export function portfolio(data, lang, base) {
  const local = (obj, key) => obj[key + '_' + lang] || obj[key];
  const works = data.hot.categories
    .flatMap((category) =>
      category.works.map((work) => {
        const cut = cuts[work.slug]?.id === work.youtube_id ? cuts[work.slug] : null;
        const [title, type, note] = cut?.[lang] ?? [
          local(work, 'title'),
          local(category, 'title'),
          local(work, 'body'),
        ];
        return {
          slug: work.slug,
          id: work.youtube_id,
          title,
          type,
          note,
          end: cut?.end,
          duration: cut?.duration || local(work, 'duration'),
          frames: cut
            ? [0, 1, 2, 3].map((i) => base + 'media/frames/' + work.slug + '-' + i + '.webp')
            : [work.thumbnail],
          order: work.featured ? 0 : (cut?.order ?? Infinity),
          url: 'https://www.youtube.com/watch?v=' + work.youtube_id,
        };
      }),
    )
    .sort((a, b) => a.order - b.order);
  const contacts = Object.fromEntries(data.contacts.items.map((c) => [c.kind, local(c, 'value')]));
  return {
    terms: [0, 1, 3]
      .map((i) => data.content[lang].faq.items[i]?.a)
      .filter(Boolean)
      .map((text) =>
        text
          .replace(
            'Нижная граница для полнометражных видео - 200 $, а уже точную цену мы обговариваем в ходе диалога.',
            'Монтаж длинного ролика стоит от 200 $.',
          )
          .replace('в таких случах', 'в таких случаях')
          .replace(
            'обговариваем заранее, я же со своей стороны гарантирую их соблюдение.',
            'согласуем заранее.',
          ),
      ),
    works,
    contacts,
    status: local(data.settings, 'status'),
    clips: data.settings.before_after_enabled ? data.settings.beforeAfter : null,
    stats: data.hot.stats.items.map((stat) => ({
      value: local(stat, 'value'),
      label: local(stat, 'label'),
    })),
    reviews: data.hot.testimonials.map((t) => ({
      name:
        t.slug === 'sample-one' && lang === 'en' && t.channel_name === 'Сергей Фомин'
          ? 'Sergey Fomin'
          : t.channel_name,
      quote: local(t, 'quote'),
      topic: local(t, 'channel_topic'),
      logo: t.logo?.endsWith('/fomin.219eb6695473.webp')
        ? base + 'media/fomin.219eb6695473.webp'
        : t.logo,
    })),
  };
}
