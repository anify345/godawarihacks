import { useEffect } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { RealtimeProvider } from '@neon/realtime-react';
import Lenis from 'lenis';
import { Auth, Help, Home, PublicLayout } from './Public';
import { CybercrimeDirectory, CybercrimeReport } from './Cybercrimes';
import { Audit, Cases, CreateCase, Dashboard, EvidenceVault, Reports, Settings, Shell, Threat, Workspace } from './Workspace';
import { StoreProvider } from './case-data';
import { ThemeProvider } from './theme';
import { LanguageProvider } from './language';
import { AuthProvider } from './context/AuthContext';
import { realtimeClient } from './lib/realtime-client';

const router = createBrowserRouter([
  {
    Component: PublicLayout,
    children: [
      { index: true, Component: Home },
      { path: 'cybercrimes', Component: CybercrimeDirectory },
      { path: 'cybercrimes/report', Component: CybercrimeReport },
      { path: 'safety', Component: Help },
      { path: 'privacy', element: <Help topic="privacy" /> },
      { path: 'terms', element: <Help topic="terms" /> },
      { path: 'auth/:mode', Component: Auth },
    ],
  },
  {
    path: 'app',
    Component: Shell,
    children: [
      { index: true, Component: Dashboard },
      { path: 'cases', Component: Cases },
      { path: 'cases/new', Component: CreateCase },
      { path: 'cases/:id/:tab?', Component: Workspace },
      { path: 'evidence', Component: EvidenceVault },
      { path: 'analysis', Component: Threat },
      { path: 'reports', Component: Reports },
      { path: 'audit', Component: Audit },
      { path: 'help', Component: Help },
      { path: 'settings', Component: Settings },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export default function App() {
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;
    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node) =>
        Boolean(node?.closest?.('dialog') || node?.closest?.('aside') || node?.closest?.('textarea')),
    });
    window.__lekhaLenis = lenis;
    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      if (window.__lekhaLenis === lenis) delete window.__lekhaLenis;
    };
  }, []);

  return (
    <AuthProvider>
      <LanguageProvider>
        <ThemeProvider>
          <StoreProvider>
            {realtimeClient ? (
              <RealtimeProvider client={realtimeClient}>
                <RouterProvider router={router} />
              </RealtimeProvider>
            ) : (
              <RouterProvider router={router} />
            )}
          </StoreProvider>
        </ThemeProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
