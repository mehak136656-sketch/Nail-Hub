import React, { useEffect, useState } from 'react';
import { AppRoute, ProductCategory } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ConsultationPage } from './pages/ConsultationPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function routeFromHash(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { page: 'home' };
  const [segment, param] = raw.split('/');
  switch (segment) {
    case 'shop':
      return {
        page: 'shop',
        category: param ? (decodeURIComponent(param) as ProductCategory | 'All') : 'All',
      };
    case 'product':
      return param ? { page: 'product', productId: decodeURIComponent(param) } : { page: 'shop', category: 'All' };
    case 'consultation':
      return { page: 'consultation' };
    case 'recommendations':
      return { page: 'recommendations' };
    case 'about':
      return { page: 'about' };
    case 'contact':
      return {
        page: 'contact',
        prefillProduct: param ? decodeURIComponent(param) : undefined,
      };
    case 'admin':
      return { page: 'admin' };
    default:
      return { page: 'home' };
  }
}

function hashFromRoute(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'shop':
      return route.category && route.category !== 'All'
        ? `#/shop/${encodeURIComponent(route.category)}`
        : '#/shop';
    case 'product':
      return `#/product/${encodeURIComponent(route.productId)}`;
    case 'consultation':
      return '#/consultation';
    case 'recommendations':
      return '#/recommendations';
    case 'about':
      return '#/about';
    case 'contact':
      return route.prefillProduct
        ? `#/contact/${encodeURIComponent(route.prefillProduct)}`
        : '#/contact';
    case 'admin':
      return '#/admin';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => routeFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setRoute(routeFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    const nextHash = hashFromRoute(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <ErrorBoundary>
      <StoreProvider>
        <div className="min-h-screen flex flex-col bg-[#FAF9FA] text-[#1F171A]">
          <Navbar currentRoute={route} onNavigate={navigate} />

          <main className="flex-1">
            {route.page === 'home' && <HomePage onNavigate={navigate} />}
            {route.page === 'shop' && (
              <ShopPage initialCategory={route.category} onNavigate={navigate} />
            )}
            {route.page === 'product' && (
              <ProductDetailsPage productId={route.productId} onNavigate={navigate} />
            )}
            {route.page === 'consultation' && <ConsultationPage onNavigate={navigate} />}
            {route.page === 'recommendations' && (
              <RecommendationsPage onNavigate={navigate} />
            )}
            {route.page === 'about' && <AboutPage onNavigate={navigate} />}
            {route.page === 'contact' && (
              <ContactPage prefillProduct={route.prefillProduct} />
            )}
            {route.page === 'admin' && <AdminPage />}
          </main>

          <Footer onNavigate={navigate} />
          <CartDrawer onNavigate={navigate} />
        </div>
      </StoreProvider>
    </ErrorBoundary>
  );
}
