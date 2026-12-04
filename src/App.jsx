import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CustomizerPage from './pages/CustomizerPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FaqsPage from './pages/FaqsPage';
import { CATALOG_PRODUCTS } from './data/mockData';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('7v7 Football');
  const [selectedProduct, setSelectedProduct] = useState(CATALOG_PRODUCTS[0]);
  const [cartCount, setCartCount] = useState(3);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [edition, setEdition] = useState('standard'); // 'standard' | 'rounded-red'
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleNavigate = (page, category = null) => {
    setActivePage(page);
    if (category) {
      setSelectedCategory(category);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (item, openDrawer = true) => {
    setCartCount((prev) => prev + 1);
    showToast(
      item.refCode
        ? `Order ${item.refCode} submitted for ${item.qty}x ${item.title}!`
        : `Added ${item.qty}x ${item.title} to team order!`
    );
    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${edition === 'rounded-red' ? 'edition-rounded-red' : ''}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-athletic-red text-pure-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-fadeIn border border-white/20">
          <span className="material-symbols-outlined">check_circle</span>
          <span className="font-label text-xs uppercase tracking-wider">{toastMessage}</span>
        </div>
      )}

      {/* Sticky Header with Mega Menu & Mobile Drawer */}
      <Header
        activePage={activePage}
        setActivePage={setActivePage}
        cartCount={cartCount}
        setIsCartOpen={setIsCartOpen}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        edition={edition}
        setEdition={setEdition}
      />

      {/* Main Page Content */}
      <main className="flex-1 flex flex-col">
        {activePage === 'home' && (
          <HomePage 
            onNavigate={handleNavigate}
            onSelectProduct={setSelectedProduct}
            edition={edition} 
          />
        )}
        
        {activePage === 'catalog' && (
          <CatalogPage 
            onNavigate={handleNavigate}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onSelectProduct={setSelectedProduct}
            edition={edition}
          />
        )}

        {activePage === 'product-details' && (
          <ProductDetailsPage 
            onNavigate={handleNavigate}
            product={selectedProduct}
            onAddToCart={handleAddToCart}
            edition={edition}
          />
        )}

        {activePage === 'customizer' && (
          <CustomizerPage 
            onNavigate={handleNavigate}
            edition={edition}
          />
        )}

        {activePage === 'about' && (
          <AboutPage 
            onNavigate={handleNavigate}
            edition={edition}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage 
            onNavigate={handleNavigate}
            edition={edition}
          />
        )}

        {activePage === 'faqs' && (
          <FaqsPage 
            onNavigate={handleNavigate}
            edition={edition}
          />
        )}
      </main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onNavigateToCheckout={() => handleNavigate('contact')}
      />

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
