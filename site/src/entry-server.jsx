import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import ru from 'virtual:static/ru';
import en from 'virtual:static/en';

const data = { ru, en };

export function render(lang) {
  return renderToString(<App lang={lang} data={data[lang]} />);
}
