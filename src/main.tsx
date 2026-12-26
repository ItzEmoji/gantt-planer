import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { startLanguage } from './language/language';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('The page has no element with the id "root".');

startLanguage();
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
