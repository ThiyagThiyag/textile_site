import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, Search, X, RotateCcw } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import {
  staggerContainerVariants,
  staggerItemVariants,
} from '../components/motionVariants';
import { api } from '../services/api';
import { fallbackProducts } from '../data/fallbackProducts';
import { useStore } from '../context/useStore';

const FABRIC_TYPES = ['All', 'Pure Silk', 'Organic Linen', 'Handwoven Cotton', 'Velvet'];
const WEAVE_PATTERNS = ['All', 'Satin', 'Plain', 'Twill', 'Herringbone', 'Jacquard', 'Pile'];
const SWATCH_FILTERS = [
  { name: 'All', hex: 'transparent' },
  { name: 'Deep Olive', hex: '#3A4F41' },
  { name: 'Champagne Ivory', hex: '#EFE5D5' },
  { name: 'Muted Brass', hex: '#C5A880' },
  { name: 'Oatmeal Cream', hex: '#E5DEC9' },
  { name: 'Burnt Ochre', hex: '#B87A4B' },
  { name: 'Charcoal Slate', hex: '#4F5552' },
  { name: 'Warm Alabaster', hex: '#F3EFE6' },
  { name: 'Terracotta Clay', hex: '#B56345' },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { wishlist } = useStore();

  const category = searchParams.get('category') || 'All';
  const search = searchParams.get('search') || '';
  const onlyWishlist = searchParams.get('wishlist') === 'saved';

  const setCategory = (nextCat) => {
    const next = new URLSearchParams(searchParams);
    if (nextCat === 'All') next.delete('category');
    else next.set('category', nextCat);
    setSearchParams(next);
  };

  const setSearch = (nextSearch) => {
    const next = new URLSearchParams(searchParams);
    if (!nextSearch) next.delete('search');
    else next.set('search', nextSearch);
    setSearchParams(next);
  };

  const [color, setColor] = useState('All');
  const [weave, setWeave] = useState('All');
  const [maxPrice, setMaxPrice] = useState(200);
  const [sort, setSort] = useState('bestsellers');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [products, setProducts] = useState(fallbackProducts);
  const [loadedKey, setLoadedKey] = useState('');
  const currentQueryKey = `${category}|${color}|${weave}|${maxPrice}|${sort}|${search}`;
  const loading = loadedKey !== currentQueryKey;

  useEffect(() => {
    let active = true;

    api
      .getProducts({ category, color, weave, maxPrice, sort, search })
      .then((res) => {
        if (active && Array.isArray(res?.products)) {
          setProducts(res.products);
        }
      })
      .catch(() => {
        if (!active) return;
        let filtered = [...fallbackProducts];
        if (category !== 'All') filtered = filtered.filter((p) => p.category === category);
        if (color !== 'All') {
          filtered = filtered.filter(
            (p) => p.color === color || p.swatches.some((s) => s.name === color)
          );
        }
        if (weave !== 'All') filtered = filtered.filter((p) => p.weavePattern === weave);
        filtered = filtered.filter((p) => p.price <= maxPrice);
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q) ||
              p.subtitle.toLowerCase().includes(q)
          );
        }
        if (sort === 'price_asc') filtered.sort((a, b) => a.price - b.price);
        else if (sort === 'price_desc') filtered.sort((a, b) => b.price - a.price);
        else if (sort === 'newest') filtered.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
        else filtered.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
        setProducts(filtered);
      })
      .finally(() => {
        if (active) setLoadedKey(currentQueryKey);
      });

    return () => {
      active = false;
    };
  }, [category, color, weave, maxPrice, sort, search, currentQueryKey]);

  const displayedProducts = useMemo(() => {
    if (!onlyWishlist) return products;
    return products.filter((p) => wishlist.includes(p._id));
  }, [products, onlyWishlist, wishlist]);

  const resetFilters = () => {
    setColor('All');
    setWeave('All');
    setMaxPrice(200);
    setSort('bestsellers');
    setSearchParams({});
  };

  const FilterPanel = (
    <div className="space-y-8 rounded-2xl border border-[#E8E1D3] bg-[#FBF9F5] p-6">
      <div className="flex items-center justify-between border-b border-[#E8E1D3] pb-4">
        <h3 className="font-serif text-lg font-medium text-[#3A4F41]">Refine Textiles</h3>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-[#A6865B] hover:text-[#3A4F41]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Fabric Type */}
      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666B67]">
          Fabric House
        </h4>
        <div className="mt-3 space-y-2">
          {FABRIC_TYPES.map((type) => {
            const active = category === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setCategory(type)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  active
                    ? 'bg-[#3A4F41] font-medium text-[#FBF9F5]'
                    : 'text-[#1F2421] hover:bg-[#E8E1D3]/50'
                }`}
              >
                <span>{type}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[#C5A880]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Swatch Filter */}
      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666B67]">
          Color Swatch
        </h4>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {SWATCH_FILTERS.map((swatch) => {
            const active = color === swatch.name;
            return (
              <button
                key={swatch.name}
                type="button"
                title={swatch.name}
                onClick={() => setColor(swatch.name)}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs transition-all ${
                  active
                    ? 'border-[#3A4F41] bg-[#3A4F41]/10 font-medium text-[#3A4F41] ring-1 ring-[#C5A880]'
                    : 'border-[#E8E1D3] bg-[#F9F6F0] text-[#666B67] hover:border-[#C5A880]'
                }`}
              >
                {swatch.name !== 'All' && (
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-[#1F2421]/20"
                    style={{ backgroundColor: swatch.hex }}
                  />
                )}
                <span>{swatch.name === 'All' ? 'All Shades' : swatch.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666B67]">
            Max Price / Meter
          </h4>
          <span className="font-serif text-base font-semibold text-[#3A4F41]">
            ${maxPrice}
          </span>
        </div>
        <input
          type="range"
          min={60}
          max={200}
          step={5}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 w-full accent-[#3A4F41] cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-[11px] text-[#666B67]">
          <span>$60</span>
          <span>$200</span>
        </div>
      </div>

      {/* Weave Pattern */}
      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666B67]">
          Weave Structure
        </h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {WEAVE_PATTERNS.map((pattern) => {
            const active = weave === pattern;
            return (
              <button
                key={pattern}
                type="button"
                onClick={() => setWeave(pattern)}
                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                  active
                    ? 'border-[#3A4F41] bg-[#3A4F41] text-[#FBF9F5]'
                    : 'border-[#E8E1D3] bg-[#F9F6F0] text-[#1F2421] hover:border-[#C5A880]'
                }`}
              >
                {pattern}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-[#E8E1D3] pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#A6865B]">
          {onlyWishlist ? 'Saved Archive' : 'The Atelier Catalog'}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h1 className="font-serif text-3xl font-medium text-[#3A4F41] sm:text-5xl">
            {onlyWishlist
              ? 'Your Saved Swatches'
              : category === 'All'
              ? 'Fine Fabrics by the Meter'
              : category}
          </h1>
          <p className="max-w-md text-sm text-[#666B67]">
            Filter by natural fiber, dye swatch, weave pattern, and meterage budget.
          </p>
        </div>
      </div>

      {/* Top Controls Bar */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-[#3A4F41]/25 bg-[#FBF9F5] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[#3A4F41] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C5A880]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by fabric name or mill..."
              className="w-full rounded-full border border-[#E8E1D3] bg-[#FBF9F5] py-2.5 pr-8 pl-10 text-sm text-[#1F2421] focus:border-[#3A4F41] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#666B67] hover:text-[#1F2421]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="text-xs uppercase tracking-[0.16em] text-[#666B67]">
            {displayedProducts.length} {displayedProducts.length === 1 ? 'Bolt' : 'Bolts'}
          </span>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort fabrics"
            className="rounded-full border border-[#E8E1D3] bg-[#FBF9F5] px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-[#3A4F41] focus:border-[#3A4F41] focus:outline-none"
          >
            <option value="bestsellers">Sort: Best Sellers</option>
            <option value="newest">Sort: Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Mobile Collapsible Filters */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-6 overflow-hidden lg:hidden"
          >
            {FilterPanel}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28">{FilterPanel}</div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-2xl border border-[#E8E1D3] bg-[#E8E1D3]/40"
                />
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E8E1D3] bg-[#FBF9F5] py-20 text-center">
              <p className="font-serif text-2xl text-[#3A4F41]">No textiles match these filters</p>
              <p className="mt-2 text-sm text-[#666B67]">
                Try broadening your shade or weave selection to inspect our full archive.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-full bg-[#3A4F41] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FBF9F5] hover:bg-[#28382D]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <motion.div
              variants={staggerContainerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
            >
              {displayedProducts.map((product) => (
                <motion.div key={product._id} variants={staggerItemVariants}>
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
