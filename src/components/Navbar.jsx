import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { useStore } from '../context/useStore';

export default function Navbar() {
  const { cart, openCart, wishlist } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const navLinks = [
    { label: 'Collection', to: '/shop' },
    { label: 'Pure Silk', to: '/shop?category=Pure+Silk' },
    { label: 'Organic Linen', to: '/shop?category=Organic+Linen' },
    { label: 'Velvet', to: '/shop?category=Velvet' },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FBF9F5]/92 backdrop-blur-md border-b border-[#E8E1D3] shadow-[0_8px_30px_rgba(58,79,65,0.06)]'
          : 'bg-[#F9F6F0]/80 backdrop-blur-sm border-b border-[#E8E1D3]/60'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-full p-2 text-[#3A4F41] hover:bg-[#E8E1D3]/50 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {/* Desktop Left Navigation */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className="relative text-xs font-medium uppercase tracking-[0.18em] text-[#1F2421]/80 transition-colors hover:text-[#3A4F41]"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Center Wordmark */}
        <Link to="/" className="group flex flex-col items-center text-center">
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-[0.14em] text-[#3A4F41] transition-colors group-hover:text-[#28382D]">
            MAISON VALENÇON
          </span>
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.34em] text-[#A6865B]">
            Como · Lyon · Antwerp
          </span>
        </Link>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1F2421] transition-colors hover:bg-[#E8E1D3]/60 hover:text-[#3A4F41]"
            aria-label="Search textiles"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          <Link
            to="/shop?wishlist=saved"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1F2421] transition-colors hover:bg-[#E8E1D3]/60 hover:text-[#3A4F41]"
            aria-label="Saved swatches"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C5A880] px-1 text-[10px] font-semibold text-[#1F2421]">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="group relative inline-flex items-center gap-2 rounded-full border border-[#3A4F41]/20 bg-[#3A4F41] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#FBF9F5] transition-all hover:bg-[#28382D] hover:shadow-md"
          >
            <ShoppingBag className="h-4 w-4 text-[#C5A880]" strokeWidth={1.7} />
            <span className="hidden sm:inline">Bag</span>
            <motion.span
              key={cart.totalItems}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C5A880] px-1.5 text-[11px] font-semibold text-[#1F2421]"
            >
              {cart.totalItems}
            </motion.span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-[#E8E1D3] bg-[#FBF9F5]"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3.5 sm:px-6"
            >
              <Search className="h-4 w-4 text-[#C5A880]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Mulberry Silk, Belgian Linen, Herringbone, Deep Olive..."
                className="w-full bg-transparent text-sm text-[#1F2421] placeholder:text-[#666B67] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#3A4F41] px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-[#FBF9F5] hover:bg-[#28382D]"
              >
                Find
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-[#E8E1D3] bg-[#FBF9F5] lg:hidden"
          >
            <div className="flex flex-col gap-3 px-6 py-5">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-sm font-medium uppercase tracking-[0.16em] text-[#1F2421] hover:text-[#3A4F41]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
