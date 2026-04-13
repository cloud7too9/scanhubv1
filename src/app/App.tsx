import { ThemeProvider } from './providers/ThemeProvider';
import { ErrorBoundary } from './providers/ErrorBoundary';
import { ToastProvider } from '@/ui/feedback/Toast';
import { SimpleTopbar } from './layout/SimpleTopbar';
import { ScanHubPage } from '@/features/scanner/components/ScanHubPage';

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <div style={{ minHeight: '100dvh', background: 'var(--bg)' }}>
            <SimpleTopbar />
            <main id="main-content" style={{
              padding: 'var(--pad)',
              paddingBottom: 'calc(var(--pad) + env(safe-area-inset-bottom))',
              maxWidth: '640px',
              width: '100%',
              margin: '0 auto',
            }}>
              <ScanHubPage />
            </main>
          </div>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
