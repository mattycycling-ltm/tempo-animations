import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Same design system as the guide.
import '../guide/design/tokens.css';
import '../guide/design/base.css';
import '../guide/design/components.css';
import { LabPage } from './LabPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabPage />
  </StrictMode>,
);
