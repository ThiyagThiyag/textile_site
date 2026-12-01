import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Plus, Check } from 'lucide-react';
import { useStore } from '../context/useStore';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const [selectedSwatchIndex, setSelectedSwatchIndex] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const activeSwatch = product.swatches?.[selectedSwatchIndex] || {
    name: product.color,
    hex: product.colorHex,
    image: product.images?.[0],
  };

  const displayImage = activeSwatch?.image || product.images?.[0];
  const wishlisted = isWishlisted(product._id);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product, activeSwatch, 1, false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product._id, product.title);
  };

  return (
    <motion.article
      layout
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E8E1D3] bg-[#FBF9F5] transition-shadow duration-300 hover:shadow-[0_22px_45px_-15px_rgba(58,79,65,0.2)]"
    >
      {/* Image Container */}
      <Link to={`/product/${product.slug}`} className="relative aspect-[3/4] overflow-hidden bg-[#E8E1D3]/40">
        <motion.img
          key={displayImage}
          src={displayImage}
          alt={`${product.title} in ${activeSwatch.name}`}
          initial={{ opacity: 0.75, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />

        {/* Top Badges & Wishlist */}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between">
          {product.badge ? (
            <span className="rounded-full border border-[#C5A880]/40 bg-[#FBF9F5]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#3A4F41] backdrop-blur-sm">
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
              wishlisted
                ? 'bg-[#3A4F41] text-[#C5A880]'
                : 'bg-[#FBF9F5]/85 text-[#1F2421] hover:bg-[#3A4F41] hover:text-[#FBF9F5]'
            }`}
          >
            <Heart className="h-4 w-4" fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.7} />
          </motion.button>
        </div>

        {/* Hover Quick-Add Bar */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#3A4F41]/95 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FBF9F5] backdrop-blur-md transition-colors hover:bg-[#28382D]"
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#C5A880]" />
                <span>Added 1m to Bag</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5 text-[#C5A880]" />
                <span>Quick Add · 1m</span>
              </>
            )}
          </button>
        </div>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-[#A6865B]">
            <span>{product.category}</span>
            <span>{product.specs?.gsm} GSM</span>
          </div>

          <Link to={`/product/${product.slug}`} className="mt-1.5 block">
            <h3 className="font-serif text-lg font-medium leading-snug text-[#1F2421] transition-colors group-hover:text-[#3A4F41]">
              {product.title}
            </h3>
          </Link>

          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#666B67]">
            {product.subtitle}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E8E1D3]/80 pt-3.5">
          {/* Interactive Swatches */}
          <div className="flex items-center gap-1.5" role="group" aria-label="Color swatches">
            {product.swatches?.map((swatch, idx) => {
              const isSelected = idx === selectedSwatchIndex;
              return (
                <button
                  key={swatch.name}
                  type="button"
                  title={swatch.name}
                  onClick={() => setSelectedSwatchIndex(idx)}
                  className={`h-5 w-5 rounded-full border transition-transform ${
                    isSelected
                      ? 'scale-110 ring-2 ring-[#C5A880] ring-offset-2 ring-offset-[#FBF9F5] border-[#3A4F41]'
                      : 'border-[#1F2421]/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>

          {/* Price */}
          <div className="text-right">
            <span className="font-serif text-lg font-semibold text-[#3A4F41]">
              ${product.price}
            </span>
            <span className="ml-1 text-[11px] text-[#666B67]">/ m</span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
