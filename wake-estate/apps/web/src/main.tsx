import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './i18n';
import './styles.css';
import App from './App';
import { AppStateProvider } from './state';
import { looksLowEnd, savedLowMode } from './perf';

const saved = savedLowMode();
const lowEnd = looksLowEnd();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStateProvider initialLow={saved ?? false}>
      {/* 저장된 선택이 없고 저사양으로 보이면 가벼운 화면을 제안한다 */}
      <App suggestLow={saved === null && lowEnd} />
    </AppStateProvider>
  </StrictMode>,
);
