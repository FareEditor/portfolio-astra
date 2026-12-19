import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import data from 'virtual:static/ru';

const root = document.getElementById('root');
const app = <App lang="ru" data={data} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
