import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import App from './App';
import { queryClient } from './lib/queryClient';
import { useThemeStore } from './store/themeStore';
import './index.css';

// Apply persisted theme before first paint.
useThemeStore.getState().apply();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          theme="system"
          toastOptions={{ className: 'glass-strong !rounded-xl' }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
