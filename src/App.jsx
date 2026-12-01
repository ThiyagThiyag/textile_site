import { BrowserRouter } from 'react-router-dom';
import AppRouter from './app/router';
import { StoreProvider } from './context/StoreContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ToastBanner from './components/ToastBanner';
import ScrollToTop from './components/ScrollToTop';
import { SilkAmbientBackdrop } from './components/MotionPrimitives';

function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="relative flex min-h-screen flex-col">
          <SilkAmbientBackdrop />
          <Navbar />
          <main className="flex-1">
            <AppRouter />
          </main>
          <Footer />
          <CartDrawer />
          <ToastBanner />
          <ScrollToTop />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
