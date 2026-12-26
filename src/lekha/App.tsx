import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import { Auth, Help, Home, PublicLayout } from './Public'
import { Audit, Cases, CreateCase, Dashboard, EvidenceVault, Reports, Settings, Shell, Threat, Workspace } from './Workspace'
import { StoreProvider } from './case-data'
import { ThemeProvider } from './theme'
import { LanguageProvider } from './language'

const router = createBrowserRouter([
  { Component: PublicLayout, children: [
    { index: true, Component: Home },
    { path: 'safety', Component: Help },
    { path: 'privacy', element: <Help topic="privacy" /> },
    { path: 'terms', element: <Help topic="terms" /> },
    { path: 'auth/:mode', Component: Auth },
  ] },
  { path: 'app', Component: Shell, children: [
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
  ] },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return <LanguageProvider><ThemeProvider><StoreProvider><RouterProvider router={router} /></StoreProvider></ThemeProvider></LanguageProvider>
}
