import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/300-italic.css';
import '@fontsource/bodoni-moda/400.css';
import '@fontsource/bodoni-moda/400-italic.css';
import '@fontsource-variable/manrope';
import './styles/index.css';
import { App } from './App';
import { initAnalytics } from './lib/analytics';
import { validateCatalogue } from './utils/validateCatalogue';

if (import.meta.env.DEV) {
  const problems = validateCatalogue();
  if (problems.length) console.warn('[Veyrane] Catalogue configuration issues:\n' + problems.join('\n'));
}

initAnalytics();

const root = createRoot(document.getElementById('root')!);
const studio = new URLSearchParams(window.location.search).get('studio');

if (studio && import.meta.env.DEV) {
  // Internal product-image studio (development only) — see scripts/render-products.cjs
  document.documentElement.style.background = 'transparent';
  document.body.style.background = 'transparent';
  void import('./scenes/RenderStudio').then(({ default: RenderStudio }) =>
    root.render(<RenderStudio id={studio} />),
  );
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
