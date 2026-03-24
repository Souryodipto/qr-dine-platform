import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1C1917',
            color: '#F5F5F4',
            border: '1px solid rgba(168,162,158,0.1)',
            borderRadius: '12px',
            fontSize: '14px',
            fontFamily: 'DM Sans, sans-serif',
            boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
          },
          success: {
            iconTheme: { primary: '#10B981', secondary: '#F5F5F4' },
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: '#F5F5F4' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
