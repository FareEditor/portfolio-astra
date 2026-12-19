import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import data from 'virtual:static/en';

const root = document.getElementById('root');
const app = <App lang="en" data={data} />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
