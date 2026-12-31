import { Component, lazy, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ScrollToTop from './components/ScrollToTop';
import Layout from './components/Layout';

const Home = lazy(() => import('./pages/Home'));
const SolarSystem = lazy(() => import('./pages/SolarSystem'));
const DeepSpace = lazy(() => import('./pages/DeepSpace'));

const CHUNK_ERROR_PATTERN =
  /dynamically imported module|importing a module script failed|loading chunk|chunkloaderror/i;

interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey: string;
  isEn: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, isChunkError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const message = error?.message ?? '';
    return {
      hasError: true,
      isChunkError: CHUNK_ERROR_PATTERN.test(message),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error(error, info);
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, isChunkError: false });
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, isChunkError: false });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { isEn } = this.props;
    const { isChunkError } = this.state;

    return (
      <div
        role="alert"
        className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <h2 className="text-lg font-medium text-white">
          {isEn ? 'Failed to load this page' : 'خطا در بارگذاری این بخش'}
        </h2>
        <p className="text-sm text-zinc-400 max-w-md">
          {isEn
            ? 'Please try again or reload the page.'
            : 'لطفاً دوباره تلاش کنید یا صفحه را بارگذاری مجدد کنید.'}
        </p>
        <div className="flex items-center gap-3 mt-2">
          {!isChunkError && (
            <button
              type="button"
              onClick={this.handleReset}
              className="px-4 py-2 text-sm rounded-full bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              {isEn ? 'Try again' : 'تلاش مجدد'}
            </button>
          )}
          <button
            type="button"
            onClick={this.handleReload}
            className="px-4 py-2 text-sm rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isEn ? 'Reload page' : 'بارگذاری مجدد'}
          </button>
        </div>
      </div>
    );
  }
}

const PageLoader = ({ isEn }: { isEn: boolean }) => (
  <div
    role="status"
    aria-live="polite"
    className="min-h-[60vh] flex flex-col items-center justify-center gap-4"
  >
    <div
      aria-hidden="true"
      className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin motion-reduce:animate-none"
    />
    <span className="text-zinc-500 text-sm font-light animate-pulse motion-reduce:animate-none">
      {isEn ? 'Loading...' : 'در حال بارگذاری...'}
    </span>
  </div>
);

const PageBoundary = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const isEn = (i18n.language || '').startsWith('en');

  return (
    <ErrorBoundary resetKey={pathname} isEn={isEn}>
      <Suspense fallback={<PageLoader isEn={isEn} />}>{children}</Suspense>
    </ErrorBoundary>
  );
};

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={
              <PageBoundary>
                <Home />
              </PageBoundary>
            }
          />
          <Route
            path="solar-system"
            element={
              <PageBoundary>
                <SolarSystem />
              </PageBoundary>
            }
          />
          <Route
            path="deep-space"
            element={
              <PageBoundary>
                <DeepSpace />
              </PageBoundary>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}