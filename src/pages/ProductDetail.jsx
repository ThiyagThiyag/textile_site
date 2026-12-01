import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { api } from '../services/api';
import { fallbackProducts } from '../data/fallbackProducts';
import { useStore } from '../context/useStore';
import ProductCard from '../components/ProductCard';

const CONFETTI_PARTICLES = [
  { x: -64, y: -52, color: '#C5A880', rotate: -35 },
  { x: -32, y: -74, color: '#3A4F41', rotate: 20 },
  { x: 0, y: -82, color: '#C5A880', rotate: 45 },
  { x: 34, y: -70, color: '#A6865B', rotate: -25 },
  { x: 68, y: -48, color: '#3A4F41', rotate: 30 },
  { x: -50, y: 24, color: '#C5A880', rotate: 60 },
  { x: 52, y: 20, color: '#3A4F41', rotate: -50 },
];

export default function ProductDetail() {
  const { slug } = useParams();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedSwatch, setSelectedSwatch] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(2);
  const [openSpec, setOpenSpec] = useState('weight');

  // Hover-to-zoom state
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  // Add-to-cart micro-interaction
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    let active = true;

    api
      .getProductBySlug(slug)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        const firstSwatch = data.swatches?.[0] || {
          name: data.color,
          hex: data.colorHex,
          image: data.images?.[0],
        };
        setSelectedSwatch(firstSwatch);
        setActiveImage(firstSwatch.image || data.images?.[0]);

        api
          .getProducts({ category: data.category })
          .then((rel) => {
            if (!active) return;
            const list = (rel?.products || []).filter((p) => p.slug !== data.slug).slice(0, 3);
            setRelatedProducts(list);
          })
          .catch(() => {
            if (active) {
              setRelatedProducts(
                fallbackProducts.filter((p) => p.slug !== data.slug).slice(0, 3)
              );
            }
          });
      })
      .catch(() => {
        if (!active) return;
        const found = fallbackProducts.find((p) => p.slug === slug || p._id === slug) || fallbackProducts[0];
        setProduct(found);
        const firstSwatch = found.swatches?.[0];
        setSelectedSwatch(firstSwatch);
        setActiveImage(firstSwatch?.image || found.images?.[0]);
        setRelatedProducts(
          fallbackProducts.filter((p) => p.slug !== found.slug).slice(0, 3)
        );
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="h-[540px] animate-pulse rounded-3xl bg-[#E8E1D3]/50" />
      </div>
    );
  }

  const galleryImages = Array.from(
    new Set([
      ...(selectedSwatch?.image ? [selectedSwatch.image] : []),
      ...(product.images || []),
    ])
  );

  const wishlisted = isWishlisted(product._id);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleSwatchSelect = (swatch) => {
    setSelectedSwatch(swatch);
    if (swatch.image) setActiveImage(swatch.image);
  };

  const handleAddToCart = async () => {
    await addToCart(product, selectedSwatch, quantity, true);
    setBurstKey((k) => k + 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const specAccordions = [
    {
      id: 'weight',
      title: 'Weight, Thread Count & Dimensions',
      content: (
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#A6865B]">GSM Weight</p>
            <p className="mt-0.5 font-medium text-[#1F2421]">{product.specs.gsm} g/m²</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#A6865B]">Thread Count</p>
            <p className="mt-0.5 font-medium text-[#1F2421]">{product.specs.threadCount}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#A6865B]">Usable Width</p>
            <p className="mt-0.5 font-medium text-[#1F2421]">{product.specs.widthCm} cm</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#A6865B]">Weave</p>
            <p className="mt-0.5 font-medium text-[#1F2421]">{product.weavePattern}</p>
          </div>
        </div>
      ),
    },
    {
      id: 'drape',
      title: 'Drape Quality & Composition',
      content: (
        <div className="space-y-2.5 text-sm text-[#666B67]">
          <p>
            <strong className="text-[#1F2421]">Drape Character:</strong> {product.specs.drapeQuality}
          </p>
          <p>
            <strong className="text-[#1F2421]">Fiber Composition:</strong> {product.specs.composition}
          </p>
          <p>
            <strong className="text-[#1F2421]">Mill Provenance:</strong> {product.specs.origin}
          </p>
        </div>
      ),
    },
    {
      id: 'care',
      title: 'Care & Preservation Instructions',
      content: (
        <div className="space-y-2 text-sm leading-relaxed text-[#666B67]">
          <p>{product.specs.careInstructions}</p>
          <p className="text-xs font-medium text-[#3A4F41]">
            Sustainability: {product.specs.sustainability}
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#666B67]">
        <Link to="/" className="hover:text-[#3A4F41]">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#3A4F41]">Shop</Link>
        <span>/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-[#3A4F41]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="truncate text-[#3A4F41] font-medium">{product.title}</span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left: Interactive Hover-to-Zoom Gallery */}
        <div className="lg:col-span-7">
          <div
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            onMouseMove={handleMouseMove}
            className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-3xl border border-[#E8E1D3] bg-[#FBF9F5]"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={activeImage}
                alt={`${product.title} — ${selectedSwatch?.name}`}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.5 }}
                transition={{ duration: 0.35 }}
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: isZooming ? 'scale(1.85)' : 'scale(1)',
                }}
                className="h-full w-full object-cover transition-transform duration-200 ease-out"
              />
            </AnimatePresence>

            <div className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-1.5 rounded-full border border-[#E8E1D3] bg-[#FBF9F5]/90 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#3A4F41] backdrop-blur-sm">
              <ZoomIn className="h-3.5 w-3.5 text-[#C5A880]" />
              <span>{isZooming ? 'Inspecting Weave' : 'Hover to Magnify'}</span>
            </div>
          </div>

          {/* Thumbnail Strip */}
          <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {galleryImages.map((imgUrl) => {
              const active = activeImage === imgUrl;
              return (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${active
                    ? 'border-[#3A4F41] ring-2 ring-[#C5A880]/50'
                    : 'border-[#E8E1D3] opacity-75 hover:opacity-100'
                    }`}
                >
                  <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Atelier Details, Swatches & Accordion */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#A6865B]">
              {product.category} · {product.specs.origin}
            </span>
            {product.badge && (
              <span className="rounded-full bg-[#3A4F41] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A880]">
                {product.badge}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-serif text-3xl font-medium leading-tight text-[#1F2421] sm:text-4xl">
            {product.title}
          </h1>

          <div className="mt-4 flex items-baseline gap-3 border-b border-[#E8E1D3] pb-6">
            <span className="font-serif text-3xl font-semibold text-[#3A4F41]">
              ${product.price}
            </span>
            <span className="text-xs uppercase tracking-widest text-[#666B67]">
              per continuous meter
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#666B67]">
            {product.description}
          </p>

          {/* Swatch Selector */}
          <div className="mt-7">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-[0.18em] text-[#1F2421]">
                Color Swatch:{' '}
                <span className="text-[#3A4F41]">{selectedSwatch?.name}</span>
              </span>
              <span className="text-[#A6865B]">
                {selectedSwatch?.stock ?? product.stock}m in vault
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-3">
              {product.swatches?.map((swatch) => {
                const isSelected = selectedSwatch?.name === swatch.name;
                return (
                  <button
                    key={swatch.name}
                    type="button"
                    onClick={() => handleSwatchSelect(swatch)}
                    className={`flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-xs transition-all ${isSelected
                      ? 'border-[#3A4F41] bg-[#3A4F41]/8 font-semibold text-[#3A4F41] ring-2 ring-[#C5A880]/60'
                      : 'border-[#E8E1D3] bg-[#FBF9F5] text-[#666B67] hover:border-[#C5A880]'
                      }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-[#1F2421]/20"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span>{swatch.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity (Meters) + Add to Cart with Confetti Micro-interaction */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-full border border-[#3A4F41]/30 bg-[#FBF9F5] px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#3A4F41] hover:bg-[#E8E1D3]/60"
                aria-label="Decrease meters"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[4.5rem] text-center text-sm font-medium text-[#1F2421]">
                {quantity} {quantity === 1 ? 'meter' : 'meters'}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#3A4F41] hover:bg-[#E8E1D3]/60"
                aria-label="Increase meters"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex-1">
              {/* Confetti Burst */}
              {burstKey > 0 && addedFeedback && (
                <div key={burstKey} className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {CONFETTI_PARTICLES.map((p, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 1, x: 0, y: 0, scale: 0.6, rotate: 0 }}
                      animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.2, rotate: p.rotate }}
                      transition={{ duration: 0.75, ease: 'easeOut' }}
                      className="absolute h-2 w-2 rounded-xs"
                      style={{ backgroundColor: p.color }}
                    />
                  ))}
                </div>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleAddToCart}
                className={`flex w-full items-center justify-center gap-2.5 rounded-full px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] shadow-lg transition-colors ${addedFeedback
                  ? 'bg-[#28382D] text-[#C5A880]'
                  : 'bg-[#3A4F41] text-[#FBF9F5] hover:bg-[#28382D]'
                  }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Added to Atelier Bag</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#C5A880]" />
                    <span>Add to Bag · ${product.price * quantity}</span>
                  </>
                )}
              </motion.button>
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(product._id, product.title)}
              aria-label="Save fabric"
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${wishlisted
                ? 'border-[#3A4F41] bg-[#3A4F41] text-[#C5A880]'
                : 'border-[#E8E1D3] bg-[#FBF9F5] text-[#1F2421] hover:border-[#3A4F41]'
                }`}
            >
              <Heart className="h-5 w-5" fill={wishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Atelier Guarantees */}
          <div className="mt-7 grid grid-cols-3 gap-2 rounded-2xl border border-[#E8E1D3] bg-[#FBF9F5] p-3.5 text-center text-[11px] text-[#666B67]">
            <div className="flex flex-col items-center gap-1">
              <Ruler className="h-4 w-4 text-[#3A4F41]" />
              <span>Continuous Cut</span>
            </div>
            <div className="flex flex-col items-center gap-1 border-x border-[#E8E1D3]">
              <Truck className="h-4 w-4 text-[#3A4F41]" />
              <span>Free Ship $250+</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-[#3A4F41]" />
              <span>Mill Certified</span>
            </div>
          </div>

          {/* Fabric Specification Accordion */}
          <div className="mt-8 divide-y divide-[#E8E1D3] rounded-2xl border border-[#E8E1D3] bg-[#FBF9F5]">
            {specAccordions.map((item) => {
              const isOpen = openSpec === item.id;
              return (
                <div key={item.id} className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => setOpenSpec(isOpen ? '' : item.id)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <span className="font-serif text-base font-medium text-[#3A4F41]">
                      {item.title}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#C5A880] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4">{item.content}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Related Textiles */}
      <section className="mt-24 border-t border-[#E8E1D3] pt-14">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#A6865B]">
          Complementary Pairings
        </p>
        <h2 className="mt-2 font-serif text-2xl font-medium text-[#1F2421] sm:text-3xl">
          From the Same Archive
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel._id} product={rel} />
          ))}
        </div>
      </section>
    </div>
  );
}
