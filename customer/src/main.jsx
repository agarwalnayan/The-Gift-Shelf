import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { initializeAnalytics } from './services/analytics';
import { MarketingProvider } from './context/MarketingContext.jsx';
import { WinterAmbienceProvider } from './context/WinterAmbienceContext.jsx';
import './index.css';

initializeAnalytics();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <MarketingProvider>
            <WinterAmbienceProvider>
              <ErrorBoundary>
                <App />
              </ErrorBoundary>
              <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
            </WinterAmbienceProvider>
          </MarketingProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
