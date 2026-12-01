import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Compass, Leaf, Globe2 } from 'lucide-react';
import {
  MagneticButton,
} from '../components/MotionPrimitives';
import {
  staggerContainerVariants,
  staggerItemVariants,
} from '../components/motionVariants';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';
import { fallbackProducts } from '../data/fallbackProducts';

const CATEGORIES = [
  {
    index: '01',
    name: 'Pure Silk',
    origin: 'Como & Lyon',
    subtitle: 'Grade 6A mulberry charmeuse, duchesse & bridal crepe',
    image: '/images/cat-silk.jpg',
    gsmRange: '72–165 GSM',
  },
  {
    index: '02',
    name: 'Organic Linen',
    origin: 'Kortrijk, Belgium',
    subtitle: 'Stonewashed European flax & architectural suiting twill',
    image: '/images/cat-linen.jpg',
    gsmRange: '215–285 GSM',
  },
  {
    index: '03',
    name: 'Handwoven Cotton',
    origin: 'Kutch & Jaipur',
    subtitle: 'Pit-loom jamdani basketweave & botanical plant dyes',
    image: '/images/cat-cotton.jpg',
    gsmRange: '155–175 GSM',
  },
  {
    index: '04',
    name: 'Velvet',
    origin: 'Biella & Venice',
    subtitle: 'Double-plush silk pile & sculpted brass jacquards',
    image: '/images/cat-velvet.jpg',
    gsmRange: '340–390 GSM',
  },
];

const MARQUEE_ITEMS = [
  'Sustainably Sourced European Flax',
  'Complimentary Insured Global Shipping Over $250',
  'Grade 6A Lake Como Mulberry Silk',
  'Zero-Electricity Pit-Loom Heritage Cotton',
  'OEKO-TEX® & GOTS Certified Dye Houses',
  'Cut Fresh to the Meter · Dispatched in 48 Hours',
];

export default function Home() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const carouselRef = useRef(null);
  const [bestSellers, setBestSellers] = useState(() =>
    fallbackProducts.filter((p) => p.isBestSeller)
  );

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroOverlayY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const floatingSwatchY = useTransform(scrollYProgress, [0, 1], [0, -45]);

  useEffect(() => {
    let active = true;
    api
      .getProducts({ featured: 'bestsellers' })
      .then((res) => {
        if (active && res?.products?.length) {
          setBestSellers(res.products);
        }
      })
      .catch(() => {
        // Fallback already initialized
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollCarousel = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir * 360,
      behavior: 'smooth',
    });
  };

  return (
    <div className="overflow-hidden">
      {/* 1. PARALLAX HERO SECTION */}
      <section
        ref={heroRef}
        className="relative min-h-[88vh] overflow-hidden border-b border-[#E8E1D3] bg-[#F9F6F0] bg-linen-grain"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          {/* Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A880]/50 bg-[#FBF9F5] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#3A4F41] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A880]" />
              <span>Autumn / Atelier Archive 2026</span>
            </div>

            <h1 className="mt-6 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#1F2421] sm:text-6xl lg:text-[4.15rem]">
              Woven in{' '}
              <span className="italic text-[#3A4F41]">Quiet Luxury</span>, Cut for
              the Atelier.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#666B67] sm:text-lg">
              Discover heirloom mulberry silks from Como, enzyme-washed Belgian
              flax, and hand-spun heirloom cottons. Sourced directly from
              centuries-old mills and cut by the meter.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <MagneticButton
                onClick={() => navigate('/shop')}
                className="group inline-flex items-center gap-3 rounded-full bg-[#3A4F41] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#FBF9F5] shadow-[0_14px_30px_rgba(58,79,65,0.28)] transition-colors hover:bg-[#28382D]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4 text-[#C5A880] transition-transform duration-300 group-hover:translate-x-1" />
              </MagneticButton>

              <a
                href="#craft"
                className="inline-flex items-center gap-2 border-b border-[#C5A880] pb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#3A4F41] transition-colors hover:border-[#3A4F41]"
              >
                Provenance &amp; Craft
              </a>
            </div>

            {/* Micro Atelier Highlights */}
            <div className="mt-12 grid grid-cols-3 gap-4 border-t border-[#E8E1D3] pt-7 sm:max-w-lg">
              <div>
                <p className="font-serif text-2xl font-semibold text-[#3A4F41]">6A</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[#666B67]">
                  Mulberry Grade
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#3A4F41]">100%</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[#666B67]">
                  Traceable Mills
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#3A4F41]">48h</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[#666B67]">
                  Global Dispatch
                </p>
              </div>
            </div>
          </motion.div>

          {/* Parallax Visual Collage */}
          <div className="relative lg:col-span-6">
            <motion.div
              style={{ y: heroImageY }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-[2rem] border border-[#C5A880]/40 bg-[#E8E1D3] shadow-[0_30px_70px_-20px_rgba(58,79,65,0.28)]"
            >
              <img
                src="/images/hero-textile.jpg"
                alt="Draped raw silk and deep olive Belgian linen in sunlit Parisian atelier"
                className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F2421]/30 via-transparent to-transparent" />
            </motion.div>

            {/* Floating Silk & Linen Swatch Overlay Cards */}
            <motion.div
              style={{ y: heroOverlayY }}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="absolute -bottom-6 -left-2 hidden w-44 overflow-hidden rounded-2xl border border-[#FBF9F5] bg-[#FBF9F5] p-2 shadow-2xl sm:block lg:-left-10"
            >
              <img
                src="/images/prod-silk-olive.jpg"
                alt="Deep Olive Mulberry Silk swatch"
                className="h-32 w-full rounded-xl object-cover"
              />
              <div className="px-1.5 pt-2 pb-1">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#A6865B]">Silk Texture</p>
                <p className="font-serif text-xs font-medium text-[#3A4F41]">22-Momme Charmeuse</p>
              </div>
            </motion.div>

            <motion.div
              style={{ y: floatingSwatchY }}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="absolute -top-6 right-2 hidden w-40 rounded-2xl border border-[#C5A880]/40 bg-[#3A4F41]/95 p-4 text-[#FBF9F5] shadow-xl backdrop-blur-md sm:block lg:-right-6"
            >
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A880]">Atelier Note</p>
              <p className="mt-1.5 font-serif text-sm leading-snug">
                “Hand-inspected selvedge &amp; natural botanical sheen.”
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. MARQUEE SUSTAINABILITY & SHIPPING BANNER */}
      <div className="overflow-hidden border-b border-[#3A4F41] bg-[#3A4F41] py-3.5 text-[#FBF9F5]">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          className="flex w-max items-center gap-10 whitespace-nowrap"
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center gap-10">
              <span className="text-xs font-medium uppercase tracking-[0.24em] text-[#F9F6F0]">
                {item}
              </span>
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C5A880]" />
            </div>
          ))}
        </motion.div>
      </div>

      {/* 3. FEATURED CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#A6865B]">
              Curated Houses
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#1F2421] sm:text-4xl">
              Explore by Noble Fiber
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#3A4F41] hover:text-[#A6865B] transition-colors"
          >
            <span>View Full Archive</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {CATEGORIES.map((cat) => (
            <motion.div key={cat.name} variants={staggerItemVariants}>
              <Link
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative block overflow-hidden rounded-2xl border border-[#E8E1D3] bg-[#FBF9F5]"
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/80 via-[#1F2421]/20 to-transparent transition-opacity duration-300 group-hover:from-[#28382D]/90" />

                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="rounded-full border border-[#C5A880]/60 bg-[#1F2421]/50 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#C5A880] backdrop-blur-sm">
                      {cat.index}
                    </span>
                    <span className="rounded-full bg-[#FBF9F5]/85 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#3A4F41] backdrop-blur-sm">
                      {cat.gsmRange}
                    </span>
                  </div>

                  <div className="absolute inset-x-5 bottom-5 text-[#FBF9F5]">
                    <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C5A880]">
                      {cat.origin}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium">{cat.name}</h3>
                    <p className="mt-1.5 max-h-0 overflow-hidden text-xs leading-relaxed text-[#F9F6F0]/85 opacity-0 transition-all duration-300 group-hover:max-h-20 group-hover:opacity-100">
                      {cat.subtitle}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* 4. BEST SELLERS CAROUSEL */}
      <section className="border-y border-[#E8E1D3] bg-[#FBF9F5] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#A6865B]">
                Atelier Favorites
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[#1F2421] sm:text-4xl">
                Most Requested Bolts
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Scroll left"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#3A4F41]/25 bg-[#F9F6F0] text-[#3A4F41] transition-colors hover:bg-[#3A4F41] hover:text-[#FBF9F5]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Scroll right"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#3A4F41]/25 bg-[#F9F6F0] text-[#3A4F41] transition-colors hover:bg-[#3A4F41] hover:text-[#FBF9F5]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4"
          >
            {bestSellers.map((product) => (
              <div
                key={product._id}
                className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ATELIER CRAFT & PROVENANCE SECTION */}
      <section id="craft" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 rounded-[2rem] border border-[#E8E1D3] bg-[#FBF9F5] p-8 sm:p-12 lg:grid-cols-12 lg:p-16">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#A6865B]">
              Sustainable Provenance
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-tight font-medium text-[#3A4F41] sm:text-4xl">
              From Rain-Fed Flax Fields to Brass-Tipped Cutting Tables.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#666B67] sm:text-base">
              We partner exclusively with family-owned weavers in Como, Kortrijk,
              Biella, and Rajasthan. Every dye lot honors closed-loop water
              filtration, botanical pigments, and fair guild wages.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E8E1D3] bg-[#F9F6F0] p-4">
                <Leaf className="h-5 w-5 text-[#3A4F41]" />
                <h4 className="mt-3 font-serif text-base font-medium text-[#1F2421]">
                  Certified Purity
                </h4>
                <p className="mt-1 text-xs text-[#666B67]">
                  GOTS, Masters of Linen® &amp; OEKO-TEX Standard 100.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8E1D3] bg-[#F9F6F0] p-4">
                <Compass className="h-5 w-5 text-[#3A4F41]" />
                <h4 className="mt-3 font-serif text-base font-medium text-[#1F2421]">
                  Bespoke Cuts
                </h4>
                <p className="mt-1 text-xs text-[#666B67]">
                  Continuous yardage inspected for zero mill flaws.
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8E1D3] bg-[#F9F6F0] p-4">
                <Globe2 className="h-5 w-5 text-[#3A4F41]" />
                <h4 className="mt-3 font-serif text-base font-medium text-[#1F2421]">
                  Global Courier
                </h4>
                <p className="mt-1 text-xs text-[#666B67]">
                  Acid-free tissue wrapping with insured air transit.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <motion.div
              whileHover={{ y: -4 }}
              className="overflow-hidden rounded-2xl border border-[#E8E1D3]"
            >
              <img
                src="/images/prod-linen-ochre.jpg"
                alt="Stonewashed Belgian linen in burnt ochre"
                className="aspect-[3/4] w-full object-cover"
                loading="lazy"
              />
            </motion.div>
            <motion.div
              whileHover={{ y: -4 }}
              className="mt-8 overflow-hidden rounded-2xl border border-[#E8E1D3]"
            >
              <img
                src="/images/prod-velvet-brass.jpg"
                alt="Antique brass jacquard silk velvet"
                className="aspect-[3/4] w-full object-cover"
                loading="lazy"
              />
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
